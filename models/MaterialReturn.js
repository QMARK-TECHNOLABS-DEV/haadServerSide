const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const MaterialReturnSchema = new Schema({
    type:{type:String, default:"material-return", immutable: true},

    date: { type: Date },
    party: { type: Schema.Types.ObjectId, ref: 'Party' },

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

const MaterialReturn = mongoose.model('MaterialReturn', MaterialReturnSchema);

module.exports = { MaterialReturn };

