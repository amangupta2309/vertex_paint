// routes/categoryRoutes.js
import express from "express";
import { verifyAdmin } from "../../middleware/adminAuthMiddleware.js";
import { createCategory } from "../../controllers/admin/categoryController.js";

const router = express.Router();

// Upload image to S3
// router.post("/upload", upload.single("image"),uploadCategoryImage);
router.post("/categories/create", verifyAdmin, createCategory);


// // CRUD
// router.get("/", getCategories);
// router.put("/:id", updateCategory);

export default router;
