const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const PaymentInSchema = new Schema({
    type:{type:String, default:"payment-in", immutable: true},
    date: { type: Date },
    party: { type: Schema.Types.ObjectId, ref: 'Party' },
    amount: { type: Number },
    description: { type: String },
    payMode: { type: String , enum:['cash', 'bank transfer', 'cheque']},
    costCode: { type: Schema.Types.ObjectId, ref: 'CostCode' },
    category: { type: Schema.Types.ObjectId, ref: 'Category' },

    files: [{
        location: { type: String },
        name: { type: String },
    }],

    entryBy: { type: Schema.Types.ObjectId, ref: 'Party' },
    project: { type: Schema.Types.ObjectId, ref: 'Project' },

    isApproved:{type:Boolean, default:false}

}, { timestamps: true });

const PaymentIn = mongoose.model('PaymentIn', PaymentInSchema);

module.exports = { PaymentIn };

