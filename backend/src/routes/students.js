import express from "express";
import { Student } from "../models/Student.js";

const router = express.Router();

// Create
router.post("/", async (req, res) => {
  try {
    const { name, rollNo, branch, email } = req.body;
    const student = await Student.create({ name, rollNo, branch, email });
    res.status(201).json(student);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "Duplicate roll number or email" });
    }
    res.status(400).json({ message: err.message });
  }
});

// Read all
router.get("/", async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Read one
router.get("/:id", async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: "Not found" });
    res.json(student);
  } catch (err) {
    res.status(400).json({ message: "Invalid ID" });
  }
});

// Update
router.put("/:id", async (req, res) => {
  try {
    const { name, rollNo, branch, email } = req.body;
    const updated = await Student.findByIdAndUpdate(
      req.params.id,
      { name, rollNo, branch, email },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ message: "Not found" });
    res.json(updated);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "Duplicate roll number or email" });
    }
    res.status(400).json({ message: err.message });
  }
});

// Delete
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Student.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Not found" });
    res.json({ message: "Deleted", id: req.params.id });
  } catch (err) {
    res.status(400).json({ message: "Invalid ID" });
  }
});

export default router;



