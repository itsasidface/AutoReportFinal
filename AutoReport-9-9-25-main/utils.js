
/* utils.js
   Shared helper functions for all pages
*/

// Toast notification
function showToast(message, type = "info") {
  const toast = document.createElement("div");
  toast.textContent = message;

  // Style based on type
  const baseClass = "fixed bottom-5 right-5 px-4 py-2 rounded shadow-lg transition-opacity";
  let colorClass = "bg-gray-800 text-white"; // default
  if (type === "success") colorClass = "bg-green-600 text-white";
  if (type === "error") colorClass = "bg-red-600 text-white";
  if (type === "warning") colorClass = "bg-yellow-500 text-black";

  toast.className = `${baseClass} ${colorClass} opacity-0`;
  document.body.appendChild(toast);

  // Animate in
  setTimeout(() => toast.classList.add("opacity-100"), 50);

  // Animate out + remove
  setTimeout(() => {
    toast.classList.remove("opacity-100");
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

// Utility: get today's date (YYYY-MM-DD)
function todayISO() {
  return new Date().toISOString().split("T")[0];
}

// Utility: shortcut for document.getElementById
const $ = (id) => document.getElementById(id);
