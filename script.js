"use strict";

/* ============================================================
   DATA LAYER
   ============================================================ */
const ROASTS = [
  { name: "Ethiopia Yirgacheffe", hex: "#C97B3D" },
  { name: "Sumatra Dark Roast", hex: "#C45B4F" },
  { name: "Colombia Supremo", hex: "#7A9B7E" },
  { name: "House Blend", hex: "#D9A441" },
  { name: "Decaf Honduras", hex: "#8B7765" },
];

const FIRST_NAMES = [
  "Maya",
  "Liam",
  "Zara",
  "Omar",
  "Nadia",
  "Ethan",
  "Priya",
  "Hassan",
  "Lily",
  "Noah",
  "Aisha",
  "Daniel",
  "Sana",
  "Jack",
  "Farah",
  "Bilal",
  "Hira",
  "Tom",
  "Mariam",
  "Yusuf",
];
const LAST_NAMES = [
  "Khan",
  "Bennett",
  "Ahmed",
  "Cole",
  "Iqbal",
  "Park",
  "Reyes",
  "Malik",
  "Foster",
  "Siddiqui",
  "Hayes",
  "Raza",
  "Stone",
  "Qureshi",
];
const STATUSES = ["Fulfilled", "Processing", "Delayed"];

function seededRandom(seed) {
  let s = seed;
  return function () {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}
const rng = seededRandom(42);

function randomName() {
  const f = FIRST_NAMES[Math.floor(rng() * FIRST_NAMES.length)];
  const l = LAST_NAMES[Math.floor(rng() * LAST_NAMES.length)];
  return `${f} ${l}`;
}

function generateOrders(count) {
  const orders = [];
  const now = new Date("2026-06-20");
  for (let i = 0; i < count; i++) {
    const daysAgo = Math.floor(rng() * 90);
    const date = new Date(now);
    date.setDate(date.getDate() - daysAgo);
    const roast = ROASTS[Math.floor(rng() * ROASTS.length)];
    const roll = Math.floor(rng() * 100);
    const status =
      roll < 65 ? "Fulfilled" : roll < 85 ? "Processing" : "Delayed";
    orders.push({
      id: `NW-${(2200 + i).toString()}`,
      customer: randomName(),
      item: roast.name,
      total: Math.round((18 + rng() * 140) * 100) / 100,
      status,
      date,
      daysAgo,
    });
  }
  return orders.sort((a, b) => a.daysAgo - b.daysAgo);
}

const ALL_ORDERS = generateOrders(140);

const INVENTORY = [
  {
    name: "Ethiopia Yirgacheffe (green)",
    category: "Beans",
    pct: 14,
    unit: "kg",
    qty: 28,
  },
  {
    name: "Sumatra Dark Roast beans",
    category: "Beans",
    pct: 22,
    unit: "kg",
    qty: 44,
  },
  {
    name: "Colombia Supremo (green)",
    category: "Beans",
    pct: 58,
    unit: "kg",
    qty: 116,
  },
  {
    name: "House Blend (roasted)",
    category: "Beans",
    pct: 76,
    unit: "kg",
    qty: 152,
  },
  {
    name: "Decaf Honduras (green)",
    category: "Beans",
    pct: 45,
    unit: "kg",
    qty: 90,
  },
  {
    name: "Burlap shipping bags",
    category: "Packaging",
    pct: 31,
    unit: "units",
    qty: 310,
  },
  {
    name: "12oz craft bags",
    category: "Packaging",
    pct: 68,
    unit: "units",
    qty: 1360,
  },
  {
    name: "House Blend label rolls",
    category: "Packaging",
    pct: 76,
    unit: "rolls",
    qty: 38,
  },
  {
    name: "Shipping boxes (small)",
    category: "Packaging",
    pct: 19,
    unit: "units",
    qty: 95,
  },
  {
    name: "Cupping spoons",
    category: "Supplies",
    pct: 84,
    unit: "units",
    qty: 168,
  },
  {
    name: "Roast log sheets",
    category: "Supplies",
    pct: 52,
    unit: "sheets",
    qty: 260,
  },
  {
    name: "Filter papers",
    category: "Supplies",
    pct: 9,
    unit: "boxes",
    qty: 9,
  },
];

/* ============================================================
   USER / SESSION STATE (persisted)
   ============================================================ */
const DEFAULT_USER = {
  name: "Syed Inshal Abbas",
  role: "Ops Manager",
  email: "inshal@northwindroastery.com",
};

function loadUser() {
  try {
    const saved = localStorage.getItem("nw-user");
    return saved
      ? { ...DEFAULT_USER, ...JSON.parse(saved) }
      : { ...DEFAULT_USER };
  } catch {
    return { ...DEFAULT_USER };
  }
}
function saveUser(user) {
  localStorage.setItem("nw-user", JSON.stringify(user));
}

const ACTIVITY_LOG_KEY = "nw-activity";
function loadActivity() {
  try {
    const saved = localStorage.getItem(ACTIVITY_LOG_KEY);
    return saved ? JSON.parse(saved) : defaultActivity();
  } catch {
    return defaultActivity();
  }
}
function defaultActivity() {
  return [
    { text: "Exported the 30-day revenue report", time: "2 days ago" },
    {
      text: "Marked order <strong>NW-2287</strong> as Fulfilled",
      time: "3 days ago",
    },
    { text: "Updated stock count for Filter papers", time: "5 days ago" },
    { text: "Signed in from a new device", time: "1 week ago" },
  ];
}
function logActivity(text) {
  const log = loadActivity();
  log.unshift({ text, time: "Just now" });
  localStorage.setItem(ACTIVITY_LOG_KEY, JSON.stringify(log.slice(0, 12)));
}

/* ============================================================
   GLOBAL APP STATE
   ============================================================ */
const state = {
  view: "overview",
  range: 7,
  user: loadUser(),

  // overview table
  statusFilter: "all",
  search: "",
  sortKey: "date",
  sortDir: "desc",
  page: 1,
  pageSize: 6,

  // orders view table
  ordersSearch: "",
  ordersStatusFilter: "all",
  ordersSortKey: "date",
  ordersSortDir: "desc",
  ordersPage: 1,
  ordersPageSize: 8,

  // inventory
  inventoryCategory: "all",
  inventoryData: INVENTORY.map((i) => ({ ...i })),

  // customers
  customerSearch: "",

  // reports
  periodA: 30,
  periodB: 7,
};

/* ============================================================
   HELPERS
   ============================================================ */
function fmtMoney(n) {
  return (
    "$" +
    n.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}
function fmtDate(d) {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
function fmtDateLong(d) {
  return d.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}
function initials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
function avatarHue(name) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
  return `hsl(${h}, 45%, 62%)`;
}
function ordersInRange(range = state.range) {
  return ALL_ORDERS.filter((o) => o.daysAgo < range);
}
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

let toastTimer;
function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

/* ============================================================
   ROUTER
   ============================================================ */
const VALID_VIEWS = [
  "overview",
  "orders",
  "inventory",
  "customers",
  "reports",
  "settings",
  "profile",
];

function navigateTo(view, { skipHash = false } = {}) {
  if (!VALID_VIEWS.includes(view)) view = "overview";
  state.view = view;

  document
    .querySelectorAll(".view")
    .forEach((v) => v.classList.remove("active"));
  document.getElementById(`view-${view}`).classList.add("active");

  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.view === view);
  });

  if (!skipHash) {
    history.pushState(null, "", `#${view}`);
  }

  closeSidebar();
  closeProfileMenu();
  window.scrollTo({ top: 0, behavior: "smooth" });

  renderView(view);
}

function renderView(view) {
  switch (view) {
    case "overview":
      renderOverview();
      break;
    case "orders":
      renderOrdersView();
      break;
    case "inventory":
      renderInventoryView();
      break;
    case "customers":
      renderCustomersView();
      break;
    case "reports":
      renderReportsView();
      break;
    case "settings":
      renderSettingsView();
      break;
    case "profile":
      renderProfileView();
      break;
  }
}

/* ============================================================
   SIDEBAR (mobile) — FIXED: was missing class toggle wiring
   ============================================================ */
function openSidebar() {
  document.getElementById("sidebar").classList.add("open");
  document.getElementById("scrim").classList.add("show");
}
function closeSidebar() {
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("scrim").classList.remove("show");
}

/* ============================================================
   PROFILE DROPDOWN
   ============================================================ */
function toggleProfileMenu() {
  const wrap = document.getElementById("profileBtn").closest(".profile-wrap");
  const isOpen = wrap.classList.toggle("open");
  document
    .getElementById("profileBtn")
    .setAttribute("aria-expanded", String(isOpen));
}
function closeProfileMenu() {
  document.querySelector(".profile-wrap")?.classList.remove("open");
  document.getElementById("profileBtn")?.setAttribute("aria-expanded", "false");
}

/* ============================================================
   USER / TOPBAR SYNC
   ============================================================ */
function applyUserToUI() {
  const u = state.user;
  const first = u.name.split(" ")[0] || u.name;

  document.getElementById("topName").textContent = u.name;
  document.getElementById("topRole").textContent = u.role;
  document.getElementById("topAvatar").textContent = initials(u.name);

  document.getElementById("greeting").textContent = `Good morning, ${first}`;

  document.getElementById("profileHeroName").textContent = u.name;
  document.getElementById("profileHeroRole").textContent =
    `${u.role} · Northwind Roastery`;
  document.getElementById("profileHeroEmail").textContent = u.email;
  document.getElementById("profileHeroAvatar").textContent = initials(u.name);

  document.getElementById("settingName").value = u.name;
  document.getElementById("settingRole").value = u.role;
  document.getElementById("settingEmail").value = u.email;
  document.getElementById("settingsAvatarPreview").textContent = initials(
    u.name,
  );
}

/* ============================================================
   KPI CARD BUILDER (shared)
   ============================================================ */
const KPI_ICONS = {
  revenue: '<path d="M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>',
  orders: '<path d="M3 3h18v4H3V3zm2 6h14l-1.5 11H6.5L5 9z"/>',
  customers:
    '<path d="M17 20v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 10a4 4 0 100-8 4 4 0 000 8z"/>',
  aov: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
  stock: '<path d="M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8"/>',
  alert:
    '<path d="M12 9v4M12 17h.01M10.3 3.9L2.8 17a2 2 0 001.7 3h15a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"/>',
  value: '<path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>',
};

function kpiCardHtml(k) {
  const up = k.delta === undefined ? null : k.delta >= 0;
  const arrow =
    up === null
      ? ""
      : up
        ? '<path d="M12 19V5M5 12l7-7 7 7"/>'
        : '<path d="M12 5v14M19 12l-7 7-7-7"/>';
  const footer =
    k.delta === undefined
      ? `<span class="vs">${k.subtext || ""}</span>`
      : `<span class="kpi-delta ${up ? "up" : "down"}"><svg viewBox="0 0 24 24">${arrow}</svg>${Math.abs(k.delta).toFixed(1)}%</span><span class="vs">vs previous period</span>`;

  return `
    <div class="kpi-card" style="--kpi-tint:${k.tint};--kpi-color:${k.color}">
      <div class="kpi-card-head">
        <span class="kpi-label">${k.label}</span>
        <span class="kpi-icon"><svg viewBox="0 0 24 24">${KPI_ICONS[k.icon]}</svg></span>
      </div>
      <div class="kpi-value">${k.value}</div>
      <div class="kpi-foot">${footer}</div>
    </div>`;
}

/* ============================================================
   VIEW: OVERVIEW
   ============================================================ */
function computeKpis() {
  const orders = ordersInRange();
  const revenue = orders.reduce((s, o) => s + o.total, 0);
  const count = orders.length;
  const aov = count ? revenue / count : 0;
  const uniqueCustomers = new Set(orders.map((o) => o.customer)).size;

  const deltas = {
    revenue: state.range === 7 ? 8.2 : state.range === 30 ? 4.6 : 12.1,
    orders: state.range === 7 ? 5.4 : state.range === 30 ? -2.1 : 9.8,
    customers: state.range === 7 ? 3.1 : state.range === 30 ? 6.7 : 15.4,
    aov: state.range === 7 ? -1.3 : state.range === 30 ? 2.2 : 3.9,
  };

  return [
    {
      icon: "revenue",
      label: "Total Revenue",
      value: fmtMoney(revenue),
      delta: deltas.revenue,
      tint: "var(--caramel-soft)",
      color: "var(--caramel)",
    },
    {
      icon: "orders",
      label: "Orders Placed",
      value: count.toLocaleString(),
      delta: deltas.orders,
      tint: "var(--sage-soft)",
      color: "var(--sage)",
    },
    {
      icon: "customers",
      label: "Unique Customers",
      value: uniqueCustomers.toLocaleString(),
      delta: deltas.customers,
      tint: "var(--rust-soft)",
      color: "var(--rust)",
    },
    {
      icon: "aov",
      label: "Avg. Order Value",
      value: fmtMoney(aov),
      delta: deltas.aov,
      tint: "#D9A44126",
      color: "var(--amber)",
    },
  ];
}

function renderKpis() {
  document.getElementById("kpiRow").innerHTML = computeKpis()
    .map(kpiCardHtml)
    .join("");
}

function renderLineChart() {
  const svg = document.getElementById("lineChart");
  const tooltip = document.getElementById("chartTooltip");
  const W = 640,
    H = 260,
    PAD = 28;

  const days = [];
  for (let i = state.range - 1; i >= 0; i--) {
    const dayOrders = ALL_ORDERS.filter((o) => o.daysAgo === i);
    days.push({
      i,
      revenue: dayOrders.reduce((s, o) => s + o.total, 0),
      orders: dayOrders.length,
    });
  }

  const maxRev = Math.max(...days.map((d) => d.revenue), 50);
  const stepX = (W - PAD * 2) / (days.length - 1 || 1);
  const xOf = (idx) => PAD + idx * stepX;
  const yOfRev = (v) => H - PAD - (v / maxRev) * (H - PAD * 2);
  const maxOrd = Math.max(...days.map((d) => d.orders), 4);
  const yOfOrd = (v) => H - PAD - (v / maxOrd) * (H - PAD * 2);

  const revPoints = days.map((d, idx) => [xOf(idx), yOfRev(d.revenue)]);
  const ordPoints = days.map((d, idx) => [xOf(idx), yOfOrd(d.orders)]);

  function smoothPath(points) {
    if (points.length < 2) return "";
    let d = `M ${points[0][0]},${points[0][1]}`;
    for (let i = 0; i < points.length - 1; i++) {
      const [x0, y0] = points[i];
      const [x1, y1] = points[i + 1];
      const mx = (x0 + x1) / 2;
      d += ` C ${mx},${y0} ${mx},${y1} ${x1},${y1}`;
    }
    return d;
  }

  const revPath = smoothPath(revPoints);
  const ordPath = smoothPath(ordPoints);
  const areaPath =
    revPath + ` L ${xOf(days.length - 1)},${H - PAD} L ${xOf(0)},${H - PAD} Z`;

  let gridLines = "";
  for (let g = 0; g <= 3; g++) {
    const y = PAD + (g / 3) * (H - PAD * 2);
    gridLines += `<line x1="${PAD}" y1="${y}" x2="${W - PAD}" y2="${y}" stroke="var(--border)" stroke-width="1" stroke-dasharray="3 5"/>`;
  }

  const labelEvery = Math.ceil(days.length / 6);
  let xLabels = "";
  days.forEach((d, idx) => {
    if (idx % labelEvery === 0 || idx === days.length - 1) {
      const date = new Date("2026-06-20");
      date.setDate(date.getDate() - d.i);
      xLabels += `<text x="${xOf(idx)}" y="${H - 6}" font-size="9.5" fill="var(--text-faint)" text-anchor="middle" font-family="Inter">${fmtDate(date)}</text>`;
    }
  });

  let hitTargets = "";
  days.forEach((d, idx) => {
    hitTargets += `<rect class="hit" data-idx="${idx}" x="${xOf(idx) - stepX / 2}" y="0" width="${stepX}" height="${H}" fill="transparent" style="cursor:crosshair"/>`;
  });

  svg.innerHTML = `
    <defs>
      <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#C97B3D" stop-opacity="0.32"/>
        <stop offset="100%" stop-color="#C97B3D" stop-opacity="0"/>
      </linearGradient>
    </defs>
    ${gridLines}
    <path d="${areaPath}" fill="url(#revFill)" stroke="none"/>
    <path d="${revPath}" fill="none" stroke="#C97B3D" stroke-width="2.5"/>
    <path d="${ordPath}" fill="none" stroke="#7A9B7E" stroke-width="2" stroke-dasharray="4 4"/>
    ${xLabels}
    <g id="hoverDot" style="opacity:0"><circle r="5" fill="#C97B3D" stroke="var(--panel)" stroke-width="2"/></g>
    ${hitTargets}
  `;

  const hoverDot = svg.querySelector("#hoverDot");
  svg.querySelectorAll(".hit").forEach((rect) => {
    rect.addEventListener("mousemove", () => {
      const idx = +rect.dataset.idx;
      const d = days[idx];
      const [px, py] = revPoints[idx];
      hoverDot.setAttribute("transform", `translate(${px},${py})`);
      hoverDot.style.opacity = "1";

      const date = new Date("2026-06-20");
      date.setDate(date.getDate() - d.i);
      tooltip.innerHTML = `<strong>${fmtMoney(d.revenue)}</strong> · ${d.orders} orders<br><span style="color:var(--text-faint)">${fmtDate(date)}</span>`;
      tooltip.style.opacity = "1";

      const svgRect = svg.getBoundingClientRect();
      tooltip.style.left = px * (svgRect.width / W) + "px";
      tooltip.style.top = py * (svgRect.height / H) + "px";
    });
    rect.addEventListener("mouseleave", () => {
      hoverDot.style.opacity = "0";
      tooltip.style.opacity = "0";
    });
  });

  document.getElementById("rangeLabel").textContent =
    state.range === 7
      ? "last 7 days"
      : state.range === 30
        ? "last 30 days"
        : "last 90 days";
}

function renderDonut() {
  const svg = document.getElementById("donutChart");
  const legend = document.getElementById("donutLegend");
  const orders = ordersInRange();

  const totals = ROASTS.map((r) => ({
    ...r,
    total: orders
      .filter((o) => o.item === r.name)
      .reduce((s, o) => s + o.total, 0),
  }));
  const grand = totals.reduce((s, r) => s + r.total, 0) || 1;

  const cx = 100,
    cy = 100,
    rOuter = 80,
    rInner = 52;
  let angle = -90;
  let paths = "";

  totals.forEach((r) => {
    const frac = r.total / grand;
    const sweep = frac * 360;
    const start = angle;
    const end = angle + sweep;
    angle = end;
    if (frac <= 0) return;

    const toRad = (a) => (a * Math.PI) / 180;
    const x1 = cx + rOuter * Math.cos(toRad(start));
    const y1 = cy + rOuter * Math.sin(toRad(start));
    const x2 = cx + rOuter * Math.cos(toRad(end));
    const y2 = cy + rOuter * Math.sin(toRad(end));
    const x3 = cx + rInner * Math.cos(toRad(end));
    const y3 = cy + rInner * Math.sin(toRad(end));
    const x4 = cx + rInner * Math.cos(toRad(start));
    const y4 = cy + rInner * Math.sin(toRad(start));
    const largeArc = sweep > 180 ? 1 : 0;

    const d = `M ${x1},${y1} A ${rOuter},${rOuter} 0 ${largeArc} 1 ${x2},${y2} L ${x3},${y3} A ${rInner},${rInner} 0 ${largeArc} 0 ${x4},${y4} Z`;
    paths += `<path d="${d}" fill="${r.hex}" stroke="var(--panel)" stroke-width="2"><title>${r.name}: ${(frac * 100).toFixed(1)}%</title></path>`;
  });

  svg.innerHTML =
    paths +
    `<text x="100" y="96" text-anchor="middle" font-family="Fraunces" font-size="22" font-weight="600" fill="var(--text)">${orders.length}</text>
    <text x="100" y="114" text-anchor="middle" font-family="Inter" font-size="10" fill="var(--text-faint)">orders</text>`;

  legend.innerHTML = totals
    .filter((r) => r.total > 0)
    .sort((a, b) => b.total - a.total)
    .map(
      (r) => `
      <li><i style="background:${r.hex}"></i><span class="name">${r.name}</span><span class="pct">${((r.total / grand) * 100).toFixed(0)}%</span></li>`,
    )
    .join("");
}

function getOverviewOrders() {
  let list = ordersInRange();
  if (state.statusFilter !== "all")
    list = list.filter((o) => o.status === state.statusFilter);
  if (state.search.trim()) {
    const q = state.search.trim().toLowerCase();
    list = list.filter(
      (o) =>
        o.id.toLowerCase().includes(q) ||
        o.customer.toLowerCase().includes(q) ||
        o.item.toLowerCase().includes(q),
    );
  }
  return sortOrders(list, state.sortKey, state.sortDir);
}

function sortOrders(list, key, dir) {
  const d = dir === "asc" ? 1 : -1;
  return [...list].sort((a, b) => {
    if (key === "date") return (a.daysAgo - b.daysAgo) * -d;
    let av = a[key],
      bv = b[key];
    if (typeof av === "string") {
      av = av.toLowerCase();
      bv = bv.toLowerCase();
    }
    if (av < bv) return -1 * d;
    if (av > bv) return 1 * d;
    return 0;
  });
}

function orderRowHtml(o, { withAction = false } = {}) {
  return `
    <tr data-order-id="${o.id}" class="${withAction ? "clickable-row" : ""}">
      <td class="order-id">${o.id}</td>
      <td><div class="cust-cell"><span class="cust-avatar" style="background:${avatarHue(o.customer)}">${initials(o.customer)}</span>${o.customer}</div></td>
      <td>${o.item}</td>
      <td class="total-cell">${fmtMoney(o.total)}</td>
      <td><span class="badge ${o.status.toLowerCase()}">${o.status}</span></td>
      <td class="date-cell">${fmtDate(o.date)}</td>
      ${withAction ? `<td><button class="row-action" data-order-id="${o.id}">View</button></td>` : ""}
    </tr>`;
}

function renderTable() {
  const tbody = document.getElementById("ordersBody");
  const list = getOverviewOrders();
  document.getElementById("orderCount").textContent = list.length;

  const totalPages = Math.max(1, Math.ceil(list.length / state.pageSize));
  if (state.page > totalPages) state.page = totalPages;
  const startIdx = (state.page - 1) * state.pageSize;
  const pageItems = list.slice(startIdx, startIdx + state.pageSize);

  tbody.innerHTML = pageItems.length
    ? pageItems.map((o) => orderRowHtml(o)).join("")
    : `<tr class="empty-row"><td colspan="6">No orders match your filters. Try a different search or status.</td></tr>`;

  renderPagination(
    "pagination",
    totalPages,
    list.length,
    state.page,
    state.pageSize,
    (p) => {
      state.page = p;
      renderTable();
    },
  );
  updateSortIndicators("#ordersTable", state.sortKey, state.sortDir);
}

function renderPagination(
  elId,
  totalPages,
  totalItems,
  currentPage,
  pageSize,
  onPage,
) {
  const el = document.getElementById(elId);
  if (totalItems === 0) {
    el.innerHTML = "";
    return;
  }

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  let btns = `<button class="pg-prev" ${currentPage === 1 ? "disabled" : ""} aria-label="Previous page">‹</button>`;
  for (let p = 1; p <= totalPages; p++) {
    if (
      totalPages > 7 &&
      Math.abs(p - currentPage) > 2 &&
      p !== 1 &&
      p !== totalPages
    ) {
      if (p === 2 || p === totalPages - 1)
        btns += `<span style="padding:0 4px">…</span>`;
      continue;
    }
    btns += `<button class="pg-num ${p === currentPage ? "active" : ""}" data-page="${p}">${p}</button>`;
  }
  btns += `<button class="pg-next" ${currentPage === totalPages ? "disabled" : ""} aria-label="Next page">›</button>`;

  el.innerHTML = `<span>Showing ${startItem}–${endItem} of ${totalItems}</span><div class="pg-btns">${btns}</div>`;

  el.querySelector(".pg-prev")?.addEventListener("click", () =>
    onPage(currentPage - 1),
  );
  el.querySelector(".pg-next")?.addEventListener("click", () =>
    onPage(currentPage + 1),
  );
  el.querySelectorAll(".pg-num").forEach((b) =>
    b.addEventListener("click", () => onPage(+b.dataset.page)),
  );
}

function updateSortIndicators(tableSel, key, dir) {
  document.querySelectorAll(`${tableSel} th[data-sort]`).forEach((th) => {
    th.classList.toggle("sorted", th.dataset.sort === key);
    th.classList.toggle("asc", th.dataset.sort === key && dir === "asc");
  });
}

function renderStock() {
  const list = document.getElementById("stockList");
  const lowest = [...state.inventoryData]
    .sort((a, b) => a.pct - b.pct)
    .slice(0, 5);
  list.innerHTML = lowest
    .map((s) => {
      const cls = s.pct < 25 ? "low" : s.pct < 60 ? "mid" : "ok";
      return `
      <li class="stock-item">
        <div class="stock-item-top"><strong>${s.name}</strong><span class="stock-pct">${s.pct}%</span></div>
        <div class="stock-bar"><div class="stock-bar-fill ${cls}" style="width:${s.pct}%"></div></div>
      </li>`;
    })
    .join("");
}

function renderOverview() {
  renderKpis();
  renderLineChart();
  renderDonut();
  renderTable();
  renderStock();
}

/* ============================================================
   VIEW: ORDERS
   ============================================================ */
function getOrdersViewList() {
  let list = [...ALL_ORDERS];
  if (state.ordersStatusFilter !== "all")
    list = list.filter((o) => o.status === state.ordersStatusFilter);
  if (state.ordersSearch.trim()) {
    const q = state.ordersSearch.trim().toLowerCase();
    list = list.filter(
      (o) =>
        o.id.toLowerCase().includes(q) ||
        o.customer.toLowerCase().includes(q) ||
        o.item.toLowerCase().includes(q),
    );
  }
  return sortOrders(list, state.ordersSortKey, state.ordersSortDir);
}

function renderOrdersKpis() {
  const fulfilled = ALL_ORDERS.filter((o) => o.status === "Fulfilled").length;
  const processing = ALL_ORDERS.filter((o) => o.status === "Processing").length;
  const delayed = ALL_ORDERS.filter((o) => o.status === "Delayed").length;

  document.getElementById("ordersKpiRow").innerHTML = [
    {
      icon: "orders",
      label: "Total Orders",
      value: ALL_ORDERS.length.toLocaleString(),
      subtext: "all time",
      tint: "var(--caramel-soft)",
      color: "var(--caramel)",
    },
    {
      icon: "stock",
      label: "Fulfilled",
      value: fulfilled.toLocaleString(),
      subtext: `${((fulfilled / ALL_ORDERS.length) * 100).toFixed(0)}% of all orders`,
      tint: "var(--sage-soft)",
      color: "var(--sage)",
    },
    {
      icon: "alert",
      label: "Needs Attention",
      value: (processing + delayed).toLocaleString(),
      subtext: `${delayed} delayed, ${processing} processing`,
      tint: "var(--rust-soft)",
      color: "var(--rust)",
    },
  ]
    .map(kpiCardHtml)
    .join("");
}

function renderOrdersTable() {
  const tbody = document.getElementById("ordersFullBody");
  const list = getOrdersViewList();
  document.getElementById("ordersFullCount").textContent = list.length;

  const totalPages = Math.max(1, Math.ceil(list.length / state.ordersPageSize));
  if (state.ordersPage > totalPages) state.ordersPage = totalPages;
  const startIdx = (state.ordersPage - 1) * state.ordersPageSize;
  const pageItems = list.slice(startIdx, startIdx + state.ordersPageSize);

  tbody.innerHTML = pageItems.length
    ? pageItems.map((o) => orderRowHtml(o, { withAction: true })).join("")
    : `<tr class="empty-row"><td colspan="7">No orders match your filters.</td></tr>`;

  renderPagination(
    "ordersFullPagination",
    totalPages,
    list.length,
    state.ordersPage,
    state.ordersPageSize,
    (p) => {
      state.ordersPage = p;
      renderOrdersTable();
    },
  );
  updateSortIndicators(
    "#ordersFullTable",
    state.ordersSortKey,
    state.ordersSortDir,
  );

  tbody.querySelectorAll(".row-action, .clickable-row").forEach((el) => {
    el.addEventListener("click", (e) => {
      const id =
        el.dataset.orderId || el.closest("[data-order-id]")?.dataset.orderId;
      if (id) openOrderModal(id);
    });
  });
}

function renderOrdersView() {
  renderOrdersKpis();
  renderOrdersTable();
}

/* ---- Order detail modal ---- */
function openOrderModal(orderId) {
  const order = ALL_ORDERS.find((o) => o.id === orderId);
  if (!order) return;

  const body = document.getElementById("orderModalBody");
  body.innerHTML = `
    <h3 class="modal-title">${order.id}</h3>
    <p class="modal-sub">Placed ${fmtDateLong(order.date)}</p>

    <div class="modal-row"><span>Customer</span><span>${order.customer}</span></div>
    <div class="modal-row"><span>Item</span><span>${order.item}</span></div>
    <div class="modal-row"><span>Total</span><span>${fmtMoney(order.total)}</span></div>
    <div class="modal-row"><span>Status</span><span class="badge ${order.status.toLowerCase()}">${order.status}</span></div>

    <div class="modal-status-group">
      ${STATUSES.map((s) => `<button class="modal-status-btn ${s === order.status ? "active " + s.toLowerCase() : ""}" data-set-status="${s}">${s}</button>`).join("")}
    </div>
  `;

  body.querySelectorAll("[data-set-status]").forEach((btn) => {
    btn.addEventListener("click", () => {
      order.status = btn.dataset.setStatus;
      logActivity(
        `Marked order <strong>${order.id}</strong> as ${order.status}`,
      );
      showToast(`${order.id} marked as ${order.status}`);
      closeOrderModal();
      renderView(state.view);
    });
  });

  document.getElementById("orderModalBackdrop").classList.add("show");
}
function closeOrderModal() {
  document.getElementById("orderModalBackdrop").classList.remove("show");
}

/* ============================================================
   VIEW: INVENTORY
   ============================================================ */
function renderInventoryKpis() {
  const data = state.inventoryData;
  const lowCount = data.filter((i) => i.pct < 25).length;
  const avgStock = data.reduce((s, i) => s + i.pct, 0) / data.length;

  document.getElementById("inventoryKpiRow").innerHTML = [
    {
      icon: "stock",
      label: "Total SKUs",
      value: data.length.toLocaleString(),
      subtext: "tracked items",
      tint: "var(--caramel-soft)",
      color: "var(--caramel)",
    },
    {
      icon: "alert",
      label: "Low Stock",
      value: lowCount.toLocaleString(),
      subtext: "under 25% — reorder soon",
      tint: "var(--rust-soft)",
      color: "var(--rust)",
    },
    {
      icon: "value",
      label: "Avg. Stock Level",
      value: `${avgStock.toFixed(0)}%`,
      subtext: "across all categories",
      tint: "var(--sage-soft)",
      color: "var(--sage)",
    },
  ]
    .map(kpiCardHtml)
    .join("");
}

function renderInventoryGrid() {
  const grid = document.getElementById("inventoryGrid");
  let data = state.inventoryData;
  if (state.inventoryCategory !== "all")
    data = data.filter((i) => i.category === state.inventoryCategory);

  grid.innerHTML = data
    .map((item, idx) => {
      const realIdx = state.inventoryData.indexOf(item);
      const cls = item.pct < 25 ? "low" : item.pct < 60 ? "mid" : "ok";
      const badgeText =
        item.pct < 25
          ? "Reorder now"
          : item.pct < 60
            ? "Running low"
            : "In stock";
      return `
      <div class="inv-card">
        <div class="inv-card-top">
          <div>
            <div class="inv-card-name">${item.name}</div>
            <div class="inv-card-cat">${item.category}</div>
          </div>
          <span class="inv-badge ${cls}">${badgeText}</span>
        </div>
        <div class="stock-bar"><div class="stock-bar-fill ${cls}" style="width:${item.pct}%"></div></div>
        <div class="inv-card-foot">
          <span>Stock level</span>
          <strong>${item.pct}%</strong>
        </div>
        <div class="qty-stepper">
          <button data-stock-adjust="${realIdx}" data-delta="-5" aria-label="Decrease stock">−</button>
          <span>${item.qty} ${item.unit}</span>
          <button data-stock-adjust="${realIdx}" data-delta="5" aria-label="Increase stock">+</button>
        </div>
      </div>`;
    })
    .join("");

  grid.querySelectorAll("[data-stock-adjust]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const idx = +btn.dataset.stockAdjust;
      const deltaPct = +btn.dataset.delta;
      const item = state.inventoryData[idx];
      item.pct = Math.max(0, Math.min(100, item.pct + deltaPct));
      const qtyDelta =
        Math.round((item.qty / Math.max(item.pct - deltaPct, 1)) * deltaPct) ||
        (deltaPct > 0 ? 5 : -5);
      item.qty = Math.max(0, item.qty + qtyDelta);
      renderInventoryGrid();
      renderInventoryKpis();
    });
  });
}

function renderInventoryView() {
  renderInventoryKpis();
  renderInventoryGrid();
}

/* ============================================================
   VIEW: CUSTOMERS
   ============================================================ */
function buildCustomerProfiles() {
  const map = new Map();
  ALL_ORDERS.forEach((o) => {
    if (!map.has(o.customer)) {
      map.set(o.customer, { name: o.customer, orders: [], total: 0 });
    }
    const c = map.get(o.customer);
    c.orders.push(o);
    c.total += o.total;
  });
  return [...map.values()]
    .map((c) => ({
      ...c,
      orderCount: c.orders.length,
      avgOrder: c.total / c.orders.length,
      lastOrder: c.orders.reduce(
        (latest, o) => (o.daysAgo < latest.daysAgo ? o : latest),
        c.orders[0],
      ),
    }))
    .sort((a, b) => b.total - a.total);
}

function renderCustomersKpis() {
  const customers = buildCustomerProfiles();
  const totalRevenue = customers.reduce((s, c) => s + c.total, 0);
  const avgLtv = totalRevenue / customers.length;
  const repeatCustomers = customers.filter((c) => c.orderCount > 1).length;

  document.getElementById("customersKpiRow").innerHTML = [
    {
      icon: "customers",
      label: "Total Customers",
      value: customers.length.toLocaleString(),
      subtext: "all time",
      tint: "var(--caramel-soft)",
      color: "var(--caramel)",
    },
    {
      icon: "value",
      label: "Avg. Lifetime Value",
      value: fmtMoney(avgLtv),
      subtext: "per customer",
      tint: "var(--sage-soft)",
      color: "var(--sage)",
    },
    {
      icon: "orders",
      label: "Repeat Customers",
      value: repeatCustomers.toLocaleString(),
      subtext: `${((repeatCustomers / customers.length) * 100).toFixed(0)}% order more than once`,
      tint: "#D9A44126",
      color: "var(--amber)",
    },
  ]
    .map(kpiCardHtml)
    .join("");
}

function renderCustomerGrid() {
  const grid = document.getElementById("customerGrid");
  let customers = buildCustomerProfiles();
  document.getElementById("customerCount").textContent = customers.length;

  if (state.customerSearch.trim()) {
    const q = state.customerSearch.trim().toLowerCase();
    customers = customers.filter((c) => c.name.toLowerCase().includes(q));
  }

  grid.innerHTML =
    customers
      .slice(0, 30)
      .map(
        (c) => `
    <div class="cust-card">
      <div class="cust-card-top">
        <span class="cust-avatar" style="background:${avatarHue(c.name)};width:38px;height:38px;font-size:13px;">${initials(c.name)}</span>
        <div>
          <div class="cust-card-name">${c.name}</div>
          <div class="cust-card-meta">Last order ${fmtDate(c.lastOrder.date)}</div>
        </div>
      </div>
      <div class="cust-stats">
        <div class="cust-stat"><span>Orders</span><strong>${c.orderCount}</strong></div>
        <div class="cust-stat"><span>Lifetime</span><strong>${fmtMoney(c.total)}</strong></div>
        <div class="cust-stat"><span>Avg</span><strong>${fmtMoney(c.avgOrder)}</strong></div>
      </div>
    </div>`,
      )
      .join("") ||
    `<p style="color:var(--text-faint);font-size:13px;padding:20px 0;">No customers match "${escapeHtml(state.customerSearch)}".</p>`;
}

function renderCustomersView() {
  renderCustomersKpis();
  renderCustomerGrid();
}

/* ============================================================
   VIEW: REPORTS
   ============================================================ */
function periodStats(range) {
  const orders = ordersInRange(range);
  const revenue = orders.reduce((s, o) => s + o.total, 0);
  const count = orders.length;
  const aov = count ? revenue / count : 0;
  const customers = new Set(orders.map((o) => o.customer)).size;
  return { revenue, count, aov, customers };
}

function renderCompareGrid() {
  const a = periodStats(state.periodA);
  const b = periodStats(state.periodB);
  const grid = document.getElementById("compareGrid");

  const metrics = [
    {
      label: "Revenue",
      a: fmtMoney(a.revenue),
      b: fmtMoney(b.revenue),
      av: a.revenue,
      bv: b.revenue,
    },
    { label: "Orders", a: a.count, b: b.count, av: a.count, bv: b.count },
    {
      label: "Avg. Order Value",
      a: fmtMoney(a.aov),
      b: fmtMoney(b.aov),
      av: a.aov,
      bv: b.aov,
    },
    {
      label: "Customers",
      a: a.customers,
      b: b.customers,
      av: a.customers,
      bv: b.customers,
    },
  ];

  grid.innerHTML = metrics
    .map((m) => {
      const diff = m.bv === 0 ? 0 : ((m.av - m.bv) / m.bv) * 100;
      const up = diff >= 0;
      return `
      <div class="compare-card">
        <div class="compare-card-label">${m.label}</div>
        <div class="compare-card-row"><span class="tag">${state.periodA}D</span><span class="v">${m.a}</span></div>
        <div class="compare-card-row"><span class="tag">${state.periodB}D</span><span class="v">${m.b}</span></div>
        <div class="compare-delta ${up ? "up" : "down"}">
          <svg viewBox="0 0 24 24" width="12" height="12">${up ? '<path d="M12 19V5M5 12l7-7 7 7"/>' : '<path d="M12 5v14M19 12l-7 7-7-7"/>'}</svg>
          ${Math.abs(diff).toFixed(1)}% ${up ? "higher" : "lower"}
        </div>
      </div>`;
    })
    .join("");
}

function renderBarChart() {
  const svg = document.getElementById("barChart");
  const W = 560,
    H = 260,
    PAD_L = 40,
    PAD_B = 36,
    PAD_T = 16,
    PAD_R = 16;

  const totals = ROASTS.map((r) => ({
    ...r,
    total: ALL_ORDERS.filter((o) => o.item === r.name).reduce(
      (s, o) => s + o.total,
      0,
    ),
  }));
  const max = Math.max(...totals.map((t) => t.total), 100);

  const chartW = W - PAD_L - PAD_R;
  const chartH = H - PAD_T - PAD_B;
  const barWidth = (chartW / totals.length) * 0.55;
  const gap = chartW / totals.length;

  let gridLines = "";
  for (let g = 0; g <= 3; g++) {
    const y = PAD_T + (g / 3) * chartH;
    const val = max * (1 - g / 3);
    gridLines += `<line x1="${PAD_L}" y1="${y}" x2="${W - PAD_R}" y2="${y}" stroke="var(--border)" stroke-width="1" stroke-dasharray="3 5"/>`;
    gridLines += `<text x="${PAD_L - 8}" y="${y + 4}" font-size="9.5" fill="var(--text-faint)" text-anchor="end" font-family="JetBrains Mono">$${Math.round(val)}</text>`;
  }

  let bars = "";
  totals.forEach((t, idx) => {
    const barH = (t.total / max) * chartH;
    const x = PAD_L + idx * gap + (gap - barWidth) / 2;
    const y = PAD_T + chartH - barH;
    const shortName = t.name.split(" ")[0];
    bars += `
      <rect x="${x}" y="${y}" width="${barWidth}" height="${barH}" rx="6" fill="${t.hex}">
        <title>${t.name}: ${fmtMoney(t.total)}</title>
      </rect>
      <text x="${x + barWidth / 2}" y="${H - PAD_B + 16}" font-size="10" fill="var(--text-faint)" text-anchor="middle" font-family="Inter">${shortName}</text>`;
  });

  svg.innerHTML = gridLines + bars;
}

function renderStatusBreakdown() {
  const el = document.getElementById("statusBreakdown");
  const colors = {
    Fulfilled: "var(--sage)",
    Processing: "var(--caramel)",
    Delayed: "var(--rust)",
  };
  const total = ALL_ORDERS.length;

  el.innerHTML = STATUSES.map((s) => {
    const count = ALL_ORDERS.filter((o) => o.status === s).length;
    const pct = (count / total) * 100;
    return `
      <div class="status-row">
        <div class="status-row-top"><span>${s}</span><span class="count">${count} orders · ${pct.toFixed(0)}%</span></div>
        <div class="status-row-bar"><div class="status-row-fill" style="width:${pct}%;background:${colors[s]}"></div></div>
      </div>`;
  }).join("");
}

function renderReportsView() {
  renderCompareGrid();
  renderBarChart();
  renderStatusBreakdown();
}

/* ============================================================
   VIEW: SETTINGS
   ============================================================ */
function renderSettingsView() {
  // sync switches with current theme
  const isDark =
    document.documentElement.getAttribute("data-theme") !== "light";
  document.getElementById("darkModeSwitch").checked = isDark;
}

/* ============================================================
   VIEW: PROFILE
   ============================================================ */
function renderProfileKpis() {
  const customers = buildCustomerProfiles();
  const totalOrdersHandled = ALL_ORDERS.length;
  const fulfilledByMe = ALL_ORDERS.filter(
    (o) => o.status === "Fulfilled",
  ).length;

  document.getElementById("profileKpiRow").innerHTML = [
    {
      icon: "orders",
      label: "Orders Reviewed",
      value: totalOrdersHandled.toLocaleString(),
      subtext: "across all time",
      tint: "var(--caramel-soft)",
      color: "var(--caramel)",
    },
    {
      icon: "stock",
      label: "Fulfillment Rate",
      value: `${((fulfilledByMe / totalOrdersHandled) * 100).toFixed(0)}%`,
      subtext: "orders marked fulfilled",
      tint: "var(--sage-soft)",
      color: "var(--sage)",
    },
    {
      icon: "customers",
      label: "Customers Managed",
      value: customers.length.toLocaleString(),
      subtext: "unique accounts",
      tint: "#D9A44126",
      color: "var(--amber)",
    },
  ]
    .map(kpiCardHtml)
    .join("");
}

function renderActivityList() {
  const list = document.getElementById("activityList");
  const activity = loadActivity();
  list.innerHTML = activity
    .map(
      (a) => `
    <li class="activity-item">
      <span class="activity-dot"></span>
      <span class="activity-text">${a.text}</span>
      <span class="activity-time">${a.time}</span>
    </li>`,
    )
    .join("");
}

function renderProfileView() {
  renderProfileKpis();
  renderActivityList();
}

/* ============================================================
   EXPORT (CSV)
   ============================================================ */
function exportOrdersCsv(list, filename) {
  const header = "Order,Customer,Item,Total,Status,Date\n";
  const rows = list
    .map(
      (o) =>
        `${o.id},"${o.customer}","${o.item}",${o.total.toFixed(2)},${o.status},${o.date.toISOString().slice(0, 10)}`,
    )
    .join("\n");
  const blob = new Blob([header + rows], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/* ============================================================
   EVENT WIRING
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  /* ---- theme ---- */
  const savedTheme = localStorage.getItem("nw-theme");
  if (savedTheme === "light")
    document.documentElement.setAttribute("data-theme", "light");

  function applyTheme(next) {
    if (next === "light")
      document.documentElement.setAttribute("data-theme", "light");
    else document.documentElement.removeAttribute("data-theme");
    localStorage.setItem("nw-theme", next);
    renderView(state.view);
  }

  document.getElementById("themeToggle").addEventListener("click", () => {
    const current =
      document.documentElement.getAttribute("data-theme") === "light"
        ? "light"
        : "dark";
    applyTheme(current === "light" ? "dark" : "light");
  });

  document.getElementById("darkModeSwitch").addEventListener("change", (e) => {
    applyTheme(e.target.checked ? "dark" : "light");
  });

  /* ---- router: sidebar + hash links ---- */
  document.querySelectorAll("[data-view]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      navigateTo(link.dataset.view);
    });
  });
  window.addEventListener("popstate", () => {
    const view = location.hash.replace("#", "") || "overview";
    navigateTo(view, { skipHash: true });
  });

  /* ---- mobile sidebar (FIX: was unwired) ---- */
  document.getElementById("menuBtn").addEventListener("click", openSidebar);
  document.getElementById("scrim").addEventListener("click", closeSidebar);

  /* ---- profile dropdown ---- */
  document.getElementById("profileBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    toggleProfileMenu();
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".profile-wrap")) closeProfileMenu();
  });
  document
    .querySelector('[data-action="view-profile"]')
    .addEventListener("click", () => {
      navigateTo("profile");
    });
  document
    .querySelector('[data-action="sign-out"]')
    .addEventListener("click", () => {
      showToast("Signed out — this is a demo, so nothing actually changed");
      closeProfileMenu();
    });

  /* ---- date range (overview) ---- */
  document.querySelectorAll(".range-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document
        .querySelectorAll(".range-btn")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.range = +btn.dataset.range;
      state.page = 1;
      renderOverview();
    });
  });

  /* ---- overview table controls ---- */
  document.getElementById("statusFilter").addEventListener("change", (e) => {
    state.statusFilter = e.target.value;
    state.page = 1;
    renderTable();
  });
  const searchInput = document.getElementById("globalSearch");
  searchInput.addEventListener("input", (e) => {
    state.search = e.target.value;
    state.page = 1;
    renderTable();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement.tagName !== "INPUT") {
      e.preventDefault();
      searchInput.focus();
    }
    if (e.key === "Escape") {
      closeOrderModal();
      closeProfileMenu();
    }
  });
  document.querySelectorAll("#ordersTable th[data-sort]").forEach((th) => {
    th.addEventListener("click", () => {
      if (state.sortKey === th.dataset.sort)
        state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
      else {
        state.sortKey = th.dataset.sort;
        state.sortDir = "asc";
      }
      renderTable();
    });
  });

  /* ---- orders view controls ---- */
  document.getElementById("ordersSearch").addEventListener("input", (e) => {
    state.ordersSearch = e.target.value;
    state.ordersPage = 1;
    renderOrdersTable();
  });
  document
    .getElementById("ordersStatusFilter")
    .addEventListener("change", (e) => {
      state.ordersStatusFilter = e.target.value;
      state.ordersPage = 1;
      renderOrdersTable();
    });
  document.querySelectorAll("#ordersFullTable th[data-sort]").forEach((th) => {
    th.addEventListener("click", () => {
      if (state.ordersSortKey === th.dataset.sort)
        state.ordersSortDir = state.ordersSortDir === "asc" ? "desc" : "asc";
      else {
        state.ordersSortKey = th.dataset.sort;
        state.ordersSortDir = "asc";
      }
      renderOrdersTable();
    });
  });
  document.getElementById("newOrderBtn").addEventListener("click", () => {
    showToast("New order form would open here in the full build");
  });

  /* ---- order modal ---- */
  document
    .getElementById("orderModalClose")
    .addEventListener("click", closeOrderModal);
  document
    .getElementById("orderModalBackdrop")
    .addEventListener("click", (e) => {
      if (e.target.id === "orderModalBackdrop") closeOrderModal();
    });

  /* ---- inventory controls ---- */
  document
    .getElementById("inventoryCategoryFilter")
    .addEventListener("change", (e) => {
      state.inventoryCategory = e.target.value;
      renderInventoryGrid();
    });
  document.getElementById("addStockBtn").addEventListener("click", () => {
    showToast("Add-item form would open here in the full build");
  });

  /* ---- customers controls ---- */
  document.getElementById("customerSearch").addEventListener("input", (e) => {
    state.customerSearch = e.target.value;
    renderCustomerGrid();
  });

  /* ---- reports controls ---- */
  document.getElementById("periodA").addEventListener("change", (e) => {
    state.periodA = +e.target.value;
    renderCompareGrid();
  });
  document.getElementById("periodB").addEventListener("change", (e) => {
    state.periodB = +e.target.value;
    renderCompareGrid();
  });
  document.getElementById("reportExportBtn").addEventListener("click", () => {
    exportOrdersCsv(ALL_ORDERS, "northwind-all-orders.csv");
    showToast(`Exported ${ALL_ORDERS.length} orders to CSV`);
  });

  /* ---- settings form ---- */
  document.getElementById("profileForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("settingName").value.trim();
    const role = document.getElementById("settingRole").value.trim();
    const email = document.getElementById("settingEmail").value.trim();
    if (!name || !role) {
      showToast("Name and role can't be empty");
      return;
    }
    state.user = { name, role, email };
    saveUser(state.user);
    applyUserToUI();
    logActivity("Updated profile details");
    showToast("Profile saved");
  });

  document
    .getElementById("emailNotifSwitch")
    .addEventListener("change", (e) => {
      showToast(
        e.target.checked
          ? "Email notifications turned on"
          : "Email notifications turned off",
      );
    });
  document.getElementById("lowStockSwitch").addEventListener("change", (e) => {
    showToast(
      e.target.checked
        ? "Low stock alerts turned on"
        : "Low stock alerts turned off",
    );
  });
  document.getElementById("compactSwitch").addEventListener("change", (e) => {
    state.pageSize = e.target.checked ? 10 : 6;
    state.ordersPageSize = e.target.checked ? 14 : 8;
    state.page = 1;
    state.ordersPage = 1;
    showToast(
      e.target.checked
        ? "Compact tables turned on"
        : "Compact tables turned off",
    );
  });

  /* ---- overview export ---- */
  document.getElementById("exportBtn").addEventListener("click", () => {
    const list = getOverviewOrders();
    exportOrdersCsv(list, `northwind-orders-${state.range}d.csv`);
    logActivity(`Exported the ${state.range}-day revenue report`);
    showToast(`Exported ${list.length} orders to CSV`);
  });

  /* ---- notifications ---- */
  document.getElementById("notifBtn").addEventListener("click", () => {
    showToast("3 new orders need review");
    document.getElementById("notifDot").style.display = "none";
  });

  /* ---- initial render ---- */
  applyUserToUI();
  const initialView = location.hash.replace("#", "") || "overview";
  navigateTo(initialView, { skipHash: true });
  history.replaceState(null, "", `#${state.view}`);
});
