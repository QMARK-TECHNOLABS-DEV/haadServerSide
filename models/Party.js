const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const PartySchema = new Schema({

    name: { type: String, trim: true },
    phone: { type: String, trim: true },
    type: {
        type: String,
        enum: ['client', 'staff', 'labour', 'investor',
            'material supplier', 'labour contractor', 'equipment supplier',
            'sub contractor']
    },
    role: { type: String, enum: ['super', 'admin', 'manager', 'employee'] },

    identity : {type: Schema.Types.ObjectId, ref:'Identity'},
    bankAccount : {type: Schema.Types.ObjectId, ref:'BankAccount'},
    gst : {type: Schema.Types.ObjectId, ref:'GST'},

}, { timestamps: true })

const Party = mongoose.model('Party', PartySchema);

module.exports = { Party }