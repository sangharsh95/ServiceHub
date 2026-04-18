import Booking from '../models/Booking.js';
import Service from '../models/Service.js';
import Stripe from 'stripe';
import dotenv from 'dotenv';
dotenv.config();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// @desc    Create new booking and Stripe session
// @route   POST /api/bookings
// @access  Private
export const createBooking = async (req, res) => {
  try {
    const { serviceId, bookingDate, paymentMethod } = req.body;

    const service = await Service.findById(serviceId);
    
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    const isCod = paymentMethod === 'cod';
    const amountToCharge = isCod ? 50 : service.price;
    const balanceDue = isCod ? service.price - 50 : 0;

    // 1. Save Booking in Mongo
    const booking = new Booking({
      user: req.user._id,
      service: service._id,
      provider: service.provider,
      bookingDate,
      totalPrice: service.price,
      paymentStatus: 'pending',
      paymentMethod: isCod ? 'cod' : 'full',
      amountPaidOnline: amountToCharge,
      balanceDue: balanceDue
    });

    const createdBooking = await booking.save();

    // 2. Create Stripe Checkout Session
    let lineItemName = service.title;
    if (isCod) {
      lineItemName = `${service.title} (Booking Deposit)`;
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'inr',
            product_data: {
              name: lineItemName,
              description: service.description || 'Service booking via ServiceHub',
            },
            unit_amount: amountToCharge * 100, // Stripe expects smallest currency unit (paise)
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `http://localhost:5173/success?session_id={CHECKOUT_SESSION_ID}&booking_id=${createdBooking._id}`,
      cancel_url: `http://localhost:5173/service/${service._id}?payment=cancelled`, // We might need to change this if there's no service/:id or it redirects back to list. Let's keep it for now.
      customer_email: req.user.email,
    });

    // 3. Return Stripe URL to Frontend instead of the raw booking object
    res.status(201).json({ url: session.url, bookingId: createdBooking._id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged in user bookings
// @route   GET /api/bookings/mybookings
// @access  Private
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('service', 'title image price category')
      .populate('provider', 'name email');
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Cancel a booking (Must be within 60 seconds of creation)
// @route   PUT /api/bookings/:id/cancel
// @access  Private
export const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check ownership
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to cancel this booking' });
    }

    if (booking.status === 'cancelled' || booking.status === 'completed') {
      return res.status(400).json({ message: `Booking is already ${booking.status}` });
    }

    // Cancel timeframe validation (60 seconds)
    const timeSinceCreation = Date.now() - new Date(booking.createdAt).getTime();
    if (timeSinceCreation > 60000) {
      return res.status(400).json({ message: 'Cancellation window (1 minute) has expired.' });
    }

    booking.status = 'cancelled';
    const updatedBooking = await booking.save();
    
    res.json(updatedBooking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged in provider's assignments
// @route   GET /api/bookings/provider
// @access  Private/Provider
export const getProviderBookings = async (req, res) => {
  try {
    if (req.user.role !== 'provider') {
      return res.status(403).json({ message: 'Not authorized as provider' });
    }
    const bookings = await Booking.find({ provider: req.user._id })
      .populate('service', 'title image')
      .populate('user', 'name email phone location')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a booking status (By Provider)
// @route   PUT /api/bookings/:id/status
// @access  Private/Provider
export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Security: Only the assigned provider can update it
    if (booking.provider.toString() !== req.user._id.toString()) {
       return res.status(403).json({ message: 'Not authorized to update this booking' });
    }

    booking.status = status;
    await booking.save();
    
    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
