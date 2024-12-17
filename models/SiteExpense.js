const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const SiteExpenseSchema = new Schema({
    type:{type:String, default:"site-expense", immutable: true},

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

const SiteExpense = mongoose.model('SiteExpense', SiteExpenseSchema);

module.exports = { SiteExpense };

