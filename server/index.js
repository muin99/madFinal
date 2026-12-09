// server/index.js

const express = require("express");

const cors = require("cors");

const app = express();

app.use(express.json()); // parse incoming JSON request bodies

app.use(cors()); // allow requests from the React Native app

// ── In-memory data store ────────────────────────────────

// In a real app this would be a database. For now, an array is fine.

// Paste the STUDENTS array from data/students.ts here (only the

// [ ... ] part, not the "export const" line).

let students = [
  {
    id: "1",

    name: "Rakib Rahman",

    studentId: "22-12345-1",

    department: "Computer Science",

    bio: "Passionate about mobile development.",

    skills: ["React Native", "TypeScript", "Node.js"],

    avatarUrl: "https://i.pravatar.cc/150?img=1",
  },

  // ... the other students from data/students.ts
];

// ── Routes ──────────────────────────────────────────────

// GET /students — return the full list

app.get("/students", (req, res) => {
  const term = String(req.query.q ?? "").trim().toLowerCase();

  const results = term
    ? students.filter(
        (student) =>
          student.name.toLowerCase().includes(term) ||
          student.department.toLowerCase().includes(term)
      )
    : students;

  res.json(results);
});

app.get("/students/:id", (req, res) => {
  const student = students.find((student) => student.id === req.params.id);
  if (!student) {
    return res.status(404).json({ error: "Not found" });
  }
  res.json(student);
});

app.patch("/students/:id", (req, res) => {
  const index = students.findIndex((student) => student.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Not found" });
  }

  if (!req.body) {
    return res.status(400).json({ error: "Send a student object" });
  }

  const current = students[index];
  students[index] = { ...current, ...req.body, id: current.id };
  res.json(students[index]);
});

// POST /students — add a new student

app.post("/students", (req, res) => {
  const { name, studentId, department, bio, skills } = req.body;

  if (!name || !studentId || !department) {
    return res

      .status(400)

      .json({ error: "name, studentId and department are required" });
  }

  const id = Date.now().toString(); // the SERVER assigns the id

  const newStudent = {
    id,

    name,

    studentId,

    department,

    bio: bio ?? "",

    skills: skills ?? [],

    avatarUrl: `https://i.pravatar.cc/150?u=${id}`,
  };

  students.unshift(newStudent); // prepend so it appears at top

  res.status(201).json(newStudent);
});

// DELETE /students/:id — remove a student by id

app.delete("/students/:id", (req, res) => {
  const { id } = req.params;

  const before = students.length;

  students = students.filter((s) => s.id !== id);

  if (students.length === before) {
    return res.status(404).json({ error: "Student not found" });
  }

  res.status(204).send(); // 204 No Content — nothing to return
});

// ── Start ───────────────────────────────────────────────

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
