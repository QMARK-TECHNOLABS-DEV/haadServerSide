const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const OtherExpenseSchema = new Schema({
    type:{type:String, default:"other-expense", immutable: true},

    date: { type: Date },
    party: { type: Schema.Types.ObjectId, ref: 'Party' },
    quantity: { type: Number },
    unit: { type: String },
    rate: { type: Number },
    subtotal: { type: Number },
    extraCharge: { type: Number },
    discount: { type: Number },
    gst: { type: Number },
    amount: { type: Number },
    costCode: { type: Schema.Types.ObjectId, ref: 'CostCode' },
    note:{type: String},

    files: [{
        location: { type: String },
        name: { type: String },
    }],

    entryBy: { type: Schema.Types.ObjectId, ref: 'Party' },
    project: { type: Schema.Types.ObjectId, ref: 'Project' },

    isApproved:{type:Boolean, default:false}

}, { timestamps: true });

const OtherExpense = mongoose.model('OtherExpense', OtherExpenseSchema);

module.exports = { OtherExpense };

