const mongoose = require("mongoose");
const UserSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true
        },
        email: {
            type: String,
            required: true,
            unique: true
        },
        password: {
            type: String,
            required: true
        },
        profileImageUrl:{
            type: String,
            default: null
        },
        role:{
            type: String,
            enum:  ["superadmin", "admin", "member"], default: "member"
        },
        isActive: { type: Boolean, default: true },
        isDeleted: { type: Boolean, default: false, index: true },
        deletedAt: { type: Date, default: null },
        deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
        favoriteRecipes: [{ type: mongoose.Schema.Types.ObjectId, ref: "Recipe" }],
    },
    {timestamps: true}
)

module.exports = mongoose.model("User", UserSchema);
