import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { AppError } from "./errorMiddleware.js";

export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new AppError("Not authorized, token missing", 401));
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password -refreshTokens");

    if (!user) {
      return next(new AppError("Not authorized, user no longer exists", 401));
    }

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    };
    next();
  } catch {
    next(new AppError("Not authorized, token invalid or expired", 401));
  }
};

export const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return next(new AppError("Forbidden: Admin access required", 403));
  }
  next();
};
