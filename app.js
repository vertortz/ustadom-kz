const specialists = [
  { id: 1, name: "Айдос Нурланов", category: "Сантехника", description: "Сантехник · 8 лет опыта", rating: 4.98, reviews: 124, price: 7000, orders: 316, district: "алмалинский", portrait: "sasha", badge: "Сегодня, 14:00" },
  { id: 2, name: "Ерлан Садыков", category: "Электрика", description: "Электрик · 6 лет опыта", rating: 4.96, reviews: 89, price: 5500, orders: 204, district: "бостандыкский", portrait: "mikhail", badge: "Сегодня, 16:30" },
  { id: 3, name: "Алия Тлеубаева", category: "Уборка", description: "Клининг · 5 лет опыта", rating: 4.99, reviews: 216, price: 12000, orders: 428, district: "медеуский", portrait: "anna", badge: "Завтра, 10:00" },
  { id: 4, name: "Данияр Касымов", category: "Ремонт", description: "Мастер на час · 11 лет опыта", rating: 4.93, reviews: 157, price: 9000, orders: 362, district: "алмалинский", portrait: "sergey", badge: "Сегодня, 18:00" },
  { id: 5, name: "Бекзат Омаров", category: "Сборка", description: "Сборка мебели · 7 лет опыта", rating: 4.95, reviews: 98, price: 6500, orders: 241, district: "ауэзовский", portrait: "igor", badge: "Завтра, 12:00" },
  { id: 6, name: "Асем Жумабаева", category: "Уборка", description: "Клининг · 9 лет опыта", rating: 4.97, reviews: 183, price: 11000, orders: 389, district: "бостандыкский", portrait: "marina", badge: "Сегодня, 15:30" },
  { id: 7, name: "Руслан Абдрахманов", category: "Электрика", description: "Электрик · 10 лет опыта", rating: 4.92, reviews: 112, price: 5000, orders: 275, district: "ауэзовский", portrait: "alex", badge: "Завтра, 09:00" },
  { id: 8, name: "Гульмира Кайратова", category: "Сантехника", description: "Сантехник · 6 лет опыта", rating: 4.96, reviews: 76, price: 6000, orders: 193, district: "медеуский", portrait: "nina", badge: "Сегодня, 17:00" },
  { id: 9, name: "Мади Есенов", category: "Переезд", description: "Грузчик · 7 лет опыта", rating: 4.94, reviews: 68, price: 18000, orders: 182, district: "ауэзовский", portrait: "sergey", badge: "Завтра, 11:00" },
  { id: 10, name: "Нурбек Мусин", category: "Другое", description: "Мастер на все руки · 9 лет опыта", rating: 4.91, reviews: 54, price: 8000, orders: 156, district: "алмалинский", portrait: "igor", badge: "Сегодня, 19:00" },
];

const searchAliases = {
  Сантехника: ["кран", "сантех", "труб", "смесител", "засор", "раковин"],
  Электрика: ["элект", "розет", "лампоч", "провод", "свет"],
  Уборка: ["уборк", "клининг", "помыть", "мыть"],
  Ремонт: ["ремонт", "покрас", "обои", "сверл", "мастер на час"],
  Сборка: ["сбор", "мебел", "шкаф", "кухн"],
  Переезд: ["переезд", "грузчик", "перевез"],
  Другое: ["другое", "разное"],
};

const state = {
  category: "all",
  query: "",
  district: "all",
  sort: "recommended",
  visibleCount: 4,
  favorites: new Set(),
};

const grid = document.querySelector("#specialist-grid");
const emptyState = document.querySelector("#empty-state");
const loadMoreButton = document.querySelector("#load-more");
const resultsMessage = document.querySelector("#results-message");
const bookingDialog = document.querySelector("#booking-dialog");
const bookingForm = document.querySelector("#booking-form");
const formSuccess = document.querySelector("#form-success");
const detailsField = bookingForm.elements.details;

function renderSpecialists() {
  const query = state.query.trim().toLocaleLowerCase("ru");
  const queryCategories = Object.entries(searchAliases)
    .filter(([, aliases]) => aliases.some((alias) => query.includes(alias)))
    .map(([category]) => category);
  const matches = specialists.filter((person) => {
    const matchesCategory = state.category === "all" || person.category === state.category;
    const matchesDistrict = state.district === "all" || person.district === state.district;
    const searchableText = `${person.name} ${person.category} ${person.description}`.toLocaleLowerCase("ru");
    const matchesQuery = !query || searchableText.includes(query) || queryCategories.includes(person.category);
    return matchesCategory && matchesDistrict && matchesQuery;
  });

  if (state.sort === "rating") matches.sort((a, b) => b.rating - a.rating);
  if (state.sort === "price") matches.sort((a, b) => a.price - b.price);
  if (state.sort === "recommended") matches.sort((a, b) => b.orders - a.orders);

  const visible = matches.slice(0, state.visibleCount);
  grid.innerHTML = visible.map((person) => `
    <article class="specialist-card">
      <div class="card-photo portrait-${person.portrait}">
        <span class="available-badge">${person.badge}</span>
        <button class="favorite-button${state.favorites.has(person.id) ? " is-favorite" : ""}" type="button" data-favorite="${person.id}" aria-label="${state.favorites.has(person.id) ? "Убрать из избранного" : "Добавить в избранное"}" aria-pressed="${state.favorites.has(person.id)}">♥</button>
      </div>
      <div class="card-body">
        <p class="specialist-category">${person.description}</p>
        <div class="card-title-row">
          <h3>${person.name}</h3>
          <span class="card-rating">★ ${person.rating.toFixed(2)} <span>(${person.reviews})</span></span>
        </div>
        <div class="card-meta"><span>${person.orders} заказов</span><span>${capitalize(person.district)}</span></div>
        <div class="card-footer">
          <span class="card-price">от ${formatPrice(person.price)} ₸ <small>/ выезд</small></span>
          <button class="card-order" type="button" data-book="${person.name}">Заказать</button>
        </div>
      </div>
    </article>
  `).join("");

  emptyState.hidden = matches.length > 0;
  grid.hidden = matches.length === 0;
  loadMoreButton.hidden = matches.length <= state.visibleCount;
  resultsMessage.textContent = matches.length
    ? `Найдено специалистов: ${matches.length}`
    : "";
}

function capitalize(value) {
  return `${value.charAt(0).toLocaleUpperCase("ru")}${value.slice(1)} район`;
}

function formatPrice(value) {
  return new Intl.NumberFormat("ru-RU").format(value);
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(showToast.timeoutId);
  showToast.timeoutId = window.setTimeout(() => toast.classList.remove("visible"), 2600);
}

function openBooking(specialistName = "", isPerformerApplication = false) {
  formSuccess.hidden = true;
  bookingForm.querySelectorAll(".form-label, .form-submit, .form-disclaimer").forEach((element) => {
    element.hidden = false;
  });
  document.querySelector("#dialog-title").innerHTML = isPerformerApplication
    ? `Стать <span>исполнителем</span>`
    : specialistName
    ? `Заказать <span>мастера</span>`
    : `Нужен <span>мастер?</span>`;
  document.querySelector("#dialog-description").textContent = isPerformerApplication
    ? "Оставьте контакты и расскажите, какие услуги вы оказываете."
    : specialistName
    ? `${specialistName} получит вашу заявку и свяжется с вами.`
    : "Расскажите, что нужно сделать — специалист свяжется с вами.";
  detailsField.placeholder = isPerformerApplication
    ? "Например, сантехника и ремонт"
    : "Например, починить кран на кухне";
  detailsField.value = specialistName ? `Хочу заказать специалиста: ${specialistName}` : "";
  bookingDialog.showModal();
}

document.querySelector("#service-grid").addEventListener("click", (event) => {
  const tile = event.target.closest("[data-category]");
  if (!tile) return;
  state.category = tile.dataset.category;
  state.visibleCount = 4;
  document.querySelectorAll(".service-tile").forEach((item) => {
    item.classList.toggle("selected", item === tile);
  });
  renderSpecialists();
});

document.querySelector("#search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  state.query = document.querySelector("#service-search").value;
  state.district = document.querySelector("#location-select").value;
  state.visibleCount = 4;
  renderSpecialists();
  document.querySelector("#specialists").scrollIntoView({ behavior: "smooth", block: "start" });
});

document.querySelector("#service-search").addEventListener("input", (event) => {
  state.query = event.target.value;
  state.visibleCount = 4;
  renderSpecialists();
});

document.querySelector("#location-select").addEventListener("change", (event) => {
  state.district = event.target.value;
  state.visibleCount = 4;
  renderSpecialists();
});

document.querySelector("#sort-select").addEventListener("change", (event) => {
  state.sort = event.target.value;
  renderSpecialists();
});

document.querySelector("#reset-filters").addEventListener("click", () => {
  state.category = "all";
  state.query = "";
  state.district = "all";
  state.visibleCount = 4;
  document.querySelector("#service-search").value = "";
  document.querySelector("#location-select").value = "all";
  document.querySelectorAll(".service-tile").forEach((item) => {
    item.classList.toggle("selected", item.dataset.category === "all");
  });
  renderSpecialists();
});

loadMoreButton.addEventListener("click", () => {
  state.visibleCount += 4;
  renderSpecialists();
});

grid.addEventListener("click", (event) => {
  const favoriteButton = event.target.closest("[data-favorite]");
  if (favoriteButton) {
    const id = Number(favoriteButton.dataset.favorite);
    if (state.favorites.has(id)) {
      state.favorites.delete(id);
      showToast("Специалист убран из избранного");
    } else {
      state.favorites.add(id);
      showToast("Специалист добавлен в избранное");
    }
    renderSpecialists();
    return;
  }

  const orderButton = event.target.closest("[data-book]");
  if (orderButton) openBooking(orderButton.dataset.book);
});

document.querySelectorAll("[data-open-booking]").forEach((button) => {
  button.addEventListener("click", () => {
    openBooking("", button.dataset.openBooking === "performer");
  });
});

document.querySelector(".dialog-close").addEventListener("click", () => bookingDialog.close());
bookingDialog.addEventListener("click", (event) => {
  if (event.target === bookingDialog) bookingDialog.close();
});

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formSuccess.hidden = false;
  bookingForm.querySelectorAll(".form-label, .form-submit, .form-disclaimer").forEach((element) => {
    element.hidden = true;
  });
  bookingForm.reset();
});

const menuToggle = document.querySelector(".menu-toggle");
menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  document.querySelector(".main-nav").classList.toggle("is-open", !isOpen);
});

document.querySelectorAll(".main-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    document.querySelector(".main-nav").classList.remove("is-open");
  });
});

renderSpecialists();
