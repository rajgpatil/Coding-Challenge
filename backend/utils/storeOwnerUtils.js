import { Store, Rating, User } from '../models/index.js';
import { Op } from 'sequelize';
import sequelize from '../config/database.js';

// Get store owner dashboard - list of users who rated their store
const getStoreOwnerDashboard = async (ownerId, page = 1, limit = 10, sortBy = 'id', sortOrder = 'ASC') => {
  try {
    // Get stores owned by this user
    const stores = await Store.findAll({
      where: { ownerId },
      attributes: ['id', 'name', 'averageRating'],
    });

    if (stores.length === 0) {
      return {
        storeDetails: [],
        ratingsData: [],
        averageRating: 0,
      };
    }

    const storeIds = stores.map((s) => s.id);

    // Get all ratings for these stores
    const offset = (page - 1) * limit;
    const ratings = await Rating.findAndCountAll({
      where: { storeId: { [Op.in]: storeIds } },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'address'],
        },
        {
          model: Store,
          as: 'store',
          attributes: ['id', 'name'],
        },
      ],
      offset,
      limit,
      order: [[sortBy === 'createdAt' ? sortBy : 'createdAt', sortOrder]],
    });

    // Calculate average rating
    let totalRating = 0;
    ratings.rows.forEach((r) => {
      totalRating += r.rating;
    });
    const averageRating = ratings.rows.length > 0 ? (totalRating / ratings.rows.length).toFixed(2) : 0;

    const ratingsData = ratings.rows.map((r) => ({
      id: r.id,
      userName: r.user.name,
      userEmail: r.user.email,
      userAddress: r.user.address,
      storeName: r.store.name,
      rating: r.rating,
      submittedAt: r.createdAt,
    }));

    return {
      storeDetails: stores.map((s) => ({
        id: s.id,
        name: s.name,
        averageRating: parseFloat(s.averageRating),
      })),
      ratingsData,
      total: ratings.count,
      page,
      pages: Math.ceil(ratings.count / limit),
      averageRating: parseFloat(averageRating),
    };
  } catch (error) {
    throw error;
  }
};

// Get store owner's stores
const getStoreOwnerStores = async (ownerId) => {
  try {
    const stores = await Store.findAll({
      where: { ownerId },
      attributes: ['id', 'name', 'email', 'address', 'averageRating','createdAt'],
    });

    return stores.map((s) => ({
      id: s.id,
      name: s.name,
      email: s.email,
      address: s.address,
      averageRating: parseFloat(s.averageRating),
      createdAt: s.createdAt,
    }));
  } catch (error) {
    throw error;
  }
};

export {
  getStoreOwnerDashboard,
  getStoreOwnerStores,
};
