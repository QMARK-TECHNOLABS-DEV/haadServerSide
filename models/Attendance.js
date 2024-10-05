const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const AttendanceSchema = new Schema({
    project: { type: Schema.Types.ObjectId, ref: 'Project' },
    party: { type: Schema.Types.ObjectId, ref: 'Party' },
    workForce: { type: Schema.Types.ObjectId, ref: 'WorkForce' },

    date: { type: String },
    count: { type: Number, default: null },
    isAbsent: { type: Boolean, default: false },
    shifts: { type: Number, default: 1 },
    
    dailyWage: { type: Number },
    isActive: { type: Boolean, default: true },

    overtimeHours: { type: Number },
    overtimeRatePerHour: { type: Number },

    latefineHours: { type: Number },
    latefineRatePerHour: { type: Number },

    allowance: { type: Number },
    allowanceReason: { type: String },

    deduction: { type: Number },
    deductionReason: { type: String },

    note: { type: String },
    file: {
        location: { type: String },
        name: { type: String },
    }

}, { timestamps: true })

const Attendance = mongoose.model('Attendance', AttendanceSchema);

module.exports = { Attendance };