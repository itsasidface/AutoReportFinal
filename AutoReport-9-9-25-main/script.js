/* script.js
   Full app logic:
   - login/logout (client vs mechanic)
   - add/edit garages via modals
   - upload reports (mechanic -> selected garage)
   - reminders (mechanic creates, client sees badge)
   - persistence via localStorage
*/

/* ---------- Helpers ---------- */
const $ = id => document.getElementById(id);
function showToast(msg, type = 'success') {
  const t = $('toast');
  t.innerHTML = `
    <div class="px-4 py-3 rounded-lg shadow-md text-sm font-medium
      ${type === 'success' ? 'bg-green-500 text-white' : ''}
      ${type === 'error' ? 'bg-red-500 text-white' : ''}
      ${type === 'info' ? 'bg-gray-800 text-white' : ''}">
      ${msg}
    </div>
  `;
  t.classList.remove('hidden');

  setTimeout(() => {
    t.classList.add('hidden');
    t.innerHTML = '';
  }, 3000);
}
 
function todayISO() { return new Date().toISOString().split('T')[0]; }



/* ---------- Data (persistent) ---------- */
let garages = JSON.parse(localStorage.getItem('garages')) || [];


let reports = JSON.parse(localStorage.getItem('maintenanceReports')) || [];
let reminders = JSON.parse(localStorage.getItem('reminders')) || []; 
// reminder shape: { client, plate, date (YYYY-MM-DD), note, garageName, creator }

/* ---------- Selectors ---------- */
const loginBtn = $('loginBtn'), loginBtnMobile = $('loginBtnMobile');
const logoutBtn = $('logoutBtn'), logoutBtnMobile = $('logoutBtnMobile');
const menuBtn = $('menuBtn'), mobileMenu = $('mobileMenu');
const addGarageBtn = $('addGarageBtn'), addGarageBtnMobile = $('addGarageBtnMobile');
const addGarageCTA = $('addGarageCTA');

const loginModal = $('loginModal'), closeLoginModal = $('closeLoginModal');
const loginForm = $('loginForm');
const userRoleSelect = $('userRole'), usernameInput = $('username');

const sampleReportModal = $('sampleReportModal'), closeSampleReportModal = $('closeSampleReportModal');
const viewSampleBtn = $('viewSampleBtn');

const addGarageModal = $('addGarageModal'), closeAddGarageModal = $('closeAddGarageModal'), addGarageForm = $('addGarageForm');
const newGarageName = $('newGarageName'), newGarageLocation = $('newGarageLocation'), newGarageContact = $('newGarageContact');

const editGarageModal = $('editGarageModal'), closeEditGarageModal = $('closeEditGarageModal'), editGarageForm = $('editGarageForm');
const editGarageName = $('editGarageName'), editGarageLocation = $('editGarageLocation'), editGarageContact = $('editGarageContact');

const garageSearch = $('garageSearch'), garageList = $('garageList');
const reportForm = $('reportForm'), reportGarageSelect = $('reportGarageSelect');

const remindersSection = $('remindersSection'), reminderForm = $('reminderForm');
const reminderClient = $('reminderClient'), reminderPlate = $('reminderPlate'), reminderDate = $('reminderDate'), reminderGarage = $('reminderGarage'), reminderNote = $('reminderNote'), reminderList = $('reminderList');

const reportSearch = $('reportSearch'), reportTableBody = $('reportTableBody');

const reminderBell = $('reminderBell');
const reminderBellBadge = $('reminderBellBadge');

const newGaragePhone = $('newGaragePhone');
const newGarageEmail = $('newGarageEmail');
const editGaragePhone = $('editGaragePhone');
const editGarageEmail = $('editGarageEmail');



/* ---------- UI State ---------- */
let editingGarageIndex = null;

/* ---------- Modal helpers ---------- */
function openModal(modal) {
  if (!modal) return;
  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}
function closeModal(modal) {
  if (!modal) return;
  modal.classList.add('hidden');
  document.body.style.overflow = 'auto';
}
/* ---------- Sample Report Modal ---------- */
viewSampleBtn?.addEventListener('click', () => openModal(sampleReportModal));
closeSampleReportModal?.addEventListener('click', () => closeModal(sampleReportModal));
sampleReportModal?.addEventListener('click', (e) => {
  if (e.target === sampleReportModal) closeModal(sampleReportModal);
});

/* ---------- Menu toggle ---------- */
menuBtn?.addEventListener('click', () => mobileMenu.classList.toggle('hidden'));

/* ---------- Cleanup old reminder dismissal flags ---------- */
function cleanupDismissals() {
  const todayKey = todayISO();
  Object.keys(localStorage).forEach(k => {
    if (k.startsWith("reminderDismissed_") && localStorage.getItem(k) !== todayKey) {
      localStorage.removeItem(k);
    }
  });
}
// run once at load
cleanupDismissals();

/* ---------- Login / Logout ---------- */
function updateUIForSession() {
  const user = sessionStorage.getItem('loggedInUser');
  const role = sessionStorage.getItem('loggedInRole');

  // also run cleanup whenever we check session
  cleanupDismissals();

  if (user && role) {
    loginBtn?.classList.add('hidden');
    loginBtnMobile?.classList?.add('hidden');
    logoutBtn?.classList.remove('hidden');
    logoutBtnMobile?.classList.remove('hidden');

    if (role === 'mechanic') {
      addGarageBtn?.classList.remove('hidden');
      addGarageBtnMobile?.classList.remove('hidden');
      addGarageCTA?.classList?.remove('hidden');
      $('upload-report')?.classList?.remove('hidden');

      populateReportGarageSelect();
      populateReminderGarageSelect();

      const ownedGarages = garages.filter(g => g.owner === user);
      if (ownedGarages.length) {
        remindersSection?.classList.remove('hidden');
      } else {
        remindersSection?.classList.add('hidden');
      }
      displayRemindersForMechanic();
    } else {
      addGarageBtn?.classList.add('hidden');
      addGarageBtnMobile?.classList.add('hidden');
      addGarageCTA?.classList?.add('hidden');
      $('upload-report')?.classList?.add('hidden');
      remindersSection?.classList.add('hidden');
      displayReportsForUser(user);

      const todayKey = todayISO();
      const dismissed = localStorage.getItem("reminderDismissed_" + user);

      if (dismissed !== todayKey) {
        const hadReminders = showClientReminders();
        if (hadReminders) {
          showToast("You have upcoming reminders!", "success");
        }
      }
    }

    updateRemindersBadgeForLoggedInUser();
  } else {
    loginBtn?.classList.remove('hidden');
    loginBtnMobile?.classList?.remove('hidden');
    logoutBtn?.classList?.add('hidden');
    logoutBtnMobile?.classList?.add('hidden');

    addGarageBtn?.classList.add('hidden');
    addGarageBtnMobile?.classList.add('hidden');
    addGarageCTA?.classList.add('hidden');
    $('upload-report')?.classList?.add('hidden');
    remindersSection?.classList?.add('hidden');

    displayReports();
  }
}





/* login handlers */
loginBtn?.addEventListener('click', () => openModal(loginModal));
loginBtnMobile?.addEventListener('click', () => openModal(loginModal));
closeLoginModal?.addEventListener('click', () => closeModal(loginModal));
loginModal?.addEventListener('click', (e) => { if (e.target === loginModal) closeModal(loginModal); });

loginForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const role = userRoleSelect.value;
  const username = usernameInput.value.trim();
  if (!username) { alert('Enter username'); return; }

  sessionStorage.setItem('loggedInUser', username);
  sessionStorage.setItem('loggedInRole', role);

  showToast(`Logged in as ${username} (${role})`);

  // Redirect by role
  if (role === 'mechanic') {
    window.location.href = "mechanic.html";
  } else if (role === 'client') {
    window.location.href = "client.html";
  } else {
    closeModal(loginModal); // fallback
  }
});


/* ---------- Logout handlers ---------- */
logoutBtn?.addEventListener('click', () => {
  const user = sessionStorage.getItem('loggedInUser');
  if (user) {
    localStorage.removeItem("reminderDismissed_" + user); // clear dismissal flag
  }
  sessionStorage.clear();
  showToast('Logged out', 'error');
  updateUIForSession();
});

logoutBtnMobile?.addEventListener('click', () => {
  const user = sessionStorage.getItem('loggedInUser');
  if (user) {
    localStorage.removeItem("reminderDismissed_" + user); // clear dismissal flag
  }
  sessionStorage.clear();
  showToast('Logged out', 'error');
  updateUIForSession();
});

// --- Default Demo Garages ---
const demoGarages = [
  {
    name: "SpeedyFix Garage",
    location: "123 Main Street, KL",
    phone: "+60 123 456 789",
    email: "speedyfix@example.com"
  },
  {
    name: "AutoPro Workshop",
    location: "45 Jalan Tun Razak",
    phone: "+60 987 654 321",
    email: "autopro@example.com"
  },
  {
    name: "GearHead Auto",
    location: "88 Petaling Street",
    phone: "+60 321 654 987",
    email: "gearhead@example.com"
  },
  {
    name: "CityCar Repair",
    location: "Lot 22, PJ",
    phone: "+60 112 233 445",
    email: "citycar@example.com"
  },
  {
    name: "MegaFix Auto",
    location: "Sunway, Selangor",
    phone: "+60 334 556 778",
    email: "megafix@example.com"
  },
  {
    name: "Precision Motors",
    location: "Ipoh, Perak",
    phone: "+60 445 667 889",
    email: "precision@example.com"
  }
];


/* ---------- Garage: display / search / open edit ---------- */
function renderGarages(searchTerm = "") {
  const garageList = document.getElementById("garageList");
  if (!garageList) return;   // ← safeguard if not on directory page

  garageList.innerHTML = "";

  // Always start with demo garages
  let allGarages = [...demoGarages];

  // Then add user garages from localStorage
  let userGarages = JSON.parse(localStorage.getItem("garages")) || [];
  allGarages = [...allGarages, ...userGarages];

  // Filter by search
  const filtered = allGarages.filter(g =>
    g.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    g.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Render cards
  filtered.forEach(g => {
    const card = document.createElement("div");
    card.className = "bg-white shadow-md rounded-xl p-6 flex flex-col justify-between hover:shadow-lg transition";

    card.innerHTML = `
      <div>
        <h3 class="text-xl font-bold text-primary-dark">${g.name}</h3>
        <p class="text-text-light mt-2">${g.location}</p>
        ${g.phone ? `<p class="text-text-light">📞 ${g.phone}</p>` : ""}
      </div>
      <a href="garage.html?garage=${encodeURIComponent(g.name)}"
        class="mt-4 bg-accent-blue text-white px-4 py-2 rounded-full hover:bg-indigo-700 transition text-center block">
        View Garage
      </a>
    `;

    garageList.appendChild(card);
  });
}


garageSearch?.addEventListener('input', (e) => renderGarages(e.target.value));

/* open edit modal from directory */
window.openEditGarage = function(index) {
  editingGarageIndex = index;
  const g = garages[index];
  editGarageName.value = g.name;
  editGarageLocation.value = g.location;
  editGaragePhone.value = g.phone || "";
  editGarageEmail.value = g.email || "";
  openModal(editGarageModal);
};

/* ---------- Add Garage Modal ---------- */
function handleAddGarageClick() {
  const role = sessionStorage.getItem('loggedInRole');
  if (role !== 'mechanic') {
    // Not mechanic → send them to login
    openModal(loginModal);
    showToast('Please log in as a mechanic to add a garage.', 'error');
    return;
  }
  openModal(addGarageModal);
}
addGarageBtn?.addEventListener('click', handleAddGarageClick);
addGarageBtnMobile?.addEventListener('click', handleAddGarageClick);
addGarageCTA?.addEventListener('click', handleAddGarageClick);

closeAddGarageModal?.addEventListener('click', () => closeModal(addGarageModal));
addGarageModal?.addEventListener('click', (e) => { if (e.target === addGarageModal) closeModal(addGarageModal); });

addGarageForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const owner = sessionStorage.getItem('loggedInUser');
  const role = sessionStorage.getItem('loggedInRole');
  if (!owner || role !== 'mechanic') {
    alert('You must be logged in as a mechanic to add a garage.');
    return;
  }
  const name = newGarageName.value.trim();
  const location = newGarageLocation.value.trim();
  const phone = newGaragePhone.value.trim();
  const email = newGarageEmail.value.trim();
  if (!name || !location || !phone || !email) { alert('Fill all fields'); return; }

  garages.push({ name, location, phone, email, owner });
  localStorage.setItem('garages', JSON.stringify(garages));
  renderGarages();
  populateReportGarageSelect();
  populateReminderGarageSelect();
  closeModal(addGarageModal);
  addGarageForm.reset();
  showToast('Garage added!');
});

/* ---------- Edit Garage Modal ---------- */
closeEditGarageModal?.addEventListener('click', () => closeModal(editGarageModal));
editGarageModal?.addEventListener('click', (e) => { if (e.target === editGarageModal) closeModal(editGarageModal); });

editGarageForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  if (editingGarageIndex === null) return;

  const loggedInUser = sessionStorage.getItem('loggedInUser');
  const role = sessionStorage.getItem('loggedInRole');
  const garage = garages[editingGarageIndex];

  // check ownership
  if (!loggedInUser || role !== 'mechanic' || garage.owner !== loggedInUser) {
    closeModal(editGarageModal);
    showToast('You can only edit your own garages.', 'error');
    return;
  }

  garage.name = editGarageName.value.trim();
  garage.location = editGarageLocation.value.trim();
  garage.phone = editGaragePhone.value.trim();
  garage.email = editGarageEmail.value.trim();

  localStorage.setItem('garages', JSON.stringify(garages));
  renderGarages();
  populateReportGarageSelect();
  populateReminderGarageSelect();
  closeModal(editGarageModal);
  showToast('Garage updated!', 'success');
});

/* ---------- Client Reminder Modal ---------- */
const clientReminderModal = $('clientReminderModal');
const clientReminderContent = $('clientReminderContent');
const closeClientReminderModal = $('closeClientReminderModal');

closeClientReminderModal?.addEventListener('click', () => closeModal(clientReminderModal));
clientReminderModal?.addEventListener('click', (e) => {
  if (e.target === clientReminderModal) closeModal(clientReminderModal);
});

function showClientReminders() {
  const user = sessionStorage.getItem('loggedInUser');
  const role = sessionStorage.getItem('loggedInRole');
  if (!user || role !== 'client') return false;

  const today = new Date();
  const upcoming = reminders.filter(r =>
    r.client.toLowerCase() === user.toLowerCase()
  ).filter(r => {
    const diff = Math.ceil((new Date(r.date) - today) / (1000*60*60*24));
    return diff >= 0 && diff <= 3; // within 3 days
  });

  if (!upcoming.length) return false;

  clientReminderContent.innerHTML = upcoming.map(r => `
    <div class="p-3 border rounded bg-gray-50">
      <div><strong>${r.vehicle || r.plate}</strong></div>
      <div class="text-sm text-text-light">Due: ${r.date} • Garage: ${r.garageName}</div>
      <div class="text-sm">${r.note || ''}</div>
    </div>
  `).join('') + `
    <div class="text-right mt-4">
      <button id="dismissRemindersToday" class="text-sm text-red-600 underline">
        Don’t remind me again today
      </button>
    </div>
  `;

  openModal(clientReminderModal);

  // handle dismiss button
  document.getElementById("dismissRemindersToday")?.addEventListener("click", () => {
    const todayKey = new Date().toISOString().split("T")[0];
    localStorage.setItem("reminderDismissed_" + user, todayKey);
    closeModal(clientReminderModal);
  });

  return true;
}


/* ---------- Report Upload (mechanic) ---------- */
function populateReportGarageSelect() {
  if (!reportGarageSelect) return;
  reportGarageSelect.innerHTML = '';
  const user = sessionStorage.getItem('loggedInUser');
  garages.filter(g => g.owner === user).forEach(g => {
    const opt = document.createElement('option');
    opt.value = g.name; opt.textContent = g.name;
    reportGarageSelect.appendChild(opt);
  });
}


/* ---------- Display Reports ---------- */
function isUrgent(dateISO) {
  if (!dateISO) return false;
  const today = new Date();
  const d = new Date(dateISO);
  const diff = Math.ceil((d - today) / (1000*60*60*24));
  return diff <= 3 && diff >= 0;
}

function displayReports(filter = '') {
  if (!reportTableBody) return;   // safeguard
  reportTableBody.innerHTML = '';
  const list = reports.filter(r =>
    r.owner.toLowerCase().includes(filter.toLowerCase()) ||
    r.vehicle.toLowerCase().includes(filter.toLowerCase()) ||
    r.plate.toLowerCase().includes(filter.toLowerCase())
  );
  list.forEach(r => {
    const linked = reminders.filter(rem => rem.client.toLowerCase() === r.owner.toLowerCase() && rem.plate.toLowerCase() === r.plate.toLowerCase() && rem.garageName === r.garageName);
    const remindersHtml = linked.length ? linked.map(rem => `<span class="reminder-badge ${isUrgent(rem.date)?'reminder-urgent':'reminder-upcoming'}">${rem.date}</span>`).join(' ') : '-';
    const tr = document.createElement('tr');
    tr.className = 'border-b hover:bg-gray-50';
    tr.innerHTML = `
      <td class="p-3">${r.date}</td>
      <td class="p-3">${r.owner}</td>
      <td class="p-3">${r.vehicle}</td>
      <td class="p-3">${r.plate}</td>
      <td class="p-3">${r.mileage} km</td>
      <td class="p-3">${r.services}</td>
      <td class="p-3 text-accent-blue"><a href="garage.html?garage=${encodeURIComponent(r.garageName)}">${r.garageName}</a></td>
      <td class="p-3">${remindersHtml}</td>
    `;
    reportTableBody.appendChild(tr);
  });
  updateRemindersBadgeForLoggedInUser();
}
reportSearch?.addEventListener('input', (e)=> displayReports(e.target.value));
if (reportTableBody) displayReports();   // safeguard

/* For client-only view */
function displayReportsForUser(clientName) {
  if (!reportTableBody) return;   // safeguard
  reportTableBody.innerHTML = '';
  const list = reports.filter(r => r.owner.toLowerCase() === clientName.toLowerCase());
  list.forEach(r => {
    const linked = reminders.filter(rem => rem.client.toLowerCase() === r.owner.toLowerCase() && rem.plate.toLowerCase() === r.plate.toLowerCase() && rem.garageName === r.garageName);
    const remindersHtml = linked.length ? linked.map(rem => `<span class="reminder-badge ${isUrgent(rem.date)?'reminder-urgent':'reminder-upcoming'}">${rem.date}</span>`).join(' ') : '-';
    const tr = document.createElement('tr');
    tr.className = 'border-b hover:bg-gray-50';
    tr.innerHTML = `
      <td class="p-3">${r.date}</td>
      <td class="p-3">${r.owner}</td>
      <td class="p-3">${r.vehicle}</td>
      <td class="p-3">${r.plate}</td>
      <td class="p-3">${r.mileage} km</td>
      <td class="p-3">${r.services}</td>
      <td class="p-3 text-accent-blue"><a href="garage.html?garage=${encodeURIComponent(r.garageName)}">${r.garageName}</a></td>
      <td class="p-3">${remindersHtml}</td>
    `;
    reportTableBody.appendChild(tr);
  });
  updateRemindersBadgeForLoggedInUser();
}

/* ---------- Reminders ---------- */
function populateReminderGarageSelect() {
  if (!reminderGarage) return;
  reminderGarage.innerHTML = '';
  const user = sessionStorage.getItem('loggedInUser');
  garages.filter(g => g.owner === user).forEach(g => {
    const opt = document.createElement('option');
    opt.value = g.name; opt.textContent = g.name;
    reminderGarage.appendChild(opt);
  });
}

reminderForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const creator = sessionStorage.getItem('loggedInUser');
  const role = sessionStorage.getItem('loggedInRole');
  if (!creator || role !== 'mechanic') { alert('Only mechanics can create reminders.'); return; }

  const client = reminderClient.value.trim();
  const plate = reminderPlate.value.trim();
  const date = reminderDate.value;
  const garageName = reminderGarage.value;
  const note = reminderNote.value.trim();

  if (!client || !plate || !date || !garageName) { alert('Fill required fields'); return; }

  reminders.push({ client, plate, date, note, garageName, creator });
  localStorage.setItem('reminders', JSON.stringify(reminders));
  reminderForm.reset();
  displayRemindersForMechanic();
  updateRemindersBadgeForLoggedInUser();
  showToast('Reminder created!');
});

/* display reminders (mechanic's view) */
function displayRemindersForMechanic() {
  reminderList.innerHTML = '';
  const creator = sessionStorage.getItem('loggedInUser');
  const ownedGarages = garages.filter(g => g.owner === creator).map(g => g.name);

  // show reminders that were created by this mechanic or belong to their garages
  const list = reminders.filter(r => r.creator === creator || ownedGarages.includes(r.garageName));

  if (!list.length) {
    reminderList.innerHTML = `<div class="p-4 bg-white rounded-lg shadow text-text-light">No reminders yet.</div>`;
    return;
  }

  list.forEach((rem, idx) => {
    const item = document.createElement('div');
    item.className = `p-4 rounded-lg shadow flex justify-between ${isUrgent(rem.date) ? 'bg-red-50' : 'bg-white'}`;
    item.innerHTML = `
      <div>
        <div class="font-semibold">${rem.client} — ${rem.plate}</div>
        <div class="text-sm text-text-light">${rem.date} • ${rem.garageName}</div>
        <div class="mt-2 text-sm">${rem.note || ''}</div>
      </div>
      <div class="flex flex-col gap-2">
        <button class="text-red-600 font-bold" data-i="${idx}">Delete</button>
      </div>
    `;

    // secure delete handler
    const delBtn = item.querySelector('button');
    delBtn?.addEventListener('click', () => {
      const loggedInUser = sessionStorage.getItem('loggedInUser');
      const role = sessionStorage.getItem('loggedInRole');

      // only allow the mechanic who created the reminder OR who owns the garage
      if (
        !loggedInUser ||
        role !== 'mechanic' ||
        (rem.creator !== loggedInUser && !ownedGarages.includes(rem.garageName))
      ) {
        showToast('You can only delete reminders you created for your garage.', 'error');
        return;
      }

      if (!confirm('Delete this reminder?')) return;

      // find index in the original reminders array and remove it
      const originalIndex = reminders.findIndex(r => r === rem);
      if (originalIndex >= 0) {
        reminders.splice(originalIndex, 1);
        localStorage.setItem('reminders', JSON.stringify(reminders));
      }

      displayRemindersForMechanic();
      updateRemindersBadgeForLoggedInUser();
      showToast('Reminder deleted', 'error');
    });

    reminderList.appendChild(item);
  });
}

function updateRemindersBadgeForLoggedInUser() {
  const user = sessionStorage.getItem('loggedInUser');
  const role = sessionStorage.getItem('loggedInRole');

  if (!user || role !== 'client') {
    reminderBell?.classList.add('hidden');
    return;
  }

  const today = todayISO();
  const count = reminders.filter(r => 
    r.client.toLowerCase() === user.toLowerCase() && r.date >= today
  ).length;

  if (count > 0) {
    reminderBell?.classList.remove('hidden');
    reminderBellBadge.textContent = count;
    reminderBellBadge.classList.remove('hidden');
  } else {
    reminderBell?.classList.remove('hidden');
    reminderBellBadge.classList.add('hidden');
  }
}
reminderBell?.addEventListener('click', () => {
  const opened = showClientReminders();
  if (!opened) {
    clientReminderContent.innerHTML = `
      <div class="p-4 text-center text-text-light">No upcoming reminders 🎉</div>
    `;
    openModal(clientReminderModal);
  }
});


document.addEventListener("DOMContentLoaded", () => {
  renderGarages();
});

document.getElementById('uploadReportBtn')?.addEventListener('click', (e) => {
  const form = document.getElementById('uploadReportForm');
  if (form) {
    const isHidden = form.classList.toggle('hidden');
    e.target.textContent = isHidden ? '+ Upload Report' : '× Close Upload Form';
  }
});


// Load reports from localStorage on page load
let mechanicReports = JSON.parse(localStorage.getItem("mechanicReports")) || [];

// Render existing reports
function renderReports() {
  const table = document.getElementById("mechanicReportTable");
  if (!table) return;
  table.innerHTML = "";

  mechanicReports.forEach(r => {
    const row = document.createElement("tr");
    row.className = "hover:bg-gray-50";
    row.innerHTML = `
      <td class="p-3">${r.date}</td>
      <td class="p-3">${r.client}</td>
      <td class="p-3">${r.vehicle}</td>
      <td class="p-3">${r.plate}</td>
      <td class="p-3">${r.services}</td>
      <td class="p-3">${r.image || '<span class="text-gray-400 italic">No image</span>'}</td>
    `;
    table.appendChild(row);
  });
}

// Render existing reports only if mechanicReportTable exists
if (document.getElementById("mechanicReportTable")) {
  renderReports();
}

// Handle new report submissions
document.getElementById('reportForm')?.addEventListener('submit', function(e) {
  e.preventDefault();

  const client = document.getElementById('reportClient').value.trim();
  const vehicle = document.getElementById('reportVehicle').value.trim();
  const plate = document.getElementById('reportPlate').value.trim();
  const date = document.getElementById('reportDate').value;
  const services = document.getElementById('reportServices').value.trim();
  const imageFile = document.getElementById('reportImage').files[0];

  if (!client || !vehicle || !plate || !date || !services) {
    showToast("⚠️ Please fill out all fields.", "error");
    return;
  }

  let imgHtml = '';
  if (imageFile) {
    const imgUrl = URL.createObjectURL(imageFile);
    imgHtml = `<a href="${imgUrl}" target="_blank">
                 <img src="${imgUrl}" alt="Report" class="w-12 h-12 rounded object-cover"/>
               </a>`;
  }

  const report = { date, client, vehicle, plate, services, image: imgHtml };

  mechanicReports.push(report);
  localStorage.setItem("mechanicReports", JSON.stringify(mechanicReports));

  renderReports();
  this.reset();
  document.getElementById('uploadReportForm').classList.add('hidden');

  showToast("Report uploaded!", "success");
});


