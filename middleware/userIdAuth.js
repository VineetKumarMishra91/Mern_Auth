import jwt from 'jsonwebtoken';

const userIdAuth = async(req , res , next)=>{
    const{token} = req.cookies;

    if(!token){
        return res.json({success:false, message:'Not Authorized Login Again'})
    }
    try{
        const tokenDecode = jwt.verify(token, process.env.JWT_SECRET);

        if(tokenDecode.id){
            req.userId = tokenDecode.id;
            // When you send a GET request, Express does NOT create req.body. so that is why create "req.userId" a  new property
        }else{
            return res.json({success:false, message:'Not Authroized'});
        }

        next(); 

    }catch(error){
        res.json({success:false, message:error.message});
    }
}

export default userIdAuth;


// 🚀 Why This Is Better
// ❌ Wrong	                                     ✅ Correct
// Modify req.body	                              Add new property like req.userId
// Breaks on GET	                              Works for all methods
//  Mixes client data + server data	              Clean separation