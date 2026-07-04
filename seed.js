require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const Lake = require('./models/Lake');
const Sensor = require('./models/Sensor');
const Alert = require('./models/Alert');
const Report = require('./models/Report');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Promise.all([User.deleteMany(), Lake.deleteMany(), Sensor.deleteMany(), Alert.deleteMany(), Report.deleteMany()]);
    console.log('Cleared existing data');

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@glacioalert.com',
      password: 'Admin@1234',
      role: 'admin'
    });
    console.log('Admin created:', admin.email);

    // Create lakes
    const lakes = await Lake.insertMany([
      { lakeName: 'Imja Lake', location: 'Khumbu, Nepal', coordinates: { lat: 27.9, lng: 86.8 }, waterLevel: 82, temperature: 4.2, rainfall: 120, riskLevel: 'Critical', area: 1.02, elevation: 5010, status: 'Active' },
      { lakeName: 'Tsho Rolpa', location: 'Rolwaling, Nepal', coordinates: { lat: 27.85, lng: 86.48 }, waterLevel: 67, temperature: 3.8, rainfall: 95, riskLevel: 'High', area: 1.65, elevation: 4580, status: 'Active' },
      { lakeName: 'Thorthormi Lake', location: 'Lunana, Bhutan', coordinates: { lat: 28.1, lng: 90.1 }, waterLevel: 54, temperature: 2.5, rainfall: 78, riskLevel: 'Medium', area: 1.12, elevation: 5240, status: 'Active' },
      { lakeName: 'Luggye Tsho', location: 'Lunana, Bhutan', coordinates: { lat: 28.08, lng: 90.05 }, waterLevel: 41, temperature: 1.9, rainfall: 65, riskLevel: 'Medium', area: 0.72, elevation: 5000, status: 'Active' },
      { lakeName: 'Gepang Gath Lake', location: 'Kullu, India', coordinates: { lat: 32.2, lng: 77.5 }, waterLevel: 28, temperature: -1.2, rainfall: 48, riskLevel: 'Low', area: 0.35, elevation: 4850, status: 'Active' },
      { lakeName: 'South Lhonak Lake', location: 'Sikkim, India', coordinates: { lat: 27.8, lng: 88.1 }, waterLevel: 75, temperature: 3.1, rainfall: 110, riskLevel: 'High', area: 0.89, elevation: 5230, status: 'Active' }
    ]);
    console.log('Lakes seeded:', lakes.length);

    // Create sensors
    await Sensor.insertMany([
      { sensorId: 'SNS-001', lakeName: 'Imja Lake', lakeRef: lakes[0]._id, type: 'Water Level', battery: 78, status: 'Online', lastReading: 82.1, location: 'North shore' },
      { sensorId: 'SNS-002', lakeName: 'Tsho Rolpa', lakeRef: lakes[1]._id, type: 'Temperature', battery: 45, status: 'Degraded', lastReading: 3.8, location: 'Central buoy' },
      { sensorId: 'SNS-003', lakeName: 'Thorthormi Lake', lakeRef: lakes[2]._id, type: 'Rainfall', battery: 90, status: 'Online', lastReading: 78.3, location: 'East ridge' },
      { sensorId: 'SNS-004', lakeName: 'Luggye Tsho', lakeRef: lakes[3]._id, type: 'Water Level', battery: 62, status: 'Online', lastReading: 41.5, location: 'Outlet moraine' },
      { sensorId: 'SNS-005', lakeName: 'Gepang Gath Lake', lakeRef: lakes[4]._id, type: 'Seismic', battery: 15, status: 'Offline', lastReading: 0.2, location: 'Base camp' },
      { sensorId: 'SNS-006', lakeName: 'South Lhonak Lake', lakeRef: lakes[5]._id, type: 'Water Level', battery: 85, status: 'Online', lastReading: 75.2, location: 'South shore' }
    ]);
    console.log('Sensors seeded');

    // Create alerts
    await Alert.insertMany([
      { title: 'Critical Water Level – Imja Lake', severity: 'Critical', message: 'Water level has exceeded 80% threshold. Immediate action required. Evacuation of downstream communities recommended.', lakeName: 'Imja Lake', status: 'Active' },
      { title: 'High Risk – South Lhonak Lake Rising', severity: 'High', message: 'Water level rising at 2.3 cm/hr. Rainfall exceeds 100mm/day. Monitor closely and prepare response teams.', lakeName: 'South Lhonak Lake', status: 'Active' },
      { title: 'Sensor Offline – Gepang Gath', severity: 'Medium', message: 'Sensor SNS-005 has gone offline. Battery depleted. Manual inspection required within 48 hours.', lakeName: 'Gepang Gath Lake', status: 'Acknowledged' },
      { title: 'Moderate Water Rise – Tsho Rolpa', severity: 'High', message: 'Water level at 67%. Temperature anomaly detected. Increased glacial melt observed.', lakeName: 'Tsho Rolpa', status: 'Active' },
      { title: 'Routine Maintenance Alert', severity: 'Low', message: 'Scheduled maintenance check for all sensors in Bhutan region due this week.', lakeName: 'Thorthormi Lake', status: 'Resolved', resolvedAt: new Date() }
    ]);
    console.log('Alerts seeded');

    // Create reports
    const months = ['June 2026', 'May 2026', 'April 2026'];
    await Report.insertMany([
      { reportName: 'Monthly Monitoring Report – June 2026', reportType: 'Monthly', period: months[0], generatedBy: 'System', summary: 'Six glacial lakes monitored. Imja Lake reached critical threshold (82%). Two high-risk alerts raised. South Lhonak Lake showing accelerated glacial melt due to above-average temperatures. Sensor SNS-005 battery failure in Gepang Gath. Immediate sensor replacement recommended.', lakesMonitored: 6, alertsRaised: 4, incidentsResolved: 1, status: 'Published' },
      { reportName: 'Monthly Monitoring Report – May 2026', reportType: 'Monthly', period: months[1], generatedBy: 'System', summary: 'All six lakes within normal to elevated risk levels. Tsho Rolpa water level increased by 12% from April. Rainfall 18% above seasonal average across all monitored zones. Three sensor calibrations performed. No critical alerts this month.', lakesMonitored: 6, alertsRaised: 2, incidentsResolved: 2, status: 'Published' },
      { reportName: 'Incident Report – Thorthormi Flash Flood Risk', reportType: 'Incident', period: 'April 2026', generatedBy: 'Admin User', summary: 'Rapid snowmelt event detected on April 14. Water level spiked to 71% within 48 hours. Pre-emptive advisory issued to Lunana district authorities. Level stabilized within 6 days. No downstream damage reported. Sensor performance was critical in early detection.', lakesMonitored: 1, alertsRaised: 3, incidentsResolved: 3, status: 'Published' }
    ]);
    console.log('Reports seeded');

    console.log('\n✅ Database seeded successfully!');
    console.log('👤 Admin: admin@glacioalert.com | Password: Admin@1234');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
};

seed();
