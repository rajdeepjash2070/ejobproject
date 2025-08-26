import express from 'express';
import cloudinary from '../config/cloudinary.js';
import upload from '../config/multer.js';
import mysql from 'mysql2';
import db from "../config/db.js"; // mysql2 connection

const router = express.Router();

// 📌 GET /api/books/:id
router.get("/:id", (req, res) => {
  const { id } = req.params;

  db.query("SELECT * FROM books WHERE id = ?", [id], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "Database error" });
    }

    if (results.length === 0) {
      return res.status(404).json({ error: "Book not found" });
    }

    const book = results[0];

    if (book.images) {
      if (typeof book.images === "string") {
        book.images = book.images.split(",").map(url => url.trim());
      } else if (!Array.isArray(book.images)) {
        book.images = [];
      }
    } else {
      book.images = [];
    }

    res.json(book);
  });
});

// 📌 GET /api/books
router.get('/', (req, res) => {
  db.query('SELECT * FROM books ORDER BY id DESC', (error, rows) => {
    if (error) {
      console.error(error);
      return res.status(500).json({ message: 'Server error', error });
    }
    res.json(rows);
  });
});

// 📌 POST /api/books
router.post("/", upload.array("images", 5), (req, res) => {
  const {
    title,
    author,
    isbn,
    price,
    condition,
    years_used,
    exam_name,
    description,
    location_lat,
    location_lng,
    subject,
    upi_id,
    seller_id,
    bookshop_id,
  } = req.body;

  if (!title || !author || !isbn || !price ||!subject) {
    return res.status(400).json({ message: "Please fill in all required fields" });
  }

  // Upload images to Cloudinary
  let imageUrls = [];

  const uploadImages = (files, index, done) => {
    if (index >= files.length) return done();
    const file = files[index];
    cloudinary.uploader.upload(file.path, { folder: "books" }, (err, result) => {
      if (!err && result) {
        imageUrls.push(result.secure_url);
      }
      uploadImages(files, index + 1, done);
    });
  };

  if (req.files && req.files.length > 0) {
    uploadImages(req.files, 0, () => insertBook());
  } else {
    insertBook();
  }

  function insertBook() {
    const sql = `
      INSERT INTO books (
        title, author, isbn, price, \`condition\`, years_used, exam_name,
        description, location_lat, location_lng, upi_id,
        seller_id, bookshop_id, images,subject
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(sql, [
      title,
      author,
      isbn,
      price,
      condition,
      years_used,
      exam_name,
      description,
      location_lat || null,
      location_lng || null,
      upi_id,
      
      seller_id ? parseInt(seller_id, 10) : null,
      bookshop_id ? parseInt(bookshop_id, 10) : null,
      JSON.stringify(imageUrls),
      subject,
    ], (err) => {
      if (err) {
        console.error("Error uploading book:", err);
        return res.status(500).json({ message: "Server error" });
      }
      res.status(201).json({ message: "Book uploaded successfully" });
    });
  }
});

export default router;
