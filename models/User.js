const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const userSchema = new Schema({
    name: { type: String, trim: true },
    profession: { type: String, trim: true },

    phone: { type: String, required: true, unique: true, trim: true },
    password: { type: String, trim: true },

    image: {
        location: { type: String },
        name: { type: String },
    },

    role: { type: String, enum: ['super', 'party'], default: 'party' },
    isBlocked: { type: Boolean, default: false },

    company: { type: Schema.Types.ObjectId, ref: 'Company', default: null },

    fcmTokens: { type: [String], default: [] },

}, { timestamps: true })

const User = mongoose.model('User', userSchema);

module.exports = { User };