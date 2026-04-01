import express from "express"
import { verifyToken } from "../middleware/authmiddleware.js"
import { addComment, deleteComment, getComments } from "../controller/commentsController.js"

const router=express.Router()

router.post("/:id/comment", verifyToken, addComment)
router.get("/:id/comment", verifyToken, getComments)
router.delete("/:id/comment", verifyToken, deleteComment)

export default router