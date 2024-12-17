const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const PartyPaymentSchema = new Schema({
    type:{type:String, default:"party-payment", immutable: true},

    date: { type: Date },
    party: { type: Schema.Types.ObjectId, ref: 'Party' },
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

const PartyPayment = mongoose.model('PartyPayment', PartyPaymentSchema);

module.exports = { PartyPayment };

