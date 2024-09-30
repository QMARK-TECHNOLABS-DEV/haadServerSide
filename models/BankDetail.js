const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const BankDetailSchema = new Schema({
    accHolder: { type: String , trim: true},
    accNum: { type: String , trim: true, required: true},
    ifsc: { type: String , trim: true},
    bankName: { type: String , trim: true},
    bankAddress: { type: String , trim: true},
    ibanNum: { type: String , trim: true},
    upiId: { type: String , trim: true},

}, { timestamps: true })

const BankDetail = mongoose.model('BankDetail', BankDetailSchema);

module.exports = { BankDetail };