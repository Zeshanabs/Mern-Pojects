import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';
import OTP from '../models/otpModel.js';
import sendEmail from '../utils/sendEmail.js';

// Helper function to generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'shopnestsecretkey', {
    expiresIn: '30d',
  });
};

/**
 * Generate a random 6-digit numeric OTP, save to DB, and send via email.
 * Route: POST /api/auth/send-otp
 */
export const sendOtp = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: 'Email address is required' });
  }

  try {
    // Check if user already exists and is verified
    const userExists = await User.findOne({ email });
    if (userExists && userExists.isVerified) {
      return res.status(400).json({ message: 'User is already registered and verified' });
    }

    // Generate 6-digit OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

    // Save/Update OTP in database
    await OTP.findOneAndUpdate(
      { email },
      { otp: otpCode, createdAt: new Date() },
      { upsert: true, new: true }
    );

    // Send email via nodemailer
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
        <h2 style="color: #6366f1; text-align: center;">ShopNest Verification Code</h2>
        <p>Hello,</p>
        <p>Thank you for choosing ShopNest! Please use the following One-Time Password (OTP) to complete your signup process. This OTP is valid for 5 minutes.</p>
        <div style="font-size: 24px; font-weight: bold; text-align: center; margin: 30px 0; padding: 15px; background-color: #f3f4f6; color: #1f2937; letter-spacing: 5px; border-radius: 6px;">
          ${otpCode}
        </div>
        <p>If you did not initiate this request, please disregard this email.</p>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
        <p style="font-size: 12px; color: #9ca3af; text-align: center;">ShopNest E-Commerce Platform © 2026</p>
      </div>
    `;

    await sendEmail({
      email,
      subject: 'Verify your email with ShopNest OTP',
      html: emailHtml,
    });

    res.status(200).json({ message: 'OTP sent successfully to your email' });
  } catch (error) {
    console.error(`Error in sendOtp: ${error.message}`);
    res.status(500).json({ message: 'Failed to send OTP. Please try again later.' });
  }
};

/**
 * Register a user after validating their email OTP
 * Route: POST /api/auth/signup
 */
export const signup = async (req, res) => {
  const { name, email, password, otp } = req.body;

  if (!name || !email || !password || !otp) {
    return res.status(400).json({ message: 'All fields (name, email, password, OTP) are required' });
  }

  try {
    const userExists = await User.findOne({ email });
    if (userExists && userExists.isVerified) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Verify OTP code
    const otpRecord = await OTP.findOne({ email });
    if (!otpRecord || otpRecord.otp !== otp) {
      return res.status(400).json({ message: 'Invalid or expired OTP verification code' });
    }

    // Delete OTP once verified
    await OTP.deleteOne({ email });

    let user;
    if (userExists) {
      // User created previously but not verified, update record
      userExists.name = name;
      userExists.password = password;
      userExists.isVerified = true;
      user = await userExists.save();
    } else {
      // Create new user
      user = await User.create({
        name,
        email,
        password,
        isVerified: true,
        // Make the first user an admin for easy testing of admin dashboard
        role: (await User.countDocuments({})) === 0 ? 'admin' : 'user',
      });
    }

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error(`Error in signup: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Login user using credentials
 * Route: POST /api/auth/login
 */
export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    const user = await User.findOne({ email });

    if (user && !user.isVerified) {
      return res.status(400).json({ message: 'Email address is not verified. Please register again.' });
    }

    if (user && (await user.matchPassword(password))) {
      res.status(200).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error(`Error in login: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Get authenticated user profile details
 * Route: GET /api/auth/profile
 */
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (user) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Update authenticated user profile details
 * Route: PUT /api/auth/profile
 */
export const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      
      // Prevent updating email to an existing email belonging to someone else
      if (req.body.email && req.body.email !== user.email) {
        const emailTaken = await User.findOne({ email: req.body.email });
        if (emailTaken) {
          return res.status(400).json({ message: 'Email address is already in use' });
        }
        user.email = req.body.email;
      }

      if (req.body.password) {
        user.password = req.body.password;
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        token: generateToken(updatedUser._id),
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Get all users (Admin dashboard analytic)
 * Route: GET /api/auth/users
 */
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
