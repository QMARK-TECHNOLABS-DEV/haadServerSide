const sendResponse = require("../utils/response")

const userChecker = (req, res, next) => {
    if (['super', 'party']?.includes(req?.user?.role)) {
        next()
    } else {
        return sendResponse(res, 200, false, "Unauthorized", null, {
            "statusCode": 401,
            "code": "UNAUTHORISED",
            "details": "Unauthorized."
        })
    }
}

module.exports = { userChecker };