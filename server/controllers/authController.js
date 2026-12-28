const User = require("../models/User")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")



//Generate JWT Token

const generateToken = (id) =>{
    return jwt.sign(
        {id},
        process.env.JWT_SECRET,
        {expiresIn: "1h"}
    );
};




//1. Register API
const registerUser = async (req,res) =>{
    try {
        const { name, email, password, phone} = req.body;

        if (!name || !email || !password ) {
            return res.status(400).json({ message: "Name, email and password are required" });
        }

        if(password.length < 6){
            return res.status(400).json({ message: "Password must be atleast 6 characters" });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ message: "Email already registered" });
        }

        //password hashing
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            phone
            //public registration always create an emmployee
        });

        const token = generateToken(user._id)

        res.status(201).json({ 
            success: true,
            message: "Registration Successful", 
            token,
            user:{
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }

        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
         });
    }
}



//2.  LOGIN API
const loginUser = async(req,res)=>{
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ success:false, message: "Email and password are required" });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        })

        if(!user){
            return res.status(401).json({ success:false, message: "User not found. Please check your email or password"});
        }

        // compare password 
        const isMatch = await bcrypt.compare(password, user.password)
        if(!isMatch){
            return res.status(401).json({ success: false, message: "Invalid email or password"});
        }

        const token = generateToken(user._id);

         res.cookie("token", token,{
            httpOnly: true,
            secure: false,
            
        })

        res.status(200).json({ 
            success: true,
            message: "Login successful",
            token,
            user:{
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
         });
    }
}



//3 Get Profile
const getProfile = async(req,res)=>{
    try {
        const user = await User.findById(req.user.id).select("-password");

        if(!user){
            return res.status(400).json({ 
                success:false,
                message: "User not Found"
            });
        }

        res.status(200).json({
            success:true,
            user
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}



//4. update profile
const updateProfile = async(req,res)=>{
    try {
        const {name, phone} = req.body;

        const user = await User.findByIdAndUpdate(
            req.user.id,
            {
                name,
                phone,
            },
            {
               new: true,
               runValidators: true
            }
        ).select("-password");

        if(!user){
            return res.status(404).json({ 
                success:false,
                message: "User not Found"
            });
        }

        res.status(200).json({
            success:true,
            message:"Profile updated successfully",
            user
        })

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}



//5. Logout API 
const logoutUser = async(req,res)=>{
    try {
        res.clearCookie("token");
        res.status(200).json({
            success:true,
            message: "Logged out successful. Please remove token from client"})
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


module.exports = {
       registerUser,
       loginUser,
       getProfile,
       updateProfile,
       logoutUser
}