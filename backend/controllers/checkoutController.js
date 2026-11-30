import Product from "../models/Products.js";
import { AppError } from "../middleware/errorMiddleware.js";

// POST /api/checkout (Protected)
export const processCheckout = async (req, res, next) => {
  try {
    const { productIds } = req.body;

    if (!Array.isArray(productIds) || productIds.length === 0) {
      return next(new AppError("No products selected for checkout", 400));
    }

    const result = await Product.updateMany(
      { _id: { $in: productIds }, isSold: false },
      { $set: { isSold: true } }
    );

    if (result.modifiedCount === 0) {
      return next(new AppError("Selected products are already sold or unavailable", 400));
    }

    res.json({
      success: true,
      message: "Checkout successful! Items marked as sold.",
      soldIds: productIds,
    });
  } catch (error) {
    next(error);
  }
};
