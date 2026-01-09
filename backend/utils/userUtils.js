import { Store, Rating, User } from '../models/index.js';
import { Op } from 'sequelize';
import sequelize from '../config/database.js';

// Get all stores with search and pagination
const searchStores = async (filters = {}, page = 1, limit = 10, sortBy = 'id', sortOrder = 'ASC', userId) => {
  try {
    const offset = (page - 1) * limit;
    const where = {};

    if (filters.name) {
      where.name = { [Op.like]: `%${filters.name}%` };
    }
    if (filters.address) {
      where.address = { [Op.like]: `%${filters.address}%` };
    }

    const stores = await Store.findAndCountAll({
      where,
      offset,
      limit,
      order: [[sortBy, sortOrder]],
      include: [
        {
          model: Rating,
          as: 'ratings',
          attributes: [],
          where: userId ? { userId } : undefined,
          required: false,
        },
      ],
      attributes: {
        include: [
          [sequelize.fn('COALESCE', sequelize.col('ratings.rating'), null), 'userRating'],
        ],
      },
      subQuery: false,
      raw: true,
    });

    const storesData = await Promise.all(
      stores.rows.map(async (store) => {
        const userRating = await Rating.findOne({
          where: { userId, storeId: store.id },
          attributes: ['rating'],
        });

        return {
          id: store.id,
          name: store.name,
          address: store.address,
          averageRating: parseFloat(store.averageRating) || 0,
          userRating: userRating ? userRating.rating : null,
        };
      })
    );

    return {
      data: storesData,
      total: stores.count,
      page,
      pages: Math.ceil(stores.count / limit),
    };
  } catch (error) {
    throw error;
  }
};

// Submit or update rating
const submitRating = async (userId, storeId, rating) => {
  try {
    // Verify store exists
    const store = await Store.findByPk(storeId);
    if (!store) {
      throw {
        status: 404,
        message: 'Store not found',
      };
    }

    // Check if rating already exists
    let existingRating = await Rating.findOne({
      where: { userId, storeId },
    });

    if (existingRating) {
      // Update existing rating
      existingRating.rating = rating;
      await existingRating.save();
    } else {
      // Create new rating
      existingRating = await Rating.create({
        userId,
        storeId,
        rating,
      });
    }

    // Update store's average rating
    const allRatings = await Rating.findAll({
      where: { storeId },
      attributes: [[sequelize.fn('AVG', sequelize.col('rating')), 'avgRating']],
      raw: true,
    });

    const avgRating = allRatings[0].avgRating || 0;
    await store.update({ averageRating: avgRating });

    return {
      id: existingRating.id,
      userId: existingRating.userId,
      storeId: existingRating.storeId,
      rating: existingRating.rating,
    };
  } catch (error) {
    throw error;
  }
};

// Update user password
const updatePassword = async (userId, newPassword) => {
  try {
    const user = await User.findByPk(userId);
    if (!user) {
      throw {
        status: 404,
        message: 'User not found',
      };
    }

    user.password = newPassword;
    await user.save();

    return {
      message: 'Password updated successfully',
    };
  } catch (error) {
    throw error;
  }
};

export {
  searchStores,
  submitRating,
  updatePassword,
};
