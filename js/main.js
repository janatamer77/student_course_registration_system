// ================= SHARED DATA =================

var STUDENTS_KEY = "scrs_students";
var CURRENT_USER_KEY = "scrs_current_user";
var REGISTERED_KEY = "scrs_registered_courses";
var ADMIN_COURSES_KEY = "scrs_admin_courses";

var defaultCourses = [
  { id: "CS214", code: "CS 214", name: "Data Structures", department: "Computer Science", instructor: "Dr. Salwa", credits: 3, capacity: 25, description: "Learn arrays, stacks, queues, linked lists and algorithms." },
  { id: "IS211", code: "IS 211", name: "Database 1", department: "Information Systems", instructor: "Prof. Dr. Mona Nasr", credits: 3, capacity: 35, description: "Understand database concepts, SQL queries and database design." },
  { id: "IS351", code: "IS 351", name: "System Analysis", department: "Information Systems", instructor: "Dr. Safaa Azzam", credits: 3, capacity: 40, description: "Learn how to analyze requirements and design information systems." },
  { id: "CS221", code: "CS 221", name: "Logic Design", department: "Computer Science", instructor: "Dr. Soha", credits: 3, capacity: 30, description: "Study logic gates, Boolean algebra and digital circuit design." },
  { id: "CS213", code: "CS 213", name: "Programming Language 2", department: "Computer Science", instructor: "Dr. Mai Hamdalla", credits: 3, capacity: 38, description: "Build on programming basics with advanced concepts and problem solving." },
  { id: "TEC221", code: "TEC 221", name: "Data Communication", department: "Information Technology", instructor: "Dr. Mahmoud El-Khouly & Prof. Dr. Alaa Abdel Aziz", credits: 3, capacity: 45, description: "Learn how data is transmitted between devices over networks." },
  { id: "GEN101", code: "-", name: "Human Rights", department: "General Requirements", instructor: "Dr. Samy Mohamed", credits: 2, capacity: 60, description: "Introduction to human rights principles, laws and responsibilities." }
];

function readStorage(key, fallback) {
  try {
    var value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    return fallback;
  }
}

function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getCurrentUser() {
  return readStorage(CURRENT_USER_KEY, null);
}

function getStudentName() {
  var user = getCurrentUser();
  return user && user.fullname ? user.fullname : "Ahmed Sameh";
}

function updateStudentNames() {
  var user = getCurrentUser();

  // Only student sessions may update student headers.
  if (!user || user.role !== "student") return;

  var name = user.fullname || "Student";
  var elements = document.querySelectorAll(".student-info");

  for (var i = 0; i < elements.length; i++) {
    if (elements[i].dataset.role !== "admin") {
      elements[i].innerHTML =
        '<i class="fa-solid fa-circle-user"></i> ' + escapeHTML(name);
    }
  }
}

// Display the Admin account name, or Unknown if no name exists.
function updateAdminName() {
  var user = getCurrentUser();
  var nameElement = document.getElementById("adminAccountName");

  if (!nameElement) return;

  var adminName = "Unknown";

  if (user && user.role === "admin") {
    adminName = user.fullname || user.name || user.adminName || "Unknown";

    // Do not display the old default placeholder as an account name.
    if (adminName === "Administrator") {
      adminName = "Unknown";
    }
  }

  nameElement.innerHTML =
    '<i class="fa-solid fa-circle-user"></i> ' + escapeHTML(adminName);
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, function (char) {
    return ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char];
  });
}


// ================= LOGIN =================

var role = "student";

function selectRole(type) {
  role = type;

  var studentButton = document.getElementById("btnStudent");
  var adminButton = document.getElementById("btnAdmin");

  if (studentButton) studentButton.classList.toggle("active", type === "student");
  if (adminButton) adminButton.classList.toggle("active", type === "admin");

  var label = document.getElementById("userLabel");
  var username = document.getElementById("username");

  if (label && username) {
    if (type === "student") {
      label.innerText = "Student ID";
      username.placeholder = "Enter your 9-digit ID";
    } else {
      label.innerText = "Admin Email";
      username.placeholder = "admin@university.edu";
    }
  }

  clearErrors();
}

function togglePassword() {
  var input = document.getElementById("password");
  var icon = document.getElementById("eyeIcon");

  if (!input || !icon) return;

  if (input.type === "password") {
    input.type = "text";
    icon.className = "fa-solid fa-eye-slash";
  } else {
    input.type = "password";
    icon.className = "fa-solid fa-eye";
  }
}

function showError(groupId, errorId, message) {
  var group = document.getElementById(groupId);
  var error = document.getElementById(errorId);

  if (group) group.classList.add("invalid");
  if (error) error.innerText = message;
}

function clearErrors() {
  var ids = ["userGroup", "passGroup"];

  for (var i = 0; i < ids.length; i++) {
    var group = document.getElementById(ids[i]);
    if (group) group.classList.remove("invalid");
  }

  var messages = ["userError", "passError"];

  for (var j = 0; j < messages.length; j++) {
    var message = document.getElementById(messages[j]);
    if (message) message.innerText = "";
  }
}

function login() {
  var username = document.getElementById("username").value.trim();
  var password = document.getElementById("password").value;
  var valid = true;

  clearErrors();

  if (username === "") {
    showError(
      "userGroup",
      "userError",
      role === "student" ? "Student ID is required." : "Email is required."
    );
    valid = false;
  } else if (role === "student" && !/^[0-9]{9}$/.test(username)) {
    showError("userGroup", "userError", "Student ID must be exactly 9 digits.");
    valid = false;
  } else if (role === "admin" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(username)) {
    showError("userGroup", "userError", "Please enter a valid email.");
    valid = false;
  }

  if (password === "") {
    showError("passGroup", "passError", "Password is required.");
    valid = false;
  } else if (password.length < 6) {
    showError("passGroup", "passError", "Password must be at least 6 characters.");
    valid = false;
  }

  if (!valid) return false;

  if (role === "student") {
    var students = readStorage(STUDENTS_KEY, []);
    var found = null;

    for (var i = 0; i < students.length; i++) {
      if (
        students[i].studentId === username &&
        students[i].password === password
      ) {
        found = students[i];
        break;
      }
    }

    if (!found) {
      showError(
        "passGroup",
        "passError",
        "Account not found. Check your details or create a student account."
      );
      return false;
    }

    writeStorage(CURRENT_USER_KEY, found);
    window.location.href = "html/studendata.html";

  } else {
    // Admin login for the front-end demonstration.
    writeStorage(CURRENT_USER_KEY, {
      role: "admin",
      email: username
    });

    window.location.href = "html/studentdata.html";
  }

  return false;
}


// ================= SIGN UP =================

function showPass(inputId, iconId) {
  var input = document.getElementById(inputId);
  var icon = document.getElementById(iconId);

  if (!input || !icon) return;

  input.type = input.type === "password" ? "text" : "password";
  icon.className =
    input.type === "password"
      ? "fa-solid fa-eye"
      : "fa-solid fa-eye-slash";
}

function setSignupError(groupId, errorId, message) {
  var group = document.getElementById(groupId);
  var error = document.getElementById(errorId);

  if (group) group.classList.toggle("invalid", Boolean(message));
  if (error) error.innerText = message;
}

function signup() {
  var name = document.getElementById("fullname").value.trim();
  var id = document.getElementById("studentId").value.trim();
  var email = document.getElementById("email").value.trim();
  var phone = document.getElementById("phone").value.trim();
  var address = document.getElementById("address").value.trim();
  var dob = document.getElementById("dob").value;
  var gender = document.getElementById("gender").value;
  var university = document.getElementById("university").value.trim();
  var faculty = document.getElementById("faculty").value.trim();
  var department = document.getElementById("department").value.trim();
  var academicYear = document.getElementById("academicYear").value;
  var semester = document.getElementById("semester").value;
  var password = document.getElementById("pass1").value;
  var confirmPassword = document.getElementById("pass2").value;
  var valid = true;

  setSignupError("nameGroup", "nameError", "");
  setSignupError("idGroup", "idError", "");
  setSignupError("emailGroup", "emailError", "");
  setSignupError("phoneGroup", "phoneError", "");
  setSignupError("addressGroup", "addressError", "");

  ["dob", "gender", "university", "faculty", "department", "academicYear", "semester"].forEach(function (field) {
    setSignupError(field + "Group", field + "Error", "");
  });

  setSignupError("pass1Group", "pass1Error", "");
  setSignupError("pass2Group", "pass2Error", "");

  if (name.length < 3) {
    setSignupError("nameGroup", "nameError", "Please enter your full name.");
    valid = false;
  }

  if (!/^[0-9]{9}$/.test(id)) {
    setSignupError("idGroup", "idError", "Student ID must be exactly 9 digits.");
    valid = false;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setSignupError("emailGroup", "emailError", "Please enter a valid email address.");
    valid = false;
  }

  if (!/^[0-9+()\-\s]{7,20}$/.test(phone)) {
    setSignupError("phoneGroup", "phoneError", "Please enter a valid phone number.");
    valid = false;
  }

  if (!address) {
    setSignupError("addressGroup", "addressError", "Please enter your address.");
    valid = false;
  }

  var extraFields = {
    dob: dob,
    gender: gender,
    university: university,
    faculty: faculty,
    department: department,
    academicYear: academicYear,
    semester: semester
  };

  Object.keys(extraFields).forEach(function (field) {
    if (!extraFields[field]) {
      setSignupError(field + "Group", field + "Error", "This field is required.");
      valid = false;
    }
  });

  if (password.length < 6) {
    setSignupError("pass1Group", "pass1Error", "Password must be at least 6 characters.");
    valid = false;
  }

  if (confirmPassword !== password || confirmPassword === "") {
    setSignupError("pass2Group", "pass2Error", "Passwords do not match.");
    valid = false;
  }

  if (!valid) return false;

  var students = readStorage(STUDENTS_KEY, []);

  for (var i = 0; i < students.length; i++) {
    if (students[i].studentId === id) {
      setSignupError("idGroup", "idError", "This Student ID is already registered.");
      return false;
    }
  }

  students.push({
    fullname: name,
    studentId: id,
    email: email,
    phone: phone,
    address: address,
    dob: dob,
    gender: gender,
    university: university,
    faculty: faculty,
    department: department,
    academicYear: academicYear,
    semester: semester,
    password: password,
    role: "student"
  });

  writeStorage(STUDENTS_KEY, students);

  alert("Your student account was created successfully. Please sign in.");
  window.location.href = "html/studentdata.html";

  return false;
}


// ================= SIDEBAR =================

function toggleSidebar() {
  var sidebar = document.getElementById("sidebar");
  if (sidebar) sidebar.classList.toggle("collapsed");
}


// ================= MY COURSES =================

function updateSummary() {
  var body = document.getElementById("coursesBody");
  if (!body) return;

  var rows = body.querySelectorAll("tr");
  var credits = body.querySelectorAll(".credits");
  var total = 0;

  for (var i = 0; i < credits.length; i++) {
    total += parseInt(credits[i].innerText, 10) || 0;
  }

  var count = document.getElementById("courseCount");
  var creditCount = document.getElementById("creditCount");
  var empty = document.getElementById("emptyMsg");

  if (count) count.innerText = rows.length;
  if (creditCount) creditCount.innerText = total;
  if (empty) empty.style.display = rows.length === 0 ? "block" : "none";

  updateStudentNames();
}

function dropCourse(button) {
  var row = button.closest("tr");
  if (!row) return;

  if (confirm("Are you sure you want to drop this course?")) {
    row.remove();
    updateSummary();
  }
}


// ================= AVAILABLE COURSES =================

var regTimer;

function updateCardState(card) {
  var seatsElement = card.querySelector(".seats");
  var badge = card.querySelector(".status-badge");
  var button = card.querySelector(".register-btn");

  if (!seatsElement || !badge || !button) return;

  var seats = parseInt(seatsElement.innerText, 10) || 0;

  if (card.classList.contains("is-registered")) {
    badge.className = "status-badge registered-badge";
    badge.innerText = "Registered";
    button.innerText = "Registered";
    button.disabled = true;

  } else if (seats <= 0) {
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

function showRegMessage(message, ok) {
  var msg = document.getElementById("regMsg");
  if (!msg) return;

  msg.innerText = message;
  msg.className = ok ? "save-msg" : "save-msg fail";

  if (regTimer) clearTimeout(regTimer);

  regTimer = setTimeout(function () {
    msg.classList.add("hidden");
  }, 3000);
}

function registerCourse(button) {
  var card = button.closest(".course-card");
  if (!card) return;

  var seatsElement = card.querySelector(".seats");
  var seats = parseInt(seatsElement.innerText, 10) || 0;
  var name = card.querySelector("h3").innerText;

  if (seats <= 0) {
    showRegMessage("Sorry, " + name + " is full.", false);
    return;
  }

  if (!confirm("Do you want to register in " + name + "?")) return;

  seatsElement.innerText = seats - 1;
  card.classList.add("is-registered");

  updateCardState(card);
  showRegMessage("You registered in " + name + " successfully.", true);

  var course = {
    code: card.querySelector(".course-code").innerText,
    name: name,
    instructor: card.querySelector(".instructor").innerText,
    credits: parseInt(
      card.querySelector(".course-details p:nth-child(2)").innerText.match(/[0-9]+/)[0],
      10
    ) || 3
  };

  var registered = readStorage(REGISTERED_KEY, []);

  if (!registered.some(function (item) {
    return item.name === course.name;
  })) {
    registered.push(course);
    writeStorage(REGISTERED_KEY, registered);
  }
}

function filterCourses() {
  var searchInput = document.getElementById("searchInput");
  var departmentSelect = document.getElementById("deptSelect");

  if (!searchInput || !departmentSelect) return;

  var text = searchInput.value.toLowerCase().trim();
  var department = departmentSelect.value;
  var cards = document.querySelectorAll(".course-card");
  var shown = 0;

  for (var i = 0; i < cards.length; i++) {
    var card = cards[i];

    var info =
      card.querySelector("h3").innerText + " " +
      card.querySelector(".course-code").innerText + " " +
      card.querySelector(".course-category").innerText + " " +
      card.querySelector(".instructor").innerText;

    var matchesText = info.toLowerCase().includes(text);
    var matchesDepartment =
      department === "all" || card.dataset.dept === department;

    if (matchesText && matchesDepartment) {
      card.classList.remove("hidden");
      shown++;
    } else {
      card.classList.add("hidden");
    }
  }

  var resultCount = document.getElementById("resultCount");
  var noResults = document.getElementById("noResults");

  if (resultCount) resultCount.innerText = shown + " courses found";
  if (noResults) noResults.style.display = shown === 0 ? "block" : "none";
}

function refreshCourses() {
  var cards = document.querySelectorAll(".course-card");

  for (var i = 0; i < cards.length; i++) {
    updateCardState(cards[i]);
  }

  filterCourses();
  updateStudentNames();
}


// ================= STUDENT PROFILE =================

var profileFields = [
  "name", "email", "phone", "dob", "gender", "address",
  "university", "faculty", "department", "academicYear", "semester"
];

function loadProfile() {
  var user = getCurrentUser();

  if (!user || user.role !== "student") return;

  var values = {
    name: user.fullname,
    email: user.email,
    phone: user.phone,
    dob: user.dob,
    gender: user.gender,
    address: user.address,
    university: user.university,
    faculty: user.faculty,
    department: user.department,
    academicYear: user.academicYear,
    semester: user.semester
  };

  profileFields.forEach(function (field) {
    var text = document.getElementById(field + "Text");

    if (text) {
      text.innerText = values[field] || "Not provided";
    }
  });

  var profileName = document.getElementById("profileName");
  if (profileName) profileName.innerText = user.fullname || "Student";

  var avatar = document.getElementById("avatar");

  if (avatar) {
    avatar.innerText = (user.fullname || "Student")
      .split(/\s+/)
      .map(function (part) { return part[0]; })
      .slice(0, 2)
      .join("")
      .toUpperCase();
  }

  var studentId = document.getElementById("profileStudentId");
  if (studentId) studentId.innerText = user.studentId || "—";

  updateStudentNames();
}

function editProfile() {
  profileFields.forEach(function (field) {
    var text = document.getElementById(field + "Text");
    var input = document.getElementById(field + "Input");

    if (text && input) {
      input.value = text.innerText === "Not provided" ? "" : text.innerText;
      text.classList.add("hidden");
      input.classList.remove("hidden");
    }
  });

  document.getElementById("editBtn").classList.add("hidden");
  document.getElementById("saveBtn").classList.remove("hidden");
  document.getElementById("cancelBtn").classList.remove("hidden");
}

function cancelEdit() {
  profileFields.forEach(function (field) {
    var text = document.getElementById(field + "Text");
    var input = document.getElementById(field + "Input");

    if (text && input) {
      input.classList.add("hidden");
      text.classList.remove("hidden");
      input.classList.remove("invalid");
    }

    var error = document.getElementById(field + "Error");
    if (error) error.innerText = "";
  });

  document.getElementById("editBtn").classList.remove("hidden");
  document.getElementById("saveBtn").classList.add("hidden");
  document.getElementById("cancelBtn").classList.add("hidden");
}

function saveProfile() {
  var values = {};
  var valid = true;

  profileFields.forEach(function (field) {
    var input = document.getElementById(field + "Input");
    var value = input.value.trim();
    var message = "";

    if (!value) message = "This field is required.";

    if (
      field === "email" &&
      value &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    ) {
      message = "Enter a valid email.";
    }

    if (
      field === "phone" &&
      value &&
      !/^[0-9+()\-\s]{7,20}$/.test(value)
    ) {
      message = "Enter a valid phone number.";
    }

    input.classList.toggle("invalid", Boolean(message));

    var error = document.getElementById(field + "Error");
    if (error) error.innerText = message;

    if (message) valid = false;

    values[field] = value;
  });

  if (!valid) return;

  var currentUser = getCurrentUser() || {};

  currentUser.fullname = values.name;

  [
    "email", "phone", "dob", "gender", "address",
    "university", "faculty", "department", "academicYear", "semester"
  ].forEach(function (field) {
    currentUser[field] = values[field];
  });

  writeStorage(CURRENT_USER_KEY, currentUser);

  var students = readStorage(STUDENTS_KEY, []);

  for (var i = 0; i < students.length; i++) {
    if (students[i].studentId === currentUser.studentId) {
      Object.keys(currentUser).forEach(function (key) {
        if (key !== "password") {
          students[i][key] = currentUser[key];
        }
      });
      break;
    }
  }

  writeStorage(STUDENTS_KEY, students);

  loadProfile();

  var saveMsg = document.getElementById("saveMsg");

  if (saveMsg) {
    saveMsg.classList.remove("hidden");

    setTimeout(function () {
      saveMsg.classList.add("hidden");
    }, 3000);
  }

  cancelEdit();
}


// ================= ADMIN COURSE MANAGEMENT =================

function getAdminCourses() {
  return readStorage(ADMIN_COURSES_KEY, defaultCourses.slice());
}

function updateAdminSummary() {
  var courses = getAdminCourses();
  var body = document.getElementById("adminCoursesBody");

  if (!body) return;

  body.innerHTML = "";

  for (var i = 0; i < courses.length; i++) {
    var course = courses[i];
    var row = document.createElement("tr");

    row.innerHTML =
      "<td>" + escapeHTML(course.code) + "</td>" +
      "<td>" + escapeHTML(course.name) + "</td>" +
      "<td>" + escapeHTML(course.department) + "</td>" +
      "<td>" + escapeHTML(course.instructor) + "</td>" +
      "<td>" + escapeHTML(course.credits) + "</td>" +
      "<td>" + escapeHTML(course.capacity) + "</td>" +
      '<td class="admin-actions">' +
      '<button type="button" class="small-btn" onclick="editCourse(\'' +
      escapeHTML(course.id) + '\')">Edit</button> ' +
      '<button type="button" class="small-btn delete-small-btn" onclick="deleteCourse(\'' +
      escapeHTML(course.id) + '\')">Delete</button>' +
      "</td>";

    body.appendChild(row);
  }

  var courseCount = document.getElementById("adminCourseCount");
  var studentCount = document.getElementById("adminStudentCount");
  var registrationCount = document.getElementById("adminRegistrationCount");
  var tableCount = document.getElementById("adminTableCount");

  if (courseCount) courseCount.innerText = courses.length;
  if (studentCount) studentCount.innerText = readStorage(STUDENTS_KEY, []).length;
  if (registrationCount) registrationCount.innerText = readStorage(REGISTERED_KEY, []).length;
  if (tableCount) tableCount.innerText = courses.length + " courses";
}

function saveCourse() {
  var code = document.getElementById("courseCode").value.trim().toUpperCase();
  var name = document.getElementById("courseName").value.trim();
  var department = document.getElementById("courseDepartment").value;
  var instructor = document.getElementById("courseInstructor").value.trim();
  var credits = parseInt(document.getElementById("courseCredits").value, 10);
  var capacity = parseInt(document.getElementById("courseCapacity").value, 10);
  var description = document.getElementById("courseDescription").value.trim();
  var editingId = document.getElementById("courseId").value;
  var courses = getAdminCourses();

  if (!code || !name || !department || !instructor || credits < 1 || capacity < 1) {
    alert("Please complete all required fields with valid values.");
    return false;
  }

  var duplicate = courses.some(function (course) {
    return course.code.toLowerCase() === code.toLowerCase() &&
      course.id !== editingId;
  });

  if (duplicate) {
    alert("A course with this code already exists.");
    return false;
  }

  var id = editingId || ("COURSE" + Date.now());

  var course = {
    id: id,
    code: code,
    name: name,
    department: department,
    instructor: instructor,
    credits: credits,
    capacity: capacity,
    description: description
  };

  var index = courses.findIndex(function (item) {
    return item.id === id;
  });

  if (index >= 0) {
    courses[index] = course;
  } else {
    courses.push(course);
  }

  writeStorage(ADMIN_COURSES_KEY, courses);

  document.getElementById("courseForm").reset();
  document.getElementById("courseId").value = "";

  updateAdminSummary();

  return false;
}

function editCourse(id) {
  var courses = getAdminCourses();

  var course = courses.find(function (item) {
    return item.id === id;
  });

  if (!course) return;

  document.getElementById("courseId").value = course.id;
  document.getElementById("courseCode").value = course.code;
  document.getElementById("courseName").value = course.name;
  document.getElementById("courseDepartment").value = course.department;
  document.getElementById("courseInstructor").value = course.instructor;
  document.getElementById("courseCredits").value = course.credits;
  document.getElementById("courseCapacity").value = course.capacity;
  document.getElementById("courseDescription").value = course.description || "";

  document.getElementById("courseForm").scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

function deleteCourse(id) {
  if (!confirm("Are you sure you want to delete this course?")) return;

  var courses = getAdminCourses().filter(function (course) {
    return course.id !== id;
  });

  writeStorage(ADMIN_COURSES_KEY, courses);
  updateAdminSummary();
}


// ================= COURSE DETAILS =================

function showDetails() {
  var select = document.getElementById("courseSelect");
  var panel = document.getElementById("courseDetailsPanel");

  if (!select || !panel) return;

  var selectedId = select.value;

  if (!selectedId) {
    panel.innerHTML = '<p class="desc-text">Select a course to view its details.</p>';
    return;
  }

  var courses = getAdminCourses();

  var course = courses.find(function (item) {
    return item.id === selectedId ||
      item.code.replace(/\s/g, "") === selectedId;
  });

  if (!course) {
    course = defaultCourses.find(function (item) {
      return item.id === selectedId;
    });
  }

  if (!course) {
    panel.innerHTML = '<p class="desc-text">Course information is not available.</p>';
    return;
  }

  panel.innerHTML =
    '<div class="details-heading"><span class="course-icon"><i class="fa-solid fa-book-open"></i></span>' +
    '<div><span class="course-category">' + escapeHTML(course.department) + '</span>' +
    '<h2>' + escapeHTML(course.name) + '</h2><p class="details-code">' + escapeHTML(course.code) + '</p></div></div>' +
    '<p class="desc-text">' + escapeHTML(course.description || "No description available.") + '</p>' +
    '<div class="details-facts">' +
    '<div><i class="fa-solid fa-chalkboard-user"></i><span><b>Instructor</b>' + escapeHTML(course.instructor) + '</span></div>' +
    '<div><i class="fa-solid fa-clock"></i><span><b>Credit Hours</b>' + escapeHTML(course.credits) + '</span></div>' +
    '<div><i class="fa-solid fa-users"></i><span><b>Capacity</b>' + escapeHTML(course.capacity) + ' students</span></div>' +
    '</div>';
}


// ================= INITIAL PAGE DISPLAY =================

document.addEventListener("DOMContentLoaded", function () {
  updateStudentNames();
  updateAdminName();

  var currentUser = getCurrentUser();

  var profileName = document.getElementById("profileName");
  var nameText = document.getElementById("nameText");

  // Student profile information only.
  if (currentUser && currentUser.role === "student" && currentUser.fullname) {
    if (profileName) profileName.innerText = currentUser.fullname;
    if (nameText) nameText.innerText = currentUser.fullname;

    var emailText = document.getElementById("emailText");
    var phoneText = document.getElementById("phoneText");
    var addressText = document.getElementById("addressText");

    if (emailText) emailText.innerText = currentUser.email || "Not provided";
    if (phoneText) phoneText.innerText = currentUser.phone || "Not provided";
    if (addressText) addressText.innerText = currentUser.address || "Not provided";

    var avatar = document.getElementById("avatar");

    if (avatar) {
      avatar.innerText = currentUser.fullname
        .split(/\s+/)
        .map(function (part) { return part[0]; })
        .slice(0, 2)
        .join("")
        .toUpperCase();
    }

    var studentIdLabel = document.querySelector(".profile-card p");

    if (studentIdLabel && currentUser.studentId) {
      studentIdLabel.innerText = "Student ID: " + currentUser.studentId;
    }
  }

  var select = document.getElementById("courseSelect");

  if (select) {
    var options = select.querySelectorAll("option");
    var courses = getAdminCourses();

    for (var i = 0; i < courses.length; i++) {
      var exists = false;

      for (var j = 0; j < options.length; j++) {
        if (
          options[j].value === courses[i].id ||
          options[j].value === courses[i].id.replace(/\s/g, "")
        ) {
          exists = true;
        }
      }

      if (!exists) {
        var option = document.createElement("option");
        option.value = courses[i].id;
        option.textContent = courses[i].code + " - " + courses[i].name;
        select.appendChild(option);
      }
    }
  }
});
