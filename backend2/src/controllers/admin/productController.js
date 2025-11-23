import db from "../../config/db.js";

export const getProductsList = async (req, res) => {
  const { page = 1, pageSize = 10, search = "" } = req.query;
  const offset = (page - 1) * pageSize;

  try {
    const [rows] = await db.query(
      `SELECT * FROM tbl_product
       WHERE name LIKE ? 
       ORDER BY id DESC 
       LIMIT ? OFFSET ?`,
      [`%${search}%`, Number(pageSize), Number(offset)]
    );

    const [countResult] = await db.query(
      `SELECT COUNT(*) as total FROM tbl_product WHERE name LIKE ?`,
      [`%${search}%`]
    );

    res.json({
      products: rows,
      totalPages: Math.ceil(countResult[0].total / pageSize),
      page: Number(page),
    });
  } catch (err) {
    console.error("Error fetching products:", err);
    res.status(500).json({ message: "Error fetching products" });
  }
};