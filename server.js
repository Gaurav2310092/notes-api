const express = require("express");
const { v4: uuidv4 } = require("uuid");
const rateLimit = require("express-rate-limit");

const app = express();
app.use(express.json());

let notes = [];

const createNoteLimiter = rateLimit({
  windowMs: 60 * 1000, 
  max: 5,
  message: {
    error: "Too many notes created. Try again after a minute."
  }
});


const cleanString = (str) => str?.trim();

const isEmpty = (str) => !str || str.trim() === "";

//Create Note
app.post("/notes", createNoteLimiter, (req, res) => {
  let { title, content } = req.body;

  title = cleanString(title);
  content = cleanString(content);

  if (isEmpty(title) || isEmpty(content)) {
    return res.status(400).json({
      error: "Title and content are required and cannot be empty"
    });
  }

  const now = new Date();

  const note = {
    id: uuidv4(),
    title,
    content,
    created_at: now,
    updated_at: now
  };

  notes.push(note);

  res.status(201).json(note);
});

//Get all notes
app.get("/notes", (req, res) => {
  const sortedNotes = [...notes].sort(
    (a, b) => new Date(b.updated_at) - new Date(a.updated_at)
  );

  res.json(sortedNotes);
});

//Update Notes
app.put("/notes/:id", (req, res) => {
  const { id } = req.params;
  let { title, content } = req.body;

  const note = notes.find((n) => n.id === id);
  if (!note) {
    return res.status(404).json({ error: "Note not found" });
  }

  title = title !== undefined ? cleanString(title) : undefined;
  content = content !== undefined ? cleanString(content) : undefined;

  if (
    (title !== undefined && isEmpty(title)) ||
    (content !== undefined && isEmpty(content))
  ) {
    return res.status(400).json({
      error: "Updated fields cannot be empty"
    });
  }

  let updated = false;

  if (title !== undefined && title !== note.title) {
    note.title = title;
    updated = true;
  }

  if (content !== undefined && content !== note.content) {
    note.content = content;
    updated = true;
  }

  if (!updated) {
    return res.json({
      message: "No changes detected. Note not updated."
    });
  }

  note.updated_at = new Date();
  res.json(note);
});

//Seacrh the notes
app.get("/notes/search", (req, res) => {
  let { q } = req.query;

  if (!q || q.trim() === "") {
    return res.status(400).json({
      error: "Search query cannot be empty"
    });
  }

  q = q.trim().toLowerCase();

  const results = notes.filter((note) => {
    return (
      note.title.toLowerCase().includes(q) ||
      note.content.toLowerCase().includes(q)
    );
  });

  res.json(results);
});

//Server Starts 
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
