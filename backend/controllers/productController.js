import Product from "../models/Products.js";
import { AppError } from "../middleware/errorMiddleware.js";

// GET /api/products?category=Electronics&minPrice=100&maxPrice=5000&search=iphone
export const getProducts = async (req, res, next) => {
  try {
    const { category, minPrice, maxPrice, search } = req.query;

    // Core rule: Sold products should NEVER appear in listings
    const filter = { isSold: false };

    if (category && category !== "All") {
      filter.category = category;
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    if (search) {
      filter.title = { $regex: search, $options: "i" };
    }

    const products = await Product.find(filter)
      .populate("seller", "name email")
      .sort({ createdAt: -1 });

    res.json(products);
  } catch (error) {
    next(error);
  }
};

// GET /api/products/:id
export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate("seller", "name email");
    if (!product) {
      return next(new AppError("Product not found", 404));
    }
    res.json(product);
  } catch (error) {
    next(error);
  }
};

// POST /api/products (Protected)
export const createProduct = async (req, res, next) => {
  try {
    const { title, description, price, category, imageUrl } = req.body;

    if (!title || !description || !price || !category || !imageUrl) {
      return next(new AppError("All product fields are required", 400));
    }
    if (Number(price) <= 0) {
      return next(new AppError("Price must be a positive number", 400));
    }
    if (description.trim().length < 10) {
      return next(new AppError("Description must be at least 10 characters", 400));
    }

    const product = await Product.create({
      title,
      description,
      price: Number(price),
      category,
      imageUrl,
      seller: req.user.id,
    });

    const populated = await product.populate("seller", "name email");
    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// PUT /api/products/:id (Protected + Owner Authorization)
export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return next(new AppError("Product not found", 404));
    }

    // Authorization check: only the seller can update their own listing
    if (product.seller.toString() !== req.user.id) {
      return next(new AppError("Forbidden: You can only edit your own listings", 403));
    }

    const { title, description, price, category, imageUrl } = req.body;
    if (price !== undefined && Number(price) <= 0) {
      return next(new AppError("Price must be a positive number", 400));
    }

    product.title = title ?? product.title;
    product.description = description ?? product.description;
    product.price = price !== undefined ? Number(price) : product.price;
    product.category = category ?? product.category;
    product.imageUrl = imageUrl ?? product.imageUrl;

    const updated = await product.save();
    const populated = await updated.populate("seller", "name email");
    res.json(populated);
  } catch (error) {
    next(error);
  }
};
