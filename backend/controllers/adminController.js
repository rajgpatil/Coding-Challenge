import {
  createUser,
  createStore,
  getAllUsers,
  getUserById,
  getAllStores,
  getDashboardStats,
} from '../utils/adminUtils.js';

// Get dashboard stats
const getDashboard = async (req, res, next) => {
  try {
    const stats = await getDashboardStats();
    res.status(200).json({
      success: true,
      message: 'Dashboard stats retrieved',
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

// Create new user
const createNewUser = async (req, res, next) => {
  try {
    const { name, email, password, address, role } = req.body;

    if (!name || !email || !password || !address || !role) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required',
      });
    }

    if (!['admin', 'normal_user', 'store_owner'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role',
      });
    }

    const user = await createUser({ name, email, password, address, role });
    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// Create new store
const createNewStore = async (req, res, next) => {
  try {
    const { name, email, address, ownerId } = req.body;

    if (!name || !email || !address || !ownerId) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required',
      });
    }

    const store = await createStore({ name, email, address, ownerId });
    res.status(201).json({
      success: true,
      message: 'Store created successfully',
      data: store,
    });
  } catch (error) {
    next(error);
  }
};

// Get all users
const getAllUsersController = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const sortBy = req.query.sortBy || 'id';
    const sortOrder = (req.query.sortOrder || 'ASC').toUpperCase();

    const filters = {
      name: req.query.name,
      email: req.query.email,
      address: req.query.address,
      role: req.query.role,
    };

    const result = await getAllUsers(filters, page, limit, sortBy, sortOrder);
    res.status(200).json({
      success: true,
      message: 'Users retrieved',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Get user by ID
const getUserByIdController = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const user = await getUserById(userId);
    res.status(200).json({
      success: true,
      message: 'User retrieved',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// Get all stores
const getAllStoresController = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const sortBy = req.query.sortBy || 'id';
    const sortOrder = (req.query.sortOrder || 'ASC').toUpperCase();

    const filters = {
      name: req.query.name,
      email: req.query.email,
      address: req.query.address,
    };

    const result = await getAllStores(filters, page, limit, sortBy, sortOrder);
    res.status(200).json({
      success: true,
      message: 'Stores retrieved',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export {
  getDashboard,
  createNewUser,
  createNewStore,
  getAllUsersController,
  getUserByIdController,
  getAllStoresController,
};
