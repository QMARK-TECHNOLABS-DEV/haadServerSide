const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const sectionSchema = new Schema({
    name: { type: String },
    children: [{ type: Schema.Types.ObjectId, ref: 'Section' }],
    items: [{ type: Schema.Types.ObjectId, ref: 'Item' }],

}, { timestamps: true })

const Section = mongoose.model('Section', sectionSchema)

module.exports = { Section }