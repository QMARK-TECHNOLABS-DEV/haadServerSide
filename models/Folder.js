const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const FolderSchema = new Schema({
    project: { type: Schema.Types.ObjectId, ref: 'Project' },
    name: { type: String, trim: true },

    files: [{
        location: { type: String },
        name: { type: String },
    }],

}, { timestamps: true })

const Folder = mongoose.model('Folder', FolderSchema);

module.exports = { Folder }