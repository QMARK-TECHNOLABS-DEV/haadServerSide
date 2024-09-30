const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const CompanySchema = new Schema({
    name: { type: String , trim: true, required: true},
    city: { type: String , trim: true},
    address: { type: String , trim: true},
    phone: { type: String , trim: true},
    gstNum: { type: String , trim: true},
    panNum: { type: String , trim: true},

    image: {
        location: { type: String },
        name: { type: String },
    },

}, { timestamps: true })

const Company = mongoose.model('Company', CompanySchema);

module.exports = { Company };