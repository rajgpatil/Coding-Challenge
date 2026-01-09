import express from 'express';
import authMiddleware from '../middleware/authMiddleware.js';
import roleMiddleware from '../middleware/roleMiddleware.js';
import {
  getDashboard,
  createNewUser,
  createNewStore,
  getAllUsersController,
  getUserByIdController,
  getAllStoresController,
} from '../controllers/adminController.js';
import {
  validateEmail,
  validatePassword,
  validateName,
  validateAddress,
  handleValidationErrors,
} from '../validators/validationRules.js';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authMiddleware);
router.use(roleMiddleware('admin'));

// Dashboard
router.get('/dashboard', getDashboard);

// Users
router.post(
  '/users',
  [
    validateName(),
    validateEmail(),
    validatePassword(),
    validateAddress(),
    handleValidationErrors,
  ],
  createNewUser
);

router.get('/users', getAllUsersController);
router.get('/users/:userId', getUserByIdController);

// Stores
router.post(
  '/stores',
  [validateEmail(), validateAddress(), handleValidationErrors],
  createNewStore
);

router.get('/stores', getAllStoresController);

export default router;
