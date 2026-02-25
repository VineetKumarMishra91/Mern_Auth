import bcrypt from 'bcryptjs';
import  jwt from 'jsonwebtoken';
import userModel from '../models/userModel.js';
import nodemailer from 'nodemailer';
import transporter from '../config/nodemailer.js';

// REGISTER CONTROLLER FUNCTION

export const register = async(req , res)=>{

    const{name , email, password} = req.body;
    if(!name || !email || !password){
        return res.json({success:false , message: "Missing Details"})
    }

    try{  
        // CHECKING FOR EXISTING USER;
        const existingUser = await userModel.findOne({email})
        if(existingUser){
            return res.json({success:false , message: 'User already Exists'});
        }

        // HASHING THE PASSWORD
        const hashedPassword = await bcrypt.hash(password, 10);

        //CREATING NEW USER
        const user = new userModel({name, email, password:hashedPassword});//storing the hashed password;
        await user.save();

        //GENERATING THE TOKEN AND ADDING IT TO COOKIE
        const token = jwt.sign({id: user._id},process.env.JWT_SECRET,{expiresIn:'7d'});

        res.cookie('token', token , {
            httpOnly:true, 
            secure: process.env.NODE_ENV === 'production', // secure will be true for production environment;
            sameSite:process.env.NODE_ENV === 'production' ? 'none' : 'strict', // strict is only when we are on localhost ;
            maxAge: 7*24*60*60*1000 // 7 days in millisecond
        });

        //SENDING WELCOME EMAIL;
        await transporter.sendMail({
                from: process.env.SENDER_EMAIL,
                to: email,
                subject: "Welcome",
                text: `Welcome ${name} . Your account has been created with email id: ${email}`, // Plain-text version of the message
                //html: "<b>Hello world?</b>", // HTML version of the message
        });

        res.json({success:true}) // this means user successfully registered;

    }catch(error){
        res.json({successful:false, message: error.message})
    }
}

//  LOGIN CONTROLLER FUCNTION

export const login = async(req,res)=>{

    const{email,password} = req.body;

    if(!email || !password){
        return res.json({success:false , message: 'Email and Password are required'});
    }

    try{
        const user = await userModel.findOne({email});

        if(!user){
            return res.json({success:false, message:'Invalid email'});
        }

        //MATCHIG THE PASSWORD
        const isMatch = await bcrypt.compare(password,user.password);

        if(!isMatch){
            return res.json({success:false , message:'Invalid Password'});
        }

        //TOKEN GENERATION AND COOKIE 

        const token = jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:'7d'});

        res.cookie('token',token,{
            httpOnly:true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none':'strict',
            maxAge:7*24*60*60*1000 
        });

        return res.json({success:true}); // user successfully logged in ;

    }catch(error){
        return res.json({success:false, message:error.message});
    }
}

// LOGOUT CONTROLLER FUNCTION
 
export const logout = async(req,res)=>{

    try{
        res.clearCookie('token',{
            httpOnly:true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none':'strict'
        })

        return res.json({success:true, message: 'Successfully Loged Out'});

    }catch(error){
        return res.json({success:false, message: error.message});
    }
}

//SENDING OTP TO VERIFY ON USER MAIL CONTROLLER FUNCTION
export const sendVerificationOtp = async(req,res)=>{
    try{
        const userId = req.userId;
        const user = await userModel.findById(userId);

        if(user.isAccountVerified){
            return res.json({success:false, message:"Account Already verified"});
        }

       const otp =  String(Math.floor(100000+Math.random()*900000));

       user.verifyOtp = otp;
       user.verifyOtpExpireAt = Date.now()+ 90000; //15 minute of duration , i am storing future time stamp 

       await user.save();

        await transporter.sendMail({
                from: process.env.SENDER_EMAIL,
                to: user.email,
                subject: "Welcome",
                text: `Your otp is ${otp}. Verify your email using this email`, // Plain-text version of the message
                //html: "<b>Hello world?</b>", // HTML version of the message
        });

        res.json({success:true, message:"Verification OTP sent to your email"});

    }catch(error){
        return res.json({success:false, message:error.message});

    }

}

 // Email Verification Controller Fucntion

export const emailVerification = async (req, res) => {
    const { otp } = req.body;
    const userId = req.userId;

    if (!userId || !otp) {
        return res.json({ success: false, message: 'Missing Details' });
    }

    try {
        const user = await userModel.findById(userId);

        if (!user) {
            return res.json({ success: false, message: 'User not found' });
        }

        if (user.verifyOtp === '' || user.verifyOtp !== otp.trim()) {
            return res.json({ success: false, message: "OTP is Invalid" });
        }

        if (user.verifyOtpExpireAt < Date.now()) {
            return res.json({
                success: false,
                message: "OTP has Expired"
            });
        }

        user.isAccountVerified = true;
        user.verifyOtp = "";
        user.verifyOtpExpireAt = 0;

        await user.save();

        return res.json({
            success: true,
            message: "Email Verified Successfully"
        });

    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
};

// Check if User is Authenticated

export const isAuthenticated = async(req,res)=>{
    try{
        return res.json({success:true , message: "user is Authenticated"});
    }catch(error){
        res.json({success:false, message:error.message});
    }
}

// Send Password Reset Otp

export const passwordResetOtp = async(req , res)=>{
     const{email} = req.body;

     if(!email){
        return res.json({success:false, message:"Incomplete Credentials"});
     }
     try{
        const user = await userModel.findOne({email});

        if(!user){
            return res.json({success:false , message:"User does not exist"});
        }

        const otp = String(Math.floor(100000+Math.random()*900000));

        const otpExpiryTime = Date.now()+ 15*60*1000;
        
        user.resetOtp = otp;
        user.resetOtpExpireAt = otpExpiryTime;

        await user.save();

        await transporter.sendMail({
                from: process.env.SENDER_EMAIL,
                to: user.email,
                subject: "Password Reset OTP",
                text: `Your OTP for resetting the password is ${otp}` // Plain-text version of the message
                //html: "<b>Hello world?</b>", // HTML version of the message
        });

        res.json({success:true , message: 'OTP sent to the email'});


    }catch(error){
        return res.json({success:false , message: error.message});
    }
}

// Reset Password Controller function;

export const passwordReset = async(req, res)=>{
    const {email , otp , newPassword} = req.body;

    if(!email || !otp || !newPassword){
        return res.json({success:false, message:"Incomplete Credentails"});
    }
    try{    
        const user = await userModel.findOne({email});

        if(!user){
            return res.json({success:false , message:"User Not Found"});
        }
        if(user.resetOtp === "" || user.resetOtp !== otp){
            return res.json({success:false , message:"Invalid Otp"});
        }
        if(user.resetOtpExpireAt<Date.now()){
            return res.json({success:false , message:"OTP has Expired"});
        }

        const newhashedPassword = await bcrypt.hash(newPassword,10);

        user.password = newhashedPassword;
        user.resetOtp = "";
        user.resetOtpExpireAt = 0;

        await user.save();

        res.json({success:true , message:"New Password has been created"});

    }catch(error){
        return res.json({success:true , message:error.message});
    }
}



/**
 //** When you call jwt.sign():

1️⃣ Takes payload  -> user id (never store - password, otp or senstive data it can be decoded);
2️⃣ Encrypts + signs it
3️⃣ Adds expiry
4️⃣ Returns token string */

/**
  //**TOKEN FLOWCHART 

 1️⃣ User logs in
2️⃣ Backend creates token (jwt.sign)
3️⃣ Token sent to frontend
4️⃣ Frontend stores token
5️⃣ Frontend sends token in requests
6️⃣ Backend verifies token
7️⃣ Access granted/denied */