const { authCtrl } = require("../../controllers/AuthController");

const authRouter = require("express").Router();



authRouter.post('/signup/send-otp', authCtrl.sendOtpToSignUp)
authRouter.post('/signup/verify-otp', authCtrl.verifyOtpToSignUp)
authRouter.post('/signup/set-password', authCtrl.setPassword)
authRouter.post('/login', authCtrl.login)
authRouter.post('/regenerate', authCtrl.regenerateTokens)
authRouter.get('/logout', authCtrl.logout)

// remove the below route after development
authRouter.post('/super-admin', authCtrl.createSuperAdmin)

module.exports = {authRouter}