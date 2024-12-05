const sendResponse = require("../utils/response")

const adminChecker = async(req,res,next)=>{
    if(req?.user?.role === "admin"){
        next()
    }else{
        return sendResponse(res, 200, false, "Unauthorized", null, {
            "statusCode": 401,
            "code": "UNAUTHORISED",
            "details": "Unauthorized."
        })
    }
}

module.exports = {adminChecker};