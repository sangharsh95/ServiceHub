import dns from "node:dns/promises";
dns.setServers(["1.1.1.1", "1.0.0.1"]);

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from './models/User.js';

dotenv.config();

const makeAdmin = async () => {
  try {
    const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/servicehub';
    await mongoose.connect(MONGO_URI);
    
    // Update to match screenshot email
    const targetEmail = "sangarchh@gmail.com"; 
    const plainPassword = "Shubham95";

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(plainPassword, salt);

    const user = await User.findOneAndUpdate(
      { email: targetEmail },
      { 
        name: "Shubham", 
        email: targetEmail, 
        password: hashedPassword, 
        role: "admin", 
        isVerified: true 
      },
      { upsert: true, new: true }
    );

    console.log(`Success! User ${user.email} is now an actively seeded Admin.`);
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

makeAdmin();
