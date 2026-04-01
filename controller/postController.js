import cloudinary from "../config/cloudinaryConfig.js";
import account_model from "../models/accountmodel.js";
import { post_model } from "../models/post_model.js";
import fs from "fs"

//CREATE POST
export const createPost=async(req,res)=>{
    try {
        if(!req.file){
            return res.json({message:"No File Uploaded"})
        }
        const {title, description}=req.body
        if(!title){
            return res.json({message:"Title Required"})
        }
        const cloudinary_uploaded= await cloudinary.uploader.upload(req.file.path,{folder:"Social-Media-Api-pictures"})
        const new_post= new post_model({
            image:cloudinary_uploaded.secure_url,
            imageCloudinaryId:cloudinary_uploaded.public_id,
            title,
            description,
            user:req.user._id
        })
        await new_post.save()
        await fs.promises.unlink(req.file.path)
        return res.json({message:"Post Added Successfully",
            Post:new_post.image,
            title:new_post.title,
            description:new_post.description
        })

    } catch (error) {
        return res.json({message:"Error in creating a post",error:error.message})
    }    
}

//GET ALL OWN POSTS
export const getOwnPosts=async(req,res)=>{
    try {
        const posts= await post_model.find({user:req.user._id}).select("image title description likes comments createdAt").sort({createdAt:-1})
        if(!posts){
            return res.json({message:"User has no posts"})
        }
        return res.json({posts})
    } catch (error) {
        return res.json({message:"Unable to retrieve your posts",error:error.message})
    }
}

// GET ALL POSTS OF ONE PARTICULAR USER
export const getAllPostsofSingleUser=async(req,res)=>{
    try {
        const id=req.params.id
        if(!id){
            return res.json({message:"id is required"})
        }
        const user_followers=await account_model.findById(id).select("followers")
        let flag=false
        for(let i of user_followers.followers){
            if(i.user.toSting()===req.user._id){
                flag=true
            }
        }
        if(flag===false){
            return res.json({message:"You do not have access to this users posts"})
        }
        const posts= await post_model.find({user:req.user._id}).select("image title description likes comments createdAt").sort({createdAt:-1})
        if(!posts){
            return res.json({message:"User has no posts"})
        }
        return res.json({posts})
    } catch (error) {
        return res.json({message:"Cannot Retrieve all posts of single user",error:error.message})
    }
}

//GET ALL POSTS
export const getAllPosts=async(req,res)=>{
    try {
        // Giving access to all the posts the user of users he follows
        const user_following= await account_model.findById(req.user._id).select("following")
        const posts=await post_model.find({
            user:{$ne:req.user._id,
                $in:user_following.following
            }
            }).select("image title description createdAt").sort({createdAt:-1})
            
        if(!posts){
            return res.json({message:"No Posts Available"})
        }
        return res.json({message:"Post Retrieval Succcessful",
            posts
        })
    } catch (error) {
        return res.json({message:"Unable to retrieve all posts",error:error.message})
    }
}

//GET SINGLE POST
export const getSinglePost=async(req,res)=>{
    try {
        const id=req.params.id
        const post= await post_model.findById(id)
        if(!post){
            return res.json({message:"Invalid id"})
        }
        const account=await account_model.findById(post.user.toString()).select("followers")
        let flag=false
        for(let i of account.followers){
            if(i.user.toString()===req.user._id){
                flag=true
            }
        }
        if(flag===false){
            return res.json({message:"You do not have access to this post"})
        }
        return res.json({
            image:post.image,
            title:post.title,
            description:post.description,
            likes:post.likes, 
            comments:post.comments, 
            createdAt:post.createdAt
        })
    } catch (error) {
        return res.json({message:"Unable to get the post",error})
    }
}

//UPDATE POST
export const updatePost=async(req,res)=>{
    try {
        const id=req.params.id
        const {title,description}=req.body
        if(!id){
            return res.json({message:"Id required"})
        }
        const post= await post_model.findById(id)
        if(!post){
            return res.json({message:"Invalid Id"})
        }
        if(post.user.toString()!== req.user._id){
            return res.json({message:"No Access to update this post"})
        }
        if(title)
            post.title=title
        if(description)
            post.description=description
        if(!title && !description){
            return res.json({message:"No Fields to update"})
        }
        await post.save()
        return res.json({message:"Post Successfully Updated"})
    } catch (error) {
        return res.json({message:"Unable to edit the post",error:error.message})
    }
}

//DELETE POST
export const deletePost=async(req,res)=>{
    try {
        const id=req.params.id
        if(!id){
            return res.json({message:"Id required"})
        }
        const post=await post_model.findById(id)
        if(!post){
            return res.json({message:"Invalid Id"})
        }
        if(req.user._id!== post.user.toString()){
            return res.json({message:"No Access to delete this post"})
        }
        const deleted_cloudinary=await cloudinary.uploader.destroy(post.imageCloudinaryId,(error,result)=>{
            if(error){
                return res.json({message:"Unable to delete the image from cloudinary",error})
            }
        })
        const deleted_image= await post_model.findByIdAndDelete(id)
        return res.json({message:"Post Successfully Deleted"})
    } catch (error) {
        return res.json({message:"Unable to delete the post",error:error.message})
    }
}