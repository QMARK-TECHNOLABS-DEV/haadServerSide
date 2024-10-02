const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const MaterialSchema = new Schema({
    name: { type: String, trim: true, required: true },
    unit: { type: String },
    gst: { type: Number },
    costCode: { type: Schema.Types.ObjectId, ref: 'CostCode' },

}, { timestamps: true });

const Material = mongoose.model('Material', MaterialSchema);

module.exports = { Material };

