import express from 'express';
import authMiddleware from '../middleware/authMiddleware.js';
import roleMiddleware from '../middleware/roleMiddleware.js';
import {
  searchStoresController,
  submitRatingController,
  updatePasswordController,
} from '../controllers/userController.js';
import {
  validatePassword_NotRequired,
  handleValidationErrors,
} from '../validators/validationRules.js';

const router = express.Router();

// All user routes require authentication and normal_user role
router.use(authMiddleware);
router.use(roleMiddleware('normal_user'));

// Stores
router.get('/stores', searchStoresController);

// Ratings
router.post('/ratings', submitRatingController);

// Password
router.put(
  '/password',
  [validatePassword_NotRequired(), handleValidationErrors],
  updatePasswordController
);

export default router;
