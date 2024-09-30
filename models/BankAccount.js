const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const BankAccountSchema = new Schema({
    company: { type: Schema.Types.ObjectId, ref: 'Company' },
    holder: { type: String, trim: true },
    number: { type: String, trim: true, required: true },
    ifsc: { type: String, trim: true },
    bankName: { type: String, trim: true },
    bankAddress: { type: String, trim: true },
    ibanNum: { type: String, trim: true },
    upiId: { type: String, trim: true },

}, { timestamps: true })

const BankAccount = mongoose.model('BankAccount', BankAccountSchema);

module.exports = { BankAccount };