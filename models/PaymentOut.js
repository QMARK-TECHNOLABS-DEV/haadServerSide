const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const PaymentOutSchema = new Schema({
    type:{type:String, default:"payment-out", immutable: true},

    date: { type: Date },
    party: { type: Schema.Types.ObjectId, ref: 'Party' },
    amount: { type: Number },
    description: { type: String },
    payMode: { type: String , enum:['cash', 'bank transfer', 'cheque']},
    costCode: { type: Schema.Types.ObjectId, ref: 'CostCode' },
    category: { type: Schema.Types.ObjectId , ref: 'Category' },

    files: [{
        location: { type: String },
        name: { type: String },
    }],

    entryBy: { type: Schema.Types.ObjectId, ref: 'Party' },
    project: { type: Schema.Types.ObjectId, ref: 'Project' },

    isApproved:{type:Boolean, default:false}

}, { timestamps: true });

const PaymentOut = mongoose.model('PaymentOut', PaymentOutSchema);

module.exports = { PaymentOut };

