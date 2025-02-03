const multer = require('multer');
const { userCtrl } = require('../../controllers/UserController');

const userRouter = require('express').Router();

const upload = multer();

userRouter.get('/profile/:id', userCtrl.getProfile)
userRouter.put('/profile/:id', upload.single('image'), userCtrl.editProfile)
userRouter.put('/change-password', userCtrl.changePassword)
userRouter.post('/feedbacks', upload.single('media'), userCtrl.postFeedback)

userRouter.post('/company', upload.single('image'), userCtrl.createCompany)
userRouter.get('/company/:id', userCtrl.getACompany)
userRouter.put('/company/:id', upload.single('image'), userCtrl.updateCompany)
userRouter.delete('/company/:id', userCtrl.deleteACompany)

userRouter.post('/bank-account', userCtrl.createBankAccount)
userRouter.get('/bank-account', userCtrl.getAllBankAccounts)
userRouter.get('/bank-account/:id', userCtrl.getABankAccount)
userRouter.put('/bank-account/:id', userCtrl.updateBankAccount)
userRouter.delete('/bank-account/:id', userCtrl.deleteABankAccount)

module.exports = { userRouter }