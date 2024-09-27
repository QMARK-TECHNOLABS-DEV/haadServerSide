const { authRouter } = require("./v1/auth");
const { uploadsRouter } = require("./v1/uploads");

const v1Router = require("express").Router();

v1Router.use('/auth', authRouter)
v1Router.use('/uploads', uploadsRouter)

module.exports = {v1Router}