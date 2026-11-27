// ===== PROTECT PAGES - CHECK IF LOGGED IN =====
const publicPages = ['index.html', 'login.html', 'signup.html'];
const currentPage = window.location.pathname.split('/').pop();

if (!publicPages.includes(currentPage)) {
  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "login.html";
  }
}

// Show preview cards on home only if logged in
const heroPreview = document.getElementById("heroPreview");
if (heroPreview) {
  const token = localStorage.getItem("token");
  if (token) {
    heroPreview.style.display = "flex";
  }
}

// ===== HELPER: GET TOKEN FROM LOCAL STORAGE =====
function getToken() {
  return localStorage.getItem("token");
}

// ===== HELPER: GET LOGGED IN USER (crash-proof) =====
function getUser() {
  const raw = localStorage.getItem("loggedInUser");
  if (!raw || raw === "undefined") return null;
  try {
    return JSON.parse(raw);
  } catch (e) {
    console.log("Bad user data in storage:", e);
    return null;
  }
}


// ===== SIGNUP FORM =====
const signupForm = document.getElementById("signupForm");

if (signupForm) {
  signupForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("fullname").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();
    const confirmPassword = document.getElementById("confirmpassword").value.trim();
    const terms = document.getElementById("terms").checked;

    if (name === "") { alert("Please enter your full name."); return; }
    if (email === "") { alert("Please enter your email address."); return; }
    if (password.length < 6) { alert("Password must be at least 6 characters long."); return; }
    if (password !== confirmPassword) { alert("Passwords do not match."); return; }
    if (!terms) { alert("You must accept the Terms and Conditions."); return; }

    // Send to backend API
    fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    })
    .then(res => res.json())
    .then(data => {
      alert(data.message);
      if (data.message === "Registration successful! You can now login.") {
        window.location.href = "login.html";
      }
    })
    .catch(err => console.log("Error registering:", err));
  });
}


// ===== LOGIN FORM =====
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    .then(res => res.json())
    .then(data => {
      if (data.token) {
        // Save token and user info
        localStorage.setItem("token", data.token);
        localStorage.setItem("loggedInUser", JSON.stringify(data.user));
        alert("Login successful! Welcome " + data.user.name);

        // Redirect based on role
        if (data.user.role === "admin") {
          window.location.href = "admin.html";
        } else {
          window.location.href = "dashboard.html";
        }
      } else {
        alert(data.message);
      }
    })
    .catch(err => console.log("Error logging in:", err));
  });
}


// ===== LOGOUT =====
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("loggedInUser");
  localStorage.removeItem("transactions");
  window.location.href = "login.html";
}


// ===== LOAD TRANSACTIONS FROM BACKEND =====
function loadTransactions(filterList) {
  const tableBody = document.getElementById("transactionTableBody");

  if (tableBody) {
    if (filterList) {
      tableBody.innerHTML = "";
      filterList.forEach(function (transaction, index) {
        const row = document.createElement("tr");
        row.innerHTML = `
          <td>TXN00${index + 1}</td>
          <td>${new Date(transaction.date).toLocaleDateString()}</td>
          <td>${transaction.type}</td>
          <td>${transaction.category}</td>
          <td>Rs. ${transaction.amount}</td>
          <td>${transaction.description}</td>
          <td>
            <button onclick="editTransaction('${transaction._id}')">Edit</button>
            <button onclick="deleteTransaction('${transaction._id}')">Delete</button>
          </td>
        `;
        tableBody.appendChild(row);
      });
    } else {
      fetch('http://localhost:5000/api/transactions', {
        headers: { 'Authorization': 'Bearer ' + getToken() }
      })
      .then(res => res.json())
      .then(transactions => {
        if (!Array.isArray(transactions)) {
          console.log("Unexpected response loading transactions:", transactions);
          transactions = [];
        }
        // Save to local for search/filter/sort
        localStorage.setItem("transactions", JSON.stringify(transactions));
        tableBody.innerHTML = "";
        transactions.forEach(function (transaction, index) {
          const row = document.createElement("tr");
          row.innerHTML = `
            <td>TXN00${index + 1}</td>
            <td>${new Date(transaction.date).toLocaleDateString()}</td>
            <td>${transaction.type}</td>
            <td>${transaction.category}</td>
            <td>Rs. ${transaction.amount}</td>
            <td>${transaction.description}</td>
            <td>
              <button onclick="editTransaction('${transaction._id}')">Edit</button>
              <button onclick="deleteTransaction('${transaction._id}')">Delete</button>
            </td>
          `;
          tableBody.appendChild(row);
        });
          updateDashboard(transactions);
          updateCategoryStats(transactions);
          updateRecentTransactions(transactions);
          updateMonthlySummary(transactions);
          renderCharts(transactions);
      })
      .catch(err => console.log("Error loading:", err));
    }
  }
}

loadTransactions();


// ===== ADD TRANSACTION FORM =====
const transactionForm = document.getElementById("transactionForm");

if (transactionForm) {
  transactionForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const editId = localStorage.getItem("editTransactionId");
    const type = document.getElementById("type").value;
    const amount = document.getElementById("amount").value;
    const category = document.getElementById("category").value;
    const date = document.getElementById("date").value;
    const description = document.getElementById("description").value;

    if (!type) { alert("Please select a transaction type."); return; }
    if (amount <= 0 || amount === "") { alert("Amount must be greater than 0."); return; }
    if (!category) { alert("Please select a category."); return; }
    if (!date) { alert("Please select a date."); return; }

    const transaction = {
      type: type,
      amount: parseFloat(amount),
      category: category,
      date: date,
      description: description
    };

    if (editId) {
      fetch('http://localhost:5000/api/transactions/' + editId, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + getToken()
        },
        body: JSON.stringify(transaction)
      })
      .then(res => res.json())
      .then(data => {
        alert(data.message);
        localStorage.removeItem("editTransactionId");
        transactionForm.reset();
        document.getElementById("formTitle").textContent = "Add New Transaction";
        document.getElementById("submitBtn").textContent = "Add Transaction";
        window.location.href = "transactions.html";
      })
      .catch(err => console.log("Error updating:", err));

    } else {
      fetch('http://localhost:5000/api/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + getToken()
        },
        body: JSON.stringify(transaction)
      })
      .then(res => res.json())
      .then(data => {
        alert(data.message);
        transactionForm.reset();
        window.location.href = "transactions.html";
      })
      .catch(err => console.log("Error adding:", err));
    }
  });
}


// ===== DELETE TRANSACTION =====
function deleteTransaction(id) {
  if (confirm("Are you sure you want to delete this transaction?")) {
    fetch('http://localhost:5000/api/transactions/' + id, {
      method: 'DELETE',
      headers: { 'Authorization': 'Bearer ' + getToken() }
    })
    .then(res => res.json())
    .then(data => {
      alert(data.message);
      loadTransactions();
    })
    .catch(err => console.log("Error deleting:", err));
  }
}


// ===== EDIT TRANSACTION =====
function editTransaction(id) {
  localStorage.setItem("editTransactionId", id);
  window.location.href = "add-transaction.html";
}

// Pre-fill form if editing
const editId = localStorage.getItem("editTransactionId");

if (editId && transactionForm) {
  fetch('http://localhost:5000/api/transactions/' + editId, {
    headers: { 'Authorization': 'Bearer ' + getToken() }
  })
  .then(res => res.json())
  .then(transaction => {
    document.getElementById("formTitle").textContent = "Edit Transaction";
    document.getElementById("submitBtn").textContent = "Update Transaction";
    document.getElementById("type").value = transaction.type;
    document.getElementById("amount").value = transaction.amount;
    document.getElementById("category").value = transaction.category;
    document.getElementById("date").value = transaction.date.split('T')[0];
    document.getElementById("description").value = transaction.description;
  })
  .catch(err => console.log("Error fetching transaction:", err));
}


// ===== UPDATE DASHBOARD =====
function updateDashboard(transactions) {
  const totalIncomeEl = document.getElementById("totalIncome");
  const totalExpensesEl = document.getElementById("totalExpenses");
  const remainingBalanceEl = document.getElementById("remainingBalance");

  if (!totalIncomeEl || !totalExpensesEl || !remainingBalanceEl) return;

  let totalIncome = 0;
  let totalExpenses = 0;

  transactions = transactions || JSON.parse(localStorage.getItem("transactions")) || [];
  if (!Array.isArray(transactions)) transactions = [];

  transactions.forEach(function (transaction) {
    if (transaction.type.toLowerCase() === "income") { totalIncome += transaction.amount; }
    else if (transaction.type.toLowerCase() === "expense") { totalExpenses += transaction.amount; }
  });

  totalIncomeEl.textContent = "Rs. " + totalIncome;
  totalExpensesEl.textContent = "Rs. " + totalExpenses;
  remainingBalanceEl.textContent = "Rs. " + (totalIncome - totalExpenses);
}

updateDashboard();


// ===== CATEGORY STATISTICS =====
function updateCategoryStats(transactions) {
  const categoryStatsEl = document.getElementById("categoryStats");
  if (!categoryStatsEl) return;

  transactions = transactions || JSON.parse(localStorage.getItem("transactions")) || [];
  if (!Array.isArray(transactions)) transactions = [];
  const categoryTotals = {};

  transactions.forEach(function (transaction) {
    const cat = transaction.category;
    if (categoryTotals[cat]) { categoryTotals[cat] += transaction.amount; }
    else { categoryTotals[cat] = transaction.amount; }
  });

  categoryStatsEl.innerHTML = "";

  const categories = Object.keys(categoryTotals);

  if (categories.length === 0) {
    categoryStatsEl.innerHTML = "<p class='no-data-text'>No categories found yet.</p>";
    return;
  }

  const maxAmount = Math.max(...Object.values(categoryTotals));

  const list = document.createElement("div");
  list.className = "category-stats-list";

  categories
    .sort((a, b) => categoryTotals[b] - categoryTotals[a])
    .forEach(function (cat) {
      const amount = categoryTotals[cat];
      const percent = maxAmount > 0 ? Math.round((amount / maxAmount) * 100) : 0;
      const displayName = cat.charAt(0).toUpperCase() + cat.slice(1);

      const row = document.createElement("div");
      row.className = "category-stat-item";
      row.innerHTML = `
        <div class="category-stat-top">
          <span class="category-stat-name">${displayName}</span>
          <span class="category-stat-amount">Rs. ${amount.toLocaleString()}</span>
        </div>
        <div class="category-stat-track">
          <div class="category-stat-fill" style="width: ${percent}%;"></div>
        </div>
      `;
      list.appendChild(row);
    });

  categoryStatsEl.appendChild(list);
};


// ===== RECENT TRANSACTIONS =====
function updateRecentTransactions(transactions) {
  const recentEl = document.getElementById("recentTransactions");
  if (!recentEl) return;

  transactions = transactions || JSON.parse(localStorage.getItem("transactions")) || [];
  if (!Array.isArray(transactions)) transactions = [];
  const latest5 = transactions.slice(-5).reverse();
  recentEl.innerHTML = "";

  if (latest5.length === 0) { recentEl.innerHTML = "<p>No transactions found.</p>"; return; }

  latest5.forEach(function (transaction) {
    const p = document.createElement("p");
    p.textContent = transaction.category + " - Rs. " + transaction.amount + " (" + transaction.type + ")";
    recentEl.appendChild(p);
  });
}

updateRecentTransactions();


// ===== MONTHLY SUMMARY =====
function updateMonthlySummary(transactions) {
  const mIncome = document.getElementById("monthlyIncome");
  const mExpenses = document.getElementById("monthlyExpenses");
  const mBalance = document.getElementById("monthlyBalance");

  if (!mIncome || !mExpenses || !mBalance) return;

  transactions = transactions || JSON.parse(localStorage.getItem("transactions")) || [];
  if (!Array.isArray(transactions)) transactions = [];
  const now = new Date();

  const monthly = transactions.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  let income = 0, expenses = 0;
  monthly.forEach(t => {
    if (t.type.toLowerCase() === "income") income += t.amount;
    else if (t.type.toLowerCase() === "expense") expenses += t.amount;
  });

  mIncome.textContent = "Rs. " + income;
  mExpenses.textContent = "Rs. " + expenses;
  mBalance.textContent = "Rs. " + (income - expenses);
}

updateMonthlySummary();


// ===== SEARCH TRANSACTIONS =====
const searchInput = document.getElementById("searchInput");

if (searchInput) {
  searchInput.addEventListener("keyup", function () {
    const searchValue = searchInput.value.toLowerCase();
    let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
    if (!Array.isArray(transactions)) transactions = [];
    const filtered = transactions.filter(function (transaction) {
      return (
        transaction.category.toLowerCase().includes(searchValue) ||
        transaction.description.toLowerCase().includes(searchValue)
      );
    });
    loadTransactions(filtered);
  });
}


// ===== FILTER TRANSACTIONS =====
const filterType = document.getElementById("filterType");

if (filterType) {
  filterType.addEventListener("change", function () {
    const filterValue = filterType.value.toLowerCase();
    let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
    if (!Array.isArray(transactions)) transactions = [];
    if (filterValue === "all") {
      loadTransactions(transactions);
    } else {
      const filtered = transactions.filter(function (transaction) {
        return transaction.type.toLowerCase() === filterValue;
      });
      loadTransactions(filtered);
    }
  });
}


// ===== SORT TRANSACTIONS =====
const sortType = document.getElementById("sortType");

if (sortType) {
  sortType.addEventListener("change", function () {
    const sortValue = sortType.value;
    let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
    if (!Array.isArray(transactions)) transactions = [];

    if (sortValue === "dateNewest") {
      transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
    } else if (sortValue === "dateOldest") {
      transactions.sort((a, b) => new Date(a.date) - new Date(b.date));
    } else if (sortValue === "amountHigh") {
      transactions.sort((a, b) => b.amount - a.amount);
    } else if (sortValue === "amountLow") {
      transactions.sort((a, b) => a.amount - b.amount);
    } else {
      loadTransactions();
      return;
    }
    loadTransactions(transactions);
  });
}


// ===== SHOW LOGGED IN USER NAME ON DASHBOARD =====
const welcomeMsg = document.getElementById("welcomeMsg");
if (welcomeMsg) {
  const user = getUser();
  if (user) {
    welcomeMsg.textContent = "Welcome Back, " + user.name + "!";

    const dashEmail = document.getElementById("dashProfileEmail");
    const dashRole = document.getElementById("dashProfileRole");
    const dashInitial = document.getElementById("dashInitial");

    if (dashEmail) dashEmail.textContent = user.email;
    if (dashRole) dashRole.textContent = user.role;
    if (dashInitial) dashInitial.textContent = user.name.charAt(0).toUpperCase();

    // Show current date
    const currentDate = document.getElementById("currentDate");
    if (currentDate) {
      const now = new Date();
      currentDate.textContent = now.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    }
  }
}

// ===== SHOW ADMIN LINK IN NAV =====
const user = getUser();
if (user && user.role === 'admin') {
  const nav = document.querySelector('nav');
  if (nav) {
    // Add Dashboard link for admin
    const existingDashLink = nav.querySelector('a[href="dashboard.html"]');
    if (!existingDashLink) {
      const dashLink = document.createElement('a');
      dashLink.href = 'dashboard.html';
      dashLink.textContent = 'Dashboard';
      nav.insertBefore(dashLink, nav.firstChild);
    }

    // Add Admin Panel link
    const existingAdminLink = nav.querySelector('a[href="admin.html"]');
    if (!existingAdminLink) {
      const adminLink = document.createElement('a');
      adminLink.href = 'admin.html';
      adminLink.textContent = 'Admin Panel';
      nav.appendChild(adminLink);
    }
  }
}

// ===== LOAD DATA FOR DASHBOARD =====
const totalIncomeEl = document.getElementById("totalIncome");
if (totalIncomeEl) {
  fetch('http://localhost:5000/api/transactions', {
    headers: { 'Authorization': 'Bearer ' + getToken() }
  })
  .then(res => res.json())
  .then(transactions => {
    if (!Array.isArray(transactions)) {
      console.log("Unexpected response loading dashboard data:", transactions);
      transactions = [];
    }
    localStorage.setItem("transactions", JSON.stringify(transactions));
    updateDashboard(transactions);
    updateCategoryStats(transactions);
    updateRecentTransactions(transactions);
    updateMonthlySummary(transactions);
    renderCharts(transactions);
  })
  .catch(err => console.log("Error loading dashboard:", err));
}

// ===== PROFILE PAGE =====

// Load profile info
const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");
const profileRole = document.getElementById("profileRole");

if (profileName && profileEmail && profileRole) {
  fetch('http://localhost:5000/api/auth/profile', {
    headers: { 'Authorization': 'Bearer ' + getToken() }
  })
  .then(res => res.json())
  .then(user => {
    profileName.textContent = user.name;
    profileEmail.textContent = user.email;
    profileRole.textContent = user.role;

    // Show first letter of name in avatar
    const initial = document.getElementById("profileInitial");
    if (initial) initial.textContent = user.name.charAt(0).toUpperCase();

    // Pre-fill update form
    document.getElementById("updateName").value = user.name;
    document.getElementById("updateEmail").value = user.email;
  })
  .catch(err => console.log("Error loading profile:", err));
}


// ===== UPDATE PROFILE FORM =====
const updateProfileForm = document.getElementById("updateProfileForm");

if (updateProfileForm) {
  updateProfileForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("updateName").value.trim();
    const email = document.getElementById("updateEmail").value.trim();

    if (!name) { alert("Please enter your name."); return; }
    if (!email) { alert("Please enter your email."); return; }

    fetch('http://localhost:5000/api/auth/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + getToken()
      },
      body: JSON.stringify({ name, email })
    })
    .then(res => res.json())
    .then(data => {
      alert(data.message);
      // Update local storage
      const user = getUser();
      if (user) {
        user.name = data.user.name;
        user.email = data.user.email;
        localStorage.setItem("loggedInUser", JSON.stringify(user));
      }
    })
    .catch(err => console.log("Error updating profile:", err));
  });
}


// ===== CHANGE PASSWORD FORM =====
const changePasswordForm = document.getElementById("changePasswordForm");

if (changePasswordForm) {
  changePasswordForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const currentPassword = document.getElementById("currentPassword").value.trim();
    const newPassword = document.getElementById("newPassword").value.trim();
    const confirmNewPassword = document.getElementById("confirmNewPassword").value.trim();

    if (!currentPassword) { alert("Please enter current password."); return; }
    if (newPassword.length < 6) { alert("New password must be at least 6 characters."); return; }
    if (newPassword !== confirmNewPassword) { alert("Passwords do not match."); return; }

    fetch('http://localhost:5000/api/auth/change-password', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + getToken()
      },
      body: JSON.stringify({ currentPassword, newPassword })
    })
    .then(res => res.json())
    .then(data => {
      alert(data.message);
      if (data.message === "Password changed successfully!") {
        changePasswordForm.reset();
      }
    })
    .catch(err => console.log("Error changing password:", err));
  });
}

// ===== ADMIN PANEL =====

// Load all users
const usersTableBody = document.getElementById("usersTableBody");

if (usersTableBody) {
  fetch('http://localhost:5000/api/admin/users', {
    headers: { 'Authorization': 'Bearer ' + getToken() }
  })
  .then(res => res.json())
  .then(users => {
    usersTableBody.innerHTML = "";
    users.forEach(function (user) {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${user.name}</td>
        <td>${user.email}</td>
        <td>${user.role}</td>
        <td>${new Date(user.createdAt).toLocaleDateString()}</td>
        <td>
          <button onclick="openEditModal('${user._id}', '${user.name}', '${user.email}', '${user.role}')">Edit</button>
          <button onclick="deleteUser('${user._id}', '${user.name}')">Delete</button>
        </td>
      `;
      usersTableBody.appendChild(row);
    });
  })
  .catch(err => console.log("Error loading users:", err));
}


// Open Edit Modal
function openEditModal(id, name, email, role) {
  document.getElementById("editUserId").value = id;
  document.getElementById("editUserName").value = name;
  document.getElementById("editUserEmail").value = email;
  document.getElementById("editUserRole").value = role;
  document.getElementById("editUserModal").style.display = "block";
}

// Close Edit Modal
function closeEditModal() {
  document.getElementById("editUserModal").style.display = "none";
}

// Edit User Form
const editUserForm = document.getElementById("editUserForm");
if (editUserForm) {
  editUserForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const id = document.getElementById("editUserId").value;
    const name = document.getElementById("editUserName").value;
    const email = document.getElementById("editUserEmail").value;
    const role = document.getElementById("editUserRole").value;

    fetch('http://localhost:5000/api/admin/users/' + id, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + getToken()
      },
      body: JSON.stringify({ name, email, role })
    })
    .then(res => res.json())
    .then(data => {
      alert(data.message);
      closeEditModal();
      window.location.reload();
    })
    .catch(err => console.log("Error updating user:", err));
  });
}


// Delete User
function deleteUser(id, name) {
  const download = confirm(`Before deleting ${name}, do you want to download their data first?\n\nClick OK to download first\nClick Cancel to skip download and delete directly`);
  
  if (download) {
    // Download user data first
    fetch('http://localhost:5000/api/admin/transactions', {
      headers: { 'Authorization': 'Bearer ' + getToken() }
    })
    .then(res => res.json())
    .then(transactions => {
      const userTransactions = transactions.filter(t => t.userId && t.userId._id === id);
      const dataStr = JSON.stringify(userTransactions, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${name}-data.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      // Now confirm deletion
      if (confirm(`Data downloaded! Now delete ${name} and all their transactions?`)) {
        proceedDeleteUser(id);
      }
    });
  } else {
    if (confirm(`Are you sure you want to delete ${name} and all their transactions? This cannot be undone!`)) {
      proceedDeleteUser(id);
    }
  }
}

function proceedDeleteUser(id) {
  fetch('http://localhost:5000/api/admin/users/' + id, {
    method: 'DELETE',
    headers: { 'Authorization': 'Bearer ' + getToken() }
  })
  .then(res => res.json())
  .then(data => {
    alert(data.message);
    window.location.reload();
  })
  .catch(err => console.log("Error deleting user:", err));
}

// Load all transactions for admin
const adminTransactionsBody = document.getElementById("adminTransactionsBody");

if (adminTransactionsBody) {
  fetch('http://localhost:5000/api/admin/transactions', {
    headers: { 'Authorization': 'Bearer ' + getToken() }
  })
  .then(res => res.json())
  .then(transactions => {
    adminTransactionsBody.innerHTML = "";
    transactions.forEach(function (transaction, index) {
      const userName = transaction.userId ? transaction.userId.name : 'Unknown';
      const userEmail = transaction.userId ? transaction.userId.email : 'Unknown';
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>TXN00${index + 1}</td>
        <td>${userName} (${userEmail})</td>
        <td>${transaction.type}</td>
        <td>${transaction.category}</td>
        <td>Rs. ${transaction.amount}</td>
        <td>${new Date(transaction.date).toLocaleDateString()}</td>
        <td>${transaction.description}</td>
        <td>
          <button onclick="adminDeleteTransaction('${transaction._id}')">Delete</button>
        </td>
      `;
      adminTransactionsBody.appendChild(row);
    });
  })
  .catch(err => console.log("Error loading admin transactions:", err));
}

// Admin Delete Transaction
function adminDeleteTransaction(id) {
  if (confirm("Are you sure you want to delete this transaction?")) {
    fetch('http://localhost:5000/api/admin/transactions/' + id, {
      method: 'DELETE',
      headers: { 'Authorization': 'Bearer ' + getToken() }
    })
    .then(res => {
      if (!res.ok) {
        return res.text().then(text => { throw new Error(text); });
      }
      return res.json();
    })
    .then(data => {
      alert(data.message);
      window.location.reload();
    })
    .catch(err => {
      console.log("Error:", err);
      alert("Error deleting transaction: " + err.message);
    });
  }
}

// ===== CHARTS USING CHART.JS =====

const chartPalette = [
  '#2d5940', // forest
  '#b8925a', // brass
  '#6b2635', // oxblood
  '#1c3358', // navy
  '#7f9a4c', // sage
  '#8c6d3f', // deep gold
  '#4a7a5c', // light forest
  '#a3684a'  // warm terracotta
];

Chart.defaults.font.family = "'Inter', Arial, sans-serif";
Chart.defaults.color = '#5c6659';

function renderCharts(transactions) {
  if (!transactions) {
    transactions = JSON.parse(localStorage.getItem("transactions")) || [];
  }
  if (!Array.isArray(transactions)) transactions = [];

  // ===== DONUT CHART - Category Breakdown =====
  const categoryCanvas = document.getElementById("categoryChart");
  if (categoryCanvas) {
    const categoryTotals = {};
    transactions.forEach(t => {
      const cat = t.category.charAt(0).toUpperCase() + t.category.slice(1);
      categoryTotals[cat] = (categoryTotals[cat] || 0) + t.amount;
    });

    const labels = Object.keys(categoryTotals);
    const data = Object.values(categoryTotals);

    new Chart(categoryCanvas, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data: data,
          backgroundColor: chartPalette,
          borderColor: '#fffdf9',
          borderWidth: 3,
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: {
            position: 'right',
            labels: { boxWidth: 12, boxHeight: 12, padding: 14, font: { size: 12, weight: '500' } }
          },
          tooltip: {
            backgroundColor: '#14261c',
            padding: 12,
            titleFont: { size: 13, weight: '600' },
            bodyFont: { size: 13 },
            cornerRadius: 8,
            callbacks: {
              label: ctx => ' Rs. ' + ctx.parsed.toLocaleString()
            }
          }
        }
      }
    });
  }

  // ===== BAR CHART - Income vs Expenses =====
  const incomeExpenseCanvas = document.getElementById("incomeExpenseChart");
  if (incomeExpenseCanvas) {
    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach(t => {
      if (t.type.toLowerCase() === "income") totalIncome += t.amount;
      else if (t.type.toLowerCase() === "expense") totalExpenses += t.amount;
    });

    new Chart(incomeExpenseCanvas, {
      type: 'bar',
      data: {
        labels: ['Income', 'Expenses'],
        datasets: [{
          data: [totalIncome, totalExpenses],
          backgroundColor: ['#2d5940', '#6b2635'],
          borderRadius: 8,
          barThickness: 60
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#14261c',
            padding: 12,
            cornerRadius: 8,
            callbacks: { label: ctx => ' Rs. ' + ctx.parsed.y.toLocaleString() }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: '#e4dfc9' },
            ticks: { callback: v => 'Rs. ' + v.toLocaleString() }
          },
          x: { grid: { display: false } }
        }
      }
    });
  }

  // ===== LINE CHART - Monthly Trend =====
  const monthlyCanvas = document.getElementById("monthlyChart");
  if (monthlyCanvas) {
    const monthlyData = {};

    transactions.forEach(t => {
      const month = new Date(t.date).toLocaleString('default', { month: 'short', year: 'numeric' });
      if (!monthlyData[month]) monthlyData[month] = { income: 0, expenses: 0 };
      if (t.type.toLowerCase() === "income") monthlyData[month].income += t.amount;
      else monthlyData[month].expenses += t.amount;
    });

    const labels = Object.keys(monthlyData);
    const incomeData = labels.map(m => monthlyData[m].income);
    const expenseData = labels.map(m => monthlyData[m].expenses);

    new Chart(monthlyCanvas, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Income',
            data: incomeData,
            borderColor: '#2d5940',
            backgroundColor: 'rgba(45,89,64,0.1)',
            fill: true,
            tension: 0.35,
            pointRadius: 4,
            pointBackgroundColor: '#2d5940'
          },
          {
            label: 'Expenses',
            data: expenseData,
            borderColor: '#6b2635',
            backgroundColor: 'rgba(107,38,53,0.08)',
            fill: true,
            tension: 0.35,
            pointRadius: 4,
            pointBackgroundColor: '#6b2635'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', align: 'end', labels: { boxWidth: 12, boxHeight: 12 } },
          tooltip: {
            backgroundColor: '#14261c',
            padding: 12,
            cornerRadius: 8,
            callbacks: { label: ctx => ' ' + ctx.dataset.label + ': Rs. ' + ctx.parsed.y.toLocaleString() }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: '#e4dfc9' },
            ticks: { callback: v => 'Rs. ' + v.toLocaleString() }
          },
          x: { grid: { display: false } }
        }
      }
    });
  }
}

// ===== DOWNLOAD PDF REPORT =====
function downloadReport() {
  const token = getToken();
  
  if (!token) {
    alert("Please login first!");
    return;
  }

  fetch('http://localhost:5000/api/report/generate', {
    headers: { 'Authorization': 'Bearer ' + token }
  })
  .then(res => res.blob())
  .then(blob => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'financial-report.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  })
  .catch(err => console.log("Error downloading report:", err));
}

// ===== ADMIN SYSTEM STATISTICS =====
const totalUsersEl = document.getElementById("totalUsers");

if (totalUsersEl) {
  fetch('http://localhost:5000/api/admin/stats', {
    headers: { 'Authorization': 'Bearer ' + getToken() }
  })
  .then(res => res.json())
  .then(stats => {
    document.getElementById("totalUsers").textContent = stats.totalUsers;
    document.getElementById("totalTransactions").textContent = stats.totalTransactions;
    document.getElementById("adminTotalIncome").textContent = "Rs. " + stats.totalIncome;
    document.getElementById("adminTotalExpenses").textContent = "Rs. " + stats.totalExpenses;
    document.getElementById("adminTotalBalance").textContent = "Rs. " + stats.totalBalance;
  })
  .catch(err => console.log("Error loading stats:", err));
}

// ===== CATEGORY MANAGEMENT =====

// Load categories in admin panel
const categoriesTableBody = document.getElementById("categoriesTableBody");

if (categoriesTableBody) {
  loadCategories();
}

function loadCategories() {
  fetch('http://localhost:5000/api/categories', {
    headers: { 'Authorization': 'Bearer ' + getToken() }
  })
  .then(res => res.json())
  .then(categories => {
    categoriesTableBody.innerHTML = "";
    if (categories.length === 0) {
      categoriesTableBody.innerHTML = "<tr><td colspan='3'>No categories found. Add one above!</td></tr>";
      return;
    }
    categories.forEach(function (category) {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${category.name}</td>
        <td>${category.type}</td>
        <td>
          <button onclick="deleteCategory('${category._id}')">Delete</button>
        </td>
      `;
      categoriesTableBody.appendChild(row);
    });
  })
  .catch(err => console.log("Error loading categories:", err));
}

// Add Category Form
const addCategoryForm = document.getElementById("addCategoryForm");

if (addCategoryForm) {
  addCategoryForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("categoryName").value.trim();
    const type = document.getElementById("categoryType").value;

    if (!name) { alert("Please enter a category name."); return; }

    fetch('http://localhost:5000/api/categories', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + getToken()
      },
      body: JSON.stringify({ name, type })
    })
    .then(res => res.json())
    .then(data => {
      alert(data.message);
      addCategoryForm.reset();
      loadCategories();
    })
    .catch(err => console.log("Error adding category:", err));
  });
}

// Delete Category
function deleteCategory(id) {
  if (confirm("Are you sure you want to delete this category?")) {
    fetch('http://localhost:5000/api/categories/' + id, {
      method: 'DELETE',
      headers: { 'Authorization': 'Bearer ' + getToken() }
    })
    .then(res => res.json())
    .then(data => {
      alert(data.message);
      loadCategories();
    })
    .catch(err => console.log("Error deleting category:", err));
  }
}


// ===== LOAD CATEGORIES IN ADD TRANSACTION FORM =====
const categorySelect = document.getElementById("category");

if (categorySelect) {
  fetch('http://localhost:5000/api/categories', {
    headers: { 'Authorization': 'Bearer ' + getToken() }
  })
  .then(res => res.json())
  .then(categories => {
    // Keep default option
    categorySelect.innerHTML = '<option value="">-- Select Category --</option>';

    if (categories.length === 0) {
      // If no categories in DB use default ones
      const defaultCategories = ['Salary', 'Food', 'Transport', 'Shopping', 'Health', 'Education', 'Entertainment', 'Other'];
      defaultCategories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.toLowerCase();
        option.textContent = cat;
        categorySelect.appendChild(option);
      });
    } else {
      categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.name.toLowerCase();
        option.textContent = cat.name;
        categorySelect.appendChild(option);
      });
    }
  })
  .catch(err => console.log("Error loading categories:", err));
}