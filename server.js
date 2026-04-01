import express from "express"
import dotenv from "dotenv"
import connectDB from "./config/mongoconfig.js"
import authRouter from "./routes/accountRoutes.js"
import postRouter from "./routes/postRoutes.js"
import followRouter from "./routes/followersRoutes.js"
import likeRouter from "./routes/likeRoutes.js"
import commentRouter from "./routes/commentRoutes.js"

dotenv.config()

const app=express()
app.use(express.json())
app.use(express.urlencoded({extended:true}))
connectDB()

//Test Route
app.get("/",(req,res)=>{
    res.json({message:"Welcome to Social Media API"})
})
// Authentication Pages
app.use("/api/socialMedia",authRouter)

// CRUD operations on POSTS
app.use("/api/socialMedia",postRouter)

// Follow/ Unfollow
app.use("/api/socialMedia/users",followRouter)

// Like/Unlike
app.use("/api/socialmedia/posts",likeRouter)

// Comments 
app.use("/api/socialmedia/posts",commentRouter)

// Invalid Pages
app.use("/",(req,res)=>{
    res.json("Invalid URL...")
})


app.listen(process.env.PORT,()=>{
    console.log("Server is Running on port",process.env.PORT)
})

