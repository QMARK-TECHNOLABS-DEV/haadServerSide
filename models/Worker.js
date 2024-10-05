const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const WorkerSchema = new Schema({
    project: { type: Schema.Types.ObjectId, ref: 'Project' },
    party: { type: Schema.Types.ObjectId, ref: 'Party' },
    workForces: [{ type: Schema.Types.ObjectId, ref: 'WorkForce' }],

}, { timestamps: true })

const Worker = mongoose.model('Worker', WorkerSchema);

module.exports = { Worker };