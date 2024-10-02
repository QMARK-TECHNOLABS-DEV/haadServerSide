const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const UsedMaterialSchema = new Schema({
    entryBy: { type: Schema.Types.ObjectId, ref: 'Party' },
    date: { type: Date },
    project: { type: Schema.Types.ObjectId, ref: 'Project' },
    material: { type: Schema.Types.ObjectId, ref: 'Material' },
    quantity: { type: Number },

    notes: { type: String },
    
    files: [{
        location: { type: String },
        name: { type: String },
    }],

}, { timestamps: true });

const UsedMaterial = mongoose.model('UsedMaterial', UsedMaterialSchema);

module.exports = { UsedMaterial };

