const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const IdentitySchema = new Schema({
    aadhaar: { type: String, trim: true },
    esi: { type: String, trim: true },
    uan: { type: String, trim: true },
    pan: { type: String, trim: true },

}, { timestamps: true })

const Identity = mongoose.model('Identity', IdentitySchema);

module.exports = { Identity };