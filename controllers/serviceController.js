import Service from '../models/Service.js';

// @desc    Fetch all services
// @route   GET /api/services
// @access  Public
export const getServices = async (req, res) => {
  try {
    const filter = {};
    if (req.query.category) {
      filter.category = req.query.category;
    }
    if (req.query.subCategory) {
      filter.subCategory = req.query.subCategory;
    }
    
    // Also include text search optionally if needed, but subCategory is main driver now
    const keyword = req.query.keyword ? {
      title: {
        $regex: req.query.keyword,
        $options: 'i'
      }
    } : {};

    const services = await Service.find({ ...filter, ...keyword }).populate('provider', 'name location faceImage isVerified');
    
    // Filter out services where provider is missing or not verified
    const activeServices = services.filter(service => service.provider && service.provider.isVerified);
    res.json(activeServices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Fetch single service
// @route   GET /api/services/:id
// @access  Public
export const getServiceById = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id).populate('provider', 'name location');

    if (service) {
      res.json(service);
    } else {
      res.status(404).json({ message: 'Service not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a service
// @route   POST /api/services
// @access  Private/Provider
export const createService = async (req, res) => {
  try {
    const { title, category, description, price, priceType, features, image } = req.body;

    const service = new Service({
      title,
      category,
      description,
      price,
      priceType,
      features,
      image,
      provider: req.user._id
    });

    const createdService = await service.save();
    res.status(201).json(createdService);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new review
// @route   POST /api/services/:id/reviews
// @access  Private
export const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const service = await Service.findById(req.params.id);

    if (service) {
      const alreadyReviewed = service.reviews.find(
        (r) => r.user.toString() === req.user._id.toString()
      );

      if (alreadyReviewed) {
        return res.status(400).json({ message: 'Service already reviewed' });
      }

      const review = {
        name: req.user.name,
        rating: Number(rating),
        comment,
        user: req.user._id,
      };

      service.reviews.push(review);
      service.numReviews = service.reviews.length;
      service.rating = (service.reviews.reduce((acc, item) => item.rating + acc, 0) / service.reviews.length).toFixed(1);

      await service.save();
      res.status(201).json({ message: 'Review added' });
    } else {
      res.status(404).json({ message: 'Service not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
