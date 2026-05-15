import React, { useEffect, useMemo, useState } from "react";
import Modal from "./Modal.jsx";
import { useToast } from "./Toast.jsx";

export default function StudentList({ apiBaseUrl }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const { notify } = useToast();
  const [sortBy, setSortBy] = useState("created");
  const [sortDir, setSortDir] = useState("desc");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  async function fetchStudents() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${apiBaseUrl}/api/students`);
      if (!res.ok) throw new Error("Failed to fetch students");
      const data = await res.json();
      setStudents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function deleteStudent(id) {
    try {
      const res = await fetch(`${apiBaseUrl}/api/students/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      await fetchStudents();
      notify("Student deleted", "success");
    } catch (err) {
      notify(err.message, "error");
    }
  }

  function openEdit(student) {
    setEditing(student);
    setEditOpen(true);
  }
  function closeEdit() {
    setEditOpen(false);
    setEditing(null);
  }
  async function submitEdit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const payload = {
      name: form.get("name")?.trim(),
      rollNo: form.get("rollNo")?.trim(),
      branch: form.get("branch")?.trim(),
      email: form.get("email")?.trim(),
    };
    try {
      const res = await fetch(`${apiBaseUrl}/api/students/${editing._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Failed to update");
      }
      await fetchStudents();
      notify("Student updated", "success");
      closeEdit();
    } catch (err) {
      notify(err.message, "error");
    }
  }

  useEffect(() => {
    fetchStudents();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) =>
      [s.name, s.rollNo, s.branch, s.email].some((v) => String(v).toLowerCase().includes(q))
    );
  }, [students, query]);

  const sorted = useMemo(() => {
    const list = [...filtered];
    const dir = sortDir === "asc" ? 1 : -1;
    const getVal = (s) => {
      if (sortBy === "name") return s.name?.toLowerCase() || "";
      if (sortBy === "roll") return s.rollNo?.toLowerCase() || "";
      if (sortBy === "branch") return s.branch?.toLowerCase() || "";
      if (sortBy === "email") return s.email?.toLowerCase() || "";
      return s.createdAt || s._id; // fallback
    };
    list.sort((a, b) => (getVal(a) > getVal(b) ? dir : getVal(a) < getVal(b) ? -dir : 0));
    return list;
  }, [filtered, sortBy, sortDir]);

  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return sorted.slice(start, start + pageSize);
  }, [sorted, page, pageSize]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  function goPage(next) {
    const n = Math.min(totalPages, Math.max(1, next));
    setPage(n);
  }

  if (loading) return <p className="hint">Loading students...</p>;
  if (error) return <p className="hint" style={{ color: "#ff9a9a" }}>{error}</p>;

  return (
    <>
      <div className="actions" style={{ marginBottom: 12 }}>
        <input
          className="input"
          placeholder="Search by name, roll no, branch, or email"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ width: "100%" }}
        />
        <select className="input" value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ maxWidth: 180 }}>
          <option value="created">Sort by Created</option>
          <option value="name">Sort by Name</option>
          <option value="roll">Sort by Roll No</option>
          <option value="branch">Sort by Branch</option>
          <option value="email">Sort by Email</option>
        </select>
        <select className="input" value={sortDir} onChange={(e) => setSortDir(e.target.value)} style={{ maxWidth: 120 }}>
          <option value="asc">Asc</option>
          <option value="desc">Desc</option>
        </select>
      </div>
      {sorted.length === 0 ? (
        <p className="empty">No students yet. Create your first student using the form.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Roll No</th>
                <th>Branch</th>
                <th>Email</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paged.map((s) => {
                const branchKey = (s.branch || "").toLowerCase();
                const branchClass =
                  branchKey.includes("cse") || branchKey.includes("cs") ? "cse" :
                  branchKey.includes("ece") ? "ece" :
                  branchKey.includes("eee") ? "eee" :
                  branchKey.includes("civil") ? "civil" : "other";
                return (
                <tr key={s._id}>
                  <td>{s.name}</td>
                  <td>{s.rollNo}</td>
                  <td>
                    <span className={`chip ${branchClass}`}>
                      <span className="dot" /> {s.branch}
                    </span>
                  </td>
                  <td>
                    <a href={`mailto:${s.email}`} style={{ color: "#a4c2ff", textDecoration: "none" }}>
                      {s.email}
                    </a>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button className="btn" onClick={() => openEdit(s)}>
                        Edit
                      </button>
                      <button
                        className="btn btn-danger"
                        onClick={() => {
                          setDeleting(s);
                          setDeleteOpen(true);
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              )})}
            </tbody>
          </table>
          <div className="actions" style={{ justifyContent: "space-between", alignItems: "center", padding: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <button className="btn" onClick={() => goPage(page - 1)} disabled={page <= 1}>Prev</button>
              <span className="hint">Page {page} of {totalPages}</span>
              <button className="btn" onClick={() => goPage(page + 1)} disabled={page >= totalPages}>Next</button>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span className="hint">Rows per page</span>
              <select
                className="input"
                value={pageSize}
                onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
                style={{ maxWidth: 120 }}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
            </div>
          </div>
        </div>
      )}

      <Modal
        title="Edit Student"
        open={editOpen}
        onClose={closeEdit}
        footer={
          <>
            <button className="btn" onClick={closeEdit}>Cancel</button>
            <button form="editForm" type="submit" className="btn btn-primary">Save Changes</button>
          </>
        }
      >
        {editing && (
          <form id="editForm" onSubmit={submitEdit}>
            <div className="form-grid">
              <div className="field">
                <label className="label" htmlFor="edit-name">Name</label>
                <input className="input" id="edit-name" name="name" defaultValue={editing.name} required minLength={2} />
              </div>
              <div className="field">
                <label className="label" htmlFor="edit-roll">Roll No</label>
                <input className="input" id="edit-roll" name="rollNo" defaultValue={editing.rollNo} required minLength={2} maxLength={20} />
              </div>
              <div className="field">
                <label className="label" htmlFor="edit-branch">Branch</label>
                <input className="input" id="edit-branch" name="branch" defaultValue={editing.branch} required minLength={2} />
              </div>
              <div className="field">
                <label className="label" htmlFor="edit-email">Email</label>
                <input className="input" id="edit-email" name="email" type="email" defaultValue={editing.email} required />
              </div>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        title="Delete Student"
        open={deleteOpen}
        onClose={() => { setDeleteOpen(false); setDeleting(null); }}
        footer={
          <>
            <button className="btn" onClick={() => { setDeleteOpen(false); setDeleting(null); }}>Cancel</button>
            <button
              className="btn btn-danger"
              onClick={async () => {
                if (!deleting) return;
                await deleteStudent(deleting._id);
                setDeleteOpen(false);
                setDeleting(null);
              }}
            >
              Confirm Delete
            </button>
          </>
        }
      >
        {deleting && (
          <div>
            <p className="hint">This action will permanently remove the student:</p>
            <p><strong>{deleting.name}</strong> — {deleting.rollNo}</p>
          </div>
        )}
      </Modal>
    </>
  );
}


