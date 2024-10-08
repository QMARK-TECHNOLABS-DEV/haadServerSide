const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const IPaidSchema = new Schema({
    date: { type: Date },
    party: { type: Schema.Types.ObjectId, ref: 'Party' },

    payType: { type: String, enum: ["site expense", "party payment"] },
    amount: { type: Number },
    description: { type: String },
    costCode: { type: Schema.Types.ObjectId, ref: 'CostCode' },
    category: { type: Schema.Types.ObjectId, ref: 'Category' },

    files: [{
        location: { type: String },
        name: { type: String },
    }],

    entryBy: { type: Schema.Types.ObjectId, ref: 'Party' },
    project: { type: Schema.Types.ObjectId, ref: 'Project' },

}, { timestamps: true });

const IPaid = mongoose.model('IPaid', IPaidSchema);

module.exports = { IPaid };

