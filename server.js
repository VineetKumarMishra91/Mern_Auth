import express from "express";
import cors from "cors";
import 'dotenv/config';
import cookieParser from "cookie-parser";
import connectDb from './config/mongodb.js';
import authRouter from './routes/authRoutes.js';
import userRouter from "./routes/userRoutes.js";

const app = express();
const port = process.env.PORT||4000;

await connectDb();

app.use(express.json());
// Browser sends data → JSON format
// Express converts JSON → JavaScript object
// You can access it via req.body

app.use(cookieParser());

// It lets your server read cookies sent by the browser.

// Cookies often store:

// JWT tokens
// Session IDs
// Auth info

app.use(cors({credentials: true}))

// Allows frontend (React) and backend (Node) to talk securely from different origins.

// Example:

// Frontend → http://localhost:5173
// Backend → http://localhost:5000

// Browser blocks this by default (security policy).
// CORS allows it.

// It allows:

// Cookies
// Auth headers
// Sessions

// to be sent from frontend → backend.
// Without this → login cookies won’t work.

// API END POINTS
app.get("/",(req,res)=>{
    res.send("API WORKING");
})
app.use('/api/auth',authRouter);
app.use('/api/user',userRouter);

app.listen(port,()=>{
    console.log(`Server started on PORT: ${port}`);
});
