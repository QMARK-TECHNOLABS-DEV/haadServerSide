const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const AttendanceSchema = new Schema({
    project: { type: Schema.Types.ObjectId, ref: 'Project' },
    party: { type: Schema.Types.ObjectId, ref: 'Party' },
    workForce: { type: Schema.Types.ObjectId, ref: 'WorkForce' },
    
    date: { type: Date },
    isActive: { type: Boolean, default: true },
    count: { type: Number },
    shifts: { type: Number },
    isAbsent: { type: Boolean, default: false },

    // default dailyWage should be that of workForce but it can be edited
    dailyWage:{type: Number},

    overtimeHours: { type: Number },
    overtimeRatePerHour: { type: Number },

    latefineHours: { type: Number },
    latefineRatePerHour: { type: Number },

    allowance: { type: Number },
    deduction: { type: Number },

    note: { type: String },
    file: {
        location: { type: String },
        name: { type: String },
    }

}, { timestamps: true })

const Attendance = mongoose.model('Attendance', AttendanceSchema);

module.exports = { Attendance };