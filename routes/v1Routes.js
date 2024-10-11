const { authMiddleware } = require("../middlewares/authMiddleware")
const { userChecker } = require("../middlewares/userChecker");
const { authRouter } = require("./v1/auth");
const { libRouter } = require("./v1/library");
const { quoteRouter } = require("./v1/quotations");
const { uploadsRouter } = require("./v1/uploads");
const { userRouter } = require("./v1/users");
const { partyRouter } = require("./v1/party");
const { projectRouter } = require("./v1/projects");
const { dataRouter } = require("./v1/data");
const { txnRouter } = require("./v1/transactions");
const { notifyRouter } = require("./v1/notifications");

const v1Router = require("express").Router();

v1Router.use('/auth', authRouter)
v1Router.use('/data', dataRouter)

v1Router.use(authMiddleware)
v1Router.use(userChecker)

v1Router.use('/library', libRouter)
v1Router.use('/party', partyRouter)
v1Router.use('/projects', projectRouter)
v1Router.use('/quotations', quoteRouter)
v1Router.use('/uploads', uploadsRouter)
v1Router.use('/users', userRouter)
v1Router.use('/transactions', txnRouter)
v1Router.use('/notifications', notifyRouter)

module.exports = { v1Router }