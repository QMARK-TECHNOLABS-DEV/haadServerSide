const jwt = require("jsonwebtoken");
const sendResponse = require("../utils/response")


const authMiddleware = async (req, res, next) => {

    const authHeader = req?.headers?.authorization || req?.headers?.Authorization;
    if (!authHeader?.startsWith('Bearer ')){
        return sendResponse(res, 200, false, "Unauthorized", null, {
            "statusCode": 401,
            "code": "UNAUTHORISED",
            "details": "Unauthorized."
        })

    }
    const acccessToken = authHeader.split(' ')[1];

    jwt.verify(acccessToken, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
        if (err) {
            return sendResponse(res, 200, false, "Unauthorized", null, {
                "statusCode": 401,
                "code": "UNAUTHORISED",
                "details": "Unauthorized."
            })

        } else {
            req.user = user;
            next();
        }
    })

};

module.exports = {authMiddleware};