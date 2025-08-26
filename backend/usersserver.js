import dotenv from 'dotenv';
dotenv.config();  // MUST be first

import express from 'express';
import mysql from 'mysql2';
import cors from "cors";
import booksRoute from "./routes/books.js";
import bookshoplogin from "./routes/bookshoplogin.js"
import db from "./config/db.js"
// Express server port
const app = express();
const port = process.env.DB_PORT;

// Middleware
// in your Express backend index.js


app.use(cors({ origin: "*" }));


app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Debug: Log DB connection details (mask password for security)
console.log("🔍 Attempting MySQL connection with:");
console.log({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "Rajdeep@0342",
  database: process.env.DB_NAME || "old_books",
 
});

// MySQL connection
// const db = mysql.createConnection({
//   host: process.env.DB_HOST || "localhost",
//   user: process.env.DB_USER || "root",
//   password: process.env.DB_PASSWORD || "Rajdeep@0342",
//   database: process.env.DB_NAME || "oldbooks",
  
// });

db.connect(err => {
  if (err) {
    console.error('❌ MySQL connection error:', err);
    //process.exit(1);
  }
  console.log('✅ Connected to MySQL');

  // Create table if it doesn't exist
  
});

// Routes
app.use("/api/bookshop", bookshoplogin);
app.use('/api/books', booksRoute);
app.get('/api/buyers', (req, res) => {
  db.query('SELECT * FROM buyers', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get('/api/buyers/:id', (req, res) => {
  db.query('SELECT * FROM buyers WHERE id = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(results[0]);
  });
});

app.post('/api/buyers', (req, res) => {
  const { name, phone, email, location, password, role } = req.body;
  const sql = `
    INSERT INTO buyers (name, phone, email, location, password, role)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  db.query(sql, [name, phone, email, location, password, role], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ message: 'User created', id: result.insertId });
  });
});


app.put('/api/buyers/:id', (req, res) => {
  const { name, email, password_hash, phone, address, role, latitude, longitude } = req.body;
  const sql = `
    UPDATE buyers
    SET name = ?, email = ?, password_hash = ?, phone = ?, address = ?, role = ?, latitude = ?, longitude = ?
    WHERE id = ?
  `;
  db.query(sql, [name, email, password_hash, phone, address, role, latitude, longitude, req.params.id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'User updated' });
  });
});

app.delete('/api/buyers/:id', (req, res) => {
  db.query('DELETE FROM buyers WHERE id = ?', [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'User deleted' });
  });
});

app.get('/api/sellers', (req, res) => {
  db.query('SELECT * FROM sellers', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get('/api/sellers/:id', (req, res) => {
  db.query('SELECT * FROM sellers WHERE id = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(results[0]);
  });
});

app.post('/api/sellers', (req, res) => {
  const { name, phone, email, location, location_lat, location_lng, password, role } = req.body;

  const sql = `
    INSERT INTO sellers (name, phone, email, location, location_lat, location_lng, password, role)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(sql, [name, phone, email, location, location_lat, location_lng, password, role], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ message: 'User created', id: result.insertId });
  });
});


app.put('/api/sellers/:id', (req, res) => {
  const { name, email, password_hash, phone, address, role, latitude, longitude } = req.body;
  const sql = `
    UPDATE sellers
    SET name = ?, email = ?, password_hash = ?, phone = ?, address = ?, role = ?, latitude = ?, longitude = ?
    WHERE id = ?
  `;
  db.query(sql, [name, email, password_hash, phone, address, role, latitude, longitude, req.params.id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'User updated' });
  });
});

app.delete('/api/sellers/:id', (req, res) => {
  db.query('DELETE FROM sellers WHERE id = ?', [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'User deleted' });
  });
});










//Bookshops backend code


app.get('/api/bookshops', (req, res) => {
  const query = `
    SELECT id, name, owner_name, phone, email, location, latitude, longitude, created_at, image
    FROM bookshops
  `;
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});



















app.post('/api/orders', (req, res) => {
  const {
    book_id,
    seller_id,
    buyer_id,      // can be null or omitted
    bookshop_id,
    sale_type,
    price,
    buyer_lat,
    buyer_lng,
    status,       // optional, default to 'pending'
  } = req.body;

  const sql = `
    INSERT INTO orders 
      (book_id, seller_id, buyer_id, bookshop_id, sale_type, price, buyer_lat, buyer_lng, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  // Use NULL if buyer_id is undefined or null

  const buyerIdValue = buyer_id || null;
  const orderStatus = status || 'pending';

  db.query(
    sql,
    [
      book_id,
      seller_id,
      buyerIdValue,
      bookshop_id,
      sale_type,
      price,
      buyer_lat,
      buyer_lng,
      orderStatus,
    ],
    (err, result) => {
      if (err) {
        console.error("Error inserting order:", err);
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({ message: "Order created", id: result.insertId });
    }
  );
});












// GET all orders with joined details
app.get("/api/orders/details", async (req, res) => {
  try {
    const [rows] = await db.promise().query(`
      SELECT 
        o.id AS order_id,
        o.book_id,
        o.seller_id,
        o.buyer_id,
        o.bookshop_id,
        o.sale_type,
        o.price,
        o.buyer_lat,
        o.buyer_lng,
        o.status,
        o.created_at AS order_created_at,
        
        byr.name AS buyer_name,
        byr.location AS buyer_address,
        byr.phone AS buyer_phone,
        byr.email AS buyer_email,
        
        b.id AS book_db_id,
        b.title AS book_title,
        b.author AS book_author,
        b.price AS book_price,
        b.images AS book_images,

        s.id AS seller_db_id,
        s.name AS seller_name,
        s.phone AS seller_phone,
        s.email AS seller_email,
        s.location AS seller_location,
        s.location_lat AS seller_lat,
        s.location_lng AS seller_lng,

        bs.id AS bookshop_db_id,
        bs.name AS bookshop_name,
        bs.phone AS bookshop_phone,
        bs.email AS bookshop_email,
        bs.location AS bookshop_location,
        bs.location_lat AS bookshop_lat,
        bs.location_lng AS bookshop_lng

      FROM orders o
      LEFT JOIN books b 
        ON o.book_id = b.id
      LEFT JOIN sellers s 
        ON o.seller_id = s.id
      LEFT JOIN bookshops bs 
        ON o.bookshop_id = bs.id
      LEFT JOIN buyers byr
        ON o.buyer_id = byr.id;
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

















app.patch("/api/orders/:orderId/status", async (req, res) => {
  const orderId = req.params.orderId;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ error: "Status is required" });
  }

  try {
    const query = "UPDATE orders SET status = ? WHERE id = ?";
    const [result] = await db.execute(query, [status, orderId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    return res.json({ message: "Order status updated successfully" });
  } catch (error) {
    console.error("Error updating order status:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});





















// Fetch orders for a buyer
app.get('/api/orders/buyer/:buyer_id', (req, res) => {
  const buyerId = req.params.buyer_id;
  const sql = 'SELECT * FROM orders WHERE buyer_id = ? ORDER BY created_at DESC';
  db.query(sql, [buyerId], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Fetch orders for a seller
app.get('/api/orders/seller/:seller_id', (req, res) => {
  const sellerId = req.params.seller_id;
  const sql = 'SELECT * FROM orders WHERE seller_id = ? ORDER BY created_at DESC';
  db.query(sql, [sellerId], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

























// Start Express server
app.listen(port, () => {
  console.log(`🚀 Server running on http://localhost:${port}`);
});


// Start Express server

