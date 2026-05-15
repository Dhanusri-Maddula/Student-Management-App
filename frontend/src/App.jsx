import React, { useMemo, useState } from "react";
import StudentList from "./components/StudentList.jsx";
import { useToast } from "./components/Toast.jsx";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export default function App() {
  const [refreshKey, setRefreshKey] = useState(0);
  const { notify } = useToast();
  const [form, setForm] = useState({ name: "", rollNo: "", branch: "", email: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validators = {
    name: (v) => (v.trim().length < 2 ? "Name must be at least 2 characters" : ""),
    rollNo: (v) => (v.trim().length < 2 ? "Roll No must be at least 2 characters" : v.length > 20 ? "Roll No must be at most 20 characters" : ""),
    branch: (v) => (v.trim().length < 2 ? "Branch must be at least 2 characters" : ""),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Enter a valid email address"),
  };

  function updateField(name, value) {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: validators[name](value) }));
  }

  const hasErrors = useMemo(() => Object.values(errors).some(Boolean), [errors]);

  async function handleCreate(e) {
    e.preventDefault();
    // Validate locally
    const nextErrors = Object.fromEntries(
      Object.entries(form).map(([k, v]) => [k, validators[k](v || "")])
    );
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    // Optional client-side duplicate check to prevent obvious dupes
    try {
      setSubmitting(true);
      const listRes = await fetch(`${API_BASE_URL}/api/students`);
      if (listRes.ok) {
        const list = await listRes.json();
        const dupe = list.find(
          (s) => s.rollNo?.toLowerCase() === form.rollNo.trim().toLowerCase() || s.email?.toLowerCase() === form.email.trim().toLowerCase()
        );
        if (dupe) {
          if (dupe.rollNo?.toLowerCase() === form.rollNo.trim().toLowerCase()) {
            setErrors((e) => ({ ...e, rollNo: "This roll number already exists" }));
          }
          if (dupe.email?.toLowerCase() === form.email.trim().toLowerCase()) {
            setErrors((e) => ({ ...e, email: "This email already exists" }));
          }
          notify("Duplicate roll number or email", "error");
          setSubmitting(false);
          return;
        }
      }
    } catch {
      // Ignore preflight failure; server will still validate
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/students`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          rollNo: form.rollNo.trim(),
          branch: form.branch.trim(),
          email: form.email.trim(),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Failed to create student");
      }
      setForm({ name: "", rollNo: "", branch: "", email: "" });
      setRefreshKey((k) => k + 1);
      notify("Student created successfully", "success");
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="app">
      <div className="header">
        <h1 className="title">Student Management</h1>
        <span className="badge">API: {API_BASE_URL.replace(/https?:\/\//, "")}</span>
      </div>
      <p className="subtitle">
        Register students and manage records. Clean UI, responsive, and fast.
      </p>

      <div className="grid">
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Register Student</h2>
          </div>
          <div className="card-body">
            <form onSubmit={handleCreate} noValidate>
              <div className="form-grid">
                <div className="field">
                  <label className="label" htmlFor="name">Name</label>
                  <input
                    className="input"
                    id="name"
                    name="name"
                    placeholder="e.g., Priya Sharma"
                    required
                    minLength={2}
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                  />
                  {errors.name && <div className="error-text">{errors.name}</div>}
                </div>
                <div className="field">
                  <label className="label" htmlFor="rollNo">Roll No</label>
                  <input
                    className="input"
                    id="rollNo"
                    name="rollNo"
                    placeholder="e.g., CS23-045"
                    required
                    minLength={2}
                    maxLength={20}
                    value={form.rollNo}
                    onChange={(e) => updateField("rollNo", e.target.value)}
                  />
                  {errors.rollNo && <div className="error-text">{errors.rollNo}</div>}
                </div>
                <div className="field">
                  <label className="label" htmlFor="branch">Branch</label>
                  <input
                    className="input"
                    id="branch"
                    name="branch"
                    placeholder="e.g., CSE"
                    required
                    minLength={2}
                    value={form.branch}
                    onChange={(e) => updateField("branch", e.target.value)}
                  />
                  {errors.branch && <div className="error-text">{errors.branch}</div>}
                </div>
                <div className="field">
                  <label className="label" htmlFor="email">Email</label>
                  <input
                    className="input"
                    id="email"
                    name="email"
                    type="email"
                    placeholder="e.g., student@example.com"
                    required
                    value={form.email}
                    onChange={(e) => updateField("email", e.target.value)}
                  />
                  {errors.email && <div className="error-text">{errors.email}</div>}
                </div>
              </div>
              <div className="actions">
                <button type="submit" className="btn btn-primary" disabled={submitting || hasErrors}>
                  {submitting ? "Creating..." : "Create Student"}
                </button>
              </div>
              <p className="hint">
                Client-side checks are applied. Server validates and enforces unique email/roll no.
              </p>
            </form>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Students</h2>
          </div>
          <div className="card-body">
            <StudentList key={refreshKey} apiBaseUrl={API_BASE_URL} />
          </div>
        </section>
      </div>
    </div>
  );
}


