const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const PartyToPartySchema = new Schema({
    type:{type:String, default:"party-to-party", immutable: true},

    date: { type: Date },
    from: { type: Schema.Types.ObjectId, ref: 'Party' },
    to: { type: Schema.Types.ObjectId, ref: 'Party' },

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

