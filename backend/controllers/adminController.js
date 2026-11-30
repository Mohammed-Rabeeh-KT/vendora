import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Product from "../models/Products.js";
import { AppError } from "../middleware/errorMiddleware.js";
import { attachSession, formatUser } from "./authController.js";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const isValidImageSource = (value) =>
  /^https?:\/\/.+/i.test(value) ||
  /^data:image\/(png|jpe?g|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/i.test(value);

const formatAdminUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
});

// POST /api/admin/login
export const adminLogin = async (req, res, next) => {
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

    if (user.role !== "admin") {
      return next(new AppError("Forbidden: Admin privileges required", 403));
    }

    const token = await attachSession(user, res);

    res.json({
      token,
      user: formatUser(user),
      message: `Welcome to Admin Portal, ${user.name}!`,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/users?page=1&limit=8&search=
export const getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 8, search = "" } = req.query;
    const filter = {};

    if (search && search.trim()) {
      const safePattern = escapeRegex(search.trim());
      filter.$or = [
        { name: { $regex: safePattern, $options: "i" } },
        { email: { $regex: safePattern, $options: "i" } },
      ];
    }

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 8));

    const total = await User.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / parsedLimit));
    const currentPage = Math.min(parsedPage, totalPages);
    const skip = (currentPage - 1) * parsedLimit;

    const users = await User.find(filter)
      .select("-password -refreshTokens")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parsedLimit);

    res.json({
      users: users.map(formatAdminUser),
      pagination: {
        page: currentPage,
        limit: parsedLimit,
        total,
        totalPages,
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/admin/users
export const createUserByAdmin = async (req, res, next) => {
  try {
    const { name, email, password, role = "user" } = req.body;

    if (!name || !email || !password) {
      return next(new AppError("Name, email, and password are required", 400));
    }
    if (name.trim().length < 2) {
      return next(new AppError("Name must be at least 2 characters", 400));
    }
    if (!["user", "admin"].includes(role)) {
      return next(new AppError("Role must be 'user' or 'admin'", 400));
    }
    if (password.length < 6) {
      return next(new AppError("Password must be at least 6 characters", 400));
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return next(new AppError("Please enter a valid email address", 400));
    }

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return next(new AppError("A user with this email already exists", 409));
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role,
    });

    res.status(201).json({
      user: formatAdminUser(user),
      message: "User created successfully",
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/admin/users/:id
export const updateUserByAdmin = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, role, password } = req.body;

    const user = await User.findById(id);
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
        return next(new AppError("Email is already in use by another user", 409));
      }
      user.email = normalizedEmail;
    }

    if (role !== undefined) {
      if (!["user", "admin"].includes(role)) {
        return next(new AppError("Role must be 'user' or 'admin'", 400));
      }
      if (user._id.toString() === req.user.id && role !== "admin") {
        return next(new AppError("You cannot remove your own admin role", 400));
      }
      user.role = role;
    }

    if (password) {
      if (password.length < 6) {
        return next(new AppError("Password must be at least 6 characters", 400));
      }
      user.password = await bcrypt.hash(password, 10);
    }

    await user.save();

    res.json({
      user: formatAdminUser(user),
      message: "User updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/admin/users/:id
export const deleteUserByAdmin = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (id === req.user.id) {
      return next(new AppError("You cannot delete your own admin account", 400));
    }

    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return next(new AppError("User not found", 404));
    }

    await Product.deleteMany({ seller: id, isSold: false });

    res.json({
      success: true,
      message: `User "${user.name}" deleted successfully`,
      deletedId: id,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/products?page=1&limit=8&search=&category=&status=
export const getAdminProducts = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 8,
      search = "",
      category = "All",
      status = "All",
    } = req.query;

    const filter = {};

    if (category && category !== "All") {
      filter.category = category;
    }

    if (status === "Available") {
      filter.isSold = false;
    } else if (status === "Sold") {
      filter.isSold = true;
    }

    if (search && search.trim()) {
      const safePattern = escapeRegex(search.trim());
      filter.$or = [
        { title: { $regex: safePattern, $options: "i" } },
        { description: { $regex: safePattern, $options: "i" } },
      ];
    }

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 8));

    const total = await Product.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / parsedLimit));
    const currentPage = Math.min(parsedPage, totalPages);
    const skip = (currentPage - 1) * parsedLimit;

    const products = await Product.find(filter)
      .populate("seller", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parsedLimit);

    res.json({
      products,
      pagination: {
        page: currentPage,
        limit: parsedLimit,
        total,
        totalPages,
      },
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/admin/products/:id
export const updateAdminProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return next(new AppError("Product not found", 404));
    }

    const { title, description, price, category, imageUrl, isSold } = req.body;

    if (price !== undefined && (Number.isNaN(Number(price)) || Number(price) <= 0)) {
      return next(new AppError("Price must be a positive number", 400));
    }
    if (description !== undefined && description.trim().length < 10) {
      return next(new AppError("Description must be at least 10 characters", 400));
    }
    if (imageUrl !== undefined && !isValidImageSource(imageUrl.trim())) {
      return next(
        new AppError("Image must be a valid http(s) URL or uploaded image", 400)
      );
    }

    product.title = title !== undefined ? title.trim() : product.title;
    product.description =
      description !== undefined ? description.trim() : product.description;
    product.price = price !== undefined ? Number(price) : product.price;
    product.category = category ?? product.category;
    product.imageUrl = imageUrl !== undefined ? imageUrl.trim() : product.imageUrl;
    if (typeof isSold === "boolean") {
      product.isSold = isSold;
      if (!isSold) {
        product.buyer = null;
        product.soldAt = null;
      }
    }

    const updated = await product.save();
    const populated = await updated.populate("seller", "name email");

    res.json({
      product: populated,
      message: "Product updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/admin/products/:id
export const deleteAdminProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return next(new AppError("Product not found", 404));
    }

    res.json({
      success: true,
      message: `Product "${product.title}" deleted successfully`,
      deletedId: req.params.id,
    });
  } catch (error) {
    next(error);
  }
};
