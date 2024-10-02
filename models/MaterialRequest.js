const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const MaterialRequestSchema = new Schema({
    invoicePrefix: { type: String },
    invoiceNumber: { type: Number },
    date: { type: Date },
    materials: [
        {
            material: { type: Schema.Types.ObjectId, ref: 'Material' },
            quantity: { type: Number },
            status: { type: String, enum: ['requested', 'ordered', 'rejected'] }
        }
    ],
    entryBy: { type: Schema.Types.ObjectId, ref: 'Party' },
    project: { type: Schema.Types.ObjectId, ref: 'Project' },
    notes: { type: String },

    files: [{
        location: { type: String },
        name: { type: String },
    }],

}, { timestamps: true });

const MaterialRequest = mongoose.model('MaterialRequest', MaterialRequestSchema);

module.exports = { MaterialRequest };

