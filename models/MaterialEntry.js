const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const MaterialEntrySchema = new Schema({
    material: { type: Schema.Types.ObjectId, ref: 'Material' },
    estimatedQty: { type: Number },
    receivedQty: { type: Number },
    usedQty: { type: Number },
    
}, { timestamps: true });

const MaterialEntry = mongoose.model('MaterialEntry', MaterialEntrySchema);

module.exports = { MaterialEntry };

