const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const MaterialEntrySchema = new Schema({
    type:{type:String, enum:['received', 'used']},
    date: { type: Date },
    party: { type: Schema.Types.ObjectId, ref: 'Party' },
    materials: [
        {
            material: { type: Schema.Types.ObjectId, ref: 'Material' },
            quantity: { type: Number },
        }
    ],
    notes: { type: String },
    challanNum: { type: Number },

    entryBy: { type: Schema.Types.ObjectId, ref: 'Party' },
    project: { type: Schema.Types.ObjectId, ref: 'Project' },

    files: [{
        location: { type: String },
        name: { type: String },
    }],
    
}, { timestamps: true });

const MaterialEntry = mongoose.model('MaterialEntry', MaterialEntrySchema);

module.exports = { MaterialEntry };

