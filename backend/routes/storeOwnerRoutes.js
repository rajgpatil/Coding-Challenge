import express from 'express';
import authMiddleware from '../middleware/authMiddleware.js';
import roleMiddleware from '../middleware/roleMiddleware.js';
import {
  getDashboard,
  getStores,
  updatePasswordController,
  createStoreController,
} from '../controllers/storeOwnerController.js';
import {
  validatePassword_NotRequired,
  handleValidationErrors,
  validateName,
  validateEmail,
  validateAddress,
} from '../validators/validationRules.js';

const router = express.Router();

// All store owner routes require authentication and store_owner role
router.use(authMiddleware);
router.use(roleMiddleware('store_owner'));

// Dashboard
router.get('/dashboard', getDashboard);

// Stores
router.get('/stores', getStores);

// Create a new store
router.post(
  '/stores',
  [validateName(), validateEmail(), validateAddress(), handleValidationErrors],
  createStoreController
);

// Password
router.put(
  '/password',
  [validatePassword_NotRequired(), handleValidationErrors],
  updatePasswordController
);

export default router;
