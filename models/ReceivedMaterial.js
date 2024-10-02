const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ReceivedMaterialSchema = new Schema({
    date: { type: Date },
    party: { type: Schema.Types.ObjectId, ref: 'Party' },
    challanNum: { type: Number },
    materials: [
        {
            material: { type: Schema.Types.ObjectId, ref: 'Material' },
            quantity: { type: Number },
        }
    ],
    notes: { type: String },

    entryBy: { type: Schema.Types.ObjectId, ref: 'Party' },
    project: { type: Schema.Types.ObjectId, ref: 'Project' },

    files: [{
        location: { type: String },
        name: { type: String },
    }],
    
}, { timestamps: true });

const ReceivedMaterial = mongoose.model('ReceivedMaterial', ReceivedMaterialSchema);

module.exports = { ReceivedMaterial };

