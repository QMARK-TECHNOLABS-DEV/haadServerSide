const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const QuotationSchema = new Schema({
    from: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, trim: true },

    number: {
        prefix: { type: String, trim: true },
        startNum: { type: Number },
    },

    date: { type: Date },

    party: {
        type: Schema.Types.ObjectId,
        ref: 'Party'
    },

    extraCharges: { type: Number },
    discount: { type: Number },

    terms: { type: String, trim: true },
    bankAccount: { type: Schema.Types.ObjectId, ref: 'BankAccount' },

    sections: [{ type: Schema.Types.ObjectId, ref: 'Section' }],

    items: [{ type: Schema.Types.ObjectId, ref: 'Item' }],


}, { timestamps: true })

const Quotation = mongoose.model('Quotation', QuotationSchema);

module.exports = { Quotation };