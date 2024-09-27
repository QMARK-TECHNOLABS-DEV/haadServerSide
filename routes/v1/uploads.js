const { commonCtrl } = require("../../controllers/CommonController");
const multer = require("multer")
const upload = multer()

const uploadsRouter = require("express").Router();

uploadsRouter.post('/single', upload.single('file'),  commonCtrl.UploadFile)

module.exports = {uploadsRouter}