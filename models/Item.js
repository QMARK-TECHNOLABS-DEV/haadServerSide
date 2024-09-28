const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ItemSchema = new Schema({
    name: { type: String , trim: true, required: true},
    itemCode: { type: String , trim: true},
    quantity: { type: Number },
    unit: { type: String , trim: true},
    rate: { type: Number },
    gst: { type: Number },
    amount: { type: Number },

    description: { type: String , trim: true},
    taxCode: { type: String , trim: true},
    costCode: { type: Schema.Types.ObjectId, ref:'CostCode'},
   

}, { timestamps: true })

const Item = mongoose.model('Item', ItemSchema);

module.exports = { Item };