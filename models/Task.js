const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const TaskSchema = new Schema({

    project: { type: Schema.Types.ObjectId, ref: 'Project' },
    name: { type: String, trim: true, required: true },
    startDate: { type: Date },
    endDate: { type: Date },
    progress: { type: Number },
    progressUnit: { type: String , trim: true},
    estimateQty: { type: Number },
    assignee: { type: Schema.Types.ObjectId, ref: 'Party' },
    files: [{
        location: { type: String },
        name: { type: String },
    }],

    status:{type:String, enum:['not started', 'ongoing', 'completed']}

}, { timestamps: true });

const Task = mongoose.model('Task', TaskSchema);

module.exports = { Task };

