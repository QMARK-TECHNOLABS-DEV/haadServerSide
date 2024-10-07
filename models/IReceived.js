const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const IReceivedSchema = new Schema({
    date: { type: Date },
    party: { type: Schema.Types.ObjectId, ref: 'Party' },
    amount: { type: Number },
    description: { type: String },
    costCode: { type: Schema.Types.ObjectId, ref: 'CostCode' },
    category: { type: Schema.Types.ObjectId , ref: 'Category' },
    
    files: [{
        location: { type: String },
        name: { type: String },
    }],

}, { timestamps: true });

const IReceived = mongoose.model('IReceived', IReceivedSchema);

module.exports = { IReceived };

