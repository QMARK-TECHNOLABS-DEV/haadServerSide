const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const InvoiceSchema = new Schema({
    type:{type:String, default:"invoice", immutable: true},
   
    date: { type: Date },
    party: { type: Schema.Types.ObjectId, ref: 'Party' },
    prefix:{type: String},
    number:{type:Number},
    dueDate:{type:Date},
    note:{type: String},
    items:[{ type: Schema.Types.ObjectId, ref: 'Item'}],
    deduction:{ type: Schema.Types.ObjectId, ref: 'DeductionItem'},
    amount: { type: Number },

    files: [{
        location: { type: String },
        name: { type: String },
    }],

    entryBy: { type: Schema.Types.ObjectId, ref: 'Party' },
    project: { type: Schema.Types.ObjectId, ref: 'Project' },

    isApproved: { type: Boolean, default: false },

}, { timestamps: true });

const Invoice = mongoose.model('Invoice', InvoiceSchema);

module.exports = { Invoice };

