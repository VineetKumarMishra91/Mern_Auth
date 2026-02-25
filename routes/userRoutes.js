import express from 'express';
import userIdAuth from '../middleware/userIdAuth.js';
import { getUserData } from '../controllers/userController.js';

const userRouter = express.Router();

userRouter.get('/data', userIdAuth, getUserData);

export default userRouter;