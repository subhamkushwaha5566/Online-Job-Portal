console.log("Script.js loaded successfully!");

// --- STATE ---
let currentUser = null;
let currentJobs = [];
let savedJobs = JSON.parse(localStorage.getItem("savedJobs") || "[]");
let applications = JSON.parse(localStorage.getItem("applications") || "[]");

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
  console.log("DOM loaded. Using dummy job data.");
  checkAuthStatus();

  // Load dummy jobs instead of API
  loadDummyJobs();

  // Dark mode
  if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark");
  }

  renderApplications();
});

// --- DUMMY JOB DATA ---
function loadDummyJobs() {
  const dummyJobs = [
    {
      id: 1,
      title: "Frontend Developer",
      company: "Google India",
      location: "Bangalore",
      experience: "2+ years",
      salary: "₹15 - ₹25 LPA",
      type: "fulltime",
      category: "tech",
      description: "Build and optimize modern web applications using React, TypeScript, and performance tools."
    },
    {
      id: 2,
      title: "React Frontend Engineer",
      company: "Swiggy",
      location: "Bangalore",
      experience: "Internship",
      salary: "₹30,000/month",
      type: "internship",
      category: "tech",
      description: "Assist in building UI components with ReactJS, Tailwind, and Redux for high-traffic platforms."
    },
    {
      id: 3,
      title: "Junior Frontend Developer",
      company: "Tata Consultancy Services",
      location: "Mumbai",
      experience: "Fresher / 0-1 year",
      salary: "₹6 - ₹8 LPA",
      type: "fulltime",
      category: "tech",
      description: "Work on HTML, CSS, and Angular-based enterprise solutions."
    },
    {
      id: 4,
      title: "Frontend Developer (Remote)",
      company: "Infosys",
      location: "Remote",
      experience: "1-3 years",
      salary: "₹7 - ₹10 LPA",
      type: "remote",
      category: "tech",
      description: "Work remotely on UI enhancements, accessibility, and design systems using React."
    }
  ];

  currentJobs = dummyJobs;
  displayJobs(currentJobs);

  // Hide loader and errors
  document.getElementById('loadingState').style.display = 'none';
  document.getElementById('errorState').style.display = 'none';
}

// --- AUTH ---
function checkAuthStatus() {
  const user = localStorage.getItem('user');
  if (user) {
    currentUser = JSON.parse(user);
    updateUIAfterLogin();
  }
}

function logout() {
  currentUser = null;
  localStorage.removeItem('user');
  document.getElementById('authLinks').style.display = 'flex';
  document.getElementById('userProfile').style.display = 'none';
  showNotification('Logged out successfully.', 'success');
}

function updateUIAfterLogin() {
  if (!currentUser) return;
  document.getElementById('authLinks').style.display = 'none';
  const profile = document.getElementById('userProfile');
  profile.style.display = 'flex';
  document.getElementById('userAvatar').textContent = currentUser.fullname?.charAt(0).toUpperCase() || "U";
  document.getElementById('userName').textContent = currentUser.fullname || "User";
}

// --- MODALS ---
function openModal(modalId) {
  document.getElementById(modalId).style.display = 'flex';
}
function closeModal(modalId) {
  document.getElementById(modalId).style.display = 'none';
}

// --- JOB DISPLAY ---
function displayJobs(jobs) {
  const jobContainer = document.getElementById('jobContainer');
  if (!jobs.length) {
    jobContainer.innerHTML = '<p class="no-jobs">No jobs found.</p>';
    return;
  }

  jobContainer.innerHTML = jobs.map(job => `
    <div class="job-card">
      <h3>${job.title}</h3>
      <p><strong>${job.company}</strong> - ${job.location}</p>
      <p><i class="fas fa-briefcase"></i> ${job.experience} | <i class="fas fa-money-bill-wave"></i> ${job.salary}</p>
      <p>${job.description}</p>
      <button class="apply-btn" onclick="openApplicationModal(${job.id}, '${job.title}')">Apply Now</button>
      <button class="apply-btn" onclick="toggleSaveJob(${job.id})">
        ${savedJobs.includes(job.id) ? "Unsave Job" : "Save Job"}
      </button>
    </div>
  `).join("");
}

// --- APPLICATIONS ---
function openApplicationModal(jobId, jobTitle) {
  if (!currentUser) {
    showNotification('Please log in to apply.', 'error');
    openModal('loginModal');
    return;
  }

  const job = currentJobs.find(j => j.id == jobId);
  if (!job) {
    showNotification("Job not found", "error");
    return;
  }

  document.getElementById('applicationTitle').textContent = `Apply for ${jobTitle}`;
  const form = document.getElementById('applicationForm');
  form.dataset.jobId = jobId;

  document.getElementById('applicantName').value = currentUser.fullname || "";
  document.getElementById('applicantEmail').value = currentUser.email || "";
  document.getElementById('applicantPhone').value = currentUser.phone || "";

  openModal('applicationModal');
}

function submitApplication(event) {
  event.preventDefault();
  const form = event.target;
  const jobId = form.dataset.jobId;
  const job = currentJobs.find(j => j.id == jobId);
  if (!job) return showNotification("Job not found", "error");

  const appData = {
    jobId,
    jobTitle: job.title,
    company: job.company,
    date: new Date().toLocaleDateString()
  };

  applications.push(appData);
  localStorage.setItem("applications", JSON.stringify(applications));
  renderApplications();
  showNotification("Application submitted!", "success");
  closeModal("applicationModal");
  form.reset();
}

function renderApplications() {
  const container = document.getElementById("applicationsContainer");
  if (!applications.length) {
    container.innerHTML = "<p>No applications yet.</p>";
    return;
  }
  container.innerHTML = applications.map(app =>
    `<div class="app-card">
      <h4>${app.jobTitle} at ${app.company}</h4>
      <p>Applied on ${app.date}</p>
    </div>`
  ).join("");
}

// --- SAVE JOB ---
function toggleSaveJob(jobId) {
  if (savedJobs.includes(jobId)) {
    savedJobs = savedJobs.filter(id => id !== jobId);
    showNotification("Job removed from saved", "info");
  } else {
    savedJobs.push(jobId);
    showNotification("Job saved!", "success");
  }
  localStorage.setItem("savedJobs", JSON.stringify(savedJobs));
  displayJobs(currentJobs);
}

// --- DARK MODE ---
document.getElementById("darkModeToggle").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("darkMode", document.body.classList.contains("dark"));
});

// --- NOTIFICATION ---
function showNotification(message, type = 'info') {
  const notification = document.getElementById('notification');
  notification.textContent = message;
  notification.className = `notification show ${type}`;
  setTimeout(() => {
    notification.className = 'notification';
  }, 3000);
}
