const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ProjectSchema = new Schema({
    site: { type: String, required: true, trim: true },
    address: { type: String, trim: true },
    city: { type: String, trim: true },
    startDate: { type: Date },
    endDate: { type: Date },
    value: { type: Number },

    team: [
        {
            type: Schema.Types.ObjectId,
            ref: 'Party'
        }
    ],

    transactions:[
        {
            type: Schema.Types.ObjectId,
            ref: 'Transaction'
        }
    ],

    usedMaterials:[
        {
            type: Schema.Types.ObjectId,
            ref: 'MaterialUsed'
        }
    ],

    receivedMaterials:[
        {
            type: Schema.Types.ObjectId,
            ref: 'MaterialReceived'
        }
    ],

    materialRequests:[
        {
            type: Schema.Types.ObjectId,
            ref: 'MaterialRequest'
        }
    ],

    tasks:[
        {
            type: Schema.Types.ObjectId,
            ref: 'Task'
        }
    ],

    files: [{
        location: { type: String },
        name: { type: String },
    }],

    status:{type:String, enum:['not started', 'ongoing', 'completed']}

}, { timestamps: true });

const Project = mongoose.model('Project', ProjectSchema);

module.exports = { Project };