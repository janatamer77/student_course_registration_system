
// ================= LOGIN =================

var role = "student";

function selectRole(type) {
  role = type;

  document.getElementById("btnStudent").classList.toggle("active", type === "student");
  document.getElementById("btnAdmin").classList.toggle("active", type === "admin");

  if (type === "student") {
    document.getElementById("userLabel").innerText = "Student ID";
    document.getElementById("username").placeholder = "Enter your 9-digit ID";
  } else {
    document.getElementById("userLabel").innerText = "Admin Email";
    document.getElementById("username").placeholder = "admin@university.edu";
  }

  clearErrors();
}

function togglePassword() {
  var input = document.getElementById("password");
  var icon = document.getElementById("eyeIcon");

  if (input.type === "password") {
    input.type = "text";
    icon.className = "fa-solid fa-eye-slash";
  } else {
    input.type = "password";
    icon.className = "fa-solid fa-eye";
  }
}

function showError(groupId, errorId, message) {
  document.getElementById(groupId).classList.add("invalid");
  document.getElementById(errorId).innerText = message;
}

function clearErrors() {
  document.getElementById("userGroup").classList.remove("invalid");
  document.getElementById("passGroup").classList.remove("invalid");
  document.getElementById("userError").innerText = "";
  document.getElementById("passError").innerText = "";
}

function login() {
  var username = document.getElementById("username").value.trim();
  var password = document.getElementById("password").value;
  var valid = true;

  clearErrors();

  if (username === "") {
    showError("userGroup", "userError", role === "student" ? "Student ID is required." : "Email is required.");
    valid = false;
  } else if (role === "student" && !/^[0-9]{9}$/.test(username)) {
    showError("userGroup", "userError", "Student ID must be exactly 9 digits.");
    valid = false;
  } else if (role === "admin" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(username)) {
    showError("userGroup", "userError", "Please enter a valid email (e.g. admin@university.edu).");
    valid = false;
  }

  if (password === "") {
    showError("passGroup", "passError", "Password is required.");
    valid = false;
  } else if (password.length < 6) {
    showError("passGroup", "passError", "Password must be at least 6 characters.");
    valid = false;
  }

  if (valid) {
    window.location.href = (role === "student") ? "html/mycourses.html" : "html/admin.html";
  }

  return false;
}


// ================= SIDEBAR =================

function toggleSidebar() {
  document.getElementById("sidebar").classList.toggle("collapsed");
}


// ================= COURSES SUMMARY =================

function updateSummary() {
  var rows = document.querySelectorAll("#coursesBody tr");
  var credits = document.querySelectorAll("#coursesBody .credits");
  var total = 0;

  for (var i = 0; i < credits.length; i++) {
    total = total + parseInt(credits[i].innerText);
  }

  document.getElementById("courseCount").innerText = rows.length;
  document.getElementById("creditCount").innerText = total;

  document.getElementById("emptyMsg").style.display = (rows.length === 0) ? "block" : "none";
}

function dropCourse(button) {
  var row = button.parentNode.parentNode;

  if (confirm("Are you sure you want to drop this course?")) {
    row.remove();
    updateSummary();
  }
}


// ================= AVAILABLE COURSES =================

var regTimer;

function updateCardState(card) {
  var seats = parseInt(card.querySelector(".seats").innerText);
  var badge = card.querySelector(".status-badge");
  var button = card.querySelector(".register-btn");

  if (card.classList.contains("is-registered")) {
    badge.className = "status-badge registered-badge";
    badge.innerText = "Registered";
    button.innerText = "Registered";
    button.disabled = true;
  } else if (seats === 0) {
    badge.className = "status-badge full";
    badge.innerText = "Full";
    button.innerText = "Full";
    button.disabled = true;
  } else {
    badge.className = "status-badge available";
    badge.innerText = "Available";
    button.innerText = "Register";
    button.disabled = false;
  }
}

function showRegMessage(text, ok) {
  var msg = document.getElementById("regMsg");
  msg.innerText = text;
  msg.className = ok ? "save-msg" : "save-msg fail";

  clearTimeout(regTimer);

  regTimer = setTimeout(function () {
    msg.classList.add("hidden");
  }, 3000);
}

function registerCourse(button) {
  var card = button.closest(".course-card");
  var seatsEl = card.querySelector(".seats");
  var seats = parseInt(seatsEl.innerText);
  var name = card.querySelector("h3").innerText;

  if (seats === 0) {
    showRegMessage("Sorry, " + name + " is full.", false);
    return;
  }

  if (!confirm("Do you want to register in " + name + "?")) {
    return;
  }

  seatsEl.innerText = seats - 1;
  card.classList.add("is-registered");
  updateCardState(card);
  showRegMessage("You registered in " + name + " successfully.", true);
}

function filterCourses() {
  var text = document.getElementById("searchInput").value.toLowerCase().trim();
  var dept = document.getElementById("deptSelect").value;
  var cards = document.querySelectorAll(".course-card");
  var shown = 0;

  for (var i = 0; i < cards.length; i++) {
    var card = cards[i];

    var info = card.querySelector("h3").innerText + " " +
               card.querySelector(".course-code").innerText + " " +
               card.querySelector(".course-category").innerText + " " +
               card.querySelector(".instructor").innerText;

    var matchText = info.toLowerCase().includes(text);
    var matchDept = (dept === "all") || (card.dataset.dept === dept);

    if (matchText && matchDept) {
      card.classList.remove("hidden");
      shown = shown + 1;
    } else {
      card.classList.add("hidden");
    }
  }

  document.getElementById("resultCount").innerText = shown + " courses found";
  document.getElementById("noResults").style.display = (shown === 0) ? "block" : "none";
}

function refreshCourses() {
  var cards = document.querySelectorAll(".course-card");

  for (var i = 0; i < cards.length; i++) {
    updateCardState(cards[i]);
  }

  filterCourses();
}






