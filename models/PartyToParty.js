const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const PartyToPartySchema = new Schema({
    date: { type: Date },
    fromParty: { type: Schema.Types.ObjectId, ref: 'Party' },
    toParty: { type: Schema.Types.ObjectId, ref: 'Party' },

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

    isApproved: { type: Boolean, default: false }

}, { timestamps: true });

const PartyToParty = mongoose.model('PartyToParty', PartyToPartySchema);

module.exports = { PartyToParty };

