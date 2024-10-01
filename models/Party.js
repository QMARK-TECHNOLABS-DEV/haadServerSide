const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const PartySchema = new Schema({

    name: { type: String, trim: true , required: true},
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

    image: {
        location: { type: String },
        name: { type: String },
    },

}, { timestamps: true })

const Party = mongoose.model('Party', PartySchema);

module.exports = { Party }