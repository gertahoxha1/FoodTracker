const jwt = require("jsonwebtoken");
const User  = require("../models/User");
const { getSystemSettings } = require("../utils/systemSettings");

//middleware that protects routes
const protect = async (req, res, next) => {
    try{
        let token = req.headers.authorization;

        if(token && token.startsWith("Bearer")){
            token = token.split(" ")[1]
            const decoded = jwt.verify(token, process.env.JWT_SECRET)
            req.user = await  User.findById(decoded.id).select("-password")
            if (!req.user) {
                return res.status(401).json({ message: "User account no longer exists" })
            }
            if (req.user.isDeleted === true) {
                return res.status(403).json({ message: "This account has been deleted" })
            }
            if (req.user.isActive === false) {
                return res.status(403).json({ message: "This account is inactive" })
            }
            const settings = await getSystemSettings();
            const isProfileRead = req.baseUrl === "/api/auth" && req.path === "/profile" && req.method === "GET";
            if (settings.maintenanceMode && req.user.role !== "superadmin" && !isProfileRead) {
                return res.status(503).json({ message: "FoodTracker is temporarily in maintenance mode" });
            }
            next()
    }else{
        res.status(401).json({message: "Not authorized, no token"})
    }

    }catch(error){
        res.status(401).json({message: "Token has failed", eror: error.message})
    }
}

//middleware for admin only
const adminOnly = (req, res, next) => {
    if(req.user && req.user.role === "admin"){
        next()
    }else{
        res.status(403).json({message: "Access denied, admin only"})
    }
}

const superadminOnly = (req, res, next) => {
    if (req.user && req.user.role === "superadmin") {
        next()
    } else {
        res.status(403).json({ message: "Access denied, superadmin only" })
    }
}

const adminOrMember = (req, res, next) => {
    if (req.user && ["admin", "member"].includes(req.user.role)) {
        next()
    } else {
        res.status(403).json({ message: "Access denied" })
    }
}

const memberOnly = (req, res, next) => {
    if (req.user && req.user.role === "member") {
        next()
    } else {
        res.status(403).json({ message: "Access denied, member only" })
    }
}

module.exports = {protect, adminOnly, superadminOnly, adminOrMember, memberOnly}
