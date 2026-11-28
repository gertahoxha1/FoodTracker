const FoodItem = require("../models/FoodItem");
const Recipe = require("../models/Recipe");
const User = require("../models/User");

const normalizeName = (value) => value
  .toLocaleLowerCase()
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .replace(/[^a-z0-9 ]/g, " ")
  .trim()
  .replace(/\s+/g, " ")
  .split(" ")
  .map((word) => {
    if (word.length > 4 && word.endsWith("ies")) return `${word.slice(0, -3)}y`;
    if (word.length > 4 && /(ches|shes|xes|zes|oes)$/.test(word)) return word.slice(0, -2);
    if (word.length > 3 && word.endsWith("s") && !/(ss|us|is)$/.test(word)) return word.slice(0, -1);
    return word;
  })
  .join(" ");

const dayStartUtc = (date) => Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());

const getRecommendationExplanation = async (recommendations) => {
  if (!process.env.OPENAI_API_KEY || recommendations.length === 0) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        input: [
          {
            role: "developer",
            content: "Write one brief, friendly reason for recommending each recipe based only on its provided matched and expiring-soon ingredients. Do not invent ingredients or change recipe IDs. Return one explanation for every supplied ID.",
          },
          { role: "user", content: JSON.stringify(recommendations) },
        ],
        text: {
          format: {
            type: "json_schema",
            name: "recipe_recommendation_reasons",
            strict: true,
            schema: {
              type: "object",
              properties: {
                recommendations: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      recipeId: { type: "string" },
                      explanation: { type: "string" },
                    },
                    required: ["recipeId", "explanation"],
                    additionalProperties: false,
                  },
                },
              },
              required: ["recommendations"],
              additionalProperties: false,
            },
          },
        },
        max_output_tokens: 700,
      }),
    });

    if (!response.ok) throw new Error(`OpenAI request failed (${response.status})`);
    const result = await response.json();
    const outputText = (result.output || [])
      .flatMap((item) => item.content || [])
      .find((item) => item.type === "output_text")?.text;
    if (!outputText) throw new Error("OpenAI returned no explanation text");
    return JSON.parse(outputText).recommendations;
  } finally {
    clearTimeout(timeout);
  }
};

const getRecipeRecommendations = async (req, res) => {
  try {
    const requestedLimit = Number.parseInt(req.body?.limit, 10);
    const limit = Number.isInteger(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 10) : 5;
    const [foodItems, recipes, user] = await Promise.all([
      FoodItem.find({ quantity: { $gt: 0 } }).select("name expirationDate quantity"),
      Recipe.find().sort({ name: 1 }),
      User.findById(req.user._id).select("favoriteRecipes"),
    ]);

    const todayUtc = dayStartUtc(new Date());
    const availableItems = foodItems
      .filter((item) => dayStartUtc(new Date(item.expirationDate)) >= todayUtc)
      .map((item) => ({
        name: item.name,
        normalizedName: normalizeName(item.name),
        expiresSoon: dayStartUtc(new Date(item.expirationDate)) - todayUtc <= 7 * 86400000,
      }));
    const favoriteIds = new Set((user?.favoriteRecipes || []).map((id) => id.toString()));

    const ranked = recipes.map((recipe) => {
      const matchedIngredients = [];
      const missingIngredients = [];
      let expiringSoonMatches = 0;

      for (const ingredient of recipe.ingredients) {
        const match = availableItems.find((item) => item.normalizedName === normalizeName(ingredient.name));
        if (match) {
          matchedIngredients.push(ingredient.name);
          if (match.expiresSoon) expiringSoonMatches += 1;
        } else {
          missingIngredients.push(ingredient);
        }
      }

      const matchPercentage = recipe.ingredients.length
        ? Math.round((matchedIngredients.length / recipe.ingredients.length) * 100)
        : 0;
      const recipeObject = recipe.toObject();
      return {
        recipe: { ...recipeObject, isFavorite: favoriteIds.has(recipe._id.toString()) },
        matchedIngredients,
        missingIngredients,
        matchPercentage,
        expiringSoonMatches,
        usesExpiringSoon: expiringSoonMatches > 0,
        explanation: expiringSoonMatches
          ? `Uses ${expiringSoonMatches} ingredient${expiringSoonMatches === 1 ? "" : "s"} that ${expiringSoonMatches === 1 ? "is" : "are"} expiring soon, and you already have ${matchedIngredients.length} of ${recipe.ingredients.length} ingredients.`
          : `You already have ${matchedIngredients.length} of ${recipe.ingredients.length} ingredients.`,
        score: matchPercentage + (expiringSoonMatches > 0 ? 5 : 0),
      };
    })
      .filter((item) => item.matchedIngredients.length > 0)
      .sort((a, b) => b.score - a.score || b.matchPercentage - a.matchPercentage || a.recipe.name.localeCompare(b.recipe.name))
      .slice(0, limit);

    let aiEnabled = false;
    if (process.env.OPENAI_API_KEY && ranked.length) {
      try {
        const explanations = await getRecommendationExplanation(ranked.map((item) => ({
          recipeId: item.recipe._id.toString(),
          recipeName: item.recipe.name,
          matchedIngredients: item.matchedIngredients,
          expiringSoonIngredients: item.matchedIngredients.filter((name) => {
            const item = availableItems.find((food) => food.normalizedName === normalizeName(name));
            return item?.expiresSoon;
          }),
        })));
        const explanationById = new Map(explanations.map((item) => [item.recipeId, item.explanation]));
        for (const item of ranked) {
          const explanation = explanationById.get(item.recipe._id.toString());
          if (typeof explanation === "string" && explanation.trim()) item.explanation = explanation.trim();
        }
        aiEnabled = explanations.length > 0;
      } catch (error) {
        console.error("AI recipe explanation unavailable:", error.message);
      }
    }

    res.json({ recommendations: ranked.map(({ score, expiringSoonMatches, ...item }) => item), aiEnabled });
  } catch (error) {
    res.status(500).json({ message: "Could not create recipe recommendations", error: error.message });
  }
};

module.exports = { getRecipeRecommendations };
