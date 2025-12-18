// LocalFinder main script
// This file keeps logic simple: fetch data, render cards, handle filters/favorites/theme.

const grid = document.getElementById("servicesGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const resultsCount = document.getElementById("resultsCount");
const favoritesCount = document.getElementById("favoritesCount");
const themeToggle = document.getElementById("themeToggle");
const template = document.getElementById("serviceCardTemplate");

const FAVORITES_KEY = "localfinder_favorites";
const THEME_KEY = "localfinder_theme";

let services = [];
let favorites = new Set();

// --- Utilities -------------------------------------------------------------
function loadFavorites() {
  try {
    const stored = JSON.parse(localStorage.getItem(FAVORITES_KEY));
    favorites = new Set(Array.isArray(stored) ? stored : []);
  } catch {
    favorites = new Set();
  }
}

function saveFavorites() {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify([...favorites]));
}

function setTheme(mode) {
  document.body.classList.toggle("dark", mode === "dark");
  themeToggle.textContent = mode === "dark" ? "☀️" : "🌙";
  localStorage.setItem(THEME_KEY, mode);
}

function toggleTheme() {
  const next = document.body.classList.contains("dark") ? "light" : "dark";
  setTheme(next);
}

function populateCategories(list) {
  const categories = ["all", ...new Set(list.map((item) => item.category))];
  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category === "all" ? "All categories" : category;
    categoryFilter.appendChild(option);
  });
}

function renderCards(filtered) {
  grid.innerHTML = "";
  resultsCount.textContent = filtered.length;
  favoritesCount.textContent = favorites.size;

  if (filtered.length === 0) {
    grid.innerHTML =
      '<p class="notice">No providers match your search. Try another keyword!</p>';
    return;
  }

  filtered.forEach((service) => {
    const node = template.content.cloneNode(true);
    const card = node.querySelector(".card");
    card.dataset.id = service.id;
    node.querySelector(".card-name").textContent = service.name;
    node.querySelector(".card-category").textContent = service.category;
    node.querySelector(".card-rating").textContent = `Rating: ${service.rating.toFixed(1)} ★`;
    node.querySelector(".card-description").textContent = service.description;

    const phoneLink = node.querySelector(".card-phone");
    phoneLink.href = `tel:${service.phone}`;
    phoneLink.textContent = service.phone;

    const emailLink = node.querySelector(".card-email");
    emailLink.href = `mailto:${service.email}`;
    emailLink.textContent = service.email;

    const favButton = node.querySelector(".favorite-btn");
    favButton.classList.toggle("is-active", favorites.has(service.id));
    favButton.textContent = favorites.has(service.id) ? "♥" : "♡";
    favButton.addEventListener("click", () => toggleFavorite(service.id, favButton));

    grid.appendChild(node);
  });
}

function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;

  const filtered = services.filter((service) => {
    const matchesSearch =
      service.name.toLowerCase().includes(query) ||
      service.description.toLowerCase().includes(query);
    const matchesCategory = category === "all" || service.category === category;
    return matchesSearch && matchesCategory;
  });

  renderCards(filtered);
}

function toggleFavorite(id, button) {
  if (favorites.has(id)) {
    favorites.delete(id);
  } else {
    favorites.add(id);
  }
  saveFavorites();
  favoritesCount.textContent = favorites.size;
  if (button) {
    button.classList.toggle("is-active");
    button.textContent = favorites.has(id) ? "♥" : "♡";
  }
}

// --- Data loading ----------------------------------------------------------
async function loadServices() {
  try {
    const response = await fetch("data/services.json");
    services = await response.json();
    populateCategories(services);
    applyFilters();
  } catch (error) {
    grid.innerHTML = `<p class="notice">Could not load services. ${error.message}</p>`;
  }
}

// --- Event bindings --------------------------------------------------------
searchInput.addEventListener("input", applyFilters);
categoryFilter.addEventListener("change", applyFilters);
themeToggle.addEventListener("click", toggleTheme);

// --- Initialize ------------------------------------------------------------
(function init() {
  // Load theme
  const storedTheme = localStorage.getItem(THEME_KEY) || "light";
  setTheme(storedTheme);

  // Load favorites
  loadFavorites();

  // Fetch services and render
  loadServices();
})();


