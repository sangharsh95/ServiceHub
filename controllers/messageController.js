import Message from '../models/Message.js';
import Booking from '../models/Booking.js';

// @desc    Get all messages for a specific booking
// @route   GET /api/messages/:bookingId
// @access  Private
export const getMessages = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Verify ownership (Must be actual user or assigned provider)
    if (booking.user.toString() !== req.user._id.toString() && booking.provider.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized to view these messages' });
    }

    const messages = await Message.find({ booking: bookingId }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Send a new message
// @route   POST /api/messages/:bookingId
// @access  Private
export const sendMessage = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { text } = req.body;

    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.user.toString() !== req.user._id.toString() && booking.provider.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized to send message in this booking' });
    }

    const message = new Message({
      booking: bookingId,
      sender: req.user._id,
      text
    });

    const savedMessage = await message.save();
    res.status(201).json(savedMessage);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
