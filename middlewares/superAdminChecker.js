const sendResponse = require("../utils/response")

const superAdminChecker = async(req,res,next)=>{
    if(req?.user?.role === "super"){
        next()
    }else{
        return sendResponse(res, 200, false, "Unauthorized", null, {
            "statusCode": 401,
            "code": "UNAUTHORISED",
            "details": "Unauthorized."
        })
    }
}

module.exports = {superAdminChecker};