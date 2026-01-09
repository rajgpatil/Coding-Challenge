import { User, Store, Rating } from '../models/index.js';
import { Op } from 'sequelize';

// Create user (Admin only)
const createUser = async (userData) => {
  try {
    const user = await User.create({
      name: userData.name,
      email: userData.email,
      password: userData.password,
      address: userData.address,
      role: userData.role || 'normal_user',
    });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      address: user.address,
      role: user.role,
    };
  } catch (error) {
    throw error;
  }
};

// Create store (Admin only)
const createStore = async (storeData) => {
  try {
    const store = await Store.create({
      name: storeData.name,
      email: storeData.email,
      address: storeData.address,
      ownerId: storeData.ownerId,
    });

    return store;
  } catch (error) {
    throw error;
  }
};

// Get all users with filters
const getAllUsers = async (filters = {}, page = 1, limit = 10, sortBy = 'id', sortOrder = 'ASC') => {
  try {
    const offset = (page - 1) * limit;
    const where = {};

    if (filters.name) {
      where.name = { [Op.like]: `%${filters.name}%` };
    }
    if (filters.email) {
      where.email = { [Op.like]: `%${filters.email}%` };
    }
    if (filters.address) {
      where.address = { [Op.like]: `%${filters.address}%` };
    }
    if (filters.role) {
      where.role = filters.role;
    }

    const users = await User.findAndCountAll({
      where,
      offset,
      limit,
      order: [[sortBy, sortOrder]],
    });

    return {
      data: users.rows.map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        address: user.address,
        role: user.role,
      })),
      total: users.count,
      page,
      pages: Math.ceil(users.count / limit),
    };
  } catch (error) {
    throw error;
  }
};

// Get user by ID
const getUserById = async (userId) => {
  try {
    const user = await User.findByPk(userId, {
      include: [
        {
          model: Store,
          as: 'ownedStores',
        },
      ],
    });

    if (!user) {
      throw {
        status: 404,
        message: 'User not found',
      };
    }

    const userResponse = {
      id: user.id,
      name: user.name,
      email: user.email,
      address: user.address,
      role: user.role,
    };

    // If store owner, include store rating
    if (user.role === 'store_owner' && user.ownedStores.length > 0) {
      userResponse.storeRating = user.ownedStores[0].averageRating;
    }

    return userResponse;
  } catch (error) {
    throw error;
  }
};

// Get all stores with filters
const getAllStores = async (filters = {}, page = 1, limit = 10, sortBy = 'id', sortOrder = 'ASC') => {
  try {
    const offset = (page - 1) * limit;
    const where = {};

    if (filters.name) {
      where.name = { [Op.like]: `%${filters.name}%` };
    }
    if (filters.email) {
      where.email = { [Op.like]: `%${filters.email}%` };
    }
    if (filters.address) {
      where.address = { [Op.like]: `%${filters.address}%` };
    }

    const stores = await Store.findAndCountAll({
      where,
      offset,
      limit,
      order: [[sortBy, sortOrder]],
    });

    return {
      data: stores.rows.map((store) => ({
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        averageRating: parseFloat(store.averageRating),
      })),
      total: stores.count,
      page,
      pages: Math.ceil(stores.count / limit),
    };
  } catch (error) {
    throw error;
  }
};

// Get dashboard stats (Admin only)
const getDashboardStats = async () => {
  try {
    const totalUsers = await User.count();
    const totalStores = await Store.count();
    const totalRatings = await Rating.count();

    return {
      totalUsers,
      totalStores,
      totalRatings,
    };
  } catch (error) {
    throw error;
  }
};

export {
  createUser,
  createStore,
  getAllUsers,
  getUserById,
  getAllStores,
  getDashboardStats,
};
