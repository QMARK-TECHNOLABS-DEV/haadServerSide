const { firebaseController } = require("./FirebaseController");
const sendResponse = require("../utils/response")

const commonCtrl = {};

commonCtrl.UploadFile = async (req, res) => {
    try {
        const file = req.file;
        const { filePath } = req.query;

        let path = process.env.UPLOAD_FOLDER_PATH

        if (filePath?.trim()) {
            path = filePath
        }

        const { publicUrl, fileName } = await firebaseController.uploadFileToFirebase(file, path)

        if (typeof publicUrl !== 'string') {
            return sendResponse(res, 200, false, "Unable to upload file", null, {
                "statusCode": 500,
                "code": "INTERNAL_SERVER_ERROR",
                "details": "An unexpected error occurred. Please try again later."
            })
        }

        sendResponse(res, 200, true, "success", { location: publicUrl, name: fileName }, null)

    } catch (error) {
        console.log(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

commonCtrl.deleteFile = async (req, res) => {
    try {
        const { filename } = req.body;

        if (!filename?.trim()) {
            return sendResponse(res, 200, false, "Invalid filename", null, {
                "statusCode": 400,
                "code": "BAD_REQUEST",
                "details": "Invalid filename."
            })
        }

        await firebaseController.deleteFileFromFirebase(filename)

        sendResponse(res, 200, true, "success", null, null)
    } catch (error) {
        console.log(error)
        return sendResponse(res, 500, false, "Internal Server Error", null, {
            "statusCode": 500,
            "code": "INTERNAL_SERVER_ERROR",
            "details": "An unexpected error occurred. Please try again later."
        })
    }
}

module.exports = { commonCtrl }