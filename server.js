const express = require("express");
const { connectDB } = require("./db");
const cookieParser = require("cookie-parser");
const { authRouter } = require("./routes/v1/auth");
const { v1Router } = require("./routes/v1Routes");
require('dotenv').config();
const app = express();

const PORT = process.env.PORT || 8800;

connectDB();

app.use(cookieParser())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use("/api/v1", v1Router)

app.use("*", (req, res) => res.sendStatus(404))

app.listen(PORT, () => {
    console.log("Server Running  on port :", PORT)
})