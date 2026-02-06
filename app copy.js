// app.js - IFA Care Application

const STORAGE_KEYS = {
  user: 'ifa_user',
  users: 'ifa_users',
  ifaLogs: 'ifa_logs',
  symptoms: 'ifa_symptoms',
  emergency: 'ifa_emergency',
  theme: 'ifa_theme'
};

let weekChart = null;
let monthChart = null;

// ===== STORAGE HELPERS =====
function getFromStorage(key) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

function saveToStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error('Storage error:', e);
  }
}

// ===== USER MANAGEMENT =====
function getCurrentUser() {
  return getFromStorage(STORAGE_KEYS.user);
}

function saveCurrentUser(user) {
  saveToStorage(STORAGE_KEYS.user, user);
}

function logout() {
  localStorage.removeItem(STORAGE_KEYS.user);
  window.location.href = 'index.html';
}

function getAllUsers() {
  return getFromStorage(STORAGE_KEYS.users) || [];
}

function saveUser(user) {
  const users = getAllUsers();
  const existing = users.findIndex(u => u.phone === user.phone);
  if (existing >= 0) {
    users[existing] = user;
  } else {
    users.push(user);
  }
  saveToStorage(STORAGE_KEYS.users, users);
}

// ===== SEED DEMO DATA =====
function seedDemoData() {
  const users = getAllUsers();
  if (users.length === 0) {
    const demoUsers = [
      { id: 'demo_p1', name: 'Priya Sharma', phone: '9876543210', password: 'demo123', role: 'patient', area: 'Area A', createdAt: new Date().toISOString() },
      { id: 'demo_p2', name: 'Anita Verma', phone: '9876543211', password: 'demo123', role: 'patient', area: 'Area B', createdAt: new Date().toISOString() },
      { id: 'demo_w1', name: 'Nurse Reema', phone: '9876543220', password: 'demo123', role: 'worker', area: 'Area A', createdAt: new Date().toISOString() },
      { id: 'demo_w2', name: 'Health Worker Sunita', phone: '9876543221', password: 'demo123', role: 'worker', area: 'Area B', createdAt: new Date().toISOString() },
      { id: 'demo_a1', name: 'Admin User', phone: '9876543230', password: 'admin123', role: 'admin', createdAt: new Date().toISOString() }
    ];
    saveToStorage(STORAGE_KEYS.users, demoUsers);
  }
}

// ===== THEME HANDLING =====
function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEYS.theme);
  const html = document.documentElement;
  if (saved === 'light' || saved === 'dark') {
    html.setAttribute('data-theme', saved);
    updateThemeIcon(saved);
  } else {
    html.setAttribute('data-theme', 'light');
  }
  
  const toggle = document.getElementById('themeToggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      const current = html.getAttribute('data-theme') || 'light';
      const next = current === 'light' ? 'dark' : 'light';
      html.setAttribute('data-theme', next);
      localStorage.setItem(STORAGE_KEYS.theme, next);
      updateThemeIcon(next);
    });
  }
}

function updateThemeIcon(theme) {
  const icon = document.querySelector('#themeToggle .material-icons-round');
  if (icon) {
    icon.textContent = theme === 'light' ? 'dark_mode' : 'light_mode';
  }
}

// ===== LOGIN PAGE =====
function initLoginPage() {
  seedDemoData();
  
  let currentRole = 'patient';
  const patientBtn = document.getElementById('rolePatientBtn');
  const workerBtn = document.getElementById('roleWorkerBtn');
  const adminBtn = document.getElementById('roleAdminBtn');
  const all = [patientBtn, workerBtn, adminBtn];
  const areaGroup = document.getElementById('areaGroup');
  const loginArea = document.getElementById('loginArea');

  function setRole(role, activeBtn) {
    currentRole = role;
    all.forEach(b => b && b.classList.remove('active'));
    activeBtn?.classList.add('active');
    
    // Show area field for patients and workers
    if (role === 'patient' || role === 'worker') {
      if (areaGroup) areaGroup.style.display = 'block';
      if (loginArea) loginArea.required = true;
    } else {
      if (areaGroup) areaGroup.style.display = 'none';
      if (loginArea) loginArea.required = false;
    }
  }

  // Initialize - show area field by default since Patient is default
  if (areaGroup) areaGroup.style.display = 'block';
  if (loginArea) loginArea.required = true;

  patientBtn?.addEventListener('click', () => setRole('patient', patientBtn));
  workerBtn?.addEventListener('click', () => setRole('worker', workerBtn));
  adminBtn?.addEventListener('click', () => setRole('admin', adminBtn));

  // Check if user exists when phone changes
  const phoneInput = document.getElementById('loginPhone');
  phoneInput?.addEventListener('blur', () => {
    const phone = phoneInput.value.trim();
    if (phone.length >= 10) {
      checkExistingUser(phone);
    }
  });

  const form = document.getElementById('loginForm');
  if (!form) return;
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const name = document.getElementById('loginName').value.trim();
    const phone = document.getElementById('loginPhone').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    const area = document.getElementById('loginArea').value;
    
    if (!name || !phone || password.length < 4) {
      showLoginMessage('Please fill all fields and use a 4+ character password.', 'error');
      return;
    }

    if ((currentRole === 'patient' || currentRole === 'worker') && !area) {
      showLoginMessage('Please select your area/location.', 'error');
      return;
    }

    // Check if user exists
    const users = getAllUsers();
    let user = users.find(u => u.phone === phone);
    
    if (user) {
      // Existing user - verify password
      if (user.password !== password) {
        showLoginMessage('❌ Incorrect password. Please try again.', 'error');
        return;
      }
      
      // Update current role if user is trying to login with different role
      if (user.role !== currentRole) {
        showLoginMessage(`❌ This account is registered as ${user.role}. Please select the correct role.`, 'error');
        return;
      }
      
      showLoginMessage('✅ Welcome back!', 'success');
    } else {
      // New user - create account
      user = {
        id: 'user_' + Date.now(),
        name,
        phone,
        password,
        role: currentRole,
        area: area || null,
        createdAt: new Date().toISOString()
      };
      saveUser(user);
      showLoginMessage('✅ Account created successfully!', 'success');
    }
    
    saveCurrentUser(user);
    
    // Small delay to show success message
    setTimeout(() => {
      // Redirect based on role
      if (user.role === 'patient') window.location.href = 'patient-dashboard.html';
      else if (user.role === 'worker') window.location.href = 'worker-dashboard.html';
      else if (user.role === 'admin') window.location.href = 'admin-dashboard.html';
    }, 500);
  });
}

function checkExistingUser(phone) {
  const users = getAllUsers();
  const user = users.find(u => u.phone === phone);
  const btnText = document.getElementById('loginBtnText');
  
  if (user) {
    showLoginMessage(`👋 Welcome back, ${user.name}! Please enter your password.`, 'info');
    if (btnText) btnText.textContent = 'Login';
    
    // Pre-fill name if found
    const nameInput = document.getElementById('loginName');
    if (nameInput) nameInput.value = user.name;
    
    // Set correct role
    const roleBtn = document.getElementById(`role${user.role.charAt(0).toUpperCase() + user.role.slice(1)}Btn`);
    if (roleBtn) roleBtn.click();
    
    // Pre-fill area if exists
    const areaInput = document.getElementById('loginArea');
    if (areaInput && user.area) areaInput.value = user.area;
  } else {
    showLoginMessage('🎉 New user! Fill in the details to create your account.', 'info');
    if (btnText) btnText.textContent = 'Create Account';
  }
}

function showLoginMessage(message, type) {
  const messageEl = document.getElementById('loginMessage');
  if (!messageEl) return;
  
  messageEl.textContent = message;
  messageEl.className = `login-message ${type}-message`;
  messageEl.style.display = 'block';
  
  if (type === 'success') {
    setTimeout(() => {
      messageEl.style.display = 'none';
    }, 2000);
  }
}


function checkExistingUser(phone) {
  const users = getAllUsers();
  const user = users.find(u => u.phone === phone);
  const messageEl = document.getElementById('loginMessage');
  const btnText = document.getElementById('loginBtnText');
  
  if (user) {
    showLoginMessage(`👋 Welcome back, ${user.name}! Please enter your password.`, 'info');
    btnText.textContent = 'Login';
    
    // Pre-fill name if found
    document.getElementById('loginName').value = user.name;
    
    // Set correct role
    const roleBtn = document.getElementById(`role${user.role.charAt(0).toUpperCase() + user.role.slice(1)}Btn`);
    if (roleBtn) roleBtn.click();
  } else {
    showLoginMessage('🎉 New user! Fill in the details to create your account.', 'info');
    btnText.textContent = 'Create Account';
  }
}

function showLoginMessage(message, type) {
  const messageEl = document.getElementById('loginMessage');
  if (!messageEl) return;
  
  messageEl.textContent = message;
  messageEl.className = `login-message ${type}-message`;
  messageEl.style.display = 'block';
  
  if (type === 'success') {
    setTimeout(() => {
      messageEl.style.display = 'none';
    }, 2000);
  }
}


// ===== PATIENT DASHBOARD =====
function initPatientDashboard() {
  const user = getCurrentUser();
  if (!user || user.role !== 'patient') {
    window.location.href = 'index.html';
    return;
  }

  // Update header
  const firstName = user.name.split(' ')[0] || 'Friend';
  const headerTitle = document.getElementById('headerTitle');
  if (headerTitle) {
    headerTitle.textContent = `Hi ${firstName} 👶`;
  }

  // Init bottom nav
  initBottomNav();

  // Load dashboard data
  renderPatientDashboard();
  loadSymptomHistory();
  loadProfile();
  loadEmergencyContacts();

  // Medicine buttons
  document.getElementById('btnTaken')?.addEventListener('click', () => markMedicine('taken'));
  document.getElementById('btnMissed')?.addEventListener('click', () => markMedicine('missed'));

  // Symptom form
  const symptomForm = document.getElementById('symptomForm');
  if (symptomForm) {
    symptomForm.addEventListener('submit', handleSymptomSubmit);
  }

  // Emergency form
  const emergencyForm = document.getElementById('emergencyForm');
  if (emergencyForm) {
    emergencyForm.addEventListener('submit', handleEmergencySubmit);
  }

  // Logout
  document.getElementById('logoutBtn')?.addEventListener('click', logout);
}

function initBottomNav() {
  const navItems = document.querySelectorAll('.nav-item[data-target]');
  const sections = document.querySelectorAll('[data-section]');

  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const target = item.getAttribute('data-target');
      
      // Hide all sections
      sections.forEach(sec => {
        const secName = sec.getAttribute('data-section');
        sec.classList.toggle('hidden', secName !== target);
      });
      
      // Update active nav
      navItems.forEach(nav => nav.classList.remove('active'));
      item.classList.add('active');

      // Load charts when history section is shown
      if (target === 'history') {
        initCharts();
      }
    });
  });

  // Show home by default
  document.querySelector('[data-section="home"]')?.classList.remove('hidden');
}

function renderPatientDashboard() {
  const user = getCurrentUser();
  const logs = getFromStorage(STORAGE_KEYS.ifaLogs) || [];
  const userLogs = logs.filter(l => l.userId === user.id);

  // Calculate streak
  let streak = 0;
  const sortedLogs = [...userLogs].sort((a, b) => b.date.localeCompare(a.date));
  for (const log of sortedLogs) {
    if (log.status === 'taken') streak++;
    else break;
  }

  document.getElementById('streakLabel').textContent = streak;
  document.getElementById('totalDoseLabel').textContent = userLogs.length;

  // Last taken
  const lastTaken = sortedLogs.find(l => l.status === 'taken');
  const lastDoseLabel = document.getElementById('lastDoseLabel');
  if (lastTaken && lastDoseLabel) {
    lastDoseLabel.textContent = 'Last taken: ' + formatDate(lastTaken.date);
  } else if (lastDoseLabel) {
    lastDoseLabel.textContent = 'Last taken: –';
  }

  // 7-day adherence
  const today = new Date();
  let total = 0;
  let taken = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const entry = userLogs.find(l => l.date === iso);
    if (entry) {
      total++;
      if (entry.status === 'taken') taken++;
    }
  }
  const adherence = total ? Math.round((taken / total) * 100) : 0;
  document.getElementById('adherenceLabel').textContent = adherence + '%';

  // Recent activity
  renderRecentActivity(userLogs.slice(-5).reverse());
  
  // All logs
  renderAllLogs(userLogs);
}

function renderRecentActivity(logs) {
  const container = document.getElementById('activityList');
  if (!container) return;

  if (!logs || logs.length === 0) {
    container.innerHTML = '<p class="text-muted">Your recent actions will appear here.</p>';
    return;
  }

  container.innerHTML = logs.map(log => `
    <div class="activity-item">
      <div class="activity-icon ${log.status === 'taken' ? 'success' : 'danger'}">
        <span class="material-icons-round">${log.status === 'taken' ? 'check_circle' : 'cancel'}</span>
      </div>
      <div class="activity-details">
        <div>${log.status === 'taken' ? 'Tablet taken' : 'Tablet missed'}</div>
        <div class="text-muted">${formatDate(log.date)}</div>
      </div>
    </div>
  `).join('');
}

function renderAllLogs(logs) {
  const container = document.getElementById('allLogsList');
  if (!container) return;

  if (!logs || logs.length === 0) {
    container.innerHTML = '<p class="text-muted">No logs yet.</p>';
    return;
  }

  const sortedLogs = [...logs].sort((a, b) => b.date.localeCompare(a.date));
  
  container.innerHTML = sortedLogs.map(log => `
    <div class="log-item">
      <span class="${log.status === 'taken' ? 'badge-success' : 'badge-danger'}">
        ${log.status === 'taken' ? '✅ Taken' : '❌ Missed'}
      </span>
      <span>${formatDate(log.date)}</span>
    </div>
  `).join('');
}

function markMedicine(status) {
  const user = getCurrentUser();
  const today = new Date().toISOString().slice(0, 10);
  
  const logs = getFromStorage(STORAGE_KEYS.ifaLogs) || [];
  
  // Check if already logged today
  const existing = logs.find(l => l.userId === user.id && l.date === today);
  if (existing) {
    alert('You already logged your tablet for today!');
    return;
  }

  // Add new log
  logs.push({
    id: 'log_' + Date.now(),
    userId: user.id,
    date: today,
    time: new Date().toISOString(),
    status: status
  });

  saveToStorage(STORAGE_KEYS.ifaLogs, logs);
  
  alert(status === 'taken' ? '✅ Great! Tablet logged as taken.' : '⚠️ Tablet marked as missed.');
  
  renderPatientDashboard();
}

// ===== CHARTS =====
function initCharts() {
  const user = getCurrentUser();
  const logs = getFromStorage(STORAGE_KEYS.ifaLogs) || [];
  const userLogs = logs.filter(l => l.userId === user.id);

  // 7-Day Chart
  const weekLabels = [];
  const weekData = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    weekLabels.push(d.toLocaleDateString('en-IN', { weekday: 'short' }));
    const log = userLogs.find(l => l.date === iso);
    weekData.push(log && log.status === 'taken' ? 1 : 0);
  }

  const weekCtx = document.getElementById('weekChart');
  if (weekCtx && !weekChart) {
    weekChart = new Chart(weekCtx, {
      type: 'bar',
      data: {
        labels: weekLabels,
        datasets: [{
          label: 'Taken',
          data: weekData,
          backgroundColor: '#4caf50',
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            max: 1,
            ticks: { stepSize: 1 }
          }
        },
        plugins: {
          legend: { display: false }
        }
      }
    });
  }

  // 30-Day Chart
  const monthLabels = [];
  const monthTaken = [];
  const monthMissed = [];
  
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    monthLabels.push(d.getDate());
    const log = userLogs.find(l => l.date === iso);
    monthTaken.push(log && log.status === 'taken' ? 1 : 0);
    monthMissed.push(log && log.status === 'missed' ? 1 : 0);
  }

  const monthCtx = document.getElementById('monthChart');
  if (monthCtx && !monthChart) {
    monthChart = new Chart(monthCtx, {
      type: 'line',
      data: {
        labels: monthLabels,
        datasets: [
          {
            label: 'Taken',
            data: monthTaken,
            borderColor: '#4caf50',
            backgroundColor: 'rgba(76, 175, 80, 0.1)',
            tension: 0.4
          },
          {
            label: 'Missed',
            data: monthMissed,
            borderColor: '#f44336',
            backgroundColor: 'rgba(244, 67, 54, 0.1)',
            tension: 0.4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            max: 1,
            ticks: { stepSize: 1 }
          }
        }
      }
    });
  }
}

// ===== SYMPTOMS =====
function handleSymptomSubmit(e) {
  e.preventDefault();
  
  const user = getCurrentUser();
  const checkboxes = document.querySelectorAll('#symptomForm input[type="checkbox"]:checked');
  const symptoms = Array.from(checkboxes).map(cb => cb.value);
  
  if (symptoms.length === 0) {
    alert('Please select at least one symptom.');
    return;
  }
  
  const severity = document.getElementById('symptomSeverity').value;
  const notes = document.getElementById('symptomNotes').value;
  
  const allSymptoms = getFromStorage(STORAGE_KEYS.symptoms) || [];
  allSymptoms.push({
    id: 'symptom_' + Date.now(),
    userId: user.id,
    symptoms,
    severity,
    notes,
    createdAt: new Date().toISOString()
  });
  
  saveToStorage(STORAGE_KEYS.symptoms, allSymptoms);
  
  alert('✅ Symptom logged successfully!');
  e.target.reset();
  loadSymptomHistory();
}

function loadSymptomHistory() {
  const user = getCurrentUser();
  const allSymptoms = getFromStorage(STORAGE_KEYS.symptoms) || [];
  const userSymptoms = allSymptoms.filter(s => s.userId === user.id);
  
  const container = document.getElementById('symptomList');
  if (!container) return;
  
  if (userSymptoms.length === 0) {
    container.innerHTML = '<p class="text-muted">No symptoms logged yet.</p>';
    return;
  }
  
  const sorted = [...userSymptoms].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  container.innerHTML = sorted.map(symptom => `
    <div class="symptom-card">
      <div class="symptom-header">
        <span class="badge-${symptom.severity.toLowerCase()}">${symptom.severity}</span>
        <span class="text-muted">${formatDate(symptom.createdAt)}</span>
      </div>
      <div class="symptom-body">
        <strong>Symptoms:</strong> ${symptom.symptoms.join(', ')}
        ${symptom.notes ? `<br><strong>Notes:</strong> ${symptom.notes}` : ''}
      </div>
    </div>
  `).join('');
}

// ===== PROFILE & EMERGENCY =====
function loadProfile() {
  const user = getCurrentUser();
  if (!user) return;
  
  const nameEl = document.getElementById('profileName');
  const phoneEl = document.getElementById('profilePhone');
  const roleEl = document.getElementById('profileRole');
  
  if (nameEl) nameEl.textContent = user.name;
  if (phoneEl) phoneEl.textContent = user.phone;
  if (roleEl) roleEl.textContent = user.role.charAt(0).toUpperCase() + user.role.slice(1);
}

function handleEmergencySubmit(e) {
  e.preventDefault();
  
  const user = getCurrentUser();
  const name = document.getElementById('emergencyName').value;
  const phone = document.getElementById('emergencyPhone').value;
  const relation = document.getElementById('emergencyRelation').value;
  
  const contacts = getFromStorage(STORAGE_KEYS.emergency) || [];
  contacts.push({
    id: 'emergency_' + Date.now(),
    userId: user.id,
    name,
    phone,
    relation
  });
  
  saveToStorage(STORAGE_KEYS.emergency, contacts);
  
  alert('✅ Emergency contact added!');
  e.target.reset();
  loadEmergencyContacts();
}

function loadEmergencyContacts() {
  const user = getCurrentUser();
  const allContacts = getFromStorage(STORAGE_KEYS.emergency) || [];
  const userContacts = allContacts.filter(c => c.userId === user.id);
  
  const container = document.getElementById('emergencyList');
  if (!container) return;
  
  if (userContacts.length === 0) {
    container.innerHTML = '<p class="text-muted">No emergency contacts added yet.</p>';
    return;
  }
  
  container.innerHTML = userContacts.map(contact => `
    <div class="contact-card">
      <div class="contact-info">
        <strong>${contact.name}</strong> (${contact.relation})
        <div class="text-muted">${contact.phone}</div>
      </div>
      <a href="tel:${contact.phone}" class="btn btn-sm btn-success">
        <span class="material-icons-round">call</span>
      </a>
    </div>
  `).join('');
}

// ===== WORKER DASHBOARD =====
function initWorkerDashboard() {
  const user = getCurrentUser();
  if (!user || user.role !== 'worker') {
    window.location.href = 'index.html';
    return;
  }

  document.getElementById('logoutBtn')?.addEventListener('click', logout);
  loadAssignedPatients();
}

function loadAssignedPatients() {
  const users = getAllUsers();
  const patients = users.filter(u => u.role === 'patient');
  const logs = getFromStorage(STORAGE_KEYS.ifaLogs) || [];
  
  const container = document.getElementById('patientsList');
  if (!container) return;
  
  if (patients.length === 0) {
    container.innerHTML = '<p class="text-muted">No patients found.</p>';
    return;
  }
  
  container.innerHTML = patients.map(patient => {
    const patientLogs = logs.filter(l => l.userId === patient.id);
    const recentLogs = patientLogs.slice(-7);
    const taken = recentLogs.filter(l => l.status === 'taken').length;
    const adherence = recentLogs.length ? Math.round((taken / recentLogs.length) * 100) : 0;
    
    return `
      <div class="patient-card">
        <div class="patient-info">
          <strong>${patient.name}</strong>
          <div class="text-muted">${patient.phone}</div>
        </div>
        <div class="patient-stats">
          <span class="badge-${adherence >= 70 ? 'success' : adherence >= 40 ? 'warning' : 'danger'}">
            ${adherence}% adherence
          </span>
        </div>
        <a href="tel:${patient.phone}" class="btn btn-sm btn-primary">
          <span class="material-icons-round">call</span>
        </a>
      </div>
    `;
  }).join('');
}

// ADD USER FORM - FIXED VERSION
const addUserForm = document.getElementById('addUserForm');
if (addUserForm) {
  const roleSelect = document.getElementById('newUserRole');
  const areaGroup = document.getElementById('newUserAreaGroup');
  const areaSelect = document.getElementById('newUserArea');

  // Show/hide area field based on role - INITIALIZE ON LOAD
  function updateAreaField() {
    const role = roleSelect.value;
    if (role === 'patient' || role === 'worker') {
      if (areaGroup) areaGroup.style.display = 'block';
      if (areaSelect) areaSelect.required = true;
    } else {
      if (areaGroup) areaGroup.style.display = 'none';
      if (areaSelect) areaSelect.required = false;
    }
  }

  // Initialize on page load
  updateAreaField();

  // Update when role changes
  roleSelect.addEventListener('change', updateAreaField);

  addUserForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const role = document.getElementById('newUserRole').value;
    const name = document.getElementById('newUserName').value.trim();
    const phone = document.getElementById('newUserPhone').value.trim();
    const area = document.getElementById('newUserArea').value;
    const password = document.getElementById('newUserPassword').value.trim();
    
    // Validate
    if (!name || !phone || !password) {
      alert('❌ Please fill all required fields.');
      return;
    }

    if ((role === 'patient' || role === 'worker') && !area) {
      alert('❌ Please select an area for this user.');
      return;
    }

    // Check if phone already exists
    const users = getAllUsers();
    const existing = users.find(u => u.phone === phone);
    if (existing) {
      alert('❌ A user with this phone number already exists!');
      return;
    }

    // Create new user
    const newUser = {
      id: 'user_' + Date.now(),
      name,
      phone,
      password,
      role,
      area: area || null,
      createdAt: new Date().toISOString()
    };

    saveUser(newUser);
    
    alert(`✅ ${role.charAt(0).toUpperCase() + role.slice(1)} "${name}" added successfully!`);
    
    // Reset form
    addUserForm.reset();
    
    // Re-initialize area field visibility after reset
    updateAreaField();
    
    // Reload users list
    loadUsersTab();
  });
}



function loadAdminStats() {
  const users = getAllUsers();
  const logs = getFromStorage(STORAGE_KEYS.ifaLogs) || [];
  
  const patients = users.filter(u => u.role === 'patient');
  const workers = users.filter(u => u.role === 'worker');
  
  document.getElementById('totalPatients').textContent = patients.length;
  document.getElementById('totalWorkers').textContent = workers.length;
  document.getElementById('totalLogs').textContent = logs.length;
}

function loadAllUsersAdmin() {
  const users = getAllUsers();
  const container = document.getElementById('usersList');
  if (!container) return;
  
  if (users.length === 0) {
    container.innerHTML = '<p class="text-muted">No users found.</p>';
    return;
  }
  
  container.innerHTML = users.map(user => `
    <div class="user-card">
      <div class="user-info">
        <strong>${user.name}</strong>
        <div class="text-muted">${user.phone}</div>
      </div>
      <span class="badge-${user.role === 'patient' ? 'primary' : user.role === 'worker' ? 'success' : 'warning'}">
        ${user.role}
      </span>
    </div>
  `).join('');
}

// ===== UTILITY FUNCTIONS =====
function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

// ===== WORKER DASHBOARD ENHANCEMENTS =====
let currentFilter = 'all';
let selectedPatientId = null;
let modalWeekChart = null;
let modalMonthChart = null;

function initWorkerDashboard() {
  const user = getCurrentUser();
  if (!user || user.role !== 'worker') {
    window.location.href = 'index.html';
    return;
  }

  document.getElementById('logoutBtn')?.addEventListener('click', logout);
  
  // Filter buttons
  const filterBtns = document.querySelectorAll('.filter-btn[data-filter]');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      currentFilter = btn.getAttribute('data-filter');
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      loadWorkerPatients();
    });
  });

  loadWorkerStats();
  loadWorkerPatients();
}

function loadWorkerStats() {
  const user = getCurrentUser();
  const assignments = getFromStorage('ifa_assignments') || [];
  const workerAssignments = assignments.filter(a => a.workerId === user.id);
  
  const users = getAllUsers();
  const logs = getFromStorage(STORAGE_KEYS.ifaLogs) || [];
  
  const assignedPatientIds = workerAssignments.map(a => a.patientId);
  const assignedPatients = users.filter(u => assignedPatientIds.includes(u.id));
  
  // Calculate average adherence
  let totalAdherence = 0;
  let criticalCount = 0;
  
  assignedPatients.forEach(patient => {
    const patientLogs = logs.filter(l => l.userId === patient.id);
    const recentLogs = patientLogs.slice(-30);
    const taken = recentLogs.filter(l => l.status === 'taken').length;
    const adherence = recentLogs.length ? (taken / recentLogs.length) * 100 : 0;
    
    totalAdherence += adherence;
    if (adherence < 40) criticalCount++;
  });
  
  const avgAdherence = assignedPatients.length ? Math.round(totalAdherence / assignedPatients.length) : 0;
  
  document.getElementById('assignedCount').textContent = assignedPatients.length;
  document.getElementById('avgAdherence').textContent = avgAdherence + '%';
  document.getElementById('criticalCount').textContent = criticalCount;
}

function loadWorkerPatients() {
  const user = getCurrentUser();
  const assignments = getFromStorage('ifa_assignments') || [];
  const workerAssignments = assignments.filter(a => a.workerId === user.id);
  
  const users = getAllUsers();
  const logs = getFromStorage(STORAGE_KEYS.ifaLogs) || [];
  
  const assignedPatientIds = workerAssignments.map(a => a.patientId);
  let assignedPatients = users.filter(u => assignedPatientIds.includes(u.id));
  
  // Apply filter
  if (currentFilter !== 'all') {
    assignedPatients = assignedPatients.filter(patient => {
      const patientLogs = logs.filter(l => l.userId === patient.id);
      const recentLogs = patientLogs.slice(-30);
      const taken = recentLogs.filter(l => l.status === 'taken').length;
      const adherence = recentLogs.length ? (taken / recentLogs.length) * 100 : 0;
      
      if (currentFilter === 'good') return adherence >= 70;
      if (currentFilter === 'warning') return adherence >= 40 && adherence < 70;
      if (currentFilter === 'critical') return adherence < 40;
      return true;
    });
  }
  
  const container = document.getElementById('patientsList');
  if (!container) return;
  
  if (assignedPatients.length === 0) {
    container.innerHTML = '<div class="card"><p class="text-muted">No patients match this filter.</p></div>';
    return;
  }
  
  container.innerHTML = assignedPatients.map(patient => {
    const patientLogs = logs.filter(l => l.userId === patient.id);
    const recentLogs = patientLogs.slice(-30);
    const taken = recentLogs.filter(l => l.status === 'taken').length;
    const adherence = recentLogs.length ? Math.round((taken / recentLogs.length) * 100) : 0;
    
    // Calculate streak
    let streak = 0;
    const sortedLogs = [...patientLogs].sort((a, b) => b.date.localeCompare(a.date));
    for (const log of sortedLogs) {
      if (log.status === 'taken') streak++;
      else break;
    }
    
    const statusClass = adherence >= 70 ? 'success' : adherence >= 40 ? 'warning' : 'danger';
    
    return `
      <div class="card patient-card-detailed" onclick="showPatientDetail('${patient.id}')">
        <div class="patient-card-header">
          <div>
            <strong>${patient.name}</strong>
            <div class="text-muted">${patient.phone}</div>
            ${patient.area ? `<div class="text-muted">📍 ${patient.area}</div>` : ''}
          </div>
          <span class="badge-${statusClass}">${adherence}%</span>
        </div>
        <div class="patient-card-stats">
          <div class="mini-stat">
            <span class="mini-stat-label">Streak</span>
            <span class="mini-stat-value">🔥 ${streak}</span>
          </div>
          <div class="mini-stat">
            <span class="mini-stat-label">Total Logs</span>
            <span class="mini-stat-value">💊 ${patientLogs.length}</span>
          </div>
          <div class="mini-stat">
            <span class="mini-stat-label">Last Log</span>
            <span class="mini-stat-value">${sortedLogs[0] ? formatDate(sortedLogs[0].date) : 'Never'}</span>
          </div>
        </div>
        <div class="patient-card-actions">
          <button class="btn btn-sm btn-primary" onclick="event.stopPropagation(); window.location.href='tel:${patient.phone}'">
            <span class="material-icons-round">call</span>
            Call
          </button>
          <button class="btn btn-sm btn-success" onclick="event.stopPropagation(); showPatientDetail('${patient.id}')">
            <span class="material-icons-round">analytics</span>
            Details
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function showPatientDetail(patientId) {
  selectedPatientId = patientId;
  const users = getAllUsers();
  const patient = users.find(u => u.id === patientId);
  if (!patient) return;
  
  const logs = getFromStorage(STORAGE_KEYS.ifaLogs) || [];
  const patientLogs = logs.filter(l => l.userId === patientId);
  const symptoms = getFromStorage(STORAGE_KEYS.symptoms) || [];
  const patientSymptoms = symptoms.filter(s => s.userId === patientId);
  
  // Update modal header
  document.getElementById('modalPatientName').textContent = patient.name;
  document.getElementById('modalCallBtn').href = `tel:${patient.phone}`;
  document.getElementById('modalSmsBtn').href = `sms:${patient.phone}`;
  
  // Calculate stats
  let streak = 0;
  const sortedLogs = [...patientLogs].sort((a, b) => b.date.localeCompare(a.date));
  for (const log of sortedLogs) {
    if (log.status === 'taken') streak++;
    else break;
  }
  
  const recentLogs = patientLogs.slice(-30);
  const taken = recentLogs.filter(l => l.status === 'taken').length;
  const adherence = recentLogs.length ? Math.round((taken / recentLogs.length) * 100) : 0;
  
  document.getElementById('modalStreak').textContent = streak;
  document.getElementById('modalTotal').textContent = patientLogs.length;
  document.getElementById('modalAdherence').textContent = adherence + '%';
  
  // Recent activity
  const activityHtml = sortedLogs.slice(0, 5).map(log => `
    <div class="activity-item">
      <div class="activity-icon ${log.status === 'taken' ? 'success' : 'danger'}">
        <span class="material-icons-round">${log.status === 'taken' ? 'check_circle' : 'cancel'}</span>
      </div>
      <div class="activity-details">
        <div>${log.status === 'taken' ? 'Tablet taken' : 'Tablet missed'}</div>
        <div class="text-muted">${formatDate(log.date)}</div>
      </div>
    </div>
  `).join('');
  document.getElementById('modalActivity').innerHTML = activityHtml || '<p class="text-muted">No activity yet</p>';
  
  // Recent symptoms
  const symptomsHtml = patientSymptoms.slice(-5).reverse().map(symptom => `
    <div class="symptom-card">
      <div class="symptom-header">
        <span class="badge-${symptom.severity.toLowerCase()}">${symptom.severity}</span>
        <span class="text-muted">${formatDate(symptom.createdAt)}</span>
      </div>
      <div class="symptom-body">
        <strong>Symptoms:</strong> ${symptom.symptoms.join(', ')}
        ${symptom.notes ? `<br><strong>Notes:</strong> ${symptom.notes}` : ''}
      </div>
    </div>
  `).join('');
  document.getElementById('modalSymptoms').innerHTML = symptomsHtml || '<p class="text-muted">No symptoms logged</p>';
  
  // Render charts
  renderPatientCharts(patientLogs);
  
  // Show modal
  document.getElementById('patientModal').classList.remove('hidden');
}

function closePatientModal() {
  document.getElementById('patientModal').classList.add('hidden');
  if (modalWeekChart) {
    modalWeekChart.destroy();
    modalWeekChart = null;
  }
  if (modalMonthChart) {
    modalMonthChart.destroy();
    modalMonthChart = null;
  }
}

function renderPatientCharts(logs) {
  // 7-Day Chart
  const weekLabels = [];
  const weekData = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    weekLabels.push(d.toLocaleDateString('en-IN', { weekday: 'short' }));
    const log = logs.find(l => l.date === iso);
    weekData.push(log && log.status === 'taken' ? 1 : 0);
  }

  const weekCtx = document.getElementById('modalWeekChart');
  if (weekCtx) {
    if (modalWeekChart) modalWeekChart.destroy();
    modalWeekChart = new Chart(weekCtx, {
      type: 'bar',
      data: {
        labels: weekLabels,
        datasets: [{
          label: 'Taken',
          data: weekData,
          backgroundColor: '#4caf50',
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: { beginAtZero: true, max: 1, ticks: { stepSize: 1 } }
        },
        plugins: { legend: { display: false } }
      }
    });
  }

  // 30-Day Chart
  const monthLabels = [];
  const monthTaken = [];
  const monthMissed = [];
  
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    monthLabels.push(d.getDate());
    const log = logs.find(l => l.date === iso);
    monthTaken.push(log && log.status === 'taken' ? 1 : 0);
    monthMissed.push(log && log.status === 'missed' ? 1 : 0);
  }

  const monthCtx = document.getElementById('modalMonthChart');
  if (monthCtx) {
    if (modalMonthChart) modalMonthChart.destroy();
    modalMonthChart = new Chart(monthCtx, {
      type: 'line',
      data: {
        labels: monthLabels,
        datasets: [
          {
            label: 'Taken',
            data: monthTaken,
            borderColor: '#4caf50',
            backgroundColor: 'rgba(76, 175, 80, 0.1)',
            tension: 0.4
          },
          {
            label: 'Missed',
            data: monthMissed,
            borderColor: '#f44336',
            backgroundColor: 'rgba(244, 67, 54, 0.1)',
            tension: 0.4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: { beginAtZero: true, max: 1, ticks: { stepSize: 1 } }
        }
      }
    });
  }
}

// ===== ADMIN DASHBOARD ENHANCEMENTS =====
let currentTab = 'overview';
let currentUserFilter = 'all';
let systemChart = null;

function initAdminDashboard() {
  const user = getCurrentUser();
  if (!user || user.role !== 'admin') {
    window.location.href = 'index.html';
    return;
  }

  document.getElementById('logoutBtn')?.addEventListener('click', logout);
  
  // Tab navigation
  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      currentTab = btn.getAttribute('data-tab');
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      document.querySelectorAll('.tab-content').forEach(content => {
        const contentName = content.getAttribute('data-content');
        content.classList.toggle('hidden', contentName !== currentTab);
      });
      
      if (currentTab === 'overview') loadAdminOverview();
      if (currentTab === 'assignments') loadAssignmentsTab();
      if (currentTab === 'users') loadUsersTab();
    });
  });

  // User role filters
  const userFilterBtns = document.querySelectorAll('.user-filters .filter-btn');
  userFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      currentUserFilter = btn.getAttribute('data-role');
      userFilterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      loadUsersTab();
    });
  });

  // Area filter
  const areaFilter = document.getElementById('areaFilter');
  if (areaFilter) {
    areaFilter.addEventListener('change', loadAssignmentsTab);
  }

  loadAdminOverview();
}

function loadAdminOverview() {
  const users = getAllUsers();
  const logs = getFromStorage(STORAGE_KEYS.ifaLogs) || [];
  
  const patients = users.filter(u => u.role === 'patient');
  const workers = users.filter(u => u.role === 'worker');
  
  document.getElementById('totalPatients').textContent = patients.length;
  document.getElementById('totalWorkers').textContent = workers.length;
  document.getElementById('totalLogs').textContent = logs.length;
  
  // Render system chart
  renderSystemChart(logs);
  
  // Top workers
  loadTopWorkers(workers, patients, logs);
  
  // Critical patients
  loadCriticalPatients(patients, logs);
}

function renderSystemChart(logs) {
  // Last 30 days system-wide adherence
  const labels = [];
  const dataAdherence = [];
  
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    labels.push(d.getDate());
    
    const dayLogs = logs.filter(l => l.date === iso);
    const taken = dayLogs.filter(l => l.status === 'taken').length;
    const adherence = dayLogs.length ? (taken / dayLogs.length) * 100 : 0;
    dataAdherence.push(adherence);
  }
  
  const ctx = document.getElementById('systemChart');
  if (ctx) {
    if (systemChart) systemChart.destroy();
    systemChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Daily Adherence %',
          data: dataAdherence,
          borderColor: '#4caf50',
          backgroundColor: 'rgba(76, 175, 80, 0.1)',
          tension: 0.4,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: { beginAtZero: true, max: 100 }
        }
      }
    });
  }
}

function loadTopWorkers(workers, patients, logs) {
  const assignments = getFromStorage('ifa_assignments') || [];
  
  const workerStats = workers.map(worker => {
    const workerAssignments = assignments.filter(a => a.workerId === worker.id);
    const assignedPatientIds = workerAssignments.map(a => a.patientId);
    const assignedPatients = patients.filter(p => assignedPatientIds.includes(p.id));
    
    let totalAdherence = 0;
    assignedPatients.forEach(patient => {
      const patientLogs = logs.filter(l => l.userId === patient.id);
      const recentLogs = patientLogs.slice(-30);
      const taken = recentLogs.filter(l => l.status === 'taken').length;
      const adherence = recentLogs.length ? (taken / recentLogs.length) * 100 : 0;
      totalAdherence += adherence;
    });
    
    const avgAdherence = assignedPatients.length ? totalAdherence / assignedPatients.length : 0;
    
    return { worker, patientCount: assignedPatients.length, avgAdherence };
  });
  
  workerStats.sort((a, b) => b.avgAdherence - a.avgAdherence);
  
  const container = document.getElementById('topWorkersList');
  if (!container) return;
  
  const html = workerStats.slice(0, 5).map((stat, index) => `
    <div class="worker-stat-card">
      <div class="rank-badge">#${index + 1}</div>
      <div class="worker-info">
        <strong>${stat.worker.name}</strong>
        <div class="text-muted">${stat.patientCount} patients</div>
      </div>
      <span class="badge-success">${Math.round(stat.avgAdherence)}%</span>
    </div>
  `).join('');
  
  container.innerHTML = html || '<p class="text-muted">No workers found</p>';
}

function loadCriticalPatients(patients, logs) {
  const criticalPatients = patients.filter(patient => {
    const patientLogs = logs.filter(l => l.userId === patient.id);
    const recentLogs = patientLogs.slice(-30);
    const taken = recentLogs.filter(l => l.status === 'taken').length;
    const adherence = recentLogs.length ? (taken / recentLogs.length) * 100 : 0;
    return adherence < 40 && recentLogs.length > 0;
  });
  
  const container = document.getElementById('criticalPatientsList');
  if (!container) return;
  
  if (criticalPatients.length === 0) {
    container.innerHTML = '<p class="text-muted">🎉 No critical patients! Everyone is doing well.</p>';
    return;
  }
  
  const html = criticalPatients.map(patient => {
    const patientLogs = logs.filter(l => l.userId === patient.id);
    const recentLogs = patientLogs.slice(-30);
    const taken = recentLogs.filter(l => l.status === 'taken').length;
    const adherence = Math.round((taken / recentLogs.length) * 100);
    
    return `
      <div class="critical-patient-card">
        <div class="patient-info">
          <strong>${patient.name}</strong>
          <div class="text-muted">${patient.phone}</div>
        </div>
        <span class="badge-danger">${adherence}%</span>
      </div>
    `;
  }).join('');
  
  container.innerHTML = html;
}

function loadAssignmentsTab() {
  const selectedArea = document.getElementById('areaFilter')?.value || 'all';
  const users = getAllUsers();
  let patients = users.filter(u => u.role === 'patient');
  let workers = users.filter(u => u.role === 'worker');
  
  if (selectedArea !== 'all') {
    patients = patients.filter(p => p.area === selectedArea);
    workers = workers.filter(w => w.area === selectedArea);
  }
  
  const assignments = getFromStorage('ifa_assignments') || [];
  const assignedPatientIds = assignments.map(a => a.patientId);
  const unassignedPatients = patients.filter(p => !assignedPatientIds.includes(p.id));
  
  // Unassigned patients
  const unassignedContainer = document.getElementById('unassignedList');
  if (unassignedContainer) {
    if (unassignedPatients.length === 0) {
      unassignedContainer.innerHTML = '<p class="text-muted">✅ All patients assigned!</p>';
    } else {
      unassignedContainer.innerHTML = unassignedPatients.map(patient => `
        <div class="assignment-patient-card" draggable="true" data-patient-id="${patient.id}">
          <div>
            <strong>${patient.name}</strong>
            <div class="text-muted">${patient.phone}</div>
            ${patient.area ? `<div class="text-muted">📍 ${patient.area}</div>` : ''}
          </div>
        </div>
      `).join('');
    }
  }
  
  // Workers list
  const workersContainer = document.getElementById('workersList');
  if (workersContainer) {
    if (workers.length === 0) {
      workersContainer.innerHTML = '<p class="text-muted">No workers in this area.</p>';
    } else {
      workersContainer.innerHTML = workers.map(worker => {
        const workerPatients = assignments.filter(a => a.workerId === worker.id).length;
        return `
          <div class="assignment-worker-card" data-worker-id="${worker.id}">
            <div>
              <strong>${worker.name}</strong>
              <div class="text-muted">${workerPatients} patients assigned</div>
              ${worker.area ? `<div class="text-muted">📍 ${worker.area}</div>` : ''}
            </div>
            <button class="btn btn-sm btn-primary" onclick="showAssignDialog('${worker.id}')">
              <span class="material-icons-round">add</span>
              Assign
            </button>
          </div>
        `;
      }).join('');
    }
  }
  
  // Current assignments
  loadCurrentAssignments();
}

function showAssignDialog(workerId) {
  const users = getAllUsers();
  const worker = users.find(u => u.id === workerId);
  const patients = users.filter(u => u.role === 'patient');
  const assignments = getFromStorage('ifa_assignments') || [];
  const assignedPatientIds = assignments.map(a => a.patientId);
  const unassignedPatients = patients.filter(p => !assignedPatientIds.includes(p.id));
  
  if (unassignedPatients.length === 0) {
    alert('All patients are already assigned!');
    return;
  }
  
  const patientId = prompt(`Assign patient to ${worker.name}\n\nAvailable patients:\n${unassignedPatients.map((p, i) => `${i + 1}. ${p.name} (${p.phone})`).join('\n')}\n\nEnter patient number:`);
  
  if (patientId) {
    const index = parseInt(patientId) - 1;
    if (index >= 0 && index < unassignedPatients.length) {
      const patient = unassignedPatients[index];
      assignments.push({
        id: 'assignment_' + Date.now(),
        workerId: workerId,
        patientId: patient.id,
        assignedAt: new Date().toISOString()
      });
      saveToStorage('ifa_assignments', assignments);
      alert(`✅ ${patient.name} assigned to ${worker.name}!`);
      loadAssignmentsTab();
    } else {
      alert('Invalid patient number.');
    }
  }
}

function loadCurrentAssignments() {
  const assignments = getFromStorage('ifa_assignments') || [];
  const users = getAllUsers();
  
  const container = document.getElementById('currentAssignmentsList');
  if (!container) return;
  
  if (assignments.length === 0) {
    container.innerHTML = '<p class="text-muted">No assignments yet.</p>';
    return;
  }
  
  const html = assignments.map(assignment => {
    const worker = users.find(u => u.id === assignment.workerId);
    const patient = users.find(u => u.id === assignment.patientId);
    
    if (!worker || !patient) return '';
    
    return `
      <div class="assignment-card">
        <div class="assignment-info">
          <div>
            <strong>👩‍⚕️ ${worker.name}</strong> → <strong>👶 ${patient.name}</strong>
            <div class="text-muted">Assigned: ${formatDate(assignment.assignedAt)}</div>
          </div>
        </div>
        <button class="btn btn-sm btn-danger" onclick="removeAssignment('${assignment.id}')">
          <span class="material-icons-round">delete</span>
        </button>
      </div>
    `;
  }).join('');
  
  container.innerHTML = html;
}

function removeAssignment(assignmentId) {
  if (!confirm('Remove this assignment?')) return;
  
  let assignments = getFromStorage('ifa_assignments') || [];
  assignments = assignments.filter(a => a.id !== assignmentId);
  saveToStorage('ifa_assignments', assignments);
  alert('✅ Assignment removed!');
  loadAssignmentsTab();
}

function loadUsersTab() {
  const users = getAllUsers();
  let filteredUsers = users;
  
  if (currentUserFilter !== 'all') {
    filteredUsers = users.filter(u => u.role === currentUserFilter);
  }
  
  // Sort by creation date (newest first)
  filteredUsers.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  const container = document.getElementById('usersList');
  const countEl = document.getElementById('userCount');
  
  if (countEl) countEl.textContent = filteredUsers.length;
  
  if (!container) return;
  
  if (filteredUsers.length === 0) {
    container.innerHTML = '<p class="text-muted">No users found.</p>';
    return;
  }
  
  container.innerHTML = filteredUsers.map(user => {
    const createdDate = new Date(user.createdAt).toLocaleDateString('en-IN', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric' 
    });
    
    return `
      <div class="user-card">
        <div class="user-info">
          <strong>${user.name}</strong>
          <div class="text-muted">📱 ${user.phone}</div>
          ${user.area ? `<div class="text-muted">📍 ${user.area}</div>` : ''}
          <div class="text-muted" style="font-size: 0.75rem; margin-top: 4px;">
            Joined: ${createdDate}
          </div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 8px; align-items: flex-end;">
          <span class="badge-${user.role === 'patient' ? 'primary' : user.role === 'worker' ? 'success' : 'warning'}">
            ${user.role.toUpperCase()}
          </span>
          <button class="btn btn-sm btn-danger" onclick="deleteUser('${user.id}', '${user.name}')">
            <span class="material-icons-round" style="font-size: 16px;">delete</span>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

// Add delete user function
function deleteUser(userId, userName) {
  if (!confirm(`Are you sure you want to delete user "${userName}"? This cannot be undone.`)) {
    return;
  }
  
  let users = getAllUsers();
  users = users.filter(u => u.id !== userId);
  saveToStorage(STORAGE_KEYS.users, users);
  
  // Also remove their logs
  let logs = getFromStorage(STORAGE_KEYS.ifaLogs) || [];
  logs = logs.filter(l => l.userId !== userId);
  saveToStorage(STORAGE_KEYS.ifaLogs, logs);
  
  // Remove their symptoms
  let symptoms = getFromStorage(STORAGE_KEYS.symptoms) || [];
  symptoms = symptoms.filter(s => s.userId !== userId);
  saveToStorage(STORAGE_KEYS.symptoms, symptoms);
  
  // Remove their emergency contacts
  let emergency = getFromStorage(STORAGE_KEYS.emergency) || [];
  emergency = emergency.filter(e => e.userId !== userId);
  saveToStorage(STORAGE_KEYS.emergency, emergency);
  
  // Remove their assignments
  let assignments = getFromStorage('ifa_assignments') || [];
  assignments = assignments.filter(a => a.patientId !== userId && a.workerId !== userId);
  saveToStorage('ifa_assignments', assignments);
  
  alert(`✅ User "${userName}" deleted successfully!`);
  loadUsersTab();
}


// ===== ADD LOCATION TO DEMO PATIENTS =====
function updateDemoDataWithLocations() {
  const users = getAllUsers();
  
  // Add area/location to existing demo patients if missing
  users.forEach(user => {
    if (!user.area) {
      if (user.role === 'patient') {
        // Randomly assign areas to patients
        const areas = ['Area A', 'Area B', 'Area C', 'Area D'];
        user.area = areas[Math.floor(Math.random() * areas.length)];
      } else if (user.role === 'worker') {
        // Assign workers to specific areas
        const areas = ['Area A', 'Area B', 'Area C', 'Area D'];
        user.area = areas[Math.floor(Math.random() * areas.length)];
      }
    }
  });
  
  saveToStorage(STORAGE_KEYS.users, users);
}

// Call this on app init
updateDemoDataWithLocations();

// ===== PAGE INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
  initTheme();

  const path = window.location.pathname;
  
  if (path.includes('index.html') || path === '/' || path.endsWith('/')) {
    initLoginPage();
  } else if (path.includes('patient-dashboard.html')) {
    initPatientDashboard();
  } else if (path.includes('worker-dashboard.html')) {
    initWorkerDashboard();
  } else if (path.includes('admin-dashboard.html')) {
    initAdminDashboard();
  }
});
