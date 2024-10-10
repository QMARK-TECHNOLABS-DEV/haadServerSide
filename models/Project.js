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
        },
    ],

    parties: [
        {
            party: {
                type: Schema.Types.ObjectId,
                ref: 'Party'
            },

            isActive: { type: Boolean, default: true }
        }
    ],

    files: [{
        location: { type: String },
        name: { type: String },
    }],

    status: { type: String, enum: ['not started', 'ongoing', 'completed'] }

}, { timestamps: true });

const Project = mongoose.model('Project', ProjectSchema);

module.exports = { Project };