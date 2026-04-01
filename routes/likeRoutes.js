import express from "express"
import { verifyToken } from "../middleware/authmiddleware.js"
import { getLikesOfPost, likeUnlike } from "../controller/likeController.js"

const router=express.Router()

router.post("/likePost/:id",verifyToken,likeUnlike)
router.get("/getLikesofPost/:id",verifyToken,getLikesOfPost)

export default router