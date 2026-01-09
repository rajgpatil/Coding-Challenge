import { searchStores, submitRating, updatePassword } from '../utils/userUtils.js';
import { User } from '../models/index.js';

// Search stores
const searchStoresController = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const sortBy = req.query.sortBy || 'id';
    const sortOrder = (req.query.sortOrder || 'ASC').toUpperCase();

    const filters = {
      name: req.query.name,
      address: req.query.address,
    };

    const result = await searchStores(filters, page, limit, sortBy, sortOrder, req.user.id);
    res.status(200).json({
      success: true,
      message: 'Stores retrieved',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Submit rating
const submitRatingController = async (req, res, next) => {
  try {
    const { storeId, rating } = req.body;

    if (!storeId || rating === undefined) {
      return res.status(400).json({
        success: false,
        message: 'storeId and rating are required',
      });
    }

    if (rating < 1 || rating > 5 || !Number.isInteger(rating)) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be an integer between 1 and 5',
      });
    }

    const result = await submitRating(req.user.id, storeId, rating);
    res.status(200).json({
      success: true,
      message: 'Rating submitted successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Update password
const updatePasswordController = async (req, res, next) => {
  try {
    const { newPassword, currentPassword } = req.body;

    if (!newPassword || !currentPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required',
      });
    }

    // Verify current password
    const user = await User.findByPk(req.user.id);
    const isPasswordValid = await user.comparePassword(currentPassword);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect',
      });
    }

    await updatePassword(req.user.id, newPassword);
    res.status(200).json({
      success: true,
      message: 'Password updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

export {
  searchStoresController,
  submitRatingController,
  updatePasswordController,
};
