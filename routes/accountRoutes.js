import express from "express"
import { changePassword, login, register, requestPassChange, verifyEmail } from "../controller/accountController.js"
import { verifyToken } from "../middleware/authmiddleware.js"

const router=express.Router()

router.post("/register",register)
router.post("/verifyEmail",verifyEmail)
router.post("/login",login)
router.post("/requestPasswordChange",requestPassChange)
// router.get("/changePassword/:token",changePassForm)
router.post("/changePassword/:token",changePassword)


export default router