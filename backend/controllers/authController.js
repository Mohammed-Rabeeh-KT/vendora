import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { AppError } from "../middleware/errorMiddleware.js";

const REFRESH_COOKIE_NAME = "vendora_refresh_token";
const MAX_ACTIVE_SESSIONS = 5;

const getRefreshSecret = () =>
  process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET;

const generateAccessToken = (user) =>
  jwt.sign(
    {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: "15m" }
  );

const generateRefreshToken = (user) =>
  jwt.sign({ id: user._id }, getRefreshSecret(), { expiresIn: "7d" });

const getCookieOptions = () => ({
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/",
});

export const attachSession = async (user, res) => {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  user.refreshTokens = [
    ...user.refreshTokens.slice(-(MAX_ACTIVE_SESSIONS - 1)),
    refreshToken,
  ];
  await user.save();

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, getCookieOptions());
  return accessToken;
};

export const formatUser = (user) => ({
  id: user._id || user.id,
  name: user.name,
  email: user.email,
  role: user.role,
});

// POST /api/auth/register
export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return next(new AppError("Name, email, and password are required", 400));
    }
    if (name.trim().length < 2) {
      return next(new AppError("Name must be at least 2 characters", 400));
    }
    if (password.length < 6) {
      return next(new AppError("Password must be at least 6 characters", 400));
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return next(new AppError("User already exists with this email", 409));
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    const token = await attachSession(user, res);

    res.status(201).json({
      token,
      user: formatUser(user),
      message: "Account created successfully! Welcome to Vendora.",
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new AppError("Email and password are required", 400));
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return next(new AppError("Invalid email or password", 401));
    }

    if (user.role === "admin") {
      return next(
        new AppError("Admin accounts must sign in at /admin/login", 403)
      );
    }

    const token = await attachSession(user, res);

    res.json({
      token,
      user: formatUser(user),
      message: `Welcome back, ${user.name}!`,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/refresh
export const refreshAccessToken = async (req, res, next) => {
  try {
    const incomingToken = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!incomingToken) {
      return next(new AppError("Refresh token missing. Please log in again.", 401));
    }

    let decoded;
    try {
      decoded = jwt.verify(incomingToken, getRefreshSecret());
    } catch {
      res.clearCookie(REFRESH_COOKIE_NAME, { path: "/" });
      return next(new AppError("Session expired. Please log in again.", 401));
    }

    const user = await User.findById(decoded.id);
    if (!user || !user.refreshTokens.includes(incomingToken)) {
      res.clearCookie(REFRESH_COOKIE_NAME, { path: "/" });
      return next(new AppError("Invalid session. Please log in again.", 401));
    }

    // Rotate refresh token
    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);
    user.refreshTokens = [
      ...user.refreshTokens
        .filter((t) => t !== incomingToken)
        .slice(-(MAX_ACTIVE_SESSIONS - 1)),
      newRefreshToken,
    ];
    await user.save();

    res.cookie(REFRESH_COOKIE_NAME, newRefreshToken, getCookieOptions());

    res.json({
      token: newAccessToken,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/logout
export const logoutUser = async (req, res, next) => {
  try {
    const incomingToken = req.cookies?.[REFRESH_COOKIE_NAME];
    if (incomingToken) {
      await User.updateOne(
        { refreshTokens: incomingToken },
        { $pull: { refreshTokens: incomingToken } }
      );
    }

    res.clearCookie(REFRESH_COOKIE_NAME, { path: "/" });
    res.json({ success: true, message: "Logged out successfully" });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me (Protected)
export const getProfile = async (req, res) => {
  res.json({ user: formatUser(req.user) });
};

// PUT /api/auth/profile (Protected)
export const updateProfile = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) {
      return next(new AppError("User not found", 404));
    }

    if (name !== undefined) {
      if (name.trim().length < 2) {
        return next(new AppError("Name must be at least 2 characters", 400));
      }
      user.name = name.trim();
    }

    if (email !== undefined) {
      const normalizedEmail = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return next(new AppError("Please enter a valid email address", 400));
      }
      const existing = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: user._id },
      });
      if (existing) {
        return next(new AppError("Email is already in use by another account", 409));
      }
      user.email = normalizedEmail;
    }

    if (password) {
      if (password.length < 6) {
        return next(new AppError("Password must be at least 6 characters", 400));
      }
      user.password = await bcrypt.hash(password, 10);
    }

    await user.save();
    const token = generateAccessToken(user);

    res.json({
      token,
      user: formatUser(user),
      message: "Profile updated successfully",
    });
  } catch (error) {
    next(error);
  }
};
