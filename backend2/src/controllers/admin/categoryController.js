import s3 from "../../config/aws.js";
import multer from "multer";
import multerS3 from "multer-s3";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import db from "../../config/db.js";
import dotenv from "dotenv";
dotenv.config();
// import Category from "../models/categoryModel.js"; // assuming you have a Mongoose model


// // MULTER CONFIG
// const upload = multer({
//   storage: multerS3({
//     s3: s3,
//     bucket: process.env.AWS_BUCKET_NAME,
//     key: function (req, file, cb) {
//       const fileName = `uploads/${Date.now()}-${file.originalname}`;
//       cb(null, fileName);
//     },
//   }),
// });

// export const uploadCategoryImage = (req, res) => {
//   upload.single("image")(req, res, function (err) {

//     if (err) {
//       console.error("Upload error:", err);
//       return res.status(500).json({ error: "Upload failed" });
//     }

//     if (!req.file) {
//       return res.status(400).json({ error: "No file uploaded" });
//     }

//     console.log("Uploaded file:", req.file);

//     return res.json({
//       message: "Upload successful",
//       imageUrl: req.file.location,  // S3 public URL
//     });
//   });
// };


// export const uploadCategoryImage = async (req, res) => {
//   try {
//     if (!req.file) return res.status(400).json({ error: "No file uploaded" });

//     const fileName = `uploads/${Date.now()}-${req.file.originalname}`;

//     await s3.send(
//       new PutObjectCommand({
//         Bucket: process.env.AWS_BUCKET_NAME,
//         Key: fileName,
//         Body: req.file.buffer,
//         ContentType: req.file.mimetype,
//       })
//     );

//     const imageUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;

//     res.json({ message: "Upload successful", imageUrl });
//   } catch (err) {
//     console.error("Upload error:", err);
//     res.status(500).json({ error: "S3 Upload Failed" });
//   }
// };

export const updateCategory = async (req, res) => {
  const { id } = req.params;
  const { name, description, image } = req.body;

  console.log(req.body);

  try {
    const [result] = await db.query(
      `UPDATE tbl_category 
       SET name = ?, image = ?, description = ? 
       WHERE id = ?`,
      [name, image, description, id]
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

export const createCategory = async (req, res) => {
  const { name, description, image } = req.body;

  console.log(req.body);

  try {
    const [result] = await db.query(
      `INSERT INTO tbl_category (name, image, description) 
       VALUES (?, ?, ?)`,
      [name, image, description]
    );

    res.status(201).json({ message: "Category created successfully", categoryId: result.insertId });
  } catch (error) {
    console.error("Error creating category:", error);
    res.status(500).json({ message: "Server error" });
  }
}      