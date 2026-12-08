require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const taskRoutes = require("./routes/taskRoutes")
const reportRoutes = require("./routes/reportRoutes")
const foodItemRoutes = require("./routes/foodItemRoutes");
const recipeRoutes = require("./routes/recipeRoutes");
const mealPlanRoutes = require("./routes/mealPlanRoutes");
const shoppingListRoutes = require("./routes/shoppingListRoutes");
const foodWasteRoutes = require("./routes/foodWasteRoutes");
const aiRoutes = require("./routes/aiRoutes");
const superadminRoutes = require("./routes/superadminRoutes");


const app = express();

app.use(
    cors({
        origin: process.env.CLIENT_URL || "*",
        methods: ["GET", "POST", "PUT", "DELETE"],
        allowedHeaders: ["Content-Type", "Authorization"],
        })
)

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

//connect to database
connectDB();
    
app.use(express.json());

//routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/food-items", foodItemRoutes);
app.use("/api/recipes", recipeRoutes);
app.use("/api/meal-plans", mealPlanRoutes);
app.use("/api/shopping-list", shoppingListRoutes);
app.use("/api/food-waste", foodWasteRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/superadmin", superadminRoutes);

//Start the server
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));


