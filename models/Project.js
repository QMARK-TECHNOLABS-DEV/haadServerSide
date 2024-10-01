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

    status:{type:String, enum:['ongoing', 'pending']}

}, { timestamps: true });

const Project = mongoose.model('Project', ProjectSchema);

module.exports = { Project };