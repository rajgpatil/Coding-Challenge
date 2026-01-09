import { getStoreOwnerDashboard, getStoreOwnerStores } from '../utils/storeOwnerUtils.js';
import { updatePassword } from '../utils/userUtils.js';
import Store from '../models/Store.js';
import { User } from '../models/index.js';
import { Op } from 'sequelize';

// Get store owner dashboard
const getDashboard = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const sortBy = req.query.sortBy || 'createdAt';
    const sortOrder = (req.query.sortOrder || 'DESC').toUpperCase();

    const result = await getStoreOwnerDashboard(req.user.id, page, limit, sortBy, sortOrder);
    res.status(200).json({
      success: true,
      message: 'Dashboard retrieved',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Get store owner's stores
const getStores = async (req, res, next) => {
  try {
    const stores = await getStoreOwnerStores(req.user.id);
    res.status(200).json({
      success: true,
      message: 'Stores retrieved',
      data: stores,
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

// Create new store
const createStoreController = async (req, res, next) => {
  try {
    const { name, email, address, city, description } = req.body;
    const ownerId = req.user.id; // Get owner ID from authenticated user

    if (!name || !email || !address) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and address are required',
      });
    }

    // Check if store with same name or email exists
    const existingStore = await Store.findOne({ where: { [Op.or]: [{ name }, { email }] } });
    if (existingStore) {
      return res.status(409).json({
        success: false,
        message: 'Store with this name or email already exists',
      });
    }

    const newStore = await Store.create({
      name,
      email,
      address,
      city: city || null,
      description: description || null,
      ownerId,
    });

    res.status(201).json({
      success: true,
      message: 'Store created successfully',
      data: newStore,
    });
  } catch (error) {
    next(error);
  }
};

export {
  getDashboard,
  getStores,
  updatePasswordController,
  createStoreController,
};
