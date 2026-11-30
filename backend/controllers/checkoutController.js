import Product from "../models/Products.js";
import { AppError } from "../middleware/errorMiddleware.js";

// POST /api/checkout (Protected)
export const processCheckout = async (req, res, next) => {
  try {
    const { productIds } = req.body;

    if (!Array.isArray(productIds) || productIds.length === 0) {
      return next(new AppError("No products selected for checkout", 400));
    }

    const uniqueIds = [...new Set(productIds)];
    const products = await Product.find({ _id: { $in: uniqueIds } });

    if (products.length !== uniqueIds.length) {
      return next(new AppError("One or more selected products were not found", 404));
    }

    const alreadySold = products.some((p) => p.isSold);
    if (alreadySold) {
      return next(new AppError("One or more selected products are already sold", 400));
    }

    const ownListing = products.some((p) => p.seller.toString() === req.user.id);
    if (ownListing) {
      return next(new AppError("You cannot purchase your own listing", 400));
    }

    const result = await Product.updateMany(
      { _id: { $in: uniqueIds }, isSold: false },
      { $set: { isSold: true, buyer: req.user.id, soldAt: new Date() } }
    );

    if (result.modifiedCount !== uniqueIds.length) {
      return next(new AppError("Selected products are already sold or unavailable", 400));
    }

    res.json({
      success: true,
      message: "Checkout successful! Items marked as sold.",
      soldIds: uniqueIds,
    });
  } catch (error) {
    next(error);
  }
};
