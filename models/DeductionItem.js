const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const DeductionItemSchema = new Schema({
    name: { type: String, required: true, trim: true },

}, { timestamps: true })

const DeductionItem = mongoose.model('DeductionItem', DeductionItemSchema);

module.exports = { DeductionItem };