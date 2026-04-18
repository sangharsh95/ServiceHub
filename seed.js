import dns from "node:dns/promises";
dns.setServers(["1.1.1.1", "1.0.0.1"]);

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Service from './models/Service.js';
import Booking from './models/Booking.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/servicehub';

const serviceCatalog = [
  { category: "Repair & Maintenance Services", items: ["Plumber", "Electrician", "Carpenter", "AC Repair & Installation", "Refrigerator Repair", "Washing Machine Repair", "TV Repair", "RO/Water Purifier Service", "Geyser Repair", "Appliance Installation"], img: "https://images.unsplash.com/photo-1607472586893-edb57cbceb42" },
  { category: "Cleaning & Home Care", items: ["Full Home Cleaning", "Kitchen Cleaning", "Bathroom Cleaning", "Sofa & Carpet Cleaning", "Window Cleaning", "Pest Control", "Water Tank Cleaning", "Garbage Removal"], img: "https://images.unsplash.com/photo-1581578731548-c64695cc6952" },
  { category: "Babysitting & Elder Care", items: ["Babysitter / Nanny", "Elderly Care / Caretaker", "Home Nurse", "Patient Care (post-surgery)", "Special Needs Care"], img: "https://images.unsplash.com/photo-1516627145497-ae6968895b74" },
  { category: "Household Help", items: ["Maid / House Cleaning Helper", "Cook / Personal Chef", "Driver", "Laundry & Ironing", "Dishwashing Help"], img: "https://images.unsplash.com/photo-1556910103-1c02745aae4d" },
  { category: "Home Improvement & Renovation", items: ["House Painting", "Interior Designing", "Modular Kitchen Setup", "Furniture Making", "Flooring & Tiles Work", "False Ceiling Work"], img: "https://images.unsplash.com/photo-1560518883-ce09059eeffa" },
  { category: "Outdoor & Utility Services", items: ["Gardening", "Security Guard", "Packers & Movers", "Car Wash at Home", "Bike Service at Home", "Generator Repair"], img: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a" },
  { category: "Personal & Lifestyle Services", items: ["Salon at Home (Haircut, Shaving)", "Beautician / Makeup Artist", "Spa & Massage", "Yoga Instructor", "Fitness Trainer"], img: "https://images.unsplash.com/photo-1560066984-138dadb4c035" },
  { category: "Education & Skill Services", items: ["Home Tutor", "Online Tutor", "Music Teacher", "Dance Instructor", "Coding Tutor"], img: "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45" },
  { category: "Pet Care Services", items: ["Pet Grooming", "Dog Walking", "Pet Sitting", "Veterinary Home Visit"], img: "https://images.unsplash.com/photo-1516453734593-8d198ae84bcf" },
  { category: "Miscellaneous / On-Demand", items: ["Delivery & Pickup", "Event Decoration", "Photographer / Videographer", "IT Support (Laptop/PC repair)", "CCTV Installation", "Mobile Repair"], img: "https://images.unsplash.com/photo-1497215842964-222b430dc094" }
];

const mockNames = [
  "Ramesh Kumar", "Suresh Verma", "Amit Sharma", "Kavita Reddy", "Priya Singh",
  "Rajesh Gupta", "Sneha Patel", "Vikram Rathore", "Anjali Menon", "Rahul Desai",
  "Pooja Iyer", "Karthik Nair", "Deepak Joshi", "Neha Chawla", "Manoj Tiwari",
  "Ravi Ahluwalia", "Arjun Das", "Anita Mishra", "Sanjay Kapoor", "Meera Bhatt"
];

const mockReviews = [
  "Absolutely fantastic work. Was on time and incredibly professional throughout the entire process.",
  "Highly recommended! The quality of the service exceeded my expectations.",
  "Very polite and handled everything smoothly. Will definitely use their services again.",
  "Great value for money. They finished the job quickly without compromising on quality.",
  "I was worried about the problem, but they solved it effortlessly. True experts in their field."
];

const mockLocations = ["Bengaluru, KA", "Mumbai, MH", "Delhi, DL", "Hyderabad, TG", "Pune, MH"];
const getRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];
const getRandomPrice = (min, max) => Math.floor(Math.random() * (max - min) / 10) * 10 + min;

const seedData = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Clearing old data...');
    await User.deleteMany();
    await Service.deleteMany();
    await Booking.deleteMany();

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('123456', salt);

    // 1. Create Base User
    const baseUser = await User.create({
      name: 'Priya Sharma',
      email: 'user@example.com',
      password: hashedPassword,
      role: 'user',
      location: 'Mumbai, MH',
      phone: '9123456780'
    });

    console.log('Generating exactly 20 mock providers...');
    // 2. Generate 20 Mock Providers
    const providers = [];
    const aiHumanImages = [
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1527980965255-d3b416303d12?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80",
      "https://images.unsplash.com/photo-1552058544-f2b08422138a?auto=format&fit=crop&w=400&q=80"
    ];

    for (let i = 0; i < 20; i++) {
       const provider = await User.create({
         name: mockNames[i],
         email: `provider${i}@example.com`,
         password: hashedPassword,
         role: 'provider',
         location: getRandom(mockLocations),
         phone: `98765432${i.toString().padStart(2, '0')}`,
         isVerified: true,  // Important! Make them verified so they display immediately
         faceImage: getRandom(aiHumanImages), // AI/realistic human faces
         aadharNumber: `1234567890${i.toString().padStart(2, '0')}`
       });
       providers.push(provider);
    }

    console.log('Generating 275+ contextual setups (Portfolios + Reviews)...');
    // 3. Loop over Catalog
    const generatedServices = [];

    for (let cat of serviceCatalog) {
       for (let sub of cat.items) {
          
          let shuffled = providers.sort(() => 0.5 - Math.random());
          let assignedProviders = shuffled.slice(0, 5);
          
          // Keyword for loremflickr dynamic contextual image
          const keyword = encodeURIComponent(cat.category.split(' ')[0]);

          for (let p of assignedProviders) {
             
             // Generate 6 Portfolio Items (Flickr context keyword images)
             let portfolioArray = [];
             for(let p_idx=1; p_idx<=6; p_idx++) {
                portfolioArray.push({
                   title: `${sub} Project #${p_idx}`,
                   image: `https://loremflickr.com/600/400/${keyword}?lock=${Math.floor(Math.random() * 10000)}`
                });
             }

             // Generate 10 to 15 Reviews from random mock names
             let reviewsArray = [];
             let reviewCount = Math.floor(Math.random() * 6) + 10; // 10 to 15 reviews
             for(let r_idx=0; r_idx<reviewCount; r_idx++) {
                 reviewsArray.push({
                    user: baseUser._id, // tie to base user for DB integrity
                    name: getRandom(mockNames),
                    rating: (Math.random() > 0.8) ? 4 : 5, // Mostly 5 stars, some 4 stars
                    comment: getRandom(mockReviews)
                 });
             }

             const averageRating = (reviewsArray.reduce((acc, curr) => acc + curr.rating, 0) / reviewCount).toFixed(1);
             const yearsExperience = Math.floor(Math.random() * 12) + 2; // 2 to 13 years

             generatedServices.push({
               title: `Expert ${sub} by ${p.name.split(' ')[0]}`,
               category: cat.category,
               subCategory: sub,
               description: `Premium quality ${sub.toLowerCase()} services available at your doorstep. Verified professional with years of experience. Fully background checked.`,
               price: getRandomPrice(300, 2500),
               priceType: Math.random() > 0.7 ? 'hourly' : 'fixed',
               provider: p._id,
               experience: yearsExperience,
               image: `${cat.img}?auto=format&fit=crop&w=800&q=80`,
               features: ['Verified Professional', 'Quality Guaranteed', 'Same Day Service'],
               rating: averageRating,
               numReviews: reviewCount,
               portfolio: portfolioArray,
               reviews: reviewsArray
             });
          }
       }
    }

    await Service.insertMany(generatedServices);
    console.log(`✅ Seeded ${generatedServices.length} specific professional listings with full portfolios & reviews!`);
    process.exit();
  } catch (error) {
    console.error(`❌ Error seeding data: ${error.message}`);
    process.exit(1);
  }
};

seedData();
