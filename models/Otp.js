const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema({
    phone: { type: Number , trim:true},
    otp: { type: String, trim:true },
    createdAt: { type: Date, default: Date.now, expires: '3m' },
})

const OtpModel = mongoose.model('Otp', otpSchema);

module.exports = OtpModel;