const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const MaterialTransferSchema = new Schema({
    type:{type:String, default:"material-transfer", immutable: true},

    date: { type: Date },
    toProject: { type: Schema.Types.ObjectId, ref: 'Project' },

    materials: [
        {
            material: { type: Schema.Types.ObjectId, ref: 'Material' },
            quantity: { type: Number },
            unitRate: { type: Number },
            gst: { type: Number },
            discount: { type: Number },
        }
    ],

    amount: { type: Number },
    note:{type: String},
    refNum: { type: String },

    files: [{
        location: { type: String },
        name: { type: String },
    }],

    isApproved:{type:Boolean, default:false},

    entryBy: { type: Schema.Types.ObjectId, ref: 'Party' },
    project: { type: Schema.Types.ObjectId, ref: 'Project' },

}, { timestamps: true });

const MaterialTransfer = mongoose.model('MaterialTransfer', MaterialTransferSchema);

module.exports = { MaterialTransfer };

