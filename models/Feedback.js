const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const FeedbackSchema = new Schema({
    content: { type: String , trim: true},

    media: {
        location: { type: String },
        name: { type: String },
    },

}, { timestamps: true })

const Feedback = mongoose.model('Feedback', FeedbackSchema);

module.exports = { Feedback };