export const BASE_URL = "http://localhost:8000";

// utils/apiPaths.js
export const API_PATHS = {
  AUTH: {
    REGISTER: "/api/auth/register", // Register a new user (Admin or Member)
    LOGIN: "/api/auth/login", // Authenticate user & return JWT token
    GET_PROFILE: "/api/auth/profile", // Get logged-in user details
  },

  USERS: {
    GET_ALL_USERS: "/api/users", // Get all users (Admin only)
    GET_USER_BY_ID: (userId) => `/api/users/${userId}`, // Get user by ID
    DELETE_USER: (userId) => `/api/users/${userId}`, // Admin soft-delete; superadmin can restore
  },

  TASKS: {
    GET_DASHBOARD_DATA: "/api/tasks/dashboard-data", // Get Dashboard Data
    GET_USER_DASHBOARD_DATA: "/api/tasks/user-dashboard-data", // Get User Dashboard Data
    GET_ALL_TASKS: "/api/tasks", // Get all tasks (Admin: all, User: only assigned tasks)
    GET_TASK_BY_ID: (taskId) => `/api/tasks/${taskId}`, // Get task by ID
    CREATE_TASK: "/api/tasks", // Create a new task (Admin only)
    UPDATE_TASK: (taskId) => `/api/tasks/${taskId}`, // PUT: Update task details
    DELETE_TASK: (taskId) => `/api/tasks/${taskId}`, // Delete a task (Admin only)

    UPDATE_TASK_STATUS: (taskId) => `/api/tasks/${taskId}/status`, // Update task status
    UPDATE_TODO_CHECKLIST: (taskId) => `/api/tasks/${taskId}/todo`, // Update todo checklist
  },

  FOOD_ITEMS: {
    DASHBOARD_SUMMARY: "/api/food-items/dashboard-summary",
    GET_ALL: "/api/food-items",
    CREATE: "/api/food-items",
    UPDATE: (itemId) => `/api/food-items/${itemId}`,
    DELETE: (itemId) => `/api/food-items/${itemId}`,
  },

  RECIPES: {
    GET_ALL: "/api/recipes",
    GET_BY_ID: (recipeId) => `/api/recipes/${recipeId}`,
    CREATE: "/api/recipes",
    UPDATE: (recipeId) => `/api/recipes/${recipeId}`,
    DELETE: (recipeId) => `/api/recipes/${recipeId}`,
    SET_FAVORITE: (recipeId) => `/api/recipes/${recipeId}/favorite`,
  },

  MEAL_PLANS: {
    GET_WEEK: "/api/meal-plans",
    CREATE: "/api/meal-plans",
    UPDATE: (mealPlanId) => `/api/meal-plans/${mealPlanId}`,
    DELETE: (mealPlanId) => `/api/meal-plans/${mealPlanId}`,
  },

  SHOPPING_LIST: {
    GET_WEEK: "/api/shopping-list",
    ADD_ITEM: "/api/shopping-list",
    GENERATE: "/api/shopping-list/generate",
    UPDATE_ITEM: (itemId) => `/api/shopping-list/${itemId}`,
    DELETE_ITEM: (itemId) => `/api/shopping-list/${itemId}`,
  },

  FOOD_WASTE: {
    GET_RECORDS: "/api/food-waste",
    CREATE_RECORD: "/api/food-waste",
  },

  AI: {
    RECIPE_RECOMMENDATIONS: "/api/ai/recipe-recommendations",
  },

  SUPERADMIN: {
    GET_OVERVIEW: "/api/superadmin/overview",
    GET_ADMINS: "/api/superadmin/admins",
    CREATE_ADMIN: "/api/superadmin/admins",
    UPDATE_ADMIN: (adminId) => `/api/superadmin/admins/${adminId}`,
    UPDATE_ADMIN_STATUS: (adminId) => `/api/superadmin/admins/${adminId}/status`,
    DELETE_ADMIN: (adminId) => `/api/superadmin/admins/${adminId}`,
    GET_MEMBERS: "/api/superadmin/members",
    CREATE_MEMBER: "/api/superadmin/members",
    UPDATE_MEMBER: (memberId) => `/api/superadmin/members/${memberId}`,
    UPDATE_MEMBER_STATUS: (memberId) => `/api/superadmin/members/${memberId}/status`,
    RESTORE_MEMBER: (memberId) => `/api/superadmin/members/${memberId}/restore`,
    DELETE_MEMBER: (memberId) => `/api/superadmin/members/${memberId}`,
    GET_REPORTS: "/api/superadmin/reports",
    GET_ACTIVITY_LOGS: "/api/superadmin/activity-logs",
    GET_SETTINGS: "/api/superadmin/settings",
    UPDATE_SETTINGS: "/api/superadmin/settings",
  },

  REPORTS: {
    EXPORT_TASKS: "/api/reports/export/tasks", // Download all tasks as an Excel
    EXPORT_USERS: "/api/reports/export/users", // Download user-task report
  },

  IMAGE: {
    UPLOAD_IMAGE: "/api/auth/upload-image",
  },
};
