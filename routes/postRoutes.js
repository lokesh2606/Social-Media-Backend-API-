import express from "express"
import upload from "../middleware/multerMiddleware.js"
import { verifyToken } from "../middleware/authmiddleware.js"
import { createPost, deletePost, getAllPosts, getAllPostsofSingleUser, getOwnPosts, getSinglePost, updatePost } from "../controller/postController.js"


const router= express.Router()

router.post("/post",verifyToken,upload.single("image"),createPost)
router.get("/user/posts",verifyToken,getOwnPosts)
router.get("/user/:id/posts",verifyToken,getAllPostsofSingleUser)
router.get("/post",verifyToken,getAllPosts)
router.get("/post/:id",verifyToken,getSinglePost)
router.patch("/post/:id",verifyToken,updatePost)
router.delete("/post/:id",verifyToken,deletePost)

export default router