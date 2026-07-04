const mongoose = require('mongoose');

const lakeSchema = new mongoose.Schema({
  lakeName: { type: String, required: true, trim: true },
  location: { type: String, required: true },
  coordinates: {
    lat: { type: Number },
    lng: { type: Number }
  },
  waterLevel: { type: Number, required: true, min: 0, max: 100 },
  temperature: { type: Number, required: true },
  rainfall: { type: Number, required: true },
  riskLevel: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Low' },
  area: { type: Number, default: 0 },
  elevation: { type: Number, default: 0 },
  status: { type: String, enum: ['Active', 'Inactive', 'Under Maintenance'], default: 'Active' },
  lastUpdated: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Lake', lakeSchema);
