require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('./models/User');
const Doctor = require('./models/Doctor');

const DOCTORS_SEED = [
  {
    name: 'Dr. Aarav Mehta',
    specialization: 'Cardiology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Nair',
    specialization: 'Dermatology',
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Kulkarni',
    specialization: 'Orthopedics',
    consultationFee: 750,
    isAvailable: false,
  },
  {
    name: 'Dr. Sneha Joshi',
    specialization: 'Pediatrics',
    consultationFee: 450,
    isAvailable: true,
  },
];

async function seedDatabase() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not set in .env');
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding');

  await Doctor.deleteMany({});
  const doctors = await Doctor.insertMany(DOCTORS_SEED);
  console.log(`Seeded ${doctors.length} doctors (including 1 unavailable)`);

  const doctorPassword = await bcrypt.hash('Doctor@123', 10);
  await User.findOneAndUpdate(
    { email: 'doctor@medislot.com' },
    {
      name: 'Dr. Aarav Mehta',
      email: 'doctor@medislot.com',
      password: doctorPassword,
      phone: '9876543210',
      role: 'doctor',
    },
    { upsert: true, new: true, runValidators: true }
  );

  const patientPassword = await bcrypt.hash('Patient@123', 10);
  await User.findOneAndUpdate(
    { email: 'patient@medislot.com' },
    {
      name: 'Dhrumi Kansagara',
      email: 'patient@medislot.com',
      password: patientPassword,
      phone: '9876501234',
      role: 'patient',
    },
    { upsert: true, new: true, runValidators: true }
  );

  console.log('Seeded doctor (doctor@medislot.com / Doctor@123) and patient (patient@medislot.com / Patient@123)');
  await mongoose.disconnect();
}

seedDatabase()
  .then(() => {
    console.log('Seed completed');
    process.exit(0);
  })
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
