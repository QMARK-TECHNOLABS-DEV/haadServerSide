const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const BankSchema = new Schema({
    bankName: { type: String , trim: true},
    bankAddress: { type: String , trim: true},
    accHolder: { type: String , trim: true},
    accNum: { type: String , trim: true},
    ifsc: { type: String , trim: true},
    ibanNum: { type: String , trim: true},
    upiId: { type: String , trim: true},

}, { timestamps: true })

const Bank = mongoose.model('Bank', BankSchema);

module.exports = { Bank };