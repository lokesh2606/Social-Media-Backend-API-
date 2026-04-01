import jwt from "jsonwebtoken"

export const verifyToken=async(req,res,next)=>{
    const authHeader= req.headers.authorization
    if(!authHeader){
        return res.json({message:"Token Required"})
    }
    const token= authHeader.split(" ")[1]
    try {
        const authorized=await jwt.verify(token,process.env.JWT_SECRET)
        if(!authorized){
            return res.json({message:"Invalid Token"})
        }
        req.user=authorized
        next()

    } catch (error) {
        return res.json({error:error.message})
    }
    

}