/* ===============================
   DOM ELEMENTS
================================ */

const form = document.getElementById("attendanceForm");

const subjectInput = document.getElementById("subject");
const totalInput = document.getElementById("totalClasses");
const attendedInput = document.getElementById("attendedClasses");
const requiredInput = document.getElementById("requiredPercent");

const resultsSection = document.getElementById("results");
const resultsList = document.getElementById("resultsList");

const payBtn = document.getElementById("payBtn");
const downloadBtn = document.getElementById("downloadPdf");

/* ===============================
   DATA STATE
================================ */

let subjects = JSON.parse(localStorage.getItem("subjectsData")) || [];
let hasPaid = localStorage.getItem("hasPaid") === "true";

/* ===============================
   INITIAL LOAD
================================ */

window.addEventListener("DOMContentLoaded", () => {
  updatePaymentUI();
  renderSubjects();
});

/* ===============================
   FORM SUBMIT
================================ */

form.addEventListener("submit", (e) => {
  e.preventDefault();

  // Gate multiple subjects
  if (!hasPaid && subjects.length >= 1) {
    alert("Free version allows only 1 subject. Please unlock to add more.");
    return;
  }

  const subject = subjectInput.value.trim();
  const total = Number(totalInput.value);
  const attended = Number(attendedInput.value);
  const required = Number(requiredInput.value);

  if (!subject || total <= 0 || attended < 0 || attended > total) {
    alert("Please enter valid values.");
    return;
  }

  const percent = ((attended / total) * 100).toFixed(2);
  const requiredAttended = Math.ceil((required / 100) * total);
  const safeMisses = attended - requiredAttended;

  const statusType = safeMisses >= 0 ? "safe" : "short";
  const statusText =
    safeMisses >= 0
      ? `Safe — you can miss ${safeMisses} more classes`
      : `Short by ${Math.abs(safeMisses)} classes`;

  const subjectData = {
    subject,
    total,
    attended,
    required,
    percent,
    statusType,
    statusText
  };

  subjects.push(subjectData);
  localStorage.setItem("subjectsData", JSON.stringify(subjects));

  form.reset();
  renderSubjects();
});

/* ===============================
   RENDER SUBJECTS
================================ */

function renderSubjects() {
  resultsList.innerHTML = "";

  if (subjects.length === 0) {
    resultsSection.classList.add("hidden");
    return;
  }

  resultsSection.classList.remove("hidden");

  subjects.forEach((item, index) => {
    const div = document.createElement("div");
    div.className = `subject-result ${item.statusType}`;

    div.innerHTML = `
      <strong>${item.subject}</strong><br>
      Attendance: ${item.percent}%<br>
      ${item.statusText}<br>
      <button onclick="removeSubject(${index})">Remove</button>
    `;

    resultsList.appendChild(div);
  });
}

/* ===============================
   REMOVE SUBJECT
================================ */

function removeSubject(index) {
  subjects.splice(index, 1);
  localStorage.setItem("subjectsData", JSON.stringify(subjects));
  renderSubjects();
}

/* ===============================
   PAYMENT (DEMO LOGIC)
================================ */

payBtn.addEventListener("click", () => {
  const confirmPay = confirm(
    "Demo payment\n\nClick OK to unlock unlimited subjects for ₹49."
  );

  if (confirmPay) {
    hasPaid = true;
    localStorage.setItem("hasPaid", "true");
    updatePaymentUI();
    alert("Payment successful. Premium unlocked.");
  }
});

function updatePaymentUI() {
  if (hasPaid) {
    payBtn.classList.add("hidden");
    downloadBtn.classList.remove("hidden");
  } else {
    payBtn.classList.remove("hidden");
    downloadBtn.classList.add("hidden");
  }
}

/* ===============================
   PDF EXPORT
================================ */

downloadBtn.addEventListener("click", () => {
  window.print();
});
