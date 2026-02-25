import express from 'express';
import { login, register , logout, emailVerification, sendVerificationOtp, isAuthenticated ,passwordResetOtp, passwordReset} from '../controllers/authController.js';
import userIdAuth from '../middleware/userIdAuth.js';

const authRouter = express.Router();

authRouter.post('/register', register);

authRouter.post('/login', login);

authRouter.post('/logout', logout);

authRouter.post('/send-verify-otp',userIdAuth, sendVerificationOtp);

authRouter.post('/verify-account', userIdAuth, emailVerification);

authRouter.post('/is-auht', userIdAuth, isAuthenticated);

authRouter.post('/send-reset-otp', passwordResetOtp );

authRouter.post('/reset-password', passwordReset);

export default authRouter;


// ❌ Why NOT Use Cookies Here?

// If you try:

// const userId = req.userId; // from middleware in passwordResetOtp and passwordReset router

// That means:

// 👉 You expect a JWT token
// 👉 Which means user must be logged in
// 👉 But password reset is for users who cannot login

// So logically wrong.