const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const CostCodeSchema = new Schema({
    name: { type: String, required: true, unique: true, trim: true },
    parent: { type: Schema.Types.ObjectId, ref: 'CostCode', default: null },

}, { timestamps: true })

const CostCode = mongoose.model('CostCode', CostCodeSchema);

module.exports = { CostCode };