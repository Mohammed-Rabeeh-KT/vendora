import Product from "../models/Products.js";
import { AppError } from "../middleware/errorMiddleware.js";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const isValidImageSource = (value) =>
  /^https?:\/\/.+/i.test(value) ||
  /^data:image\/(png|jpe?g|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/i.test(value);

const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  price_asc: { price: 1, createdAt: -1 },
  price_desc: { price: -1, createdAt: -1 },
  title_asc: { title: 1 },
};

// GET /api/products?category=Electronics&minPrice=100&maxPrice=5000&search=iphone&sort=newest&page=1&limit=8
export const getProducts = async (req, res, next) => {
  try {
    const {
      category,
      minPrice,
      maxPrice,
      search,
      sort = "newest",
      page = 1,
      limit = 8,
    } = req.query;

    // Core rule: Sold products should NEVER appear in listings
    const filter = { isSold: false };

    if (category && category !== "All") {
      filter.category = category;
    }

    if (minPrice !== undefined && minPrice !== "") {
      const parsedMin = Number(minPrice);
      if (Number.isNaN(parsedMin) || parsedMin < 0) {
        return next(new AppError("minPrice must be a valid non-negative number", 400));
      }
      filter.price = { ...filter.price, $gte: parsedMin };
    }

    if (maxPrice !== undefined && maxPrice !== "") {
      const parsedMax = Number(maxPrice);
      if (Number.isNaN(parsedMax) || parsedMax < 0) {
        return next(new AppError("maxPrice must be a valid non-negative number", 400));
      }
      filter.price = { ...filter.price, $lte: parsedMax };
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

    const sortQuery = SORT_OPTIONS[sort] || SORT_OPTIONS.newest;

    const products = await Product.find(filter)
      .populate("seller", "name email")
      .sort(sortQuery)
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

// GET /api/products/:id
export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("seller", "name email")
      .populate("buyer", "name email");
    if (!product) {
      return next(new AppError("Product not found", 404));
    }
    res.json(product);
  } catch (error) {
    next(error);
  }
};

// GET /api/products/my-listings?page=1&limit=6&status=All (Protected)
export const getMyListings = async (req, res, next) => {
  try {
    const { page = 1, limit = 6, status = "All" } = req.query;
    const baseFilter = { seller: req.user.id };
    const filter = { ...baseFilter };

    if (status === "Sold") {
      filter.isSold = true;
    } else if (status === "Available") {
      filter.isSold = false;
    }

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 6));

    const [total, totalCount, soldCount] = await Promise.all([
      Product.countDocuments(filter),
      Product.countDocuments(baseFilter),
      Product.countDocuments({ ...baseFilter, isSold: true }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / parsedLimit));
    const currentPage = Math.min(parsedPage, totalPages);
    const skip = (currentPage - 1) * parsedLimit;

    const products = await Product.find(filter)
      .populate("seller", "name email")
      .populate("buyer", "name email")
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
      summary: {
        totalCount,
        soldCount,
        availableCount: totalCount - soldCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/products/my-orders?page=1&limit=6 (Protected)
export const getMyOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 6 } = req.query;
    const filter = { buyer: req.user.id, isSold: true };

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 6));

    const [total, allPrices] = await Promise.all([
      Product.countDocuments(filter),
      Product.find(filter).select("price"),
    ]);
    const totalSpent = allPrices.reduce((sum, item) => sum + Number(item.price), 0);

    const totalPages = Math.max(1, Math.ceil(total / parsedLimit));
    const currentPage = Math.min(parsedPage, totalPages);
    const skip = (currentPage - 1) * parsedLimit;

    const products = await Product.find(filter)
      .populate("seller", "name email")
      .sort({ soldAt: -1, updatedAt: -1 })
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
      summary: {
        totalOrders: total,
        totalSpent,
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/products (Protected)
export const createProduct = async (req, res, next) => {
  try {
    const { title, description, price, category, imageUrl } = req.body;

    if (!title || !description || price === undefined || !category || !imageUrl) {
      return next(new AppError("All product fields are required", 400));
    }
    if (Number.isNaN(Number(price)) || Number(price) <= 0) {
      return next(new AppError("Price must be a positive number", 400));
    }
    if (description.trim().length < 10) {
      return next(new AppError("Description must be at least 10 characters", 400));
    }
    if (!isValidImageSource(imageUrl.trim())) {
      return next(
        new AppError("Image must be a valid http(s) URL or uploaded image", 400)
      );
    }

    const product = await Product.create({
      title: title.trim(),
      description: description.trim(),
      price: Number(price),
      category,
      imageUrl: imageUrl.trim(),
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
    product.description = description !== undefined ? description.trim() : product.description;
    product.price = price !== undefined ? Number(price) : product.price;
    product.category = category ?? product.category;
    product.imageUrl = imageUrl !== undefined ? imageUrl.trim() : product.imageUrl;

    const updated = await product.save();
    const populated = await updated.populate("seller", "name email");
    res.json(populated);
  } catch (error) {
    next(error);
  }
};
