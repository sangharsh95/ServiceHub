import User from '../models/User.js';

// @desc    Get all pending providers
// @route   GET /api/admin/providers/pending
// @access  Private/Admin
export const getPendingProviders = async (req, res) => {
  try {
    const providers = await User.find({ role: 'provider', isVerified: false })
      .select('-password -__v').sort({ createdAt: -1 });
    res.json(providers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve a provider
// @route   PUT /api/admin/providers/:id/verify
// @access  Private/Admin
export const approveProvider = async (req, res) => {
  try {
    const provider = await User.findById(req.params.id);

    if (provider) {
      if (provider.role !== 'provider') {
        return res.status(400).json({ message: 'User is not a provider' });
      }

      provider.isVerified = true;
      const updatedProvider = await provider.save();

      // Automatically create a dummy Service for them so they show up on the frontend immediately!
      // Provide a mapping for category, but default to 'Miscellaneous / On-Demand'
      const { profession, name, _id } = updatedProvider;
      await import('../models/Service.js').then(async ({ default: Service }) => {
        const existingService = await Service.findOne({ provider: _id });
        if (!existingService) {
          await Service.create({
            title: `Expert ${profession || 'Services'} by ${name.split(' ')[0]}`,
            category: 'Miscellaneous / On-Demand',
            subCategory: profession || 'General',
            description: `Quality and professional services provided by ${name}. Fully verified by ServiceHub admin.`,
            price: 499,
            priceType: 'fixed',
            provider: _id,
            experience: 5,
            image: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80",
            features: ['Verified Professional', 'Quality Guaranteed']
          });
        }
      });

      res.json({
        message: 'Provider approved and listed successfully',
        providerId: updatedProvider._id,
        isVerified: updatedProvider.isVerified
      });
    } else {
      res.status(404).json({ message: 'Provider not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
