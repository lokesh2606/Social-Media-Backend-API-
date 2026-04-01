import { hash } from "node:crypto";
import { transporter } from "../config/nodemailerConfig.js";
import account_model from "../models/accountmodel.js";
import { generateToken } from "../utils/authutils.js";
import { generateOtp } from "../utils/otp.js";
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken";
import fs from "fs";
import path from "path";

//REGISTER 
export const register=async(req,res)=>{
    try {
        const{email,username,password}=req.body
        //Check For missing Fields
        if(!email || !username || !password){
            return res.json({message:"Missing Fields"})
        }

        //Check if email Address is existing
        const isExistingEmail= await account_model.findOne({email:email})
        if(isExistingEmail){
            return res.json({message:"Existing email. Try to login or use other email"})
        }

        // Check if username is existing
        const isExistingusername=await account_model.findOne({username:username})
        if(isExistingusername){
            return res.json({message:"Username already existing. Try a different username"})
        }

        //hashing password
        const hashedPassword= await bcrypt.hash(password,10)

        //Generating Otp 
        const otp= generateOtp()
        
        //Hashing the otp
        const hashedOtp=await bcrypt.hash(otp,10)
        // adding user to the DB
        const new_user= new account_model({
            email,
            password:hashedPassword,
            username,
            otp:hashedOtp,
            otpExpiry:Date.now()+ 5*60*1000
        })
        await new_user.save()

        await transporter.sendMail({
            to:email,
            subject:"Verification of your email address",
            text:`your otp to verify your account for the Social Media API is ${otp}. This otp is valid for 5 minutes only`
        })
        return res.json({
            message:"OTP sent to your email address.verify your email address using the below link",
            link:"http://localhost:3000/api/socialMedia/verifyEmail"})

    } catch (error) {
        res.json({message:"Error signing up",error:error.message})
    }   
}

//VERIFY EMAIL ADDRESS
export const verifyEmail=async(req,res)=>{
    try {
        
        const {email,otp}=req.body
        const user=await account_model.findOne({email:email})
        //Invalid email
        if(!user){
            return res.json({message:"invalid email address"})
        }
        if(user.isVerified){
            return res.json({message:"Account already Verified"})
        }
        //verifying otp
        const isValidOtp=await bcrypt.compare(otp,user.otp)
        if(!isValidOtp){
            return res.json({message:"Invalid Otp"})
        }

        // Check for otp expiry
        if(user.otpExpiry< Date.now()){
            return res.json({message:"Otp expired"})
        }

        user.otp=null
        user.otpExpiry=null
        user.isVerified=true
        await user.save()
        return res.json({message:"User account verified"})

    } catch (error) {
        res.json({message:"Error verifying email",error:error.message})
    }
}

//LOGIN
export const login = async (req, res) => {
  try {
    const { email, username, password } = req.body;

    // Find user by either username or email
    const query = username ? { username } : { email };
    const user = await account_model.findOne(query);

    if (!user) {
      return res.json({ message: "Invalid username or email" });
    }

    // Password check
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.json({ message: "Incorrect password" });
    }

    // Check if user is verified
    if (!user.isVerified) {
      const otp = generateOtp();
      const hashedOtp = await bcrypt.hash(otp, 10);
      user.otp = hashedOtp;
      user.otpExpiry = Date.now() + 5 * 60 * 1000;
      await user.save();

      await transporter.sendMail({
        to: user.email,
        subject: "Verification of your email address",
        text: `Your OTP to verify your account is ${otp}. It is valid for 5 minutes only.`
      });

      return res.json({
        message: "Email address is not verified. Please verify using the link below.",
        link: "http://localhost:3000/api/socialMedia/verifyEmail"
      });
    }

    // Generate token
    const token = generateToken(user._id);
    return res.json({
      message: "Login successful",
      token
    });

  } catch (error) {
    return res.json({ message: "Error logging in", error: error.message });
  }
};


// Change Password Request
export const requestPassChange= async(req,res)=>{
    try {
        const{email,username}=req.body
        //checking using either username or email
        const query = username ? {username}:{email}
        const user = await account_model.findOne(query)
        if(!user){
            return res.json({message:"Invalid username or email"})
        }
        // Check if the email has already been sent or not
        if(user.changePasswordExpiry && user.changePasswordExpiry>Date.now()){
            return res.json({message:"Email for password change already sent to your registered Email address"})
        }
        //generate jwt token and expiry time
        const token = jwt.sign({_id:user._id,query},process.env.JWT_SECRET,{expiresIn:'5m'})
        user.changePasswordExpiry=Date.now()+5*60*1000
        await user.save()
        await transporter.sendMail({
            to:user.email,
            subject:"Password Reset for the Social Media API",
            text:`Follow this link to reset your password. It is valid for 5 minutes only. http://localhost:3000/api/socialMedia/changePassword/${token}`
        })
        return res.json({message:"Link for password change has been sent to your email address"})
    } catch (error) {
        res.json({message:"Error trying to request password change",error:error.message})
    }
}

//Change Password
export const changePassword=async(req,res)=>{
    try {
        const token=req.params.token;
        if(!token){
            return res.json({message:"Token Required"})
        }
        const authorized= await jwt.verify(token,process.env.JWT_SECRET)
        if(!authorized){
            return res.json({message:"Invalid Token"})
        }
        const{password,confirmPassword}=req.body
        if(!password || !confirmPassword){
            return res.json({message:"missing Fields"})
        }
        if(password!== confirmPassword){
            return res.json({message:"Password should be the same in both the fields"})
        }
        const {_id} = authorized;
        const user= await account_model.findById(_id)

        // //  Check for expiry of link
        // if(user.changePasswordExpiry<Date.now()){
        //     return res.json({message:"Link for password reset expired."})
        // }
        
        const isMatch= await bcrypt.compare(password,user.password)
        if(isMatch){
            return res.json({message:"The old password and new password cannot be same"})
        }
        const hashedPassword=await bcrypt.hash(password,10)
        user.password=hashedPassword
        user.changePasswordExpiry=null
        await user.save()
        return res.json({message:"Password has been updated successfully. You can try to login using this link: http://localhost:3000/api/socialMedia/login"})
        
    } catch (error) {
        res.json({message:"Error trying to change password",error:error.message})
    }



}

// Skip this For Now. When we click on the link which is sent to the email then it uses get method by default. So we use a html form 
// page to collect the fields(Password,confirm Password) and send the details to the post method which has the controller logic 
// 'changePassword' .
// export const changePassForm = (req, res) => {
//     const { token } = req.params;

//     const filePath = path.join(process.cwd(), "public", "resetpasswordform.html");

//     let html = fs.readFileSync(filePath, "utf-8");

//     // Replace placeholder with actual token
//     html = html.replace("{{TOKEN}}", token);

//     res.send(html);
// };
