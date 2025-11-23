import express from "express";

// import { adminLogin } from "../../controllers/admin/auth.js";
import { verifyAdmin } from "../../middleware/adminAuthMiddleware.js";
import { getAdminList } from "../../controllers/admin/admin.js";
import { getAdminProfile } from "../../controllers/admin/admin.js";
import { getUsersByStatus } from "../../controllers/admin/admin.js";
import { updateUser } from "../../controllers/admin/admin.js";
import { deleteUser } from "../../controllers/admin/admin.js";
import { updateAdminProfile } from "../../controllers/admin/admin.js";
import { getCategories } from "../../controllers/admin/admin.js";
import {updateCategory} from "../../controllers/admin/categoryController.js";
import { uploadImage } from "../../controllers/admin/admin.js";
import { getProductsList } from "../../controllers/admin/productController.js";
import multer from "multer";


const router = express.Router();

// Multer memory storage
const upload = multer({ storage: multer.memoryStorage() });

router.get("/me", verifyAdmin, getAdminProfile);
router.get("/adminList", verifyAdmin, getAdminList);
router.get("/users/:status",verifyAdmin, getUsersByStatus);
router.put("/user/edit/:id", verifyAdmin, updateUser);
router.delete("/user/delete/:id", verifyAdmin, deleteUser);
router.put("/update/profile/:id", verifyAdmin, updateAdminProfile);
router.get("/categories", verifyAdmin, getCategories);
router.post("/upload", upload.single("image"),uploadImage);
router.put("/categories/:id", verifyAdmin, updateCategory);

router.get("/products", verifyAdmin, getProductsList);
// router.get("/dashboard", verifyAdmin, (req, res) => {
//   res.json({ message: "Welcome Admin!", admin: req.admin });
// });

export default router;
