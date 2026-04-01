import mongoose from "mongoose"
import account_model from "./accountmodel.js"

const post_schema= new mongoose.Schema({
    image:{
        type:String,
        required:true,
    },
    imageCloudinaryId:{
        type:String,
        required:true,
        unique:true
    },
    title:{
        type:String,
        required:true,
    },
    description:{
        type:String,
        default:"No description is given"
    },
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user_accounts",
        required:true 
    },
    comments:[{
        user:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"user_accounts"
        },
        text:{
            type:String
        }
    }],
    likes:[{
        user:{
            type:mongoose.Schema.Types.ObjectId,
            ref:account_model
        }
    }]
    
},{
    timestamps:true
})

export const post_model= mongoose.model("Social-Media-Api-Posts",post_schema)