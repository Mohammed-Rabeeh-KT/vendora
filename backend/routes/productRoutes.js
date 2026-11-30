import express from "express";
import {
  createProduct,
  getMyListings,
  getMyOrders,
  getProductById,
  getProducts,
  updateProduct,
} from "../controllers/productController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getProducts);
router.get("/my-listings", protect, getMyListings);
router.get("/my-orders", protect, getMyOrders);
router.get("/:id", getProductById);
router.post("/", protect, createProduct);
router.put("/:id", protect, updateProduct);

export default router;
