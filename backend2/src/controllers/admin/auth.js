import jwt from "jsonwebtoken";
import db from "../../config/db.js";

export const adminLogin = async (req, res) => {
  const { email, password } = req.body;
  console.log("Admin login attempt:", email);

  try {
    const [rows] = await db.query(
      "SELECT * FROM tbl_admin WHERE email = ? AND password = ? LIMIT 1",
      [email, password]
    );

    if (rows.length === 0)
      return res.status(401).json({ message: "Invalid email or password" });

    const admin = rows[0];

    if (admin.status === "0")
      return res.status(403).json({ message: "Admin is inactive" });

    const token = jwt.sign(
      { id: admin.id, email: admin.email, role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Send JWT as HttpOnly cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // only HTTPS in production
      sameSite: "Strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return res.json({
      message: "Login successful",
      admin: { id: admin.id, name: admin.name, email: admin.email }
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const adminLogout = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "Strict",
    secure: process.env.NODE_ENV === "production",
  });
  res.json({ message: "Logged out successfully" });
};

// jwt = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhbWFuQGdtYWlsLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc2MjI4MzM1NSwiZXhwIjoxNzYyODg4MTU1fQ.XI12ZMqyJ3END0tnouWdMK8xCvE8lp_iJ73CPfTmsag