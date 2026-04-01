import express from "express"
import { verifyToken } from "../middleware/authmiddleware.js"
import { follow, followers, following } from "../controller/followersController.js"

const router=express.Router()

router.post("/:id/follow",verifyToken,follow)
router.get("/followers",verifyToken,followers)
router.get("/following",verifyToken,following)

export default router