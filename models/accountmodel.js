import mongoose from "mongoose"

const account_Schema=new mongoose.Schema({
    email:{
        type:String,
        required:true,
        unique:true
    },
    username:{
        type:String,
        required:true,
        unique:true
    },
    password:{
        type:String,
        required:true,
    },
    otp:{
        type:String
    },
    otpExpiry:{
        type:Date
    },
    isVerified:{
        type:Boolean,
        default:false
    },
    changePasswordExpiry:{
        type:Date
    },
    followers:[{
        user:{
            type: mongoose.Schema.Types.ObjectId,
            ref:"user_accounts"
        }
    }],
    following:[{
        user:{
            type: mongoose.Schema.Types.ObjectId,
            ref:"user_accounts"
        }
    }]
},{
    timestamps:true
})

const account_model=mongoose.model("user_accounts",account_Schema)
export default account_model 