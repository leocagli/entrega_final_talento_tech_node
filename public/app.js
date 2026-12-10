// Página de la entrega: consume la API que corre en el mismo dominio.
const state = { token: null, editingId: null };

const $ = (sel) => document.querySelector(sel);
const money = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });

// ---------- Consola: muestra cada petición y su respuesta ----------
function showInConsole({ method, url, body, status, data }) {
  const statusEl = $("#console-status");
  statusEl.textContent = status ? String(status) : "sin respuesta";
  statusEl.className = "console-status " + (status >= 500 || !status ? "err" : status >= 400 ? "warn" : "ok");

  const auth = state.token && url.startsWith("/api/") && method !== "LOGIN" ? "\nAuthorization: Bearer …" : "";
  const sent = body ? "\n" + JSON.stringify(body, null, 2) : "";
  $("#console-req").textContent = `${method} ${url}${auth}${sent}`;
  $("#console-body").textContent = typeof data === "string" ? data : JSON.stringify(data, null, 2);
}

// ---------- Cliente HTTP ----------
async function api(method, url, { body, auth = true, log = true } = {}) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (auth && state.token) headers.Authorization = `Bearer ${state.token}`;

  let status = 0;
  let data;
  try {
    const res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
    status = res.status;
    const text = await res.text();
    try { data = JSON.parse(text); } catch { data = text; }
  } catch (error) {
    data = { error: "No se pudo conectar con la API", detalle: error.message };
  }

  const entry = { method, url, body, status, data };
  if (log) showInConsole(entry);
  if (status === 401 || status === 403) {
    if (auth && state.token) logout("La sesión venció. Volvé a iniciar sesión.");
  }
  return { status, ok: status >= 200 && status < 300, data, logged: entry };
}

// ---------- Estado de la API ----------
async function checkStatus() {
  const box = $("#status");
  const res = await api("GET", "/api", { auth: false, log: false });
  if (res.ok) {
    const inMemory = String(res.data.baseDeDatos).startsWith("memoria");
    box.classList.add("ok");
    $("#status-text").textContent = `API en línea · base de datos: ${inMemory ? "memoria (modo de prueba)" : "Supabase (PostgreSQL)"}`;
    if (inMemory) {
      const note = $("#db-note");
      note.hidden = false;
      note.textContent =
        "Supabase todavía no está conectado en esta publicación, así que la API usa datos de ejemplo en memoria. " +
        "Los cambios pueden reiniciarse en cualquier momento. Con Supabase conectado, los datos quedan guardados en la base de datos.";
    }
  } else {
    box.classList.add("fail");
    $("#status-text").textContent = "No se pudo conectar con la API";
  }
}

// ---------- Inicio de sesión ----------
$("#login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = new FormData(e.target);
  const button = e.target.querySelector("button");
  button.disabled = true;
  const res = await api("POST", "/auth/login", {
    auth: false,
    body: { email: form.get("email"), password: form.get("password") },
  });
  button.disabled = false;

  if (res.ok && res.data.token) {
    state.token = res.data.token;
    const box = $("#token-box");
    box.hidden = false;
    box.textContent = `Token recibido: ${state.token.slice(0, 28)}…${state.token.slice(-10)}`;
    $("#products-panel").classList.remove("locked");
    $("#form-panel").classList.remove("locked");
    await Promise.all([loadCategories(), loadProducts()]);
    // Dejamos la respuesta del inicio de sesión visible en la consola
    showInConsole({ method: "POST", url: "/auth/login", body: { email: form.get("email"), password: "••••••" }, status: res.status, data: { token: state.token } });
  }
});

function logout(message) {
  state.token = null;
  $("#token-box").hidden = false;
  $("#token-box").textContent = message;
  $("#products-panel").classList.add("locked");
  $("#form-panel").classList.add("locked");
}

$("#try-no-token").addEventListener("click", () => api("GET", "/api/products", { auth: false }));

// ---------- Productos ----------
async function loadProducts() {
  const form = new FormData($("#filter-form"));
  const params = new URLSearchParams();
  if (form.get("category")) params.set("category", form.get("category"));
  if (form.get("maxPrice")) params.set("maxPrice", form.get("maxPrice"));
  const query = params.toString();

  const res = await api("GET", "/api/products" + (query ? `?${query}` : ""));
  if (res.ok) renderProducts(res.data);
}

async function loadCategories() {
  const res = await api("GET", "/api/categories", { log: false });
  if (!res.ok) return;
  const select = $("#category-select");
  const current = select.value;
  select.innerHTML = '<option value="">Todas</option>';
  res.data.categories.forEach(({ category, totalProducts }) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = `${category} (${totalProducts})`;
    select.appendChild(option);
  });
  select.value = res.data.categories.some((c) => c.category === current) ? current : "";
}

function renderProducts(products) {
  const body = $("#products-body");
  body.innerHTML = "";
  $("#products-empty").hidden = products.length > 0;

  products.forEach((p) => {
    const row = document.createElement("tr");

    const title = document.createElement("td");
    const name = document.createElement("span");
    name.className = "title";
    name.textContent = p.title;
    const id = document.createElement("span");
    id.className = "id";
    id.textContent = p.id;
    title.append(name, id);

    const category = document.createElement("td");
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = p.category;
    category.appendChild(tag);

    const price = document.createElement("td");
    price.className = "num";
    price.textContent = money.format(p.price);

    const stock = document.createElement("td");
    stock.className = "num";
    stock.textContent = p.stock ?? 0;

    const actions = document.createElement("td");
    actions.className = "row-actions";
    const view = button("Ver", () => api("GET", `/api/products/${encodeURIComponent(p.id)}`));
    const edit = button("Editar", () => startEdit(p));
    const del = button("Borrar", () => removeProduct(p));
    del.classList.add("del");
    actions.append(view, edit, del);

    row.append(title, category, price, stock, actions);
    body.appendChild(row);
  });
}

function button(text, onClick) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = text;
  b.addEventListener("click", onClick);
  return b;
}

$("#filter-form").addEventListener("submit", (e) => {
  e.preventDefault();
  loadProducts();
});

async function removeProduct(product) {
  const res = await api("DELETE", `/api/products/${encodeURIComponent(product.id)}`);
  if (res.ok) {
    if (state.editingId === product.id) resetForm();
    await refreshAfterChange(res);
  }
}

async function refreshAfterChange(lastResponse) {
  await loadCategories(); // primero: si la categoría filtrada desaparece, el filtro vuelve a "Todas"
  await loadProducts();
  // Mostramos en la consola la respuesta de la acción, no la del listado
  showInConsole(lastResponse.logged);
}

// ---------- Crear / editar ----------
function startEdit(product) {
  state.editingId = product.id;
  const form = $("#product-form");
  form.title.value = product.title ?? "";
  form.category.value = product.category ?? "";
  form.price.value = product.price ?? "";
  form.stock.value = product.stock ?? "";
  form.description.value = product.description ?? "";
  $("#form-title").textContent = `Editar "${product.title}"`;
  $("#submit-btn").textContent = "Guardar cambios";
  $("#cancel-edit").hidden = false;
  $("#form-panel").scrollIntoView({ behavior: "smooth", block: "center" });
}

function resetForm() {
  state.editingId = null;
  $("#product-form").reset();
  $("#form-title").textContent = "Crear producto";
  $("#submit-btn").textContent = "Crear producto";
  $("#cancel-edit").hidden = true;
}

$("#cancel-edit").addEventListener("click", resetForm);

$("#product-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = new FormData(e.target);
  const body = {};
  for (const [key, value] of form.entries()) {
    if (value === "") continue;
    body[key] = key === "price" || key === "stock" ? Number(value) : value;
  }

  const editing = Boolean(state.editingId);
  const res = editing
    ? await api("PUT", `/api/products/${encodeURIComponent(state.editingId)}`, { body })
    : await api("POST", "/api/products/create", { body });

  if (res.ok) {
    resetForm();
    await refreshAfterChange(res);
  }
});

checkStatus();
