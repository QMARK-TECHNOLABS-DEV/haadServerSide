const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const userSchema = new Schema({
    name: { type: String },
    title: { type: String },

    phone: { type: String, required: true, unique: true, trim: true },
    password: { type: String },

    image: {
        location: { type: String },
        name: { type: String },
    },

    role: { type: String, enum: ['super', 'admin', 'employee'] },
    isBlocked: { type: Boolean, default: false },

}, { timestamps: true })

const User = mongoose.model('User', userSchema);

module.exports = { User };