const express = require('express');
const mysql = require('mysql2');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Koneksi database
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

db.connect((err) => {
  if (err) {
    console.error('Database connection failed:', err.message);
    process.exit(1); // hentikan server jika koneksi gagal
  } else {
    console.log('Connected to MySQL database');
  }
});

// ==================== ENDPOINT ====================

// GET semua karyawan
app.get('/api/employees', (req, res) => {
  const sql = 'SELECT * FROM Employees';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// GET detail karyawan by ID
app.get('/api/employees/:id', (req, res) => {
  const { id } = req.params;
  const sql = 'SELECT * FROM Employees WHERE EmployeeID = ?';
  db.query(sql, [id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ message: 'Employee not found' });
    res.json(results[0]);
  });
});

// POST tambah karyawan
app.post('/api/employees', (req, res) => {
  const { Name, Position, Salary } = req.body;
  // Validasi
  if (!Name || Name.trim() === '') {
    return res.status(400).json({ message: 'Name is required' });
  }
  if (!Position || Position.trim() === '') {
    return res.status(400).json({ message: 'Position is required' });
  }
  if (!Salary || Salary <= 0) {
    return res.status(400).json({ message: 'Salary must be greater than 0' });
  }

  const sql = 'INSERT INTO Employees (Name, Position, Salary) VALUES (?, ?, ?)';
  db.query(sql, [Name.trim(), Position.trim(), Salary], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ message: 'Employee added', EmployeeID: result.insertId });
  });
});

// PUT update karyawan
app.put('/api/employees/:id', (req, res) => {
  const { id } = req.params;
  const { Name, Position, Salary } = req.body;
  if (!Name || Name.trim() === '') {
    return res.status(400).json({ message: 'Name is required' });
  }
  if (!Position || Position.trim() === '') {
    return res.status(400).json({ message: 'Position is required' });
  }
  if (!Salary || Salary <= 0) {
    return res.status(400).json({ message: 'Salary must be greater than 0' });
  }

  const sql = 'UPDATE Employees SET Name = ?, Position = ?, Salary = ? WHERE EmployeeID = ?';
  db.query(sql, [Name.trim(), Position.trim(), Salary, id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Employee not found' });
    res.json({ message: 'Employee updated' });
  });
});

// DELETE karyawan
app.delete('/api/employees/:id', (req, res) => {
  const { id } = req.params;
  const sql = 'DELETE FROM Employees WHERE EmployeeID = ?';
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Employee not found' });
    res.json({ message: 'Employee deleted' });
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});