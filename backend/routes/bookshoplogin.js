import express from 'express';
import cloudinary from '../config/cloudinary.js';
import upload from '../config/multer.js';
import mysql from 'mysql2/promise.js';
import db from "../config/db.js"
const router = express.Router();

/**
 * 📌 Bookshop Login
 * POST /api/bookshops/login
 */
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  // Check if bookshop exists
  db.query("SELECT * FROM bookshops WHERE email = ? AND password = ?", [email, password], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }

    if (results.length === 0) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const bookshop = results[0];

    res.json({
      message: "Login successful",
      bookshop: {
        id: bookshop.id,
        name: bookshop.name,
        owner_name: bookshop.owner_name,
        email: bookshop.email,
        phone: bookshop.phone,
        location: bookshop.location,
        latitude: bookshop.location_lat,
        longitude: bookshop.location_lng,
        image: bookshop.image,
        role:bookshop.role,
      }
    });
  });
});


router.get("/:id", (req, res) => {
  const bookshopId = req.params.id;

  const sql = "SELECT id, name, email, phone, location_lat, location_lng, role FROM bookshops WHERE id = ?";
  db.query(sql, [bookshopId], (err, results) => {
    if (err) {
      console.error("Error fetching bookshop:", err);
      return res.status(500).json({ message: "Database error" });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: "Bookshop not found" });
    }

    res.json(results[0]); // send single bookshop object
  });
});

export default router;
