const multer = require('multer');
const { userCtrl } = require('../../controllers/UserController');

const userRouter = require('express').Router();

const upload = multer();

userRouter.put('/profile/:id', upload.single('image'), userCtrl.editProfile)
userRouter.put('/change-password', userCtrl.changePassword)
userRouter.post('/feedbacks', upload.single('media'), userCtrl.postFeedback)

module.exports = { userRouter }