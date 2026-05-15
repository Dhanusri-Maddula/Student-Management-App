const API_BASE_URL = "http://localhost:5000";

function setError(el, message) {
  const field = el.closest(".field");
  const small = field?.querySelector(".error");
  if (small) small.textContent = message || "";
  el.setAttribute("aria-invalid", message ? "true" : "false");
}

function validateName(value) {
  if (!value || value.trim().length < 2) return "Name must be at least 2 characters";
  return "";
}
function validateRollNo(value) {
  if (!value || value.trim().length < 2) return "Roll No must be at least 2 characters";
  if (value.length > 20) return "Roll No must be at most 20 characters";
  return "";
}
function validateBranch(value) {
  if (!value || value.trim().length < 2) return "Branch must be at least 2 characters";
  return "";
}
function validateEmail(value) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(String(value).toLowerCase())) return "Enter a valid email address";
  return "";
}

document.getElementById("registrationForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const name = form.name.value.trim();
  const rollNo = form.rollNo.value.trim();
  const branch = form.branch.value.trim();
  const email = form.email.value.trim();

  const errors = {
    name: validateName(name),
    rollNo: validateRollNo(rollNo),
    branch: validateBranch(branch),
    email: validateEmail(email),
  };

  setError(form.name, errors.name);
  setError(form.rollNo, errors.rollNo);
  setError(form.branch, errors.branch);
  setError(form.email, errors.email);

  const hasError = Object.values(errors).some(Boolean);
  if (hasError) return;

  try {
    const res = await fetch(`${API_BASE_URL}/api/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, rollNo, branch, email }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "Failed to register");
    alert("Student registered successfully!");
    form.reset();
  } catch (err) {
    alert(err.message);
  }
});



