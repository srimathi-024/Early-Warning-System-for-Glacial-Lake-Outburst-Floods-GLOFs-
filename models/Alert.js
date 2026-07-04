const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  title: { type: String, required: true },
  severity: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], required: true },
  message: { type: String, required: true },
  lakeName: { type: String },
  lakeRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Lake' },
  date: { type: Date, default: Date.now },
  status: { type: String, enum: ['Active', 'Resolved', 'Acknowledged'], default: 'Active' },
  resolvedAt: { type: Date },
  acknowledgedBy: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Alert', alertSchema);
