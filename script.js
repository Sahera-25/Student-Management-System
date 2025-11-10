const API_URL = "http://localhost:5000/api/students";

const addStudentForm = document.getElementById("addStudentForm");
const studentTableBody = document.getElementById("studentTableBody");
const searchInput = document.getElementById("searchInput");

// ✅ Load all students on page load
window.addEventListener("DOMContentLoaded", loadStudents);

// Fetch and display students
async function loadStudents() {
  try {
    const res = await fetch(API_URL);
    const students = await res.json();
    displayStudents(students);
  } catch (err) {
    console.error("Error loading students:", err);
  }
}

// Display student table rows
function displayStudents(students) {
  studentTableBody.innerHTML = "";
  students.forEach((s) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${s.rollNo}</td>
      <td>${s.name}</td>
      <td>${s.course}</td>
      <td>${s.year}</td>
      <td>${s.grade}</td>
      <td>${s.email}</td>
      <td>${s.phone}</td>
      <td>
        <button class="btn btn-sm btn-warning me-1" onclick="editStudent('${s._id}')">✏️ Edit</button>
        <button class="btn btn-sm btn-danger" onclick="deleteStudent('${s._id}')">🗑️ Delete</button>
      </td>
    `;
    studentTableBody.appendChild(row);
  });
}

// ✅ Add student
addStudentForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = Object.fromEntries(new FormData(addStudentForm).entries());

  try {
    await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });
    addStudentForm.reset();
    bootstrap.Modal.getInstance(document.getElementById("addStudentModal")).hide();
    loadStudents();
  } catch (err) {
    console.error("Error adding student:", err);
  }
});

// ✅ Delete student
async function deleteStudent(id) {
  if (!confirm("Are you sure you want to delete this student?")) return;

  try {
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    loadStudents();
  } catch (err) {
    console.error("Error deleting student:", err);
  }
}

// ✅ Edit student
async function editStudent(id) {
  const res = await fetch(`${API_URL}`);
  const students = await res.json();
  const student = students.find((s) => s._id === id);

  if (!student) return;

  // Fill modal fields
  document.querySelector("input[name='rollNo']").value = student.rollNo;
  document.querySelector("input[name='name']").value = student.name;
  document.querySelector("input[name='course']").value = student.course;
  document.querySelector("input[name='year']").value = student.year;
  document.querySelector("input[name='grade']").value = student.grade;
  document.querySelector("input[name='email']").value = student.email;
  document.querySelector("input[name='phone']").value = student.phone;

  // Change form submit to update
  addStudentForm.onsubmit = async (e) => {
    e.preventDefault();
    const updatedData = Object.fromEntries(new FormData(addStudentForm).entries());

    try {
      await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedData),
      });
      loadStudents();
      addStudentForm.reset();
      bootstrap.Modal.getInstance(document.getElementById("addStudentModal")).hide();

      // Restore form behavior to add
      addStudentForm.onsubmit = addStudentSubmitHandler;
    } catch (err) {
      console.error("Error updating student:", err);
    }
  };

  // Show modal
  const modal = new bootstrap.Modal(document.getElementById("addStudentModal"));
  modal.show();
}

// ✅ Search filter
searchInput.addEventListener("input", async () => {
  const query = searchInput.value.toLowerCase();
  const res = await fetch(API_URL);
  const students = await res.json();

  const filtered = students.filter(
    (s) =>
      s.name.toLowerCase().includes(query) ||
      s.rollNo.toLowerCase().includes(query) ||
      s.course.toLowerCase().includes(query)
  );

  displayStudents(filtered);
});
