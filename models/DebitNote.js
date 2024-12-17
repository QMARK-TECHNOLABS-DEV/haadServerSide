const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const DebitNoteSchema = new Schema({
    type:{type:String, default:"debit-note", immutable: true},

    date: { type: Date },
    party: { type: Schema.Types.ObjectId, ref: 'Party' },
    items: [{ type: Schema.Types.ObjectId, ref: 'Item' }],
    subtotal: { type: Number },
    gst: { type: Number },

    amount: { type: Number },
    note: { type: String },
    refNum: { type: String },

    files: [{
        location: { type: String },
        name: { type: String },
    }],

    entryBy: { type: Schema.Types.ObjectId, ref: 'Party' },
    project: { type: Schema.Types.ObjectId, ref: 'Project' },

    isApproved: { type: Boolean, default: false }

}, { timestamps: true });

const DebitNote = mongoose.model('DebitNote', DebitNoteSchema);

module.exports = { DebitNote };

