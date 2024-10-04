const { commonCtrl } = require("../../controllers/CommonController");
const multer = require("multer")
const upload = multer()

const uploadsRouter = require("express").Router();

uploadsRouter.post('', upload.single('file'),  commonCtrl.UploadFile)
uploadsRouter.delete('', commonCtrl.deleteFile)

module.exports = {uploadsRouter}