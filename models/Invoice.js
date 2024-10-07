const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const InvoiceSchema = new Schema({
   
    party: { type: Schema.Types.ObjectId, ref: 'Party' },
    invoicePrefix:{type: String},
    invoiceNumber:{type:Number},
    invoiceDate: { type: Date },
    dueDate:{type:Date},
    note:{type: String},
    items:[{ type: Schema.Types.ObjectId, ref: 'Item'}],
    deduction:{ type: Schema.Types.ObjectId, ref: 'DeductionItem'},
    amount: { type: Number },

    files: [{
        location: { type: String },
        name: { type: String },
    }],

    isApproved: { type: Boolean, default: false },

}, { timestamps: true });

const Invoice = mongoose.model('Invoice', InvoiceSchema);

module.exports = { Invoice };

