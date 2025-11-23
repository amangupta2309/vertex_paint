import express from "express";

import { adminLogin } from "../../controllers/admin/auth.js";
import { adminLogout } from "../../controllers/admin/auth.js";

const router = express.Router();

router.post("/login", adminLogin);
router.post("/logout", adminLogout);

// router.get("/dashboard", verifyAdmin, (req, res) => {
//   res.json({ message: "Welcome Admin!", admin: req.admin });
// });

export default router;
