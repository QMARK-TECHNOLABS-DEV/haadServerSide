const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const PurchasedMaterialSchema = new Schema({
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

    extraCharge:{type:Number},
    discount:{type:Number},

    paymentOut : {type:Number},

    payMode:{ type: String },

    bankAccount:{type:Schema.Types.ObjectId, ref:'BankAccount'},

    costCode:{type:Schema.Types.ObjectId, ref:'CostCode'},

    note: { type: String },

    refNum: { type: String },

    entryBy: { type: Schema.Types.ObjectId, ref: 'Party' },
    project: { type: Schema.Types.ObjectId, ref: 'Project' },

    files: [{
        location: { type: String },
        name: { type: String },
    }],
    
}, { timestamps: true });

const PurchasedMaterial = mongoose.model('PurchasedMaterial', PurchasedMaterialSchema);

module.exports = { PurchasedMaterial };

