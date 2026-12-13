const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { getSystemSettings } = require("../utils/systemSettings");
const logActivity = require("../utils/activityLogger");

//jwt token
const generateToken = (userId) => {
    return jwt.sign({ id: userId}, process.env.JWT_SECRET, { expiresIn: "7d" })
}

//register user
const registerUser = async (req, res) => {
    try {
        const {name, email, password, profileImageUrl, adminInviteToken} = 
        req.body;

        //check if user already exists
        const userExists = await User.findOne({email})
        if(userExists){
            return res.status(400).json({message:"User already exists"})
        }

        const settings = await getSystemSettings();
        if (settings.maintenanceMode) {
            return res.status(503).json({ message: "FoodTracker is temporarily in maintenance mode" });
        }

        //determine user role either admin if token is provided if not member
        let role = "member"
        const hasValidAdminInvite = Boolean(adminInviteToken && adminInviteToken === process.env.ADMIN_INVITE_TOKEN);
        if (hasValidAdminInvite && settings.allowAdminInviteRegistration) {
            role = "admin"
        } else if (hasValidAdminInvite && !settings.allowAdminInviteRegistration) {
            return res.status(403).json({ message: "Admin invite registration is disabled" });
        } else if (!settings.allowMemberRegistration) {
            return res.status(403).json({ message: "Member registration is disabled" });
        }

        //hash password
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, salt)

        //create new user
        const user = await User.create({
            name,
            email,
            password:hashedPassword,
            profileImageUrl,
            role,
        })
        await logActivity({
            action: `${role}.registered`,
            targetType: role === "admin" ? "admin" : "member",
            targetId: user._id,
            targetName: user.name,
            targetEmail: user.email,
            summary: `${role === "admin" ? "Admin" : "Member"} account registered through public signup.`,
        });

        //return user data w jwt
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            profileImageUrl: user.profileImageUrl,
            role: user.role,
            token: generateToken(user._id)
        })


    } catch (error) {
        res.status(500).json({message: "Server error", error: error.message})
    }       
}

//login user
const loginUser = async(req, res) => {
    try {
    const{email, password} = req.body;
    const user = await User.findOne({email})
    if(!user){
        return res.status(400).json({message: "Invalid email or password"})
    }

    if (user.isActive === false) {
        return res.status(403).json({ message: "This account is inactive. Contact a superadmin for help." });
    }
    if (user.isDeleted === true) {
        return res.status(403).json({ message: "This account has been deleted. Contact a superadmin for help." });
    }

    //compare password
    const isMatch = await bcrypt.compare(password, user.password)
    if(!isMatch){
        return res.status(400).json({message: "Invalid email or password"})
    }

    const settings = await getSystemSettings();
    if (settings.maintenanceMode && user.role !== "superadmin") {
        return res.status(503).json({ message: "FoodTracker is temporarily in maintenance mode" });
    }

    //return user data w jwt
    res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        profileImageUrl: user.profileImageUrl,
        role: user.role,
        token: generateToken(user._id)
    })
    } catch (error) {
        res.status(500).json({message: "Server error", error: error.message})
    } 
}

//get user profile
const getUserProfile = async (req, res) => {   
    try {
        const user = await User.findById(req.user._id).select("-password");
        if(!user){
            return res.status(404).json({message: "User not found"})
        }
        res.json(user)
    } catch (error) {
        res.status(500).json({message: "Server error", error: error.message})
    } }

//update user profile
const updateUserProfile = async (req, res) => {
    try {
       const user = await User.findById(req.user._id);
       if(!user){
        return res.status(404).json({message: "User not found"})
       }

       user.name = req.body.name || user.name;
       user.email = req.body.email || user.email;

       if(req.body.password){
        const salt = await bcrypt.genSalt(10)
        user.password = await bcrypt.hash(req.body.password, salt)
       }

       const updatedUser = await user.save();

       res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        token: generateToken(updatedUser._id),
        
       })
    } catch (error) {
        res.status(500).json({message: "Server error", error: error.message})
    }
}

module.exports = {registerUser, loginUser, getUserProfile, updateUserProfile}

