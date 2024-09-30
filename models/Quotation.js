const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const QuotationSchema = new Schema({
    from:{type: Schema.Types.ObjectId, ref:'User', required:true},
    name: { type: String , trim: true},

    number: {
        prefix: { type: String , trim: true},
        startNum: { type: Number },
    },

    date: { type: Date },

    party:{
        name: { type: String , trim: true},
        mobile: { type: String , trim: true},
        type: { type: String , trim: true},
    },

    extraCharges:{type:Number},
    discount:{type:Number},

    terms: { type: String , trim: true},
    bankDetail: { type: Schema.Types.ObjectId , ref:'BankDetail'},

    sections: [{ type: Schema.Types.ObjectId, ref: 'Section' }],

    items:[{type:Schema.Types.ObjectId , ref:'Item'}],

   
}, { timestamps: true })

const Quotation = mongoose.model('Quotation', QuotationSchema);

module.exports = { Quotation };