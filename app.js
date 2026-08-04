const STORAGE_KEY = "navaja-nube-demo-v4";
const AUTH_KEY = "navaja-nube-authenticated";
const DEMO_USER = "admin";
const DEMO_PASSWORD = "Navaja2026";

const services = [
  { name: "Corte clásico", price: 650, duration: 45 },
  { name: "Corte + barba", price: 950, duration: 60 },
  { name: "Barba premium", price: 500, duration: 30 },
  { name: "Corte infantil", price: 500, duration: 35 },
  { name: "Diseño + corte", price: 1100, duration: 75 }
];

const today = new Date();
today.setHours(0, 0, 0, 0);

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(date, amount) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + amount);
  return copy;
}

const defaultState = {
  appointments: [
    { id: 1, client: "Carlos Ramírez", phone: "809-555-0104", barber: "Kevin", date: toDateKey(today), time: "10:00", service: "Corte + barba", status: "completed", notes: "Degradado bajo" },
    { id: 2, client: "Miguel Santos", phone: "829-555-0188", barber: "Luis", date: toDateKey(today), time: "12:30", service: "Corte clásico", status: "confirmed", notes: "" },
    { id: 3, client: "Andrés Peña", phone: "849-555-0163", barber: "Kevin", date: toDateKey(today), time: "15:00", service: "Diseño + corte", status: "confirmed", notes: "Diseño lateral" },
    { id: 4, client: "Javier Ruiz", phone: "809-555-0129", barber: "Dani", date: toDateKey(today), time: "17:30", service: "Barba premium", status: "pending", notes: "" },
    { id: 5, client: "Roberto Díaz", phone: "829-555-0131", barber: "Luis", date: toDateKey(addDays(today, 1)), time: "11:00", service: "Corte infantil", status: "confirmed", notes: "" }
  ],
  products: [
    { id: 1, name: "Nova Pulse", flavor: "Blue Razz", price: 1200, stock: 3, minimum: 5, color: "#526aee" },
    { id: 2, name: "Cloud Bar", flavor: "Mango Ice", price: 950, stock: 8, minimum: 5, color: "#f0a12f" },
    { id: 3, name: "Vapor Max", flavor: "Fresh Mint", price: 1350, stock: 2, minimum: 4, color: "#46a98a" },
    { id: 4, name: "Air Pop", flavor: "Strawberry", price: 1100, stock: 11, minimum: 5, color: "#d95778" },
    { id: 5, name: "Nebula Pro", flavor: "Grape Ice", price: 1450, stock: 6, minimum: 4, color: "#7f5ac7" },
    { id: 6, name: "Mini Mist", flavor: "Watermelon", price: 800, stock: 1, minimum: 3, color: "#db5964" }
  ],
  tickets: [
    { id: 101, code: "NN-2401", client: "Elvis Mora", phone: "809-555-0440", service: "Corte + barba", preferredDate: toDateKey(today), preferredTime: "18:30", notes: "Prefiere Kevin si esta disponible.", status: "pending", createdAt: new Date().toISOString() },
    { id: 102, code: "NN-2402", client: "Mateo Cruz", phone: "829-555-0702", service: "Corte clásico", preferredDate: toDateKey(addDays(today, 1)), preferredTime: "16:00", notes: "Primera visita.", status: "pending", createdAt: new Date().toISOString() },
    { id: 103, code: "NN-2399", client: "Daniel Feliz", phone: "849-555-0715", service: "Barba premium", preferredDate: toDateKey(addDays(today, -1)), preferredTime: "13:00", notes: "No pudo asistir en ese horario.", status: "rejected", createdAt: new Date().toISOString() }
  ]
};

let state = loadState();
let selectedDate = new Date(today);
let toastTimer;

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && saved.appointments && saved.products) {
      return {
        ...structuredClone(defaultState),
        ...saved,
        tickets: saved.tickets || structuredClone(defaultState.tickets)
      };
    }
    return structuredClone(defaultState);
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatMoney(value) {
  return new Intl.NumberFormat("es-DO", {
    style: "currency",
    currency: "DOP",
    maximumFractionDigits: 0
  }).format(value).replace("DOP", "RD$");
}

function formatTime(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return new Intl.DateTimeFormat("es-DO", {
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(2026, 0, 1, hours, minutes));
}

function formatLongDate(date) {
  return new Intl.DateTimeFormat("es-DO", {
    weekday: "long",
    day: "numeric",
    month: "long"
  }).format(date);
}

function initials(name) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function serviceData(serviceName) {
  return services.find((service) => service.name === serviceName) || { price: 0, duration: 45 };
}

function statusLabel(status) {
  return {
    confirmed: "Confirmada",
    pending: "Pendiente",
    completed: "Completada",
    cancelled: "Cancelada"
  }[status] || status;
}

function ticketStatusLabel(status) {
  return {
    pending: "Pendiente",
    approved: "Aprobado",
    rejected: "Rechazado"
  }[status] || status;
}

function nextTicketCode() {
  const current = state.tickets.reduce((max, ticket) => {
    const number = Number(String(ticket.code || "").replace(/\D/g, ""));
    return Number.isFinite(number) ? Math.max(max, number) : max;
  }, 2400);
  return `NN-${current + 1}`;
}

function getAppointments(dateKey = toDateKey(selectedDate)) {
  return state.appointments
    .filter((appointment) => appointment.date === dateKey)
    .sort((a, b) => a.time.localeCompare(b.time));
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function setAuthenticated(isAuthenticated) {
  document.querySelector("#loginScreen").hidden = isAuthenticated;
  document.querySelector("#appShell").hidden = !isAuthenticated;
  if (isAuthenticated) {
    sessionStorage.setItem(AUTH_KEY, "true");
  } else {
    sessionStorage.removeItem(AUTH_KEY);
  }
}

function deleteAppointment(id) {
  const appointment = state.appointments.find((item) => item.id === id);
  if (!appointment) return;
  if (!window.confirm(`¿Eliminar la cita de ${appointment.client}?`)) return;
  state.appointments = state.appointments.filter((item) => item.id !== id);
  saveState();
  renderAll();
  showToast("Cita eliminada correctamente");
}

function openModal(id) {
  document.querySelector(`#${id}`).classList.add("open");
}

function closeModal(id) {
  document.querySelector(`#${id}`).classList.remove("open");
}

function switchSection(section) {
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.section === section);
  });
  document.querySelectorAll(".page").forEach((page) => page.classList.remove("active"));
  document.querySelector(`#${section}Page`).classList.add("active");

  const titles = {
    dashboard: "Buenas tardes, Kevin.",
    appointments: "Control de citas",
    tickets: "Solicitudes de clientes",
    clients: "Directorio de clientes",
    inventory: "Control de inventario"
  };
  document.querySelector("#pageTitle").textContent = titles[section];
  document.querySelector(".sidebar").classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderDashboard() {
  const todaysAppointments = getAppointments(toDateKey(today));
  const activeAppointments = todaysAppointments.filter((item) => item.status !== "cancelled");
  const confirmed = activeAppointments.filter((item) => item.status === "confirmed").length;
  const revenue = activeAppointments.reduce((sum, item) => sum + serviceData(item.service).price, 0);
  const totalStock = state.products.reduce((sum, product) => sum + product.stock, 0);
  const lowStock = state.products.filter((product) => product.stock <= product.minimum);
  const clients = uniqueClients();
  const pendingTickets = state.tickets.filter((ticket) => ticket.status === "pending").length;

  document.querySelector("#todayAppointmentsMetric").textContent = activeAppointments.length;
  document.querySelector("#confirmedMetric").textContent = `${confirmed} confirmadas`;
  document.querySelector("#revenueMetric").textContent = formatMoney(revenue);
  document.querySelector("#stockMetric").textContent = totalStock;
  document.querySelector("#lowStockMetric").textContent = `${lowStock.length} con stock bajo`;
  document.querySelector("#clientsMetric").textContent = clients.length;
  document.querySelector("#appointmentCount").textContent = activeAppointments.length;
  document.querySelector("#ticketCount").textContent = pendingTickets;
  document.querySelector("#heroSummary").textContent =
    `Hoy tienes ${activeAppointments.length} citas, ${pendingTickets} tickets por revisar y ${totalStock} unidades disponibles en tienda.`;

  const upcoming = activeAppointments.find((appointment) => {
    if (appointment.status === "completed") return false;
    const appointmentTime = new Date(`${appointment.date}T${appointment.time}`);
    return appointmentTime >= new Date();
  }) || activeAppointments.find((appointment) => appointment.status !== "completed");

  if (upcoming) {
    const service = serviceData(upcoming.service);
    document.querySelector("#nextAppointmentTime").textContent = formatTime(upcoming.time);
    document.querySelector("#nextAppointmentCountdown").textContent = upcoming.barber;
    document.querySelector("#nextAppointmentClient").innerHTML = `
      <div class="client-avatar dark">${initials(upcoming.client)}</div>
      <div><strong>${upcoming.client}</strong><small>${upcoming.phone}</small></div>
    `;
    document.querySelector("#nextAppointmentService").innerHTML = `
      <span>✦</span>
      <div><small>Servicio</small><strong>${upcoming.service}</strong></div>
      <strong class="service-price">${formatMoney(service.price)}</strong>
    `;
  }

  const timeline = document.querySelector("#dashboardTimeline");
  timeline.innerHTML = activeAppointments.length
    ? activeAppointments.slice(0, 4).map((appointment) => `
      <div class="timeline-item">
        <div class="timeline-time"><strong>${formatTime(appointment.time)}</strong><small>${appointment.barber}</small></div>
        <span class="timeline-node ${appointment.status}"></span>
        <div class="timeline-client">
          <div class="client-avatar">${initials(appointment.client)}</div>
          <div><strong>${appointment.client}</strong><small>${appointment.service}</small></div>
        </div>
        <span class="timeline-price">${formatMoney(serviceData(appointment.service).price)}</span>
      </div>
    `).join("")
    : `<div class="empty-state"><div><strong>Agenda libre</strong>No hay citas para hoy.</div></div>`;

  const stockContainer = document.querySelector("#dashboardStock");
  stockContainer.innerHTML = lowStock.length
    ? lowStock.slice(0, 3).map((product) => `
      <div class="stock-item">
        <div class="product-visual" style="background: linear-gradient(145deg, ${product.color}, #202020)">VAPE</div>
        <div><strong>${product.name}</strong><small>${product.flavor}</small></div>
        <span class="stock-number">${product.stock} uds.</span>
      </div>
    `).join("")
    : `<div class="empty-state"><div><strong>Inventario saludable</strong>No hay alertas de stock.</div></div>`;
}

function renderAppointments() {
  const selectedKey = toDateKey(selectedDate);
  const barber = document.querySelector("#barberFilter").value;
  const status = document.querySelector("#statusFilter").value;
  const appointments = getAppointments(selectedKey).filter((appointment) => {
    return (barber === "all" || appointment.barber === barber) &&
      (status === "all" || appointment.status === status);
  });

  document.querySelector("#agendaDateTitle").textContent =
    selectedKey === toDateKey(today) ? "Hoy" : formatLongDate(selectedDate);
  document.querySelector("#agendaDateSubtitle").textContent =
    new Intl.DateTimeFormat("es-DO", { day: "numeric", month: "long", year: "numeric" }).format(selectedDate);

  document.querySelector("#agendaList").innerHTML = appointments.length
    ? appointments.map((appointment) => `
      <div class="appointment-row ${appointment.status}" data-appointment-id="${appointment.id}">
        <span class="appointment-time">${formatTime(appointment.time)}</span>
        <span class="appointment-color ${appointment.status}"></span>
        <div class="appointment-info">
          <strong>${appointment.client}</strong>
          <small>${appointment.service} · ${appointment.barber} · ${appointment.phone}</small>
        </div>
        <span class="status-badge ${appointment.status}">${statusLabel(appointment.status)}</span>
        <div class="appointment-actions">
          <button class="mini-button" data-edit-appointment="${appointment.id}">Editar</button>
          ${appointment.status !== "cancelled" && appointment.status !== "completed"
            ? `<button class="mini-button" data-complete-appointment="${appointment.id}">Completar</button>`
            : ""}
          ${appointment.status !== "cancelled"
            ? `<button class="mini-button" data-cancel-appointment="${appointment.id}">Cancelar</button>`
            : ""}
          <button class="mini-button danger" data-delete-appointment="${appointment.id}">Eliminar</button>
        </div>
      </div>
    `).join("")
    : `<div class="empty-state"><div><strong>No hay citas</strong>Cambia los filtros o agrega una nueva cita.</div></div>`;

  const active = getAppointments(selectedKey).filter((appointment) => appointment.status !== "cancelled");
  const totalMinutes = active.reduce((sum, appointment) => sum + serviceData(appointment.service).duration, 0);
  const revenue = active.reduce((sum, appointment) => sum + serviceData(appointment.service).price, 0);
  const occupancy = Math.min(100, Math.round((totalMinutes / (10 * 60)) * 100));
  document.querySelector("#occupancyPercent").textContent = `${occupancy}%`;
  document.querySelector("#summaryAppointments").textContent = active.length;
  document.querySelector("#summaryHours").textContent = `${(totalMinutes / 60).toFixed(1)} h`;
  document.querySelector("#summaryRevenue").textContent = formatMoney(revenue);

  document.querySelectorAll("[data-edit-appointment]").forEach((button) => {
    button.addEventListener("click", () => editAppointment(Number(button.dataset.editAppointment)));
  });
  document.querySelectorAll("[data-complete-appointment]").forEach((button) => {
    button.addEventListener("click", () => updateAppointmentStatus(Number(button.dataset.completeAppointment), "completed"));
  });
  document.querySelectorAll("[data-cancel-appointment]").forEach((button) => {
    button.addEventListener("click", () => updateAppointmentStatus(Number(button.dataset.cancelAppointment), "cancelled"));
  });
  document.querySelectorAll("[data-delete-appointment]").forEach((button) => {
    button.addEventListener("click", () => deleteAppointment(Number(button.dataset.deleteAppointment)));
  });
}

function uniqueClients() {
  const clientMap = new Map();
  state.appointments.forEach((appointment) => {
    const key = appointment.phone;
    const existing = clientMap.get(key) || {
      name: appointment.client,
      phone: appointment.phone,
      visits: 0,
      spent: 0,
      lastService: appointment.service
    };
    if (appointment.status !== "cancelled") {
      existing.visits += 1;
      existing.spent += serviceData(appointment.service).price;
    }
    existing.lastService = appointment.service;
    clientMap.set(key, existing);
  });
  return [...clientMap.values()].sort((a, b) => b.visits - a.visits);
}

function renderClients(search = "") {
  const query = search.toLowerCase().trim();
  const clients = uniqueClients().filter((client) =>
    `${client.name} ${client.phone}`.toLowerCase().includes(query)
  );
  document.querySelector("#clientGrid").innerHTML = clients.length
    ? clients.map((client, index) => `
      <article class="client-card">
        <div class="client-card-top">
          <div class="client-avatar" style="background: ${["#e6f4ce", "#e8e1fa", "#f8e3d4", "#dcebf6"][index % 4]}">${initials(client.name)}</div>
          <div><strong>${client.name}</strong><small>${client.phone}</small></div>
        </div>
        <div class="client-stats">
          <div><small>VISITAS</small><strong>${client.visits}</strong></div>
          <div><small>TOTAL ESTIMADO</small><strong>${formatMoney(client.spent)}</strong></div>
        </div>
      </article>
    `).join("")
    : `<div class="empty-state"><div><strong>Sin resultados</strong>No encontramos clientes con esa búsqueda.</div></div>`;
}

function renderInventory(search = "") {
  const query = search.toLowerCase().trim();
  const products = state.products.filter((product) =>
    `${product.name} ${product.flavor}`.toLowerCase().includes(query)
  );
  document.querySelector("#inventoryGrid").innerHTML = products.length
    ? products.map((product) => {
      const isLow = product.stock <= product.minimum;
      return `
        <article class="inventory-card">
          <div class="inventory-card-top">
            <div class="product-visual" style="background: linear-gradient(145deg, ${product.color}, #202020)">VAPE</div>
            <span class="stock-tag ${isLow ? "low" : ""}">${isLow ? "Stock bajo" : "Disponible"}</span>
          </div>
          <h3>${product.name}</h3>
          <small>${product.flavor}</small>
          <div class="inventory-meta">
            <div><small>PRECIO</small><strong>${formatMoney(product.price)}</strong></div>
            <div><small>EXISTENCIAS</small><strong>${product.stock}</strong></div>
            <button class="secondary-button" data-register-sale="${product.id}" ${product.stock === 0 ? "disabled" : ""}>Registrar salida</button>
          </div>
        </article>
      `;
    }).join("")
    : `<div class="empty-state"><div><strong>Sin resultados</strong>No encontramos productos con esa búsqueda.</div></div>`;

  document.querySelectorAll("[data-register-sale]").forEach((button) => {
    button.addEventListener("click", () => prepareSale(Number(button.dataset.registerSale)));
  });
}

function renderTickets() {
  const pendingTickets = state.tickets.filter((ticket) => ticket.status === "pending").length;
  const sortedTickets = [...state.tickets].sort((a, b) => {
    if (a.status === b.status) return b.id - a.id;
    return a.status === "pending" ? -1 : 1;
  });

  document.querySelector("#pendingTicketBadge").textContent =
    `${pendingTickets} pendiente${pendingTickets === 1 ? "" : "s"}`;

  document.querySelector("#ticketList").innerHTML = sortedTickets.length
    ? sortedTickets.map((ticket) => {
      const requestedDate = new Date(`${ticket.preferredDate}T00:00:00`);
      return `
        <article class="ticket-card ${ticket.status}">
          <div class="ticket-top">
            <div>
              <span class="ticket-code">${ticket.code}</span>
              <h3>${ticket.client}</h3>
              <small>${ticket.phone}</small>
            </div>
            <span class="status-badge ${ticket.status}">${ticketStatusLabel(ticket.status)}</span>
          </div>
          <div class="ticket-details">
            <div><small>SERVICIO</small><strong>${ticket.service}</strong></div>
            <div><small>PREFERENCIA</small><strong>${formatLongDate(requestedDate)} · ${formatTime(ticket.preferredTime)}</strong></div>
          </div>
          ${ticket.notes ? `<p class="ticket-note">${ticket.notes}</p>` : ""}
          <div class="ticket-actions">
            ${ticket.status === "pending"
              ? `<button class="primary-button" data-approve-ticket="${ticket.id}">Aprobar y crear cita</button>
                 <button class="secondary-button" data-reject-ticket="${ticket.id}">Rechazar</button>`
              : ticket.status === "approved"
                ? `<span class="ticket-result">Cita creada${ticket.appointmentId ? ` #${ticket.appointmentId}` : ""}</span>`
                : `<span class="ticket-result">Solicitud cerrada</span>`}
          </div>
        </article>
      `;
    }).join("")
    : `<div class="empty-state"><div><strong>Sin tickets</strong>Cuando un cliente solicite una cita, aparecera aqui.</div></div>`;

  document.querySelectorAll("[data-approve-ticket]").forEach((button) => {
    button.addEventListener("click", () => approveTicket(Number(button.dataset.approveTicket)));
  });
  document.querySelectorAll("[data-reject-ticket]").forEach((button) => {
    button.addEventListener("click", () => rejectTicket(Number(button.dataset.rejectTicket)));
  });
}

function renderAll() {
  renderDashboard();
  renderAppointments();
  renderTickets();
  renderClients(document.querySelector("#clientSearch").value);
  renderInventory(document.querySelector("#inventorySearch").value);
}

function prepareNewAppointment() {
  document.querySelector("#appointmentForm").reset();
  document.querySelector("#appointmentId").value = "";
  document.querySelector("#appointmentDate").value = toDateKey(selectedDate);
  document.querySelector("#appointmentTime").value = "10:00";
  document.querySelector("#appointmentModalTitle").textContent = "Nueva cita";
  openModal("appointmentModal");
}

function editAppointment(id) {
  const appointment = state.appointments.find((item) => item.id === id);
  if (!appointment) return;
  document.querySelector("#appointmentId").value = appointment.id;
  document.querySelector("#appointmentClient").value = appointment.client;
  document.querySelector("#appointmentPhone").value = appointment.phone;
  document.querySelector("#appointmentBarber").value = appointment.barber;
  document.querySelector("#appointmentDate").value = appointment.date;
  document.querySelector("#appointmentTime").value = appointment.time;
  document.querySelector("#appointmentService").value = appointment.service;
  document.querySelector("#appointmentNotes").value = appointment.notes;
  document.querySelector("#appointmentModalTitle").textContent = "Editar cita";
  openModal("appointmentModal");
}

function updateAppointmentStatus(id, status) {
  const appointment = state.appointments.find((item) => item.id === id);
  if (!appointment) return;
  appointment.status = status;
  saveState();
  renderAll();
  showToast(status === "completed" ? "Cita marcada como completada" : "Cita cancelada");
}

function prepareTicketRequest() {
  document.querySelector("#ticketForm").reset();
  document.querySelector("#ticketDate").value = toDateKey(today);
  document.querySelector("#ticketTime").value = "16:00";
  openModal("ticketModal");
}

function approveTicket(id) {
  const ticket = state.tickets.find((item) => item.id === id);
  if (!ticket || ticket.status !== "pending") return;

  const appointment = {
    id: Date.now(),
    client: ticket.client,
    phone: ticket.phone,
    barber: "Kevin",
    date: ticket.preferredDate,
    time: ticket.preferredTime,
    service: ticket.service,
    status: "confirmed",
    notes: `Creada desde ticket ${ticket.code}. ${ticket.notes || ""}`.trim()
  };

  state.appointments.push(appointment);
  ticket.status = "approved";
  ticket.appointmentId = appointment.id;
  selectedDate = new Date(`${appointment.date}T00:00:00`);
  saveState();
  renderAll();
  showToast(`${ticket.code} aprobado y convertido en cita`);
}

function rejectTicket(id) {
  const ticket = state.tickets.find((item) => item.id === id);
  if (!ticket || ticket.status !== "pending") return;
  ticket.status = "rejected";
  saveState();
  renderAll();
  showToast(`${ticket.code} fue rechazado`);
}

function prepareSale(id) {
  const product = state.products.find((item) => item.id === id);
  if (!product) return;
  document.querySelector("#saleForm").reset();
  document.querySelector("#saleProductId").value = product.id;
  document.querySelector("#saleQuantity").max = product.stock;
  document.querySelector("#saleProductSummary").innerHTML = `
    <div class="product-visual" style="background: linear-gradient(145deg, ${product.color}, #202020)">VAPE</div>
    <div><strong>${product.name} · ${product.flavor}</strong><small>${product.stock} unidades disponibles</small></div>
  `;
  openModal("saleModal");
}

document.querySelector("#appointmentService").innerHTML = services
  .map((service) => `<option value="${service.name}">${service.name} · ${formatMoney(service.price)}</option>`)
  .join("");

document.querySelector("#ticketService").innerHTML = services
  .map((service) => `<option value="${service.name}">${service.name} · ${formatMoney(service.price)}</option>`)
  .join("");

["Kevin", "Luis", "Dani"].forEach((barber) => {
  document.querySelector("#barberFilter").insertAdjacentHTML("beforeend", `<option value="${barber}">${barber}</option>`);
});

document.querySelector("#todayLabel").textContent = new Intl.DateTimeFormat("es-DO", {
  weekday: "long",
  day: "numeric",
  month: "long"
}).format(new Date()).toUpperCase();

document.querySelectorAll(".nav-item").forEach((button) => {
  button.addEventListener("click", () => switchSection(button.dataset.section));
});

document.querySelectorAll("[data-go-section]").forEach((button) => {
  button.addEventListener("click", () => switchSection(button.dataset.goSection));
});

document.querySelectorAll("[data-close-modal]").forEach((button) => {
  button.addEventListener("click", () => closeModal(button.dataset.closeModal));
});

document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) closeModal(backdrop.id);
  });
});

document.querySelector("#mobileMenu").addEventListener("click", () => {
  document.querySelector(".sidebar").classList.toggle("open");
});

document.querySelector("#loginForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const username = document.querySelector("#loginUsername").value.trim();
  const password = document.querySelector("#loginPassword").value;
  const error = document.querySelector("#loginError");

  if (!username || !password) {
    error.textContent = "Completa el usuario y la contraseña.";
    return;
  }
  if (username !== DEMO_USER || password !== DEMO_PASSWORD) {
    error.textContent = "Usuario o contraseña incorrectos.";
    return;
  }

  error.textContent = "";
  setAuthenticated(true);
  renderAll();
});

document.querySelector("#logoutButton").addEventListener("click", () => {
  document.querySelector("#loginForm").reset();
  document.querySelector("#loginError").textContent = "";
  setAuthenticated(false);
});

document.querySelector("#newAppointmentButton").addEventListener("click", prepareNewAppointment);
document.querySelector("#sideNewAppointment").addEventListener("click", prepareNewAppointment);
document.querySelector("#publicTicketButton").addEventListener("click", prepareTicketRequest);
document.querySelector("#openPublicTicketFromTickets").addEventListener("click", prepareTicketRequest);
document.querySelector("#customerPreviewButton").addEventListener("click", prepareTicketRequest);
document.querySelector("#previousDay").addEventListener("click", () => {
  selectedDate = addDays(selectedDate, -1);
  renderAppointments();
});
document.querySelector("#nextDay").addEventListener("click", () => {
  selectedDate = addDays(selectedDate, 1);
  renderAppointments();
});
document.querySelector("#barberFilter").addEventListener("change", renderAppointments);
document.querySelector("#statusFilter").addEventListener("change", renderAppointments);
document.querySelector("#clientSearch").addEventListener("input", (event) => renderClients(event.target.value));
document.querySelector("#inventorySearch").addEventListener("input", (event) => renderInventory(event.target.value));
document.querySelector("#globalSearch").addEventListener("input", (event) => {
  switchSection("clients");
  document.querySelector("#clientSearch").value = event.target.value;
  renderClients(event.target.value);
});

document.querySelector("#appointmentForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const id = Number(document.querySelector("#appointmentId").value);
  const appointment = {
    id: id || Date.now(),
    client: document.querySelector("#appointmentClient").value.trim(),
    phone: document.querySelector("#appointmentPhone").value.trim(),
    barber: document.querySelector("#appointmentBarber").value,
    date: document.querySelector("#appointmentDate").value,
    time: document.querySelector("#appointmentTime").value,
    service: document.querySelector("#appointmentService").value,
    status: id
      ? state.appointments.find((item) => item.id === id).status
      : "confirmed",
    notes: document.querySelector("#appointmentNotes").value.trim()
  };

  if (id) {
    const index = state.appointments.findIndex((item) => item.id === id);
    state.appointments[index] = appointment;
  } else {
    state.appointments.push(appointment);
  }

  selectedDate = new Date(`${appointment.date}T00:00:00`);
  saveState();
  closeModal("appointmentModal");
  switchSection("appointments");
  renderAll();
  showToast(id ? "Cita actualizada" : "Cita creada correctamente");
});

document.querySelector("#ticketForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const ticket = {
    id: Date.now(),
    code: nextTicketCode(),
    client: document.querySelector("#ticketClient").value.trim(),
    phone: document.querySelector("#ticketPhone").value.trim(),
    service: document.querySelector("#ticketService").value,
    preferredDate: document.querySelector("#ticketDate").value,
    preferredTime: document.querySelector("#ticketTime").value,
    notes: document.querySelector("#ticketNotes").value.trim(),
    status: "pending",
    createdAt: new Date().toISOString()
  };

  state.tickets.unshift(ticket);
  saveState();
  closeModal("ticketModal");
  switchSection("tickets");
  renderAll();
  showToast(`Ticket ${ticket.code} creado. Queda pendiente de confirmacion.`);
});

document.querySelector("#saleForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const id = Number(document.querySelector("#saleProductId").value);
  const quantity = Number(document.querySelector("#saleQuantity").value);
  const product = state.products.find((item) => item.id === id);
  if (!product || quantity < 1 || quantity > product.stock) {
    showToast("Revisa la cantidad disponible");
    return;
  }
  product.stock -= quantity;
  saveState();
  closeModal("saleModal");
  renderAll();
  showToast(`Salida registrada: ${quantity} unidad${quantity > 1 ? "es" : ""}`);
});

document.querySelector("#newProductButton").addEventListener("click", () => {
  document.querySelector("#productForm").reset();
  document.querySelector("#productMinimum").value = 5;
  openModal("productModal");
});

document.querySelector("#productForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const colors = ["#526aee", "#f0a12f", "#46a98a", "#d95778", "#7f5ac7"];
  state.products.push({
    id: Date.now(),
    name: document.querySelector("#productName").value.trim(),
    flavor: document.querySelector("#productFlavor").value.trim(),
    price: Number(document.querySelector("#productPrice").value),
    stock: Number(document.querySelector("#productStock").value),
    minimum: Number(document.querySelector("#productMinimum").value),
    color: colors[state.products.length % colors.length]
  });
  saveState();
  closeModal("productModal");
  renderAll();
  showToast("Producto agregado al inventario");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    document.querySelectorAll(".modal-backdrop.open").forEach((modal) => closeModal(modal.id));
  }
});

setAuthenticated(sessionStorage.getItem(AUTH_KEY) === "true");
renderAll();
