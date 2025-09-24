/* garage.js
   Handles loading of a single garage profile page
   and mechanic edit controls
*/

const urlParams = new URLSearchParams(window.location.search);
const garageName = urlParams.get("garage");

// Demo garages (fallbacks)
const demoGarages = [
  {
    name: "SpeedyFix Garage",
    location: "123 Main Street, KL",
    phone: "+60 123 456 789",
    email: "speedyfix@example.com",
    description: "Trusted for quick fixes and reliable maintenance. SpeedyFix Garage has been serving KL drivers since 2005.",
    services: ["Oil Change", "Brake Repair", "Tire Rotation", "Engine Diagnostics"],
    gallery: [
      "https://placehold.co/400x250?text=SpeedyFix+1",
      "https://placehold.co/400x250?text=SpeedyFix+2",
      "https://placehold.co/400x250?text=SpeedyFix+3"
    ]
  },
  {
    name: "AutoPro Workshop",
    location: "45 Jalan Tun Razak",
    phone: "+60 987 654 321",
    email: "autopro@example.com",
    description: "Professional auto workshop specializing in both local and imported cars.",
    services: ["Full Service", "Aircon Repair", "Suspension", "Engine Tuning"],
    gallery: [
      "https://placehold.co/400x250?text=AutoPro+1",
      "https://placehold.co/400x250?text=AutoPro+2",
      "https://placehold.co/400x250?text=AutoPro+3"
    ]
  },
  {
    name: "GearHead Auto",
    location: "88 Petaling Street",
    phone: "+60 321 654 987",
    email: "gearhead@example.com",
    description: "For enthusiasts, by enthusiasts. GearHead Auto knows performance tuning like no other.",
    services: ["Custom Exhaust", "Turbo Install", "Performance Tuning"],
    gallery: [
      "https://placehold.co/400x250?text=GearHead+1",
      "https://placehold.co/400x250?text=GearHead+2"
    ]
  },
  {
    name: "CityCar Repair",
    location: "Lot 22, PJ",
    phone: "+60 112 233 445",
    email: "citycar@example.com",
    description: "Affordable repairs for city drivers. Quick turnaround guaranteed.",
    services: ["Oil Change", "Battery Replacement", "Tire Services"],
    gallery: [
      "https://placehold.co/400x250?text=CityCar+1",
      "https://placehold.co/400x250?text=CityCar+2"
    ]
  },
  {
    name: "MegaFix Auto",
    location: "Sunway, Selangor",
    phone: "+60 334 556 778",
    email: "megafix@example.com",
    description: "MegaFix handles everything — from simple fixes to full engine rebuilds.",
    services: ["Engine Overhaul", "Paint & Bodywork", "Aircon Service"],
    gallery: [
      "https://placehold.co/400x250?text=MegaFix+1",
      "https://placehold.co/400x250?text=MegaFix+2",
      "https://placehold.co/400x250?text=MegaFix+3"
    ]
  },
  {
    name: "Precision Motors",
    location: "Ipoh, Perak",
    phone: "+60 445 667 889",
    email: "precision@example.com",
    description: "High precision, high standards. Your car deserves the best care.",
    services: ["Alignment", "Engine Diagnostics", "Transmission Repair"],
    gallery: [
      "https://placehold.co/400x250?text=Precision+1",
      "https://placehold.co/400x250?text=Precision+2"
    ]
  }
];


let garages = [...demoGarages, ...(JSON.parse(localStorage.getItem("garages")) || [])];
let garage = garages.find(g => g.name === garageName);

// DOM elements
const nameEl = document.getElementById("garageName");
const locationEl = document.getElementById("garageLocation");
const contactEl = document.getElementById("garageContact");
const descriptionEl = document.getElementById("garageDescription");
const servicesEl = document.getElementById("garageServices");
const galleryEl = document.getElementById("galleryImages");

// Load profile
if (garage) {
  nameEl.textContent = garage.name;
  
  // Load services
  servicesEl.innerHTML = "";
  (garage.services || ["Oil Change", "Brake Repair", "Engine Diagnostics"]).forEach(service => {
    const li = document.createElement("li");
    li.textContent = service;
    servicesEl.appendChild(li);
  });

  // Load gallery
  galleryEl.innerHTML = "";
  (garage.gallery || [
    "https://via.placeholder.com/300x200",
    "https://via.placeholder.com/300x200",
    "https://via.placeholder.com/300x200"
  ]).forEach(img => {
    const el = document.createElement("img");
    el.src = img;
    el.className = "rounded-lg shadow";
    galleryEl.appendChild(el);
  });
} else {
  nameEl.textContent = "Garage not found";
}

const loggedInUser = sessionStorage.getItem("loggedInUser");
const loggedInRole = sessionStorage.getItem("loggedInRole");

if (loggedInUser && loggedInRole === "mechanic" && garage.owner === loggedInUser) {
  // Add edit buttons dynamically
  document.getElementById("aboutEditSlot").innerHTML = `
  <button id="editAboutBtn" class="px-3 py-1 text-sm bg-blue-900 text-white rounded hover:bg-blue-700 shadow">
    ✏️ Edit
  </button>
`;

document.getElementById("servicesEditSlot").innerHTML = `
  <button id="editServicesBtn" class="px-3 py-1 text-sm bg-blue-900 text-white rounded hover:bg-blue-700 shadow">
    ✏️ Edit
  </button>
`;
document.getElementById("galleryEditSlot").innerHTML = `
  <button id="editGalleryBtn" class="px-3 py-1 text-sm bg-blue-900 text-white rounded hover:bg-blue-700 shadow">
    ✏️ Edit
  </button>
`;

document.getElementById("locationEditSlot").innerHTML = `
  <button id="editLocationBtn" class="px-3 py-1 text-sm bg-blue-900 text-white rounded hover:bg-blue-700 shadow">
    ✏️ Edit
  </button>
`;

// Location modal
const locationModal = document.getElementById("editLocationModal");
document.getElementById("editLocationBtn").onclick = () => {
  document.getElementById("editLocationInput").value = garage.location || "";
  locationModal.classList.remove("hidden");
};
document.getElementById("cancelEditLocation").onclick = () => locationModal.classList.add("hidden");
document.getElementById("saveEditLocation").onclick = () => {
  garage.location = document.getElementById("editLocationInput").value.trim();
  localStorage.setItem("garages", JSON.stringify(garages));
  locationEl.innerHTML = `
    <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(garage.location)}"
       target="_blank"
       class="text-blue-700 hover:underline flex items-center gap-2">
       📍 ${garage.location}
    </a>`;
  locationModal.classList.add("hidden");
};


  // About modal
  const aboutModal = document.getElementById("editAboutModal");
  document.getElementById("editAboutBtn").onclick = () => {
    document.getElementById("editAboutInput").value = garage.description || "";
    aboutModal.classList.remove("hidden");
  };
  document.getElementById("cancelEditAbout").onclick = () => aboutModal.classList.add("hidden");
  document.getElementById("saveEditAbout").onclick = () => {
    garage.description = document.getElementById("editAboutInput").value.trim();
    localStorage.setItem("garages", JSON.stringify(garages));
    descriptionEl.textContent = garage.description;
    aboutModal.classList.add("hidden");
  };

  // Services modal
  const servicesModal = document.getElementById("editServicesModal");
  document.getElementById("editServicesBtn").onclick = () => {
    document.getElementById("editServicesInput").value = (garage.services || []).join(", ");
    servicesModal.classList.remove("hidden");
  };
  document.getElementById("cancelEditServices").onclick = () => servicesModal.classList.add("hidden");
  document.getElementById("saveEditServices").onclick = () => {
    garage.services = document.getElementById("editServicesInput").value.split(",").map(s => s.trim()).filter(Boolean);
    localStorage.setItem("garages", JSON.stringify(garages));
    servicesEl.innerHTML = "";
    garage.services.forEach(s => {
  const span = document.createElement("span");
  span.textContent = s;
  span.className = "inline-block bg-gradient-to-r from-blue-100 to-blue-200 text-primary-dark px-4 py-2 rounded-full text-sm font-semibold shadow hover:from-blue-200 hover:to-blue-300 transition";
  servicesEl.appendChild(span);
});

    servicesModal.classList.add("hidden");
  };

  // Gallery modal
  const galleryModal = document.getElementById("editGalleryModal");
  document.getElementById("editGalleryBtn").onclick = () => {
    document.getElementById("editGalleryInput").value = (garage.gallery || []).join("\n");
    galleryModal.classList.remove("hidden");
  };
  document.getElementById("cancelEditGallery").onclick = () => galleryModal.classList.add("hidden");
  document.getElementById("saveEditGallery").onclick = () => {
    garage.gallery = document.getElementById("editGalleryInput").value.split("\n").map(u => u.trim()).filter(Boolean);
    localStorage.setItem("garages", JSON.stringify(garages));
    galleryEl.innerHTML = "";
    garage.gallery.forEach(u => {
      const img = document.createElement("img");
      img.src = u;
      img.className = "rounded-lg shadow hover:scale-105 transform transition duration-300 border-4 border-transparent hover:border-blue-400";
      galleryEl.appendChild(img);
    });
    galleryModal.classList.add("hidden");
  };
}


// Contact form behavior
const contactForm = document.getElementById("garageContactForm");
if (contactForm && garage) {
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("contactName").value.trim();
    const email = document.getElementById("contactEmail").value.trim();
    const message = document.getElementById("contactMessage").value.trim();

    if (!name || !email || !message) {
      alert("Please fill out all fields before sending.");
      return;
    }

    // Use garage contact as recipient if it looks like an email
    let recipient = garage.email || "example@email.com";
    const subject = `Customer inquiry from ${name}`;
    const body = `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`;

    // Open default mail client
    window.location.href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    // Show success toast
    showToast("Message prepared in your email app!", "success");


    // Reset form
    contactForm.reset();
  });
}

let contactHTML = "";
if (garage.phone) {
  contactHTML += `
    <div class="p-5 border border-blue-200 bg-gradient-to-r from-blue-50 to-white rounded-xl flex items-center justify-between shadow-sm hover:shadow-md transition">
      <div class="flex items-center gap-3">
        ☎️ <span class="font-medium">${garage.phone}</span>
      </div>
      <div class="flex gap-2">
        <a href="tel:${garage.phone}" class="text-accent-blue underline">Call</a>
        <button class="copy-btn text-xs text-gray-600 border px-2 py-1 rounded" data-copy="${garage.phone}">Copy</button>
      </div>
    </div>`;
}
if (garage.email) {
  contactHTML += `
    <div class="p-5 border border-blue-200 bg-gradient-to-r from-blue-50 to-white rounded-xl flex items-center justify-between shadow-sm hover:shadow-md transition">
      <div class="flex items-center gap-3">
        📧 <span class="font-medium">${garage.email}</span>
      </div>
      <div class="flex gap-2">
        <a href="mailto:${garage.email}" class="text-accent-blue underline">Email</a>
        <button class="copy-btn text-xs text-gray-600 border px-2 py-1 rounded" data-copy="${garage.email}">Copy</button>
      </div>
    </div>`;
}


contactEl.innerHTML = contactHTML || "No contact info available";

// add copy-to-clipboard handlers
document.querySelectorAll(".copy-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const text = btn.dataset.copy;
    navigator.clipboard.writeText(text).then(() => {
      showToast(`Copied: ${text}`, "success");
    });
  });
});

if (garage.location) {
  locationEl.innerHTML = `
    📍 <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(garage.location)}"
           target="_blank"
           class="text-blue-700 hover:underline">
        ${garage.location}
    </a>
    <div id="locationEditSlot" class="ml-3"></div>
  `;
}

let headerContactHTML = "";
if (garage.phone) {
  headerContactHTML += `
    <div class="p-4 border border-blue-200 bg-white rounded-xl flex items-center gap-3 text-black font-medium shadow-sm">
      ☎️ <a href="tel:${garage.phone}" class="hover:underline">${garage.phone}</a>
    </div>
  `;
}
if (garage.email) {
  headerContactHTML += `
    <div class="p-4 border border-blue-200 bg-white rounded-xl flex items-center gap-3 text-black font-medium shadow-sm">
      📧 <a href="mailto:${garage.email}" class="hover:underline">${garage.email}</a>
    </div>
  `;
}
document.getElementById("garageHeaderContact").innerHTML = headerContactHTML || "No contact info";




