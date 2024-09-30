const multer = require('multer');
const { userCtrl } = require('../../controllers/UserController');

const userRouter = require('express').Router();

const upload = multer();

userRouter.put('/profile/:id', upload.single('image'), userCtrl.editProfile)
userRouter.put('/change-password', userCtrl.changePassword)
userRouter.post('/feedbacks', upload.single('media'), userCtrl.postFeedback)

userRouter.post('/company', upload.single('image'), userCtrl.createCompany)
userRouter.get('/company/:id', userCtrl.getACompany)
userRouter.put('/company/:id', upload.single('image'), userCtrl.updateCompany)
userRouter.delete('/company/:id', userCtrl.deleteACompany)

userRouter.post('/bank-detail', userCtrl.createBankDetail)
userRouter.get('/bank-detail/:id', userCtrl.getABankDetail)
userRouter.put('/bank-detail/:id', userCtrl.updateBankDetail)
userRouter.delete('/bank-detail/:id', userCtrl.deleteABankDetail)

module.exports = { userRouter }