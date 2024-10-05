const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const WorkForceSchema = new Schema({
    type: { type: String, required: true, trim: true },
    shiftSalary: { type: Number},
    costCode: { type: Schema.Types.ObjectId, ref: 'CostCode' },

}, { timestamps: true })

const WorkForce = mongoose.model('WorkForce', WorkForceSchema);

module.exports = { WorkForce };