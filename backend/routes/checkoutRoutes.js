import express from "express";
import { processCheckout } from "../controllers/checkoutController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, processCheckout);

export default router;
