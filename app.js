// app.js - IFA Care with Firebase (Simplified Queries)

const STORAGE_KEYS = {
  user: 'ifa_user',
  lang: 'ifa_lang'
};

let weekChart = null;
let monthChart = null;

function getCurrentUser() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.user);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

function saveCurrentUser(user) {
  localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
}

function logout() {
  localStorage.removeItem(STORAGE_KEYS.user);
  window.location.href = 'index.html';
}

function formatDate(dateString) {
  const date = new Date(dateString);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

// ===== LOGIN PAGE =====
function initLoginPage() {
  console.log('🔧 Initializing login page...');
  
  let currentRole = 'patient';
  const patientBtn = document.getElementById('rolePatientBtn');
  const workerBtn = document.getElementById('roleWorkerBtn');
  const adminBtn = document.getElementById('roleAdminBtn');
  const all = [patientBtn, workerBtn, adminBtn];
  const areaGroup = document.getElementById('areaGroup');
  const loginArea = document.getElementById('loginArea');

  function setRole(role, activeBtn) {
    currentRole = role;
    all.forEach(b => {
      if (b) {
        b.classList.remove('active', 'bg-primary-500', 'text-white', 'shadow-lg');
        b.classList.add('bg-white/50');
      }
    });
    if (activeBtn) {
      activeBtn.classList.add('active', 'bg-primary-500', 'text-white', 'shadow-lg');
      activeBtn.classList.remove('bg-white/50');
    }
    
    if (role === 'patient' || role === 'worker') {
      if (areaGroup) areaGroup.classList.remove('hidden');
      if (loginArea) loginArea.required = true;
    } else {
      if (areaGroup) areaGroup.classList.add('hidden');
      if (loginArea) loginArea.required = false;
    }
  }

  patientBtn?.addEventListener('click', () => setRole('patient', patientBtn));
  workerBtn?.addEventListener('click', () => setRole('worker', workerBtn));
  adminBtn?.addEventListener('click', () => setRole('admin', adminBtn));

  const form = document.getElementById('loginForm');
  if (!form) return;
  
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = document.getElementById('loginName').value.trim();
    const phone = document.getElementById('loginPhone').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    const area = document.getElementById('loginArea')?.value;
    
    if (!name || !phone || password.length < 4) {
      showLoginMessage('Please fill all fields correctly', 'error');
      return;
    }

    if ((currentRole === 'patient' || currentRole === 'worker') && !area) {
      showLoginMessage('Please select your area', 'error');
      return;
    }

    await handleLogin(name, phone, password, currentRole, area);
  });
  
  console.log('✅ Login page initialized');
}

async function handleLogin(name, phone, password, role, area) {
  try {
    showLoginMessage('Checking...', 'info');
    
    const usersRef = db.collection('users');
    const snapshot = await usersRef.where('phone', '==', phone).limit(1).get();
    
    if (!snapshot.empty) {
      const doc = snapshot.docs[0];
      const existingUser = { id: doc.id, ...doc.data() };
      
      if (existingUser.password !== password) {
        showLoginMessage('❌ Incorrect password', 'error');
        return;
      }
      
      if (existingUser.role !== role) {
        showLoginMessage(`❌ This account is registered as ${existingUser.role}`, 'error');
        return;
      }
      
      saveCurrentUser(existingUser);
      showLoginMessage('✅ Welcome back!', 'success');
      redirectToDashboard(role);
      
    } else {
      const newUserRef = await usersRef.add({
        name: name,
        phone: phone,
        password: password,
        role: role,
        area: area || null,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      
      const newUser = {
        id: newUserRef.id,
        name, phone, password, role, area: area || null
      };
      
      saveCurrentUser(newUser);
      showLoginMessage('✅ Account created!', 'success');
      redirectToDashboard(role);
    }
    
  } catch (error) {
    console.error('Login error:', error);
    showLoginMessage('❌ Login failed. Please try again.', 'error');
  }
}

function redirectToDashboard(role) {
  setTimeout(() => {
    if (role === 'patient') window.location.href = 'patient-dashboard.html';
    else if (role === 'worker') window.location.href = 'worker-dashboard.html';
    else if (role === 'admin') window.location.href = 'admin-dashboard.html';
  }, 800);
}

function showLoginMessage(message, type) {
  const messageEl = document.getElementById('loginMessage');
  if (!messageEl) return;
  
  messageEl.textContent = message;
  messageEl.className = `p-4 rounded-xl text-sm font-medium ${
    type === 'success' ? 'bg-green-100 text-green-700' :
    type === 'error' ? 'bg-red-100 text-red-700' :
    'bg-blue-100 text-blue-700'
  }`;
  messageEl.classList.remove('hidden');
  
  if (type === 'success') {
    setTimeout(() => messageEl.classList.add('hidden'), 2000);
  }
}

// ===== PATIENT DASHBOARD =====
function initPatientDashboard() {
  const user = getCurrentUser();
  if (!user || user.role !== 'patient') {
    window.location.href = 'index.html';
    return;
  }

  const firstName = user.name.split(' ')[0] || 'Friend';
  const userNameEl = document.getElementById('userName');
  if (userNameEl) userNameEl.textContent = firstName;

  document.getElementById('logoutBtn')?.addEventListener('click', logout);

  const navBtns = document.querySelectorAll('.nav-btn');
  const tabs = {
    dashboard: document.getElementById('dashboardTab'),
    history: document.getElementById('historyTab'),
    symptoms: document.getElementById('symptomsTab'),
    emergency: document.getElementById('emergencyTab')
  };

  navBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-tab');
      
      navBtns.forEach(b => {
        b.classList.remove('active', 'text-primary-600', 'bg-primary-50');
        b.classList.add('text-gray-600');
      });
      btn.classList.add('active', 'text-primary-600', 'bg-primary-50');
      btn.classList.remove('text-gray-600');
      
      const indicator = document.getElementById('tabIndicator');
      if (indicator) {
        indicator.style.width = btn.offsetWidth + 'px';
        indicator.style.left = btn.offsetLeft + 'px';
      }
      
      Object.keys(tabs).forEach(key => {
        if (tabs[key]) tabs[key].classList.toggle('hidden', key !== tab);
      });
      
      if (tab === 'dashboard') renderPatientDashboard();
      else if (tab === 'history') loadHistory();
      else if (tab === 'symptoms') loadSymptoms();
      else if (tab === 'emergency') loadEmergencyContacts();
    });
  });

  const firstBtn = navBtns[0];
  const indicator = document.getElementById('tabIndicator');
  if (indicator && firstBtn) {
    indicator.style.width = firstBtn.offsetWidth + 'px';
    indicator.style.left = firstBtn.offsetLeft + 'px';
  }

  document.getElementById('markTakenBtn')?.addEventListener('click', () => markMedicine('taken'));
  document.getElementById('markMissedBtn')?.addEventListener('click', () => markMedicine('missed'));

  const symptomForm = document.getElementById('symptomForm');
  symptomForm?.addEventListener('submit', handleSymptomSubmit);

  const emergencyForm = document.getElementById('emergencyForm');
  emergencyForm?.addEventListener('submit', handleEmergencySubmit);

  renderPatientDashboard();
}

async function markMedicine(status) {
  const user = getCurrentUser();
  const today = new Date().toISOString().slice(0, 10);
  
  try {
    const logsRef = db.collection('ifa_logs');
    const snapshot = await logsRef
      .where('userId', '==', user.id)
      .where('date', '==', today)
      .limit(1)
      .get();
    
    if (!snapshot.empty) {
      const doc = snapshot.docs[0];
      await doc.ref.update({ 
        status: status, 
        updatedAt: firebase.firestore.FieldValue.serverTimestamp() 
      });
    } else {
      await logsRef.add({
        userId: user.id,
        date: today,
        status: status,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    }
    
    const btn = status === 'taken' ? document.getElementById('markTakenBtn') : document.getElementById('markMissedBtn');
    if (btn) {
      const originalHTML = btn.innerHTML;
      btn.innerHTML = `<span class="material-icons-round text-3xl">check</span><div class="text-sm">Saved!</div>`;
      setTimeout(() => btn.innerHTML = originalHTML, 1000);
    }
    
    renderPatientDashboard();
    
  } catch (error) {
    console.error('Error saving medicine log:', error);
    alert('Error saving. Please try again.');
  }
}

async function renderPatientDashboard() {
  const user = getCurrentUser();
  
  try {
    // Simplified query - just filter by userId
    const snapshot = await db.collection('ifa_logs')
      .where('userId', '==', user.id)
      .get();
    
    // Sort in JavaScript instead
    const logs = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Calculate streak
    let streak = 0;
    for (const log of logs) {
      if (log.status === 'taken') streak++;
      else break;
    }
    
    // Calculate adherence
    const recentLogs = logs.slice(0, 30);
    const taken = recentLogs.filter(l => l.status === 'taken').length;
    const adherence = recentLogs.length ? Math.round((taken / recentLogs.length) * 100) : 0;
    
    document.getElementById('streakCount').textContent = streak;
    document.getElementById('totalCount').textContent = logs.length;
    document.getElementById('adherencePercent').textContent = adherence + '%';
    
    renderWeekChart(logs);
    renderMonthChart(logs);
    
    const activityHtml = logs.slice(0, 5).map(log => `
      <div class="flex items-center gap-3 p-3 bg-white/50 rounded-xl">
        <div class="w-10 h-10 rounded-full flex items-center justify-center ${log.status === 'taken' ? 'bg-green-100' : 'bg-red-100'}">
          <span class="material-icons-round text-xl ${log.status === 'taken' ? 'text-green-600' : 'text-red-600'}">
            ${log.status === 'taken' ? 'check_circle' : 'cancel'}
          </span>
        </div>
        <div class="flex-1">
          <div class="font-semibold text-gray-800">${log.status === 'taken' ? 'Taken' : 'Missed'}</div>
          <div class="text-sm text-gray-600">${formatDate(log.date)}</div>
        </div>
      </div>
    `).join('');
    
    const activityList = document.getElementById('activityList');
    if (activityList) {
      activityList.innerHTML = activityHtml || `<p class="text-gray-500 text-sm text-center py-4">No activity yet</p>`;
    }
    
  } catch (error) {
    console.error('Error loading dashboard:', error);
  }
}

function renderWeekChart(logs) {
  const labels = [];
  const data = [];
  
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    labels.push(d.toLocaleDateString('en-IN', { weekday: 'short' }));
    const log = logs.find(l => l.date === iso);
    data.push(log && log.status === 'taken' ? 1 : 0);
  }

  const ctx = document.getElementById('weekChart');
  if (ctx) {
    if (weekChart) weekChart.destroy();
    weekChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Taken',
          data: data,
          backgroundColor: '#4ade80',
          borderRadius: 8,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, max: 1, ticks: { stepSize: 1 }, grid: { color: 'rgba(0,0,0,0.05)' } },
          x: { grid: { display: false } }
        }
      }
    });
  }
}

function renderMonthChart(logs) {
  const labels = [];
  const takenData = [];
  const missedData = [];
  
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    labels.push(d.getDate());
    const log = logs.find(l => l.date === iso);
    takenData.push(log && log.status === 'taken' ? 1 : 0);
    missedData.push(log && log.status === 'missed' ? 1 : 0);
  }

  const ctx = document.getElementById('monthChart');
  if (ctx) {
    if (monthChart) monthChart.destroy();
    monthChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          { label: 'Taken', data: takenData, borderColor: '#4ade80', backgroundColor: 'rgba(74, 222, 128, 0.1)', tension: 0.4, fill: true },
          { label: 'Missed', data: missedData, borderColor: '#f87171', backgroundColor: 'rgba(248, 113, 113, 0.1)', tension: 0.4, fill: true }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: true, position: 'top', labels: { boxWidth: 12, padding: 10, font: { size: 11 } } } },
        scales: {
          y: { beginAtZero: true, max: 1, ticks: { stepSize: 1 }, grid: { color: 'rgba(0,0,0,0.05)' } },
          x: { grid: { display: false } }
        }
      }
    });
  }
}

async function loadHistory() {
  const user = getCurrentUser();
  
  try {
    const snapshot = await db.collection('ifa_logs')
      .where('userId', '==', user.id)
      .get();
    
    const logs = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    
    const historyHtml = logs.map(log => `
      <div class="flex items-center justify-between p-3 bg-white/50 rounded-xl">
        <div class="flex items-center gap-3">
          <span class="material-icons-round ${log.status === 'taken' ? 'text-green-600' : 'text-red-600'}">
            ${log.status === 'taken' ? 'check_circle' : 'cancel'}
          </span>
          <div>
            <div class="font-semibold text-gray-800">${formatDate(log.date)}</div>
            <div class="text-sm text-gray-600">${log.status === 'taken' ? 'Taken' : 'Missed'}</div>
          </div>
        </div>
      </div>
    `).join('');
    
    const historyList = document.getElementById('historyList');
    if (historyList) {
      historyList.innerHTML = historyHtml || `<p class="text-gray-500 text-sm text-center py-4">No history yet</p>`;
    }
  } catch (error) {
    console.error('Error loading history:', error);
  }
}

async function handleSymptomSubmit(e) {
  e.preventDefault();
  
  const user = getCurrentUser();
  const checkboxes = document.querySelectorAll('input[name="symptoms"]:checked');
  const selectedSymptoms = Array.from(checkboxes).map(cb => cb.value);
  const severity = document.getElementById('symptomSeverity').value;
  const notes = document.getElementById('symptomNotes').value.trim();
  
  if (selectedSymptoms.length === 0) {
    alert('Please select at least one symptom');
    return;
  }
  
  try {
    await db.collection('symptoms').add({
      userId: user.id,
      symptoms: selectedSymptoms,
      severity: severity,
      notes: notes,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    
    e.target.reset();
    alert('✅ Symptoms logged successfully!');
    loadSymptoms();
    
  } catch (error) {
    console.error('Error logging symptoms:', error);
    alert('Error saving symptoms');
  }
}

async function loadSymptoms() {
  const user = getCurrentUser();
  
  try {
    const snapshot = await db.collection('symptoms')
      .where('userId', '==', user.id)
      .get();
    
    const symptoms = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .sort((a, b) => {
        const timeA = a.createdAt ? a.createdAt.toMillis() : 0;
        const timeB = b.createdAt ? b.createdAt.toMillis() : 0;
        return timeB - timeA;
      });
    
    const symptomsHtml = symptoms.map(symptom => {
      const severityColors = {
        Mild: 'bg-green-100 text-green-700',
        Moderate: 'bg-yellow-100 text-yellow-700',
        Severe: 'bg-red-100 text-red-700'
      };
      
      const createdAt = symptom.createdAt ? symptom.createdAt.toDate().toISOString() : new Date().toISOString();
      
      return `
        <div class="bg-white/50 rounded-xl p-4 border-l-4 ${symptom.severity === 'Severe' ? 'border-red-500' : symptom.severity === 'Moderate' ? 'border-yellow-500' : 'border-green-500'}">
          <div class="flex justify-between items-start mb-2">
            <span class="px-3 py-1 rounded-full text-xs font-semibold ${severityColors[symptom.severity]}">${symptom.severity}</span>
            <span class="text-sm text-gray-600">${formatDate(createdAt)}</span>
          </div>
          <div class="text-gray-800 font-semibold mb-1">${symptom.symptoms.join(', ')}</div>
          ${symptom.notes ? `<div class="text-sm text-gray-600">${symptom.notes}</div>` : ''}
        </div>
      `;
    }).join('');
    
    const symptomsList = document.getElementById('symptomsList');
    if (symptomsList) {
      symptomsList.innerHTML = symptomsHtml || `<p class="text-gray-500 text-sm text-center py-4">No symptoms logged yet</p>`;
    }
  } catch (error) {
    console.error('Error loading symptoms:', error);
  }
}

async function handleEmergencySubmit(e) {
  e.preventDefault();
  
  const user = getCurrentUser();
  const name = document.getElementById('emergencyName').value.trim();
  const phone = document.getElementById('emergencyPhone').value.trim();
  const relation = document.getElementById('emergencyRelation')?.value || 'Other';
  
  try {
    await db.collection('emergency_contacts').add({
      userId: user.id,
      name: name,
      phone: phone,
      relation: relation,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    
    e.target.reset();
    alert('✅ Emergency contact added!');
    loadEmergencyContacts();
    
  } catch (error) {
    console.error('Error adding emergency contact:', error);
    alert('Error adding contact');
  }
}

async function loadEmergencyContacts() {
  const user = getCurrentUser();
  
  try {
    const snapshot = await db.collection('emergency_contacts')
      .where('userId', '==', user.id)
      .get();
    
    const contacts = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .sort((a, b) => {
        const timeA = a.createdAt ? a.createdAt.toMillis() : 0;
        const timeB = b.createdAt ? b.createdAt.toMillis() : 0;
        return timeB - timeA;
      });
    
    const contactsHtml = contacts.map(contact => `
      <div class="flex items-center justify-between p-4 bg-white/50 rounded-xl">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
            <span class="material-icons-round text-primary-600">person</span>
          </div>
          <div>
            <div class="font-semibold text-gray-800">${contact.name}</div>
            <div class="text-sm text-gray-600">${contact.phone}</div>
            <div class="text-xs text-gray-500">${contact.relation || 'Contact'}</div>
          </div>
        </div>
        <div class="flex gap-2">
          <a href="tel:${contact.phone}" class="p-3 bg-green-500 rounded-full hover:bg-green-600 transition">
            <span class="material-icons-round text-white">call</span>
          </a>
          <button onclick="deleteEmergencyContact('${contact.id}')" class="p-3 bg-red-500 rounded-full hover:bg-red-600 transition">
            <span class="material-icons-round text-white text-sm">delete</span>
          </button>
        </div>
      </div>
    `).join('');
    
    const emergencyList = document.getElementById('emergencyList');
    if (emergencyList) {
      emergencyList.innerHTML = contactsHtml || `<p class="text-gray-500 text-sm text-center py-4">No emergency contacts yet</p>`;
    }
  } catch (error) {
    console.error('Error loading emergency contacts:', error);
  }
}

async function deleteEmergencyContact(contactId) {
  if (!confirm('Delete this contact?')) return;
  
  try {
    await db.collection('emergency_contacts').doc(contactId).delete();
    loadEmergencyContacts();
  } catch (error) {
    console.error('Error deleting contact:', error);
    alert('Error deleting contact');
  }
}
// ===== WORKER DASHBOARD =====
function initWorkerDashboard() {
  const user = getCurrentUser();
  if (!user || user.role !== 'worker') {
    window.location.href = 'index.html';
    return;
  }

  const workerNameEl = document.getElementById('workerName');
  if (workerNameEl) workerNameEl.textContent = user.name.split(' ')[0] || 'Worker';

  document.getElementById('logoutBtn')?.addEventListener('click', logout);
  document.getElementById('refreshBtn')?.addEventListener('click', loadWorkerPatients);
  document.getElementById('closeModalBtn')?.addEventListener('click', closePatientModal);

  loadWorkerPatients();
}

async function loadWorkerPatients() {
  const user = getCurrentUser();
  
  try {
    // Get assignments for this worker
    const assignmentsSnapshot = await db.collection('assignments')
      .where('workerId', '==', user.id)
      .get();
    
    const patientIds = assignmentsSnapshot.docs.map(doc => doc.data().patientId);
    
    if (patientIds.length === 0) {
      document.getElementById('patientsList').innerHTML = `
        <p class="text-gray-500 text-sm text-center py-4">No patients assigned yet</p>
      `;
      document.getElementById('totalPatients').textContent = '0';
      return;
    }

    // Get patient details
    const patientsSnapshot = await db.collection('users')
      .where(firebase.firestore.FieldPath.documentId(), 'in', patientIds)
      .get();
    
    const patients = patientsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    // Get logs for adherence calculation
    let totalAdherence = 0;
    let needsFollowup = 0;

    const patientsHtml = await Promise.all(patients.map(async (patient) => {
      const logsSnapshot = await db.collection('ifa_logs')
        .where('userId', '==', patient.id)
        .get();
      
      const logs = logsSnapshot.docs.map(doc => doc.data());
      const recentLogs = logs.slice(0, 30);
      const taken = recentLogs.filter(l => l.status === 'taken').length;
      const adherence = recentLogs.length ? Math.round((taken / recentLogs.length) * 100) : 0;
      
      totalAdherence += adherence;
      if (adherence < 70) needsFollowup++;

      return `
        <div class="flex items-center justify-between p-4 bg-white/50 rounded-xl hover:bg-white/80 transition cursor-pointer" onclick="showPatientDetails('${patient.id}')">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
              <span class="material-icons-round text-primary-600">pregnant_woman</span>
            </div>
            <div>
              <div class="font-semibold text-gray-800">${patient.name}</div>
              <div class="text-sm text-gray-600">${patient.area || 'N/A'}</div>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <div class="px-3 py-1 rounded-full text-xs font-semibold ${adherence >= 80 ? 'bg-green-100 text-green-700' : adherence >= 50 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}">
              ${adherence}%
            </div>
            <span class="material-icons-round text-gray-400">chevron_right</span>
          </div>
        </div>
      `;
    }));

    document.getElementById('patientsList').innerHTML = patientsHtml.join('');
    document.getElementById('totalPatients').textContent = patients.length;
    document.getElementById('adherenceRate').textContent = Math.round(totalAdherence / patients.length) + '%';
    document.getElementById('needsFollowup').textContent = needsFollowup;
    
  } catch (error) {
    console.error('Error loading patients:', error);
  }
}

async function showPatientDetails(patientId) {
  try {
    // Get patient info
    const patientDoc = await db.collection('users').doc(patientId).get();
    const patient = { id: patientDoc.id, ...patientDoc.data() };
    
    // Get logs
    const logsSnapshot = await db.collection('ifa_logs')
      .where('userId', '==', patientId)
      .get();
    
    const logs = logsSnapshot.docs
      .map(doc => doc.data())
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Calculate stats
    let streak = 0;
    for (const log of logs) {
      if (log.status === 'taken') streak++;
      else break;
    }
    
    const recentLogs = logs.slice(0, 30);
    const taken = recentLogs.filter(l => l.status === 'taken').length;
    const adherence = recentLogs.length ? Math.round((taken / recentLogs.length) * 100) : 0;
    
    // Get symptoms
    const symptomsSnapshot = await db.collection('symptoms')
      .where('userId', '==', patientId)
      .get();
    
    const symptoms = symptomsSnapshot.docs
      .map(doc => doc.data())
      .sort((a, b) => {
        const timeA = a.createdAt ? a.createdAt.toMillis() : 0;
        const timeB = b.createdAt ? b.createdAt.toMillis() : 0;
        return timeB - timeA;
      })
      .slice(0, 5);
    
    // Update modal
    document.getElementById('modalPatientName').textContent = patient.name;
    document.getElementById('modalPatientArea').textContent = patient.area || 'N/A';
    document.getElementById('modalStreak').textContent = streak;
    document.getElementById('modalAdherence').textContent = adherence + '%';
    document.getElementById('callPatientBtn').href = `tel:${patient.phone}`;
    
    // Logs HTML
    const logsHtml = logs.slice(0, 7).map(log => `
      <div class="flex items-center gap-2 p-2 bg-white/50 rounded-lg">
        <span class="material-icons-round text-sm ${log.status === 'taken' ? 'text-green-600' : 'text-red-600'}">
          ${log.status === 'taken' ? 'check_circle' : 'cancel'}
        </span>
        <span class="text-sm text-gray-700">${formatDate(log.date)}</span>
        <span class="text-xs text-gray-500 ml-auto">${log.status === 'taken' ? 'Taken' : 'Missed'}</span>
      </div>
    `).join('');
    
    document.getElementById('modalLogs').innerHTML = logsHtml || '<p class="text-gray-500 text-sm text-center py-2">No logs yet</p>';
    
    // Symptoms HTML
    const symptomsHtml = symptoms.map(symptom => `
      <div class="p-3 bg-white/50 rounded-lg border-l-4 ${symptom.severity === 'Severe' ? 'border-red-500' : symptom.severity === 'Moderate' ? 'border-yellow-500' : 'border-green-500'}">
        <div class="flex justify-between items-start mb-1">
          <span class="text-xs font-semibold ${symptom.severity === 'Severe' ? 'text-red-700' : symptom.severity === 'Moderate' ? 'text-yellow-700' : 'text-green-700'}">${symptom.severity}</span>
          <span class="text-xs text-gray-500">${formatDate(symptom.createdAt ? symptom.createdAt.toDate().toISOString() : new Date().toISOString())}</span>
        </div>
        <div class="text-sm text-gray-800">${symptom.symptoms.join(', ')}</div>
      </div>
    `).join('');
    
    document.getElementById('modalSymptoms').innerHTML = symptomsHtml || '<p class="text-gray-500 text-sm text-center py-2">No symptoms reported</p>';
    
    // Show modal
    document.getElementById('patientModal').classList.remove('hidden');
    
  } catch (error) {
    console.error('Error loading patient details:', error);
  }
}

function closePatientModal() {
  document.getElementById('patientModal').classList.add('hidden');
}

// ===== ADMIN DASHBOARD =====
function initAdminDashboard() {
  const user = getCurrentUser();
  if (!user || user.role !== 'admin') {
    window.location.href = 'index.html';
    return;
  }

  document.getElementById('logoutBtn')?.addEventListener('click', logout);

  // Bottom nav
  const navBtns = document.querySelectorAll('.nav-btn');
  const tabs = {
    overview: document.getElementById('overviewTab'),
    users: document.getElementById('usersTab'),
    assignments: document.getElementById('assignmentsTab')
  };

  navBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-tab');
      
      navBtns.forEach(b => {
        b.classList.remove('active', 'text-primary-600', 'bg-primary-50');
        b.classList.add('text-gray-600');
      });
      btn.classList.add('active', 'text-primary-600', 'bg-primary-50');
      btn.classList.remove('text-gray-600');
      
      const indicator = document.getElementById('tabIndicator');
      if (indicator) {
        indicator.style.width = btn.offsetWidth + 'px';
        indicator.style.left = btn.offsetLeft + 'px';
      }
      
      Object.keys(tabs).forEach(key => {
        if (tabs[key]) tabs[key].classList.toggle('hidden', key !== tab);
      });
      
      if (tab === 'overview') loadAdminOverview();
      else if (tab === 'users') loadAllUsers();
      else if (tab === 'assignments') loadAssignments();
    });
  });

  // Initialize indicator
  const firstBtn = navBtns[0];
  const indicator = document.getElementById('tabIndicator');
  if (indicator && firstBtn) {
    indicator.style.width = firstBtn.offsetWidth + 'px';
    indicator.style.left = firstBtn.offsetLeft + 'px';
  }

  // Assignment form
  document.getElementById('assignmentForm')?.addEventListener('submit', handleAssignment);

  loadAdminOverview();
  loadWorkersAndPatients();
}

async function loadAdminOverview() {
  try {
    // Get all users
    const usersSnapshot = await db.collection('users').get();
    const users = usersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    const patients = users.filter(u => u.role === 'patient');
    const workers = users.filter(u => u.role === 'worker');
    
    // Get all logs
    const logsSnapshot = await db.collection('ifa_logs').get();
    const logs = logsSnapshot.docs.map(doc => doc.data());
    
    const today = new Date().toISOString().slice(0, 10);
    const todayLogs = logs.filter(l => l.date === today);
    
    // Get symptoms
    const symptomsSnapshot = await db.collection('symptoms').get();
    
    // Calculate avg adherence
    let totalAdherence = 0;
    for (const patient of patients) {
      const patientLogs = logs.filter(l => l.userId === patient.id);
      const recentLogs = patientLogs.slice(0, 30);
      const taken = recentLogs.filter(l => l.status === 'taken').length;
      const adherence = recentLogs.length ? Math.round((taken / recentLogs.length) * 100) : 0;
      totalAdherence += adherence;
    }
    const avgAdherence = patients.length ? Math.round(totalAdherence / patients.length) : 0;
    
    // Update UI
    document.getElementById('totalUsers').textContent = users.length;
    document.getElementById('totalPatientsCount').textContent = patients.length;
    document.getElementById('totalWorkersCount').textContent = workers.length;
    document.getElementById('totalLogs').textContent = logs.length;
    document.getElementById('todayLogs').textContent = todayLogs.length;
    document.getElementById('avgAdherence').textContent = avgAdherence + '%';
    document.getElementById('totalSymptoms').textContent = symptomsSnapshot.size;
    
    // Recent activity
    const recentLogs = logs
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 10);
    
    const activityHtml = await Promise.all(recentLogs.map(async (log) => {
      const userDoc = await db.collection('users').doc(log.userId).get();
      const user = userDoc.data();
      
      return `
        <div class="flex items-center gap-3 p-3 bg-white/50 rounded-xl">
          <span class="material-icons-round ${log.status === 'taken' ? 'text-green-600' : 'text-red-600'}">
            ${log.status === 'taken' ? 'check_circle' : 'cancel'}
          </span>
          <div class="flex-1">
            <div class="text-sm font-semibold text-gray-800">${user?.name || 'Unknown'}</div>
            <div class="text-xs text-gray-600">${log.status === 'taken' ? 'Took' : 'Missed'} medicine on ${formatDate(log.date)}</div>
          </div>
        </div>
      `;
    }));
    
    document.getElementById('recentActivity').innerHTML = activityHtml.join('') || '<p class="text-gray-500 text-sm text-center py-4">No activity yet</p>';
    
  } catch (error) {
    console.error('Error loading admin overview:', error);
  }
}

async function loadAllUsers() {
  try {
    const usersSnapshot = await db.collection('users').get();
    const users = usersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    const patients = users.filter(u => u.role === 'patient');
    const workers = users.filter(u => u.role === 'worker');
    
    // Patients HTML
    const patientsHtml = patients.map(patient => `
      <div class="flex items-center gap-3 p-3 bg-white/50 rounded-xl">
        <div class="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center">
          <span class="material-icons-round text-pink-600">pregnant_woman</span>
        </div>
        <div class="flex-1">
          <div class="font-semibold text-gray-800">${patient.name}</div>
          <div class="text-sm text-gray-600">${patient.phone} • ${patient.area || 'N/A'}</div>
        </div>
      </div>
    `).join('');
    
    document.getElementById('allPatientsList').innerHTML = patientsHtml || '<p class="text-gray-500 text-sm text-center py-4">No patients</p>';
    
    // Workers HTML
    const workersHtml = workers.map(worker => `
      <div class="flex items-center gap-3 p-3 bg-white/50 rounded-xl">
        <div class="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
          <span class="material-icons-round text-blue-600">medical_services</span>
        </div>
        <div class="flex-1">
          <div class="font-semibold text-gray-800">${worker.name}</div>
          <div class="text-sm text-gray-600">${worker.phone} • ${worker.area || 'N/A'}</div>
        </div>
      </div>
    `).join('');
    
    document.getElementById('allWorkersList').innerHTML = workersHtml || '<p class="text-gray-500 text-sm text-center py-4">No workers</p>';
    
  } catch (error) {
    console.error('Error loading users:', error);
  }
}

async function loadWorkersAndPatients() {
  try {
    const usersSnapshot = await db.collection('users').get();
    const users = usersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    const patients = users.filter(u => u.role === 'patient');
    const workers = users.filter(u => u.role === 'worker');
    
    // Populate worker dropdown
    const workerOptions = workers.map(w => `<option value="${w.id}">${w.name} (${w.area || 'N/A'})</option>`).join('');
    document.getElementById('selectWorker').innerHTML = '<option value="">Select a worker...</option>' + workerOptions;
    
    // Populate patient dropdown
    const patientOptions = patients.map(p => `<option value="${p.id}">${p.name} (${p.area || 'N/A'})</option>`).join('');
    document.getElementById('selectPatient').innerHTML = '<option value="">Select a patient...</option>' + patientOptions;
    
  } catch (error) {
    console.error('Error loading workers/patients:', error);
  }
}

async function handleAssignment(e) {
  e.preventDefault();
  
  const workerId = document.getElementById('selectWorker').value;
  const patientId = document.getElementById('selectPatient').value;
  
  if (!workerId || !patientId) {
    alert('Please select both worker and patient');
    return;
  }
  
  try {
    // Check if assignment already exists
    const existingSnapshot = await db.collection('assignments')
      .where('workerId', '==', workerId)
      .where('patientId', '==', patientId)
      .get();
    
    if (!existingSnapshot.empty) {
      alert('This assignment already exists!');
      return;
    }
    
    // Create assignment
    await db.collection('assignments').add({
      workerId: workerId,
      patientId: patientId,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    
    alert('✅ Assignment created successfully!');
    e.target.reset();
    loadAssignments();
    
  } catch (error) {
    console.error('Error creating assignment:', error);
    alert('Error creating assignment');
  }
}

async function loadAssignments() {
  try {
    const assignmentsSnapshot = await db.collection('assignments').get();
    const assignments = assignmentsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    const assignmentsHtml = await Promise.all(assignments.map(async (assignment) => {
      const workerDoc = await db.collection('users').doc(assignment.workerId).get();
      const patientDoc = await db.collection('users').doc(assignment.patientId).get();
      
      const worker = workerDoc.data();
      const patient = patientDoc.data();
      
      return `
        <div class="flex items-center justify-between p-4 bg-white/50 rounded-xl">
          <div class="flex-1">
            <div class="text-sm font-semibold text-gray-800">👩‍⚕️ ${worker?.name || 'Unknown Worker'}</div>
            <div class="text-sm text-gray-600">→ 🤰 ${patient?.name || 'Unknown Patient'}</div>
          </div>
          <button onclick="deleteAssignment('${assignment.id}')" class="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition">
            <span class="material-icons-round text-sm">delete</span>
          </button>
        </div>
      `;
    }));
    
    document.getElementById('assignmentsList').innerHTML = assignmentsHtml.join('') || '<p class="text-gray-500 text-sm text-center py-4">No assignments yet</p>';
    
  } catch (error) {
    console.error('Error loading assignments:', error);
  }
}

async function deleteAssignment(assignmentId) {
  if (!confirm('Delete this assignment?')) return;
  
  try {
    await db.collection('assignments').doc(assignmentId).delete();
    loadAssignments();
  } catch (error) {
    console.error('Error deleting assignment:', error);
  }
}

// ===== INITIALIZE APP =====
document.addEventListener('DOMContentLoaded', () => {
  console.log('🚀 App starting...');
  const path = window.location.pathname;
  
  if (path.includes('patient-dashboard.html')) {
    initPatientDashboard();
  } else if (path.includes('worker-dashboard.html')) {
    initWorkerDashboard();
  } else if (path.includes('admin-dashboard.html')) {
    initAdminDashboard();
  } else {
    initLoginPage();
  }
});
