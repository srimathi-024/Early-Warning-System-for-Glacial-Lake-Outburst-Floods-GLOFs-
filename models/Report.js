const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  reportName: { type: String, required: true },
  reportType: { type: String, enum: ['Monthly', 'Incident', 'Annual', 'Special'], default: 'Monthly' },
  generatedDate: { type: Date, default: Date.now },
  generatedBy: { type: String, default: 'System' },
  period: { type: String },
  summary: { type: String, required: true },
  lakesMonitored: { type: Number, default: 0 },
  alertsRaised: { type: Number, default: 0 },
  incidentsResolved: { type: Number, default: 0 },
  status: { type: String, enum: ['Draft', 'Published', 'Archived'], default: 'Published' }
}, { timestamps: true });

module.exports = mongoose.model('Report', reportSchema);
