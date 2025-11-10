// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// ✅ MongoDB Connection
mongoose.connect('mongodb://127.0.0.1:27017/studentDB', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB Connected'))
.catch(err => console.error('❌ Connection Error:', err));

// ✅ Schema & Model
const studentSchema = new mongoose.Schema({
  rollNo: String,
  name: String,
  course: String,
  year: Number,
  grade: String,
  email: String,
  phone: String
});

const Student = mongoose.model('Student', studentSchema);

//
// ✅ ROUTES
//

// 1️⃣ CREATE (POST)
app.post('/api/students', async (req, res) => {
  try {
    const student = new Student(req.body);
    await student.save();
    res.status(201).json(student);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 2️⃣ READ (GET all + Search)
app.get('/api/students', async (req, res) => {
  try {
    const search = req.query.search || "";
    const query = {
      $or: [
        { name: { $regex: search, $options: "i" } },
        { rollNo: { $regex: search, $options: "i" } },
        { course: { $regex: search, $options: "i" } }
      ]
    };
    const students = await Student.find(search ? query : {});
    res.json(students);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3️⃣ UPDATE (PUT)
app.put('/api/students/:id', async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(student);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 4️⃣ DELETE (DELETE)
app.delete('/api/students/:id', async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    res.json({ message: 'Student deleted' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

//
// ✅ Start Server
//
const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
