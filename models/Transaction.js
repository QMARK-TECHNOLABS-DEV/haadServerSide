const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const TransactionSchema = new Schema({
    type: { type: String, enum:['payment in', 'payment out'] },
    date: { type: Date },
    party: { type: Schema.Types.ObjectId, ref: 'Party' },
    amount: { type: Number },
    description: { type: String },
    payMode: { type: String , enum:['cash', 'bank transfer', 'cheque']},
    costCode: { type: Schema.Types.ObjectId, ref: 'CostCode' },
    category: { type: String },

    files: [{
        location: { type: String },
        name: { type: String },
    }],

    isApproved:{type:Boolean, default:false}

}, { timestamps: true });

const Transaction = mongoose.model('Transaction', TransactionSchema);

module.exports = { Transaction };

