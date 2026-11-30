import express from "express";
import {
  adminLogin,
  getUsers,
  createUserByAdmin,
  updateUserByAdmin,
  deleteUserByAdmin,
  getAdminProducts,
  updateAdminProduct,
  deleteAdminProduct,
} from "../controllers/adminController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/login", adminLogin);

router.use(protect, adminOnly);

router.get("/users", getUsers);
router.post("/users", createUserByAdmin);
router.put("/users/:id", updateUserByAdmin);
router.delete("/users/:id", deleteUserByAdmin);

router.get("/products", getAdminProducts);
router.put("/products/:id", updateAdminProduct);
router.delete("/products/:id", deleteAdminProduct);

export default router;
