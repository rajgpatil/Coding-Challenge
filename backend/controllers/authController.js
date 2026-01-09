import { loginUser, signupUser } from '../utils/authUtils.js';

// Login controller
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    const result = await loginUser(email, password);
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Signup controller
const signup = async (req, res, next) => {
  try {
    const { name, email, password, address, role } = req.body;

    if (!name || !email || !password || !address) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required',
      });
    }

    const result = await signupUser({
      name,
      email,
      password,
      address,
      role
    });

    res.status(201).json({
      success: true,
      message: 'Signup successful',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export {
  login,
  signup,
};
