const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const GSTSchema = new Schema({
    number: { type: String, trim: true },
    businessName: { type: String, trim: true },
    state: { type: String, trim: true },
    billingAddress: { type: String, trim: true },

}, { timestamps: true })

const GST = mongoose.model('GST', GSTSchema);

module.exports = { GST };