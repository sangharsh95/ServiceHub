import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
}, { timestamps: true });

const serviceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { type: String, required: true },
  subCategory: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },  // Base price
  priceType: { type: String, enum: ['fixed', 'hourly'], default: 'fixed' },
  provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  image: { type: String }, // URL to image
  features: [String],
  experience: { type: Number, default: 1 }, // Years of experience
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  portfolio: [{
     title: { type: String },
     image: { type: String }
  }],
  reviews: [reviewSchema]
}, { timestamps: true });

export default mongoose.model('Service', serviceSchema);
