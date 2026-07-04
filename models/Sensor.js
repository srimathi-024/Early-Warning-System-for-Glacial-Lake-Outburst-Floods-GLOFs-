const mongoose = require('mongoose');

const sensorSchema = new mongoose.Schema({
  sensorId: { type: String, required: true, unique: true },
  lakeName: { type: String, required: true },
  lakeRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Lake' },
  type: { type: String, enum: ['Water Level', 'Temperature', 'Rainfall', 'Seismic'], default: 'Water Level' },
  battery: { type: Number, min: 0, max: 100, default: 100 },
  status: { type: String, enum: ['Online', 'Offline', 'Degraded'], default: 'Online' },
  lastReading: { type: Number, default: 0 },
  readingTime: { type: Date, default: Date.now },
  location: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Sensor', sensorSchema);
