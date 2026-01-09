import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';

// Generate JWT Token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRE || '7d',
    }
  );
};

// Login user
const loginUser = async (email, password) => {
  try {
    const user = await User.findOne({ where: { email } });

    if (!user) {
      throw {
        status: 401,
        message: 'Invalid email or password',
      };
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw {
        status: 401,
        message: 'Invalid email or password',
      };
    }

    const token = generateToken(user);
    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        address: user.address,
      },
    };
  } catch (error) {
    throw error;
  }
};

// Signup new user
const signupUser = async (userData) => {
  try {
    const newUser = await User.create({
      name: userData.name,
      email: userData.email,
      password: userData.password,
      address: userData.address,
      role: userData.role || 'normal_user',
    });

    const token = generateToken(newUser);
    return {
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        address: newUser.address,
      },
    };
  } catch (error) {
    throw error;
  }
};

export {
  generateToken,
  loginUser,
  signupUser,
};
