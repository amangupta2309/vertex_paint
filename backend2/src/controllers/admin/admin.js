import db from "../../config/db.js";
import s3 from "../../config/aws.js";
import { PutObjectCommand } from "@aws-sdk/client-s3";

import dotenv from "dotenv";
dotenv.config();

export const getAdminList = async (req, res) => {

  try {
    const [rows] = await db.query(
    "SELECT id, name, email, status, created_at, updated_at FROM tbl_admin"
    );

    if (!rows || rows.length === 0) {
      return res.status(404).json({ message: "No rows found" });
    }

    res.status(200).json({
      success: true,
      total: rows.length,
      data: rows,
    });
  } catch (error) {
    console.error("Error fetching admin list:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getAdminProfile = async (req, res) => {
  try {
    const { id } = req.admin;

    const [rows] = await db.query(
      "SELECT id, name, email, status, created_at FROM tbl_admin WHERE id = ? LIMIT 1",
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Admin not found" });
    }

    res.json({ admin: rows[0] });
  } catch (error) {
    console.error("Error fetching admin profile:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getUsersByStatus = async (req, res) => {
  try {
    const { status } = req.params;
    console.log('testing', status);
    const search = req.query.search ? `%${req.query.search}%` : "%";
    // Count total approved users
    // const [countRows] = await db.query(
    //   "SELECT COUNT(*) AS total FROM tbl_user WHERE status = 'approved'"
    // );
    const [[{ total }]] = await db
      .query(
        `SELECT COUNT(*) AS total 
         FROM tbl_user 
         WHERE status = ? 
         AND (name LIKE ? OR city LIKE ? OR mobile LIKE ?)`,
        [status, search, search, search]
      );
    // const total = countRows[0].total;
    // Get page and pageSize from query params
    const page = parseInt(req.query.page) || 1;
    const pageSize = parseInt(req.query.pageSize) || total;

    const offset = (page - 1) * pageSize;

    

    // Fetch paginated users
    // const [users] = await db.query(
    //   "SELECT id, name, city, dealer_reference, paid_amount, pending_amount, mobile, status FROM tbl_user WHERE status = 'approved' LIMIT ? OFFSET ?",
    //   [pageSize, offset]
    // );

    const [users] = await db
      .query(
        `SELECT id, name, city, dealer_reference, paid_amount, pending_amount, mobile, status
         FROM tbl_user
         WHERE status = ? 
         AND (name LIKE ? OR city LIKE ? OR mobile LIKE ?)
         ORDER BY id DESC
         LIMIT ? OFFSET ?`,
        [status, search, search, search, pageSize, offset]
      );

    res.json({
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
      users,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Update user details
export const updateUser = async (req, res) => {
  const { id } = req.params;
  const { name, city, dealer_reference, mobile, status } = req.body;

  try {
    const [result] = await db.query(
      `UPDATE tbl_user 
       SET name = ?, city = ?, dealer_reference = ?, mobile = ?, status = ?, updated_at = NOW() 
       WHERE id = ?`,
      [name, city, dealer_reference, mobile, status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "User updated successfully" });
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// controllers/userController.js
export const deleteUser = async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await db.query("DELETE FROM tbl_user WHERE id = ?", [id]);
    if (result.affectedRows === 0)
      return res.status(404).json({ message: "User not found" });

    res.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database error", error });
  }
};

export const updateAdminProfile = async (req, res) => {
  const { id } = req.params;
  const { name, email} = req.body;

  try {
    const [result] = await db.query(
      `UPDATE tbl_admin 
       SET name = ?, email = ?, updated_at = NOW() 
       WHERE id = ?`,
      [name, email, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Admin not found" });
    }

    res.json({ message: "User updated successfully" });
  } catch (error) {
    console.error("Error updating admin:", error);
    res.status(500).json({ message: "Server error" });
  }
}

export const getCategories = async (req, res) => {
  const { page = 1, pageSize = 10, search = "" } = req.query;
  const offset = (page - 1) * pageSize;

  try {
    const [rows] = await db.query(
      `SELECT * FROM tbl_category 
       WHERE name LIKE ? 
       ORDER BY id DESC 
       LIMIT ? OFFSET ?`,
      [`%${search}%`, Number(pageSize), Number(offset)]
    );

    const [countResult] = await db.query(
      `SELECT COUNT(*) as total FROM tbl_category WHERE name LIKE ?`,
      [`%${search}%`]
    );

    res.json({
      categories: rows,
      totalPages: Math.ceil(countResult[0].total / pageSize),
      page: Number(page),
    });
  } catch (err) {
    console.error("Error fetching categories:", err);
    res.status(500).json({ message: "Error fetching categories" });
  }
};

export const uploadImage = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const fileName = `uploads/${Date.now()}-${req.file.originalname}`;

    await s3.send(
      new PutObjectCommand({
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: fileName,
        Body: req.file.buffer,
        ContentType: req.file.mimetype,
      })
    );

    const imageUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;

    res.json({ message: "Upload successful", imageUrl });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: "S3 Upload Failed" });
  }
};


