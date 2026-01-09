import express from 'express';
import { login, signup } from '../controllers/authController.js';
import {
  validateEmail,
  validatePassword,
  validateName,
  validateAddress,
  handleValidationErrors,
} from '../validators/validationRules.js';

const router = express.Router();

// Login route
router.post('/login', [validateEmail(), handleValidationErrors], login);

// Signup route
router.post(
  '/signup',
  [
    validateName(),
    validateEmail(),
    validatePassword(),
    validateAddress(),
    handleValidationErrors,
  ],
  signup
);

export default router;
