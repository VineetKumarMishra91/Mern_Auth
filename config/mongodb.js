import mongoose from 'mongoose';

const connectDb = async()=>{
    try{
        mongoose.connection.on('connected',()=>console.log("Database connected"));

        await mongoose.connect(`${process.env.MONGODB_URL}/auth-mern`);
        
    }catch(error){
        console.log("Database Connection Error : ",error);
        console.log(process.env.MONGODB_URL);
        process.exit(1); // stop server if DB fails
    }
};

export default  connectDb;