const express = require('express');
const app = express();
const pool = require('./db');

app.use(express.json());

app.get('/', (req, res) => {
  res.send('Server jalan Tuan 🔥');
});

app.listen(3000, () => {
  console.log('Server running di port 3000');
});

 pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('Error koneksi database', err);
  } else {
    console.log('Database connected:', res.rows);
  }
});
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url} - ${new Date().toISOString()}`);
  next();
});
//GET ALL TASK
app.get('/tasks', async (req, res) => {
  const result = await pool.query('SELECT * FROM tasks ORDER BY id');
  res.json(result.rows);
});
//POST TASK
app.post('/tasks', async (req, res) => {
  const { title, description } = req.body;

  // VALIDASI WAJIB
  if (!title || title.trim() === '') {
    return res.status(400).json({ message: 'Title tidak boleh kosong' });
  }

  const result = await pool.query(
    'INSERT INTO tasks (title, description) VALUES ($1, $2) RETURNING *',
    [title, description]
  );

  res.status(201).json(result.rows[0]);
});
//GET BY ID
app.get('/tasks/:id', async (req, res) => {
  const result = await pool.query(
    'SELECT * FROM tasks WHERE id = $1',
    [req.params.id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ message: 'Task tidak ditemukan' });
  }

  res.json(result.rows[0]);
});
//DELETE
app.delete('/tasks/:id', async (req, res) => {
  const check = await pool.query(
    'SELECT * FROM tasks WHERE id = $1',
    [req.params.id]
  );

  if (check.rows.length === 0) {
    return res.status(404).json({ message: 'Task tidak ditemukan' });
  }

  await pool.query('DELETE FROM tasks WHERE id = $1', [req.params.id]);

  res.json({ message: 'Task berhasil dihapus' });
});
//PUT
app.put('/tasks/:id', async (req, res) => {
  const { title, description, is_completed } = req.body;

  const check = await pool.query(
    'SELECT * FROM tasks WHERE id = $1',
    [req.params.id]
  );

  if (check.rows.length === 0) {
    return res.status(404).json({ message: 'Task tidak ditemukan' });
  }

  const result = await pool.query(
    `UPDATE tasks 
     SET title = $1, description = $2, is_completed = $3 
     WHERE id = $4 RETURNING *`,
    [title, description, is_completed, req.params.id]
  );

  res.json(result.rows[0]);
});