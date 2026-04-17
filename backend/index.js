const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { createClient } = require('@libsql/client');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'OK', database: process.env.TURSO_DATABASE_URL ? 'Connected' : 'Local' }));

let client = createClient({
  url: process.env.TURSO_DATABASE_URL || "file:local.db",
  authToken: process.env.TURSO_AUTH_TOKEN,
});

// Initialize Database Tables
const initDB = async () => {
  try {
    await client.execute("SELECT 1");
    console.log("Connected to database");
  } catch (err) {
    console.log("Fallback to local SQLite");
    client = createClient({ url: "file:local.db" });
  }

  try {
    // Schema is stable, no need to drop anymore (Persistence Enabled)
    // await client.execute("DROP TABLE IF EXISTS attempts");
    // await client.execute("DROP TABLE IF EXISTS questions");
    // await client.execute("DROP TABLE IF EXISTS quizzes");
    // await client.execute("DROP TABLE IF EXISTS users"); 

    // Users table
    await client.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password TEXT,
        role TEXT CHECK(role IN ('admin', 'student')),
        roll_number TEXT,
        institution TEXT,
        email TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Ensure email column exists (migration)
    try {
        await client.execute("ALTER TABLE users ADD COLUMN email TEXT");
    } catch (e) {
        // Column likely already exists
    }

    // Extended Quizzes table
    await client.execute(`
      CREATE TABLE IF NOT EXISTS quizzes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT,
        description TEXT,
        duration INTEGER, -- in minutes
        passing_score INTEGER,
        start_time DATETIME,
        end_time DATETIME,
        created_by INTEGER,
        status TEXT DEFAULT 'draft', -- 'draft', 'published'
        FOREIGN KEY(created_by) REFERENCES users(id)
      )
    `);

    // Extended Questions table
    await client.execute(`
      CREATE TABLE IF NOT EXISTS questions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        quiz_id INTEGER,
        question_text TEXT,
        type TEXT CHECK(type IN ('mcq', 'short_answer', 'coding')),
        options TEXT, -- JSON string for MCQ
        correct_answer TEXT, -- String or Index or Code
        explanation TEXT,
        points INTEGER DEFAULT 1,
        FOREIGN KEY(quiz_id) REFERENCES quizzes(id)
      )
    `);

    // Attempts and Submissions
    await client.execute(`
      CREATE TABLE IF NOT EXISTS attempts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        quiz_id INTEGER,
        score INTEGER DEFAULT 0,
        answers TEXT, -- JSON string
        status TEXT DEFAULT 'in_progress', -- 'in_progress', 'submitted'
        started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        last_updated DATETIME DEFAULT CURRENT_TIMESTAMP,
        submitted_at DATETIME,
        FOREIGN KEY(user_id) REFERENCES users(id),
        FOREIGN KEY(quiz_id) REFERENCES quizzes(id)
      )
    `);

    console.log("Database initialized successfully");

    // Seed default users if empty
    const users = await client.execute("SELECT COUNT(*) as count FROM users");
    if (users.rows[0].count === 0) {
      const adminPass = await bcrypt.hash('QuizMaster@2026', 10);
      const studentPass = await bcrypt.hash('QuizMaster@2026', 10);
      await client.execute({
        sql: "INSERT INTO users (username, password, role, roll_number, institution) VALUES (?, ?, ?, ?, ?), (?, ?, ?, ?, ?)",
        args: [
          'admin', adminPass, 'admin', 'ADM001', 'Tech Institute', 
          'student', studentPass, 'student', 'STU101', 'Tech Institute'
        ]
      });
      console.log("Default users created: admin/QuizMaster@2026, student/QuizMaster@2026");
    }

    // Seed default quizzes if empty
    const quizzesCount = await client.execute("SELECT COUNT(*) as count FROM quizzes");
    if (quizzesCount.rows[0].count === 0) {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 7);
      const futureStr = futureDate.toISOString();

      // Get admin ID
      const adminUser = await client.execute("SELECT id FROM users WHERE username = 'admin'");
      const adminId = adminUser.rows[0].id;

      // Insert Quizzes
      const q1 = await client.execute({
        sql: "INSERT INTO quizzes (title, description, duration, passing_score, start_time, end_time, created_by, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING id",
        args: ["Mathematics Final", "Final examination for Mathematics cohort.", 120, 40, new Date().toISOString(), futureStr, adminId, 'published']
      });
      const q2 = await client.execute({
        sql: "INSERT INTO quizzes (title, description, duration, passing_score, start_time, end_time, created_by, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING id",
        args: ["Physics Midterm", "Midterm evaluation for Physics students.", 90, 40, new Date().toISOString(), futureStr, adminId, 'published']
      });
      const q3 = await client.execute({
        sql: "INSERT INTO quizzes (title, description, duration, passing_score, start_time, end_time, created_by, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING id",
        args: ["Chemistry Quiz", "Weekly quiz to test fundamental concepts.", 30, 40, new Date().toISOString(), futureStr, adminId, 'published']
      });

      const qids = [q1.rows[0].id, q2.rows[0].id, q3.rows[0].id];

      // Insert Questions for Q1 (Math)
      await client.execute({
        sql: "INSERT INTO questions (quiz_id, question_text, type, options, correct_answer, explanation) VALUES (?, ?, ?, ?, ?, ?)",
        args: [qids[0], "What is the square root of 144?", "mcq", JSON.stringify(["10", "12", "14", "16"]), "1", "12 * 12 = 144"]
      });
      await client.execute({
        sql: "INSERT INTO questions (quiz_id, question_text, type, options, correct_answer, explanation) VALUES (?, ?, ?, ?, ?, ?)",
        args: [qids[0], "Solve for x: 2x + 10 = 20", "short_answer", null, "5", "Subtract 10 and divide by 2."]
      });

      // Insert Questions for Q2 (Physics)
      await client.execute({
        sql: "INSERT INTO questions (quiz_id, question_text, type, options, correct_answer, explanation) VALUES (?, ?, ?, ?, ?, ?)",
        args: [qids[1], "What is the speed of light approx?", "mcq", JSON.stringify(["300,000 km/s", "150,000 km/s", "500,000 km/s", "1,000,000 km/s"]), "0", "Speed of light is ~300k km/s"]
      });
      await client.execute({
        sql: "INSERT INTO questions (quiz_id, question_text, type, options, correct_answer, explanation) VALUES (?, ?, ?, ?, ?, ?)",
        args: [qids[1], "Write a function in Python that calculates Force given mass and acceleration.", "coding", null, "def calculate_force(m, a):\n    return m * a", "F = m * a"]
      });

      // Insert Questions for Q3 (Chemistry)
      await client.execute({
        sql: "INSERT INTO questions (quiz_id, question_text, type, options, correct_answer, explanation) VALUES (?, ?, ?, ?, ?, ?)",
        args: [qids[2], "Symbol for Gold?", "short_answer", null, "Au", "Aurum is Latin for Gold"]
      });
      await client.execute({
        sql: "INSERT INTO questions (quiz_id, question_text, type, options, correct_answer, explanation) VALUES (?, ?, ?, ?, ?, ?)",
        args: [qids[2], "Write a Python snippet to represent a water molecule (H2O) as a dictionary.", "coding", null, "molecule = {'H': 2, 'O': 1}", "Water consists of 2 Hydrogen and 1 Oxygen."]
      });

      // Seed some attempts for demonstration
      const studentResult = await client.execute("SELECT id FROM users WHERE username = 'student'");
      const studentId = studentResult.rows[0].id;

      // Add a few more users/students for variety
      const pass123 = await bcrypt.hash('QuizMaster@2026', 10);
      await client.execute({
        sql: "INSERT INTO users (username, password, role, roll_number, institution) VALUES (?, ?, ?, ?, ?), (?, ?, ?, ?, ?)",
        args: [
          'johndoe', pass123, 'student', 'STU102', 'Stanford University',
          'janesmith', pass123, 'student', 'STU103', 'MIT Institute'
        ]
      });
      const john = await client.execute("SELECT id FROM users WHERE username = 'johndoe'");
      const jane = await client.execute("SELECT id FROM users WHERE username = 'janesmith'");

      const now = new Date().toISOString();
      const past = new Date(Date.now() - 86400000).toISOString(); // 1 day ago

      await client.execute({
        sql: "INSERT INTO attempts (user_id, quiz_id, score, answers, status, submitted_at) VALUES (?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?)",
        args: [
          studentId, qids[0], 85, '{}', 'submitted', now,
          john.rows[0].id, qids[1], 42, '{}', 'submitted', past,
          jane.rows[0].id, qids[2], 95, '{}', 'submitted', now
        ]
      });

      console.log("Seeds created successfully");
    }
  } catch (err) {
    console.error("Critical DB Error:", err);
  }
};

initDB();

// Auth Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Routes
app.post('/api/auth/register', async (req, res) => {
  const { username, password, role, roll_number, institution, email } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  try {
    await client.execute({
      sql: "INSERT INTO users (username, password, role, roll_number, institution, email) VALUES (?, ?, ?, ?, ?, ?)",
      args: [username, hashedPassword, role, roll_number || 'STU' + Math.floor(Math.random()*1000), institution || 'New Campus', email || '']
    });
    res.status(201).json({ message: "User registered" });
  } catch (err) {
    console.error("Registration Error:", err);
    if (err.message.includes('UNIQUE')) {
        res.status(400).json({ error: "Username taken" });
    } else {
        res.status(500).json({ error: err.message });
    }
  }
});

app.put('/api/user/profile', authenticateToken, async (req, res) => {
  const { email, roll_number, institution } = req.body;
  try {
    await client.execute({
      sql: "UPDATE users SET email = ?, roll_number = ?, institution = ? WHERE id = ?",
      args: [email, roll_number, institution, req.user.id]
    });
    res.json({ message: "Profile updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const result = await client.execute({
      sql: "SELECT * FROM users WHERE username = ?",
      args: [username]
    });
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, process.env.JWT_SECRET);
    res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin API
app.get('/api/admin/students', authenticateToken, async (req, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  try {
    const result = await client.execute("SELECT id, username, roll_number, institution, created_at FROM users WHERE role = 'student' ORDER BY created_at DESC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/admin/students/:id', authenticateToken, async (req, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  try {
    await client.execute({
      sql: "DELETE FROM users WHERE id = ? AND role = 'student'",
      args: [req.params.id]
    });
    res.json({ message: "Student deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/quizzes', authenticateToken, async (req, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  try {
    const result = await client.execute("SELECT * FROM quizzes ORDER BY start_time ASC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/stats', authenticateToken, async (req, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  try {
    const exams = await client.execute("SELECT COUNT(*) as count FROM quizzes");
    const students = await client.execute("SELECT COUNT(*) as count FROM users WHERE role = 'student'");
    const submissions = await client.execute("SELECT COUNT(*) as count FROM attempts WHERE status = 'submitted'");
    res.json({
      totalExams: exams.rows[0].count,
      totalStudents: students.rows[0].count,
      totalSubmissions: submissions.rows[0].count
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/submissions', authenticateToken, async (req, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  try {
    const result = await client.execute(`
      SELECT a.*, u.username as student_name, u.roll_number, u.institution, q.title as quiz_title 
      FROM attempts a 
      JOIN users u ON a.user_id = u.id 
      JOIN quizzes q ON a.quiz_id = q.id 
      ORDER BY a.last_updated DESC LIMIT 50
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/quizzes', authenticateToken, async (req, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const { title, description, duration, passing_score, start_time, end_time, questions } = req.body;
  try {
    const r = await client.execute({
      sql: "INSERT INTO quizzes (title, description, duration, passing_score, start_time, end_time, created_by, status) VALUES (?, ?, ?, ?, ?, ?, ?, 'published') RETURNING id",
      args: [title, description, duration, passing_score, start_time, end_time, req.user.id]
    });
    const quizId = r.rows[0].id;
    for (const q of questions) {
      await client.execute({
        sql: "INSERT INTO questions (quiz_id, question_text, type, options, correct_answer, explanation) VALUES (?, ?, ?, ?, ?, ?)",
        args: [quizId, q.text, q.type, JSON.stringify(q.options), q.correctAnswer, q.explanation]
      });
    }
    res.status(201).json({ id: quizId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Student API
app.get('/api/quizzes/upcoming', authenticateToken, async (req, res) => {
  try {
    const result = await client.execute("SELECT * FROM quizzes WHERE end_time > CURRENT_TIMESTAMP AND status = 'published' ORDER BY start_time ASC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/quizzes/:id', authenticateToken, async (req, res) => {
  try {
    const quizResult = await client.execute({ 
      sql: "SELECT * FROM quizzes WHERE id = ? AND (status = 'published' OR ? = 'admin')", 
      args: [req.params.id, req.user.role] 
    });
    
    if (quizResult.rows.length === 0) return res.status(404).json({ error: 'Quiz not found' });
    const quiz = quizResult.rows[0];

    const questionsResult = await client.execute({ 
      sql: "SELECT * FROM questions WHERE quiz_id = ?", 
      args: [req.params.id] 
    });
    
    const questions = questionsResult.rows.map(q => ({ 
      ...q, 
      options: q.options ? JSON.parse(q.options) : null 
    }));

    // Check for an active attempt
    const attemptResult = await client.execute({
      sql: "SELECT * FROM attempts WHERE user_id = ? AND quiz_id = ? AND status = 'in_progress' ORDER BY started_at DESC LIMIT 1",
      args: [req.user.id, req.params.id]
    });

    let currentAttempt = null;
    let timeLeft = quiz.duration * 60;

    if (attemptResult.rows.length > 0) {
      currentAttempt = attemptResult.rows[0];
      const startedAt = new Date(currentAttempt.started_at).getTime();
      const now = Date.now();
      const elapsedSeconds = Math.floor((now - startedAt) / 1000);
      timeLeft = Math.max(0, (quiz.duration * 60) - elapsedSeconds);
      
      // If time is up, we should probably mark it as submitted, but we'll let the frontend handle the final sync for now or do it here.
    }

    res.json({ 
      ...quiz, 
      questions, 
      attempt: currentAttempt ? { ...currentAttempt, answers: JSON.parse(currentAttempt.answers) } : null,
      remainingTime: timeLeft
    });
  } catch (err) {
    console.error("Fetch Quiz Error:", err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/attempts/sync', authenticateToken, async (req, res) => {
  const { quizId, answers, status, score } = req.body;
  try {
    const existing = await client.execute({ 
      sql: "SELECT id FROM attempts WHERE user_id = ? AND quiz_id = ? AND status = 'in_progress'", 
      args: [req.user.id, quizId] 
    });

    if (existing.rows.length > 0) {
      await client.execute({
        sql: "UPDATE attempts SET answers = ?, status = ?, score = ?, last_updated = CURRENT_TIMESTAMP, submitted_at = ? WHERE id = ?",
        args: [JSON.stringify(answers), status, score || 0, status === 'submitted' ? new Date().toISOString() : null, existing.rows[0].id]
      });
      res.json({ id: existing.rows[0].id });
    } else {
      const r = await client.execute({
        sql: "INSERT INTO attempts (user_id, quiz_id, answers, status, score, submitted_at) VALUES (?, ?, ?, ?, ?, ?)",
        args: [req.user.id, quizId, JSON.stringify(answers), status, score || 0, status === 'submitted' ? new Date().toISOString() : null]
      });
      res.json({ id: r.lastInsertRowid });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/attempts/mine', authenticateToken, async (req, res) => {
  try {
    const result = await client.execute({
      sql: `SELECT a.*, q.title as quiz_title, q.passing_score 
            FROM attempts a 
            JOIN quizzes q ON a.quiz_id = q.id 
            WHERE a.user_id = ? AND a.status = 'submitted'
            ORDER BY a.submitted_at DESC`,
      args: [req.user.id]
    });
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/attempts/:id', authenticateToken, async (req, res) => {
  try {
    const attempt = await client.execute({
      sql: `SELECT a.*, q.title as quiz_title, q.passing_score 
            FROM attempts a 
            JOIN quizzes q ON a.quiz_id = q.id 
            WHERE a.id = ? AND (a.user_id = ? OR ? = 'admin')`,
      args: [req.params.id, req.user.id, req.user.role]
    });
    
    if (attempt.rows.length === 0) return res.status(404).json({ error: 'Attempt not found' });
    
    const questions = await client.execute({
      sql: "SELECT * FROM questions WHERE quiz_id = ?",
      args: [attempt.rows[0].quiz_id]
    });

    res.json({
      ...attempt.rows[0],
      answers: JSON.parse(attempt.rows[0].answers),
      questions: questions.rows.map(q => ({
        ...q,
        options: q.options ? JSON.parse(q.options) : null
      }))
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/submissions/:id', authenticateToken, async (req, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  try {
    const attempt = await client.execute({
      sql: `SELECT a.*, u.username as student_name, u.roll_number, u.institution, q.title as quiz_title, q.passing_score 
            FROM attempts a 
            JOIN users u ON a.user_id = u.id 
            JOIN quizzes q ON a.quiz_id = q.id 
            WHERE a.id = ?`,
      args: [req.params.id]
    });
    
    if (attempt.rows.length === 0) return res.status(404).json({ error: 'Submission not found' });
    
    const questions = await client.execute({
      sql: "SELECT * FROM questions WHERE quiz_id = ?",
      args: [attempt.rows[0].quiz_id]
    });

    res.json({
      ...attempt.rows[0],
      answers: JSON.parse(attempt.rows[0].answers),
      questions: questions.rows.map(q => ({
        ...q,
        options: q.options ? JSON.parse(q.options) : null
      }))
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/leaderboard', authenticateToken, async (req, res) => {
  try {
    const result = await client.execute(`
      SELECT u.id as user_id, u.username, 
             COUNT(a.id) as exams_taken, 
             SUM(a.score) as total_score,
             AVG(a.score) as average_score
      FROM users u
      JOIN attempts a ON u.id = a.user_id
      WHERE a.status = 'submitted'
      GROUP BY u.id
      ORDER BY total_score DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));

