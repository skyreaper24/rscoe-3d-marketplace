// =========================================================
// RSCOE COLLEGE MARKETPLACE 3D — APPLICATION CONTROLLER
// Real-Time Supabase PostgreSQL + Auth + Atomic Buy/Sell RPC
// (with seamless multi-tab Local Mode fallback), 3D Orbital
// Product Stage, Hardware DetentKnob, Filters, Ticket Modal,
// Post Item Modal, and Live Orders & Activity Drawer.
// =========================================================

import { mountAppShell } from './template.js';
import { MarketplaceDB } from './db.js';
import { attachFluidImages } from './fluid-image.js';
import { initScrollZoomReveal } from './scroll-reveal.js';
import { WebGLLiquidGlassCursor } from './glass-cursor.js';

const STORAGE_KEY = 'rscoe_marketplace_state_v2';
const db = new MarketplaceDB();

const CATEGORIES = [
  'All',
  'Books & Notes',
  'Electronics',
  'Stationery & Drawing',
  'Calculators',
  'Lab Gear',
  'Hostel & Study',
];

const PRESET_PHOTOS = [
  { id: 'preset-1', label: 'Books & Notes', src: 'assets/item_1.jpg' },
  { id: 'preset-2', label: 'Calculator', src: 'assets/item_2.jpg' },
  { id: 'preset-3', label: 'Mini Drafter', src: 'assets/item_3.jpg' },
  { id: 'preset-4', label: 'Arduino Kit', src: 'assets/item_4.jpg' },
  { id: 'preset-5', label: 'Lab Apron', src: 'assets/item_5.jpg' },
  { id: 'preset-6', label: 'Study Setup', src: 'assets/item_6.jpg' },
];

const DEFAULT_LISTINGS = [
  {
    id: 'item-1',
    userId: null,
    title: 'SE Computer Engineering Books + Handwritten Spiral Notes Bundle',
    category: 'Books & Notes',
    mode: 'both',
    price: 450,
    swapFor: 'TE DBMS or Operating Systems Reference Books',
    condition: 'Good',
    pickup: 'RSCOE Central Library Steps',
    seller: 'Rohan Kulkarni (TE Computer)',
    contact: 'rohan.k@jspmrscoe.edu.in • +91 98221 44102',
    description: 'Complete SE Computer bundle covering Data Structures, Discrete Math, and Computer Graphics with clean exam-focused spiral notes and highlighted PYQs.',
    image: 'assets/item_1.jpg',
    status: 'available',
    buyerName: '',
    createdAt: Date.now() - 1000 * 60 * 60 * 5,
  },
  {
    id: 'item-2',
    userId: null,
    title: 'Scientific Calculator (Non-Programmable, Exam Approved)',
    category: 'Calculators',
    mode: 'sale',
    price: 650,
    swapFor: '',
    condition: 'Like New',
    pickup: 'RSCOE Main Canteen',
    seller: 'Ananya Patil (BE E&TC)',
    contact: 'ananya.p@jspmrscoe.edu.in • +91 97650 88219',
    description: 'SPPU exam-approved scientific calculator with protective hard slide cover, crisp display, and fresh battery. Used gently for 2 semesters.',
    image: 'assets/item_2.jpg',
    status: 'available',
    buyerName: '',
    createdAt: Date.now() - 1000 * 60 * 60 * 12,
  },
  {
    id: 'item-3',
    userId: null,
    title: 'Complete Engineering Graphics Mini Drafter & Compass Set',
    category: 'Stationery & Drawing',
    mode: 'exchange',
    price: 0,
    swapFor: 'Arduino Uno Kit or SE Mechanical Reference Books',
    condition: 'Like New',
    pickup: 'Building A Ground Floor Lobby',
    seller: 'Pratik Jadhav (SE Mechanical)',
    contact: 'pratik.j@jspmrscoe.edu.in • +91 99214 31095',
    description: 'Smooth-clamp Omega mini drafter with carry pouch, roller scale, French curves, and precision metal compass box. Ideal for FE Engineering Graphics.',
    image: 'assets/item_3.jpg',
    status: 'available',
    buyerName: '',
    createdAt: Date.now() - 1000 * 60 * 60 * 20,
  },
  {
    id: 'item-4',
    userId: null,
    title: 'Arduino Uno R3 + Breadboard & Jumper Wires Starter Kit',
    category: 'Electronics',
    mode: 'both',
    price: 580,
    swapFor: 'Raspberry Pi Case or Wireless Mouse',
    condition: 'Good',
    pickup: 'E&TC Department Corridor',
    seller: 'Tanvi Joshi (TE E&TC)',
    contact: 'tanvi.j@jspmrscoe.edu.in • +91 90112 77341',
    description: 'Tested Arduino Uno R3 board with USB cable, 830-point breadboard, ultrasonic sensor, LEDs, resistors, and 40+ jumper wires ready for mini-projects.',
    image: 'assets/item_4.jpg',
    status: 'available',
    buyerName: '',
    createdAt: Date.now() - 1000 * 60 * 60 * 28,
  },
  {
    id: 'item-5',
    userId: null,
    title: 'White Cotton Chemistry Lab Apron (Size M/L) + Safety Goggles',
    category: 'Lab Gear',
    mode: 'sale',
    price: 220,
    swapFor: '',
    condition: 'Like New',
    pickup: 'RSCOE Main Gate Stationery Desk',
    seller: 'Siddharth More (SE Civil)',
    contact: 'siddharth.m@jspmrscoe.edu.in • +91 95452 60918',
    description: 'Freshly laundered thick cotton lab coat (M/L fit) bundled with scratch-free clear safety goggles. Zero stains, mandatory for FE Chemistry & Workshop labs.',
    image: 'assets/item_5.jpg',
    status: 'available',
    buyerName: '',
    createdAt: Date.now() - 1000 * 60 * 60 * 40,
  },
  {
    id: 'item-6',
    userId: null,
    title: 'Foldable Aluminum Laptop Stand & Matte Black LED Study Lamp',
    category: 'Hostel & Study',
    mode: 'both',
    price: 750,
    swapFor: 'External Keyboard or Noise-Isolating Earphones',
    condition: 'Like New',
    pickup: 'Boys Hostel Gate / Tathawade Circle',
    seller: 'Meera Deshpande (BE IT)',
    contact: 'meera.d@jspmrscoe.edu.in • +91 98817 20455',
    description: 'Ergonomic 6-angle aluminum laptop riser paired with a USB rechargeable 3-tone touch study lamp. Perfect for late-night hackathon & exam prep.',
    image: 'assets/item_6.jpg',
    status: 'available',
    buyerName: '',
    createdAt: Date.now() - 1000 * 60 * 60 * 52,
  },
];

// =========================================================
// STATE MANAGEMENT
// =========================================================
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('rscoe_marketplace_state_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        listings: Array.isArray(parsed.listings) && parsed.listings.length
          ? parsed.listings.map((l) => ({ status: 'available', buyerName: '', ...l }))
          : [...DEFAULT_LISTINGS],
        savedIds: Array.isArray(parsed.savedIds) ? parsed.savedIds : [],
        inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
        transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
        activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog : [],
        user: parsed.user || null,
      };
    }
  } catch (_) {}
  return {
    listings: [...DEFAULT_LISTINGS],
    savedIds: [],
    inquiries: [],
    transactions: [],
    activityLog: [],
    user: null,
  };
}

const state = loadState();
const filters = {
  search: '',
  category: 'All',
  mode: 'all',
  condition: 'all',
  sort: 'newest',
};

let activeStageIndex = 0;
let activeTicketItemId = null;
let selectedPresetPhoto = PRESET_PHOTOS[0].src;
let uploadedPhotoDataUrl = null;
let engine = null;
let realtimeSyncTimer = null;

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
}

function pushLocalActivity(eventType, actorName, summary, listingId = '') {
  state.activityLog.unshift({
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    eventType,
    actorName,
    summary,
    listingId,
    createdAt: Date.now(),
  });
  if (state.activityLog.length > 30) state.activityLog.length = 30;
}

function formatPrice(item) {
  if (item.mode === 'exchange' || Number(item.price) === 0) return 'Swap Only';
  return `₹${Number(item.price).toLocaleString('en-IN')}`;
}

function modeLabel(mode) {
  if (mode === 'sale') return 'For Sale';
  if (mode === 'exchange') return 'Exchange Only';
  return 'Buy or Swap';
}

function statusLabel(status) {
  if (status === 'sold') return 'SOLD';
  if (status === 'exchanged') return 'EXCHANGED';
  if (status === 'reserved') return 'RESERVED';
  return 'AVAILABLE';
}

function timeAgo(ts) {
  const diff = Math.max(0, Math.floor((Date.now() - Number(ts || Date.now())) / 1000));
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function showToast(msg) {
  const stack = document.getElementById('toastStack');
  if (!stack) return;
  const el = document.createElement('div');
  el.className = 'toast-item';
  el.textContent = msg;
  stack.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    el.style.transition = 'all 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, 3200);
}

function showAuthError(msg) {
  const box = document.getElementById('authErrorBox');
  if (!box) return;
  if (!msg) {
    box.classList.add('hidden');
    box.textContent = '';
  } else {
    box.textContent = msg;
    box.classList.remove('hidden');
  }
}

function updateDbStatusUI() {
  const pill = document.getElementById('dbStatusPill');
  const hostInput = document.getElementById('supaHostInput');
  const keyInput = document.getElementById('supaKeyInput');
  if (pill) {
    if (db.isLive()) {
      pill.textContent = 'DB: SUPABASE LIVE ●';
      pill.classList.add('live');
    } else {
      pill.textContent = 'DB: LOCAL MODE';
      pill.classList.remove('live');
    }
  }
  if (hostInput && !hostInput.value && db.creds.projectHost) hostInput.value = db.creds.projectHost;
  if (keyInput && !keyInput.value && db.creds.anonKey) keyInput.value = db.creds.anonKey;
}

async function syncFromSupabase() {
  if (!db.isLive()) return;

  const [remoteListings, remoteSaved, remoteTxs, remoteInquiries, remoteActivity] = await Promise.all([
    db.fetchListings(),
    db.fetchSavedIds(),
    db.fetchTransactions(),
    db.fetchInquiries(),
    db.fetchActivityLog(),
  ]);

  if (Array.isArray(remoteListings)) {
    const remoteIds = new Set(remoteListings.map((r) => r.id));
    state.listings = [...remoteListings, ...DEFAULT_LISTINGS.filter((d) => !remoteIds.has(d.id))];
  }
  if (Array.isArray(remoteSaved)) state.savedIds = remoteSaved;
  if (Array.isArray(remoteTxs)) state.transactions = remoteTxs;
  if (Array.isArray(remoteInquiries)) state.inquiries = remoteInquiries;
  if (Array.isArray(remoteActivity)) state.activityLog = remoteActivity;

  saveState();
  updateBadges();
  renderOrbitalStage();
  renderListingsGrid();
  renderSavedDrawer();
  if (activeTicketItemId) {
    const modal = document.getElementById('detailModal');
    if (modal?.classList.contains('open')) openTicketModal(activeTicketItemId, true);
  }
}

async function startRealtimeSync() {
  if (!db.isLive()) return;
  await db.subscribeRealtime((table) => {
    clearTimeout(realtimeSyncTimer);
    realtimeSyncTimer = setTimeout(() => {
      syncFromSupabase();
      if (table === 'listings') showToast('Live update: Campus listings synced');
      if (table === 'transactions') showToast('Live update: Order recorded in real time');
    }, 180);
  });
}

// =========================================================
// PRELOADER
// =========================================================
function runPreloader() {
  const pre = document.getElementById('preloader');
  const pct = document.getElementById('preloaderPct');
  const fill = document.getElementById('preloaderFill');
  if (!pre) return;

  let v = 0;
  const step = () => {
    v = Math.min(100, v + 14 + Math.random() * 12);
    if (pct) pct.textContent = `${String(Math.round(v)).padStart(2, '0')}%`;
    if (fill) fill.style.width = `${v}%`;
    if (v < 100) {
      setTimeout(step, 50);
    } else {
      setTimeout(() => pre.classList.add('done'), 160);
    }
  };
  step();
}

// =========================================================
// 3D ORBITAL PRODUCT STAGE + DETENT KNOB
// =========================================================
function initDetentTicks() {
  const container = document.getElementById('detentTicks');
  if (!container) return;
  container.innerHTML = '';
  const totalTicks = 24;
  for (let i = 0; i < totalTicks; i++) {
    const tick = document.createElement('span');
    tick.className = 'detent-tick';
    tick.style.transform = `rotate(${(i / totalTicks) * 360}deg)`;
    container.appendChild(tick);
  }
}

function renderOrbitalStage() {
  const track = document.getElementById('orbitalTrack');
  if (!track) return;
  const items = state.listings;
  if (!items.length) return;

  activeStageIndex = ((activeStageIndex % items.length) + items.length) % items.length;
  track.innerHTML = '';

  items.forEach((item, idx) => {
    const isClosed = item.status && item.status !== 'available';
    const card = document.createElement('article');
    card.className = 'orbital-card' + (idx === activeStageIndex ? ' is-active' : '') + (isClosed ? ' is-closed' : '');
    card.dataset.index = String(idx);

    let offset = idx - activeStageIndex;
    const half = Math.floor(items.length / 2);
    if (offset > half) offset -= items.length;
    if (offset < -half) offset += items.length;

    const abs = Math.abs(offset);
    const tx = offset * 255;
    const tz = -abs * 155;
    const ry = offset * -24;
    const scale = abs === 0 ? 1.04 : Math.max(0.72, 1 - abs * 0.13);
    const opacity = abs > 2 ? 0 : Math.max(0.32, 1 - abs * 0.28);

    card.style.transform = `translate3d(${tx}px, ${abs * 12}px, ${tz}px) rotateY(${ry}deg) scale(${scale})`;
    card.style.opacity = String(opacity);
    card.style.zIndex = String(20 - abs);
    card.style.pointerEvents = abs > 2 ? 'none' : 'auto';

    card.innerHTML = `
      <div class="orbital-card-media">
        <img src="${item.image}" alt="${item.title}" loading="lazy" />
        <span class="orbital-card-idx">${String(idx + 1).padStart(2, '0')}</span>
        <span class="orbital-card-price">${isClosed ? statusLabel(item.status) : formatPrice(item)}</span>
      </div>
      <div class="orbital-card-body">
        <span class="orbital-card-cat">${item.category}</span>
        <h4 class="orbital-card-title">${item.title}</h4>
        <span class="orbital-card-pickup">📍 ${item.pickup}</span>
      </div>
    `;

    card.addEventListener('click', () => {
      if (idx === activeStageIndex) {
        openTicketModal(item.id);
      } else {
        setStageIndex(idx);
      }
    });

    track.appendChild(card);
  });

  attachFluidImages(track);
  updateStageInspector(items[activeStageIndex]);
}

function updateStageInspector(item) {
  if (!item) return;
  const bgWord = document.getElementById('stageBgWord');
  const catBadge = document.getElementById('stageCatBadge');
  const modeBadge = document.getElementById('stageModeBadge');
  const condBadge = document.getElementById('stageCondBadge');
  const titleEl = document.getElementById('stageItemTitle');
  const metaEl = document.getElementById('stageItemMeta');
  const priceEl = document.getElementById('stageItemPrice');
  const knobReadout = document.getElementById('knobIndexReadout');
  const knobCap = document.querySelector('#detentKnob .knob-cap');
  const knob = document.getElementById('detentKnob');

  const isClosed = item.status && item.status !== 'available';
  if (bgWord) bgWord.textContent = item.category.toUpperCase();
  if (catBadge) catBadge.textContent = item.category;
  if (modeBadge) {
    modeBadge.textContent = isClosed ? statusLabel(item.status) : modeLabel(item.mode);
    modeBadge.className = isClosed ? `mode-badge status-${item.status}` : `mode-badge mode-${item.mode}`;
  }
  if (condBadge) condBadge.textContent = item.condition;
  if (titleEl) titleEl.textContent = item.title;
  if (metaEl) metaEl.textContent = `Pickup: ${item.pickup} • Seller: ${item.seller}`;
  if (priceEl) priceEl.textContent = formatPrice(item);

  const total = state.listings.length;
  const angle = (activeStageIndex / total) * 360;
  if (knobCap) knobCap.style.transform = `rotate(${angle}deg)`;
  if (knobReadout) {
    knobReadout.textContent = String(activeStageIndex + 1).padStart(2, '0');
    knobReadout.style.transform = `rotate(${-angle}deg)`;
  }
  if (knob) {
    knob.setAttribute('aria-valuemax', String(total));
    knob.setAttribute('aria-valuenow', String(activeStageIndex + 1));
  }

  const ticks = document.querySelectorAll('.detent-tick');
  const activeTick = Math.round((activeStageIndex / total) * ticks.length) % ticks.length;
  ticks.forEach((t, i) => {
    const dist = Math.min(Math.abs(i - activeTick), ticks.length - Math.abs(i - activeTick));
    t.classList.toggle('lit', dist <= 1);
  });
}

function setStageIndex(newIndex) {
  const total = state.listings.length;
  if (!total) return;
  activeStageIndex = ((newIndex % total) + total) % total;
  renderOrbitalStage();
}

function bindDetentControls() {
  const knob = document.getElementById('detentKnob');
  const prevBtn = document.getElementById('stagePrevBtn');
  const nextBtn = document.getElementById('stageNextBtn');
  const inspectBtn = document.getElementById('stageInspectBtn');
  const track = document.getElementById('orbitalTrack');

  prevBtn?.addEventListener('click', () => setStageIndex(activeStageIndex - 1));
  nextBtn?.addEventListener('click', () => setStageIndex(activeStageIndex + 1));
  inspectBtn?.addEventListener('click', () => {
    const item = state.listings[activeStageIndex];
    if (item) openTicketModal(item.id);
  });

  knob?.addEventListener('wheel', (e) => {
    e.preventDefault();
    setStageIndex(activeStageIndex + (e.deltaY > 0 ? 1 : -1));
  }, { passive: false });

  if (knob) {
    let dragging = false;
    let startX = 0;
    let accum = 0;

    knob.addEventListener('pointerdown', (e) => {
      dragging = true;
      startX = e.clientX;
      accum = 0;
      knob.setPointerCapture(e.pointerId);
    });
    knob.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      startX = e.clientX;
      accum += dx;
      if (Math.abs(accum) >= 28) {
        setStageIndex(activeStageIndex + (accum > 0 ? 1 : -1));
        accum = 0;
      }
    });
    knob.addEventListener('pointerup', () => { dragging = false; });
    knob.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        setStageIndex(activeStageIndex + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        setStageIndex(activeStageIndex - 1);
      }
    });
  }

  if (track) {
    let dragging = false;
    let startX = 0;
    track.addEventListener('pointerdown', (e) => {
      dragging = true;
      startX = e.clientX;
    });
    window.addEventListener('pointerup', (e) => {
      if (!dragging) return;
      dragging = false;
      const delta = e.clientX - startX;
      if (Math.abs(delta) > 45) {
        setStageIndex(activeStageIndex + (delta < 0 ? 1 : -1));
      }
    });
  }
}

// =========================================================
// MARKETPLACE GRID & FILTERS
// =========================================================
function renderCategoryPills() {
  const wrap = document.getElementById('categoryPills');
  if (!wrap) return;
  wrap.innerHTML = '';
  CATEGORIES.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cat-pill' + (filters.category === cat ? ' active' : '');
    btn.textContent = cat;
    btn.addEventListener('click', () => {
      filters.category = cat;
      renderCategoryPills();
      renderListingsGrid();
    });
    wrap.appendChild(btn);
  });
}

function getFilteredListings() {
  const q = filters.search.trim().toLowerCase();
  let list = state.listings.filter((item) => {
    if (filters.category !== 'All' && item.category !== filters.category) return false;
    if (filters.mode !== 'all' && item.mode !== filters.mode) return false;
    if (filters.condition !== 'all' && item.condition !== filters.condition) return false;
    if (q) {
      const hay = `${item.title} ${item.category} ${item.description} ${item.pickup} ${item.seller} ${item.swapFor}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (filters.sort === 'price-asc') {
    list = [...list].sort((a, b) => Number(a.price) - Number(b.price));
  } else if (filters.sort === 'price-desc') {
    list = [...list].sort((a, b) => Number(b.price) - Number(a.price));
  } else {
    list = [...list].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }
  return list;
}

function renderListingsGrid() {
  const grid = document.getElementById('listingsGrid');
  const countEl = document.getElementById('gridCountText');
  const heroCountEl = document.getElementById('heroListingCount');
  if (!grid) return;

  const filtered = getFilteredListings();
  const activeCount = state.listings.filter((i) => !i.status || i.status === 'available').length;
  if (countEl) countEl.textContent = `Showing ${filtered.length} of ${state.listings.length} listings (${activeCount} available)`;
  if (heroCountEl) heroCountEl.textContent = String(activeCount);

  if (!filtered.length) {
    grid.innerHTML = `<div class="glass-card" style="grid-column:1/-1;text-align:center;"><h3>No matching campus items found</h3><p style="color:var(--text-dark-muted);">Try clearing a filter or post what you're looking to swap.</p></div>`;
    return;
  }

  grid.innerHTML = '';
  filtered.forEach((item) => {
    const isSaved = state.savedIds.includes(item.id);
    const isClosed = item.status && item.status !== 'available';
    const card = document.createElement('article');
    card.className = 'market-card' + (isClosed ? ' is-closed' : '');
    card.innerHTML = `
      <div class="card-glare"></div>
      <div class="card-media">
        <img src="${item.image}" alt="${item.title}" loading="lazy" />
        <div class="card-top-overlay">
          <span class="mode-badge ${isClosed ? `status-${item.status}` : `mode-${item.mode}`}">
            ${isClosed ? statusLabel(item.status) : modeLabel(item.mode)}
          </span>
          <button class="save-heart-btn ${isSaved ? 'saved' : ''}" data-save-id="${item.id}" type="button" title="Save item">
            ${isSaved ? '♥' : '♡'}
          </button>
        </div>
      </div>
      <div class="card-body">
        <div class="card-meta-row">
          <span class="glass-badge">${item.category}</span>
          <span class="cond-badge">${item.condition}</span>
        </div>
        <h3 class="card-title">${item.title}</h3>
        ${item.swapFor ? `<p class="card-swap-note">⇄ Swap for: ${item.swapFor}</p>` : ''}
        <div class="card-pickup">📍 ${item.pickup}</div>
        <div class="card-footer">
          <div>
            <span class="card-price">${formatPrice(item)}</span>
            <span class="card-seller">${item.seller}</span>
          </div>
          <button class="tactile-btn tactile-glass" data-inspect-id="${item.id}" type="button">
            <span class="tactile-face">${isClosed ? 'View Deal →' : 'Buy / Inspect →'}</span>
          </button>
        </div>
      </div>
    `;

    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const rx = (0.5 - py) * 7;
      const ry = (px - 0.5) * 7;
      card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });

    card.querySelector('[data-save-id]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleSaveItem(item.id);
    });
    card.querySelector('[data-inspect-id]')?.addEventListener('click', () => {
      openTicketModal(item.id);
    });

    grid.appendChild(card);
  });
  attachFluidImages(grid);
}

// =========================================================
// SAVED, TICKET MODAL, REAL-TIME BUY/SELL, POST ITEM, AUTH
// =========================================================
function toggleSaveItem(id) {
  const idx = state.savedIds.indexOf(id);
  const willSave = idx < 0;
  if (willSave) {
    state.savedIds.push(id);
    showToast('Bookmarked to Orders & Activity');
  } else {
    state.savedIds.splice(idx, 1);
    showToast('Removed from Saved items');
  }
  saveState();
  db.setSaved(id, willSave);
  updateBadges();
  renderListingsGrid();
  renderSavedDrawer();
  if (activeTicketItemId === id) {
    const saveBtnFace = document.querySelector('#ticketSaveBtn .tactile-face');
    if (saveBtnFace) saveBtnFace.textContent = state.savedIds.includes(id) ? '♥ Saved' : 'Save Item';
  }
}

function updateBadges() {
  const badge = document.getElementById('savedCountBadge');
  if (badge) badge.textContent = String(state.savedIds.length + state.transactions.length);

  const authBtn = document.getElementById('openAuthBtn');
  const authLabel = document.getElementById('authBtnLabel');
  const logoutBtn = document.getElementById('logoutBtn');
  if (state.user) {
    authBtn?.classList.add('signed-in');
    if (authLabel) authLabel.textContent = `${state.user.name.split(' ')[0]} • ${state.user.year} ${state.user.branch}`;
    logoutBtn?.classList.remove('hidden');
  } else {
    authBtn?.classList.remove('signed-in');
    if (authLabel) authLabel.textContent = 'Sign In / Register';
    logoutBtn?.classList.add('hidden');
  }
}

function openModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add('open');
  el.setAttribute('aria-hidden', 'false');
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('open');
  el.setAttribute('aria-hidden', 'true');
}

function switchAuthTab(tabName) {
  showAuthError('');
  document.querySelectorAll('.auth-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.authTab === tabName);
  });
  document.getElementById('authTabLogin')?.classList.toggle('hidden', tabName !== 'login');
  document.getElementById('authTabRegister')?.classList.toggle('hidden', tabName !== 'register');
  document.getElementById('authTabDatabase')?.classList.toggle('hidden', tabName !== 'database');
}

function openTicketModal(id, silentRefresh = false) {
  const item = state.listings.find((x) => x.id === id);
  if (!item) return;
  activeTicketItemId = id;

  const status = item.status || 'available';
  const isClosed = status !== 'available';
  const isOwner = Boolean(state.user && item.userId && state.user.id === item.userId);

  document.getElementById('ticketImg').src = item.image;
  const modeTag = document.getElementById('ticketModeTag');
  modeTag.textContent = modeLabel(item.mode);
  modeTag.className = `mode-badge mode-${item.mode}`;

  const statusBadge = document.getElementById('ticketStatusBadge');
  if (statusBadge) {
    statusBadge.textContent = `● ${statusLabel(status)}`;
    statusBadge.className = `status-pill status-${status}`;
  }

  document.getElementById('ticketCategory').textContent = item.category;
  document.getElementById('ticketSerial').textContent = `RSCOE-ES1311L-${String(state.listings.indexOf(item) + 1).padStart(3, '0')}`;
  document.getElementById('ticketTitle').textContent = item.title;
  document.getElementById('ticketDesc').textContent = item.description;
  document.getElementById('ticketPrice').textContent = formatPrice(item);

  const swapBox = document.getElementById('ticketSwapBox');
  if (item.swapFor) {
    swapBox.classList.remove('hidden');
    document.getElementById('ticketSwapText').textContent = item.swapFor;
  } else {
    swapBox.classList.add('hidden');
  }

  document.getElementById('ticketCondition').textContent = item.condition;
  document.getElementById('ticketPickup').textContent = item.pickup;
  document.getElementById('ticketSeller').textContent = item.seller;
  document.getElementById('ticketContact').textContent = item.contact;

  // Real-time Buy / Exchange controls
  const dealBar = document.getElementById('ticketDealBar');
  const dealNote = document.getElementById('ticketDealNote');
  const buyBtn = document.getElementById('ticketBuyBtn');
  const exchBtn = document.getElementById('ticketExchangeBtn');
  const sellerBar = document.getElementById('sellerManageBar');
  const toggleBtnFace = document.querySelector('#sellerToggleStatusBtn .tactile-face');

  if (sellerBar) {
    sellerBar.classList.toggle('hidden', !isOwner);
    if (toggleBtnFace) {
      toggleBtnFace.textContent = isClosed ? 'Re-list as Available' : 'Mark as Sold';
    }
  }

  if (dealBar) {
    dealBar.classList.toggle('hidden', isOwner);
    if (isClosed) {
      if (dealNote) {
        dealNote.textContent = item.buyerName
          ? `${statusLabel(status)} to ${item.buyerName}`
          : `This listing is marked ${statusLabel(status)}.`;
      }
      buyBtn?.classList.add('hidden');
      exchBtn?.classList.add('hidden');
    } else {
      if (dealNote) {
        dealNote.textContent = db.isLive()
          ? 'Live Supabase PostgreSQL order — synced in real time.'
          : 'Instant campus order — recorded in local ledger.';
      }
      const canBuy = item.mode === 'sale' || item.mode === 'both';
      const canExchange = item.mode === 'exchange' || item.mode === 'both';
      buyBtn?.classList.toggle('hidden', !canBuy);
      exchBtn?.classList.toggle('hidden', !canExchange);
      const buyFace = buyBtn?.querySelector('.tactile-face');
      if (buyFace) buyFace.textContent = `Buy Now (${formatPrice(item)}) →`;
    }
  }

  const saveBtnFace = document.querySelector('#ticketSaveBtn .tactile-face');
  if (saveBtnFace) saveBtnFace.textContent = state.savedIds.includes(id) ? '♥ Saved' : 'Save Item';

  if (!silentRefresh) openModal('detailModal');
}

async function handleBuyOrExchange(dealType) {
  if (!activeTicketItemId) return;
  const item = state.listings.find((x) => x.id === activeTicketItemId);
  if (!item || (item.status && item.status !== 'available')) {
    showToast('This item is no longer available.');
    return;
  }

  if (!state.user) {
    closeModal('detailModal');
    updateDbStatusUI();
    switchAuthTab('login');
    openModal('authModal');
    showToast('Sign in or register first to complete a campus deal.');
    return;
  }

  let swapOffer = '';
  if (dealType === 'exchange') {
    const promptVal = window.prompt(
      `What item are you offering to exchange for "${item.title}"?`,
      item.swapFor || 'SE/TE Textbooks or Lab Gear'
    );
    if (promptVal === null) return;
    swapOffer = promptVal.trim() || 'Campus Swap Offer';
  }

  const buyerLabel = `${state.user.name} (${state.user.year} ${state.user.branch})`;
  const txId = `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const newStatus = dealType === 'exchange' ? 'exchanged' : 'sold';
  const amount = dealType === 'exchange' ? 0 : Number(item.price || 0);

  try {
    const res = await db.buyOrExchangeListing({
      txId,
      listingId: item.id,
      dealType,
      swapOffer,
      buyerName: buyerLabel,
      buyerEmail: state.user.email || '',
    });

    item.status = newStatus;
    item.buyerId = state.user.id || null;
    item.buyerName = buyerLabel;
    item.soldAt = Date.now();

    const tx = {
      id: txId,
      listingId: item.id,
      listingTitle: item.title,
      dealType,
      amount,
      swapOffer,
      buyerId: state.user.id || null,
      buyerName: buyerLabel,
      buyerEmail: state.user.email || '',
      sellerId: item.userId || null,
      sellerName: item.seller,
      pickupSpot: item.pickup,
      status: 'confirmed',
      createdAt: Date.now(),
    };
    state.transactions.unshift(tx);
    pushLocalActivity(
      dealType === 'exchange' ? 'exchange_item' : 'buy_item',
      buyerLabel,
      dealType === 'exchange'
        ? `${buyerLabel} exchanged for "${item.title}"`
        : `${buyerLabel} bought "${item.title}" for ₹${amount}`,
      item.id
    );
    saveState();

    updateBadges();
    renderOrbitalStage();
    renderListingsGrid();
    renderSavedDrawer();
    openTicketModal(item.id, true);

    showToast(
      res.synced
        ? `Order #${txId.slice(-5).toUpperCase()} recorded live in Supabase!`
        : `Order #${txId.slice(-5).toUpperCase()} recorded! Meet at ${item.pickup}.`
    );
  } catch (err) {
    showToast(err.message || 'Could not complete transaction.');
  }
}

function renderSavedDrawer() {
  const txList = document.getElementById('drawerTxList');
  const txCount = document.getElementById('drawerTxCount');
  const savedList = document.getElementById('drawerSavedList');
  const inqList = document.getElementById('drawerInquiryList');
  const actList = document.getElementById('drawerActivityList');
  const savedCount = document.getElementById('drawerSavedCount');
  const inqCount = document.getElementById('drawerInquiryCount');
  const actCount = document.getElementById('drawerActivityCount');

  const savedItems = state.listings.filter((i) => state.savedIds.includes(i.id));
  if (txCount) txCount.textContent = String(state.transactions.length);
  if (savedCount) savedCount.textContent = String(savedItems.length);
  if (inqCount) inqCount.textContent = String(state.inquiries.length);
  if (actCount) actCount.textContent = String(state.activityLog.length);

  if (txList) {
    if (!state.transactions.length) {
      txList.innerHTML = `<div class="empty-hint">No purchases or exchanges yet. Click Buy Now or Claim Exchange on any listing.</div>`;
    } else {
      txList.innerHTML = '';
      state.transactions.forEach((tx) => {
        const row = document.createElement('div');
        row.className = 'drawer-item';
        const tag = tx.dealType === 'exchange' ? 'EXCHANGE' : `BOUGHT ₹${Number(tx.amount).toLocaleString('en-IN')}`;
        row.innerHTML = `
          <div class="drawer-item-info">
            <div class="drawer-tx-top">
              <span class="drawer-tx-badge">${tag}</span>
              <small>${timeAgo(tx.createdAt)}</small>
            </div>
            <strong>${tx.listingTitle}</strong>
            <small>Buyer: ${tx.buyerName} • Seller: ${tx.sellerName} • Pickup: ${tx.pickupSpot}</small>
          </div>
        `;
        txList.appendChild(row);
      });
    }
  }

  if (savedList) {
    if (!savedItems.length) {
      savedList.innerHTML = `<div class="empty-hint">No saved listings yet. Tap ♡ on any campus item to bookmark it here.</div>`;
    } else {
      savedList.innerHTML = '';
      savedItems.forEach((item) => {
        const row = document.createElement('div');
        row.className = 'drawer-item';
        row.innerHTML = `
          <img src="${item.image}" alt="" />
          <div class="drawer-item-info">
            <strong>${item.title}</strong>
            <small>${formatPrice(item)} • ${statusLabel(item.status || 'available')} • ${item.pickup}</small>
          </div>
        `;
        row.addEventListener('click', () => {
          closeModal('savedDrawer');
          openTicketModal(item.id);
        });
        savedList.appendChild(row);
      });
    }
  }

  if (inqList) {
    if (!state.inquiries.length) {
      inqList.innerHTML = `<div class="empty-hint">No pickup offers sent yet. Open any item pass to message the seller directly.</div>`;
    } else {
      inqList.innerHTML = '';
      state.inquiries.forEach((inq) => {
        const row = document.createElement('div');
        row.className = 'drawer-item';
        row.innerHTML = `
          <div class="drawer-item-info">
            <strong>${inq.itemTitle}</strong>
            <small>"${inq.message}" • ${inq.sender} • ${timeAgo(inq.createdAt)}</small>
          </div>
        `;
        inqList.appendChild(row);
      });
    }
  }

  if (actList) {
    if (!state.activityLog.length) {
      actList.innerHTML = `<div class="empty-hint">Sign-ins, registrations, listings, and deals appear here in real time.</div>`;
    } else {
      actList.innerHTML = '';
      state.activityLog.slice(0, 15).forEach((ev) => {
        const row = document.createElement('div');
        row.className = 'drawer-item activity-row';
        row.innerHTML = `
          <div class="drawer-item-info">
            <strong>${ev.summary}</strong>
            <small>${ev.eventType.replace('_', ' ').toUpperCase()} • ${timeAgo(ev.createdAt)}</small>
          </div>
        `;
        actList.appendChild(row);
      });
    }
  }
}

function initPresetPhotoPicker() {
  const wrap = document.getElementById('presetPhotoPicker');
  if (!wrap) return;
  wrap.innerHTML = '';
  PRESET_PHOTOS.forEach((p, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset-thumb' + (idx === 0 ? ' selected' : '');
    btn.title = p.label;
    btn.innerHTML = `<img src="${p.src}" alt="${p.label}" />`;
    btn.addEventListener('click', () => {
      selectedPresetPhoto = p.src;
      uploadedPhotoDataUrl = null;
      wrap.querySelectorAll('.preset-thumb').forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
    });
    wrap.appendChild(btn);
  });
}

// =========================================================
// CHAPTER SCROLL SPY & GLOBAL BINDINGS
// =========================================================
function initScrollSpy() {
  const sections = document.querySelectorAll('section[data-chapter-index]');
  const pips = document.querySelectorAll('.chapter-pip');
  const navLinks = document.querySelectorAll('.nav-link');

  pips.forEach((pip) => {
    pip.addEventListener('click', () => {
      const target = document.querySelector(pip.dataset.target);
      target?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const idx = entry.target.dataset.chapterIndex;
        pips.forEach((p) => p.classList.toggle('active', p.dataset.index === idx));
        navLinks.forEach((l) => l.classList.toggle('active', l.dataset.chapter === idx));
      }
    });
  }, { threshold: 0.35 });

  sections.forEach((sec) => obs.observe(sec));
}

function bindUI() {
  document.querySelectorAll('.hud-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const active = btn.classList.toggle('active');
      engine?.setHudMode(btn.dataset.hud, active);
    });
  });

  document.querySelectorAll('.auth-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchAuthTab(btn.dataset.authTab));
  });

  document.getElementById('searchInput')?.addEventListener('input', (e) => {
    filters.search = e.target.value;
    renderListingsGrid();
  });
  document.getElementById('modeFilter')?.addEventListener('change', (e) => {
    filters.mode = e.target.value;
    renderListingsGrid();
  });
  document.getElementById('conditionFilter')?.addEventListener('change', (e) => {
    filters.condition = e.target.value;
    renderListingsGrid();
  });
  document.getElementById('sortFilter')?.addEventListener('change', (e) => {
    filters.sort = e.target.value;
    renderListingsGrid();
  });

  ['openPostBtn', 'heroPostBtn', 'footerPostBtn'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', () => {
      if (db.isLive() && !state.user) {
        updateDbStatusUI();
        switchAuthTab('login');
        openModal('authModal');
        showToast('Sign in to publish a live listing to Supabase.');
        return;
      }
      openModal('postModal');
    });
  });
  document.getElementById('openAuthBtn')?.addEventListener('click', () => {
    updateDbStatusUI();
    openModal('authModal');
  });
  document.getElementById('openSavedBtn')?.addEventListener('click', () => {
    renderSavedDrawer();
    openModal('savedDrawer');
  });

  document.getElementById('ticketBuyBtn')?.addEventListener('click', () => handleBuyOrExchange('buy'));
  document.getElementById('ticketExchangeBtn')?.addEventListener('click', () => handleBuyOrExchange('exchange'));

  document.getElementById('sellerToggleStatusBtn')?.addEventListener('click', async () => {
    if (!activeTicketItemId) return;
    const item = state.listings.find((x) => x.id === activeTicketItemId);
    if (!item) return;
    const nextStatus = item.status && item.status !== 'available' ? 'available' : 'sold';
    const actor = state.user ? `${state.user.name} (${state.user.year} ${state.user.branch})` : item.seller;
    item.status = nextStatus;
    if (nextStatus === 'available') item.buyerName = '';
    pushLocalActivity(
      nextStatus === 'available' ? 'relist_item' : 'mark_sold',
      actor,
      nextStatus === 'available'
        ? `${actor} re-listed "${item.title}" as available`
        : `${actor} marked "${item.title}" as sold`,
      item.id
    );
    saveState();
    await db.updateListingStatus(item.id, nextStatus, actor, item.title);
    renderOrbitalStage();
    renderListingsGrid();
    renderSavedDrawer();
    openTicketModal(item.id, true);
    showToast(nextStatus === 'available' ? 'Listing re-opened as Available' : 'Listing marked as Sold');
  });

  document.getElementById('sellerDeleteBtn')?.addEventListener('click', async () => {
    if (!activeTicketItemId) return;
    const item = state.listings.find((x) => x.id === activeTicketItemId);
    if (!item) return;
    if (!window.confirm(`Delete "${item.title}" from RSCOE Marketplace?`)) return;
    state.listings = state.listings.filter((x) => x.id !== item.id);
    saveState();
    await db.deleteListing(item.id);
    closeModal('detailModal');
    renderOrbitalStage();
    renderListingsGrid();
    renderSavedDrawer();
    showToast('Listing deleted');
  });

  const doDemoLogin = () => {
    state.user = {
      id: 'demo-shaurya',
      name: 'Shaurya Kumar',
      branch: 'Computer',
      year: 'SE',
      email: 'shaurya.k@jspmrscoe.edu.in',
    };
    pushLocalActivity('sign_in', 'Shaurya Kumar (SE Computer)', 'Shaurya Kumar signed in (Demo Student)');
    saveState();
    updateBadges();
    renderSavedDrawer();
    closeModal('authModal');
    showToast('Signed in as Shaurya Kumar (SE Computer)');
  };
  document.getElementById('heroDemoLoginBtn')?.addEventListener('click', doDemoLogin);
  document.getElementById('quickDemoAuthBtn')?.addEventListener('click', doDemoLogin);

  document.getElementById('logoutBtn')?.addEventListener('click', async () => {
    await db.signOut();
    state.user = null;
    saveState();
    updateBadges();
    closeModal('authModal');
    showToast('Signed out');
  });

  // Real Sign In (Supabase or Local Fallback)
  document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    showAuthError('');
    const fd = new FormData(e.target);
    try {
      const res = await db.signIn({
        email: String(fd.get('email')),
        password: String(fd.get('password')),
      });
      state.user = res.user;
      pushLocalActivity('sign_in', `${res.user.name} (${res.user.year} ${res.user.branch})`, `${res.user.name} signed in`);
      saveState();
      updateBadges();
      renderSavedDrawer();
      closeModal('authModal');
      e.target.reset();
      showToast(`Signed in via ${res.mode === 'supabase' ? 'Supabase' : 'Local DB'} as ${res.user.name}`);
      if (res.mode === 'supabase') {
        await syncFromSupabase();
        await startRealtimeSync();
      }
    } catch (err) {
      showAuthError(err.message || 'Sign in failed.');
    }
  });

  // Real Register (Supabase or Local Fallback)
  document.getElementById('registerForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    showAuthError('');
    const fd = new FormData(e.target);
    try {
      const res = await db.register({
        name: String(fd.get('name')),
        branch: String(fd.get('branch')),
        year: String(fd.get('year')),
        email: String(fd.get('email')),
        password: String(fd.get('password')),
      });
      state.user = res.user;
      pushLocalActivity('register', `${res.user.name} (${res.user.year} ${res.user.branch})`, `${res.user.name} registered a student account`);
      saveState();
      updateBadges();
      renderSavedDrawer();
      closeModal('authModal');
      e.target.reset();
      if (res.needsEmailConfirm) {
        showToast('Account created! Check your email to confirm, then sign in.');
      } else {
        showToast(`Account registered (${res.mode === 'supabase' ? 'Supabase' : 'Local DB'})!`);
        if (res.mode === 'supabase') {
          await syncFromSupabase();
          await startRealtimeSync();
        }
      }
    } catch (err) {
      showAuthError(err.message || 'Registration failed.');
    }
  });

  // Live Supabase Connection Form
  document.getElementById('supabaseConfigForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    showAuthError('');
    const fd = new FormData(e.target);
    const host = String(fd.get('projectHost') || '').trim();
    const key = String(fd.get('anonKey') || '').trim();
    if (!host || !key) {
      showAuthError('Enter both your Supabase Project URL and Anon Key.');
      return;
    }
    db.saveCreds(host, key);
    updateDbStatusUI();
    await syncFromSupabase();
    await startRealtimeSync();
    showToast('Connected to Supabase Realtime PostgreSQL! Register or sign in live.');
    switchAuthTab('register');
  });

  document.getElementById('clearSupaBtn')?.addEventListener('click', () => {
    db.saveCreds('', '');
    const hostInput = document.getElementById('supaHostInput');
    const keyInput = document.getElementById('supaKeyInput');
    if (hostInput) hostInput.value = '';
    if (keyInput) keyInput.value = '';
    updateDbStatusUI();
    showToast('Switched to Local Mode');
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });
  document.querySelectorAll('.modal-backdrop, .drawer-backdrop').forEach((bg) => {
    bg.addEventListener('click', (e) => {
      if (e.target === bg) closeModal(bg.id);
    });
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      ['detailModal', 'postModal', 'authModal', 'savedDrawer'].forEach(closeModal);
    }
  });

  document.getElementById('copyContactBtn')?.addEventListener('click', () => {
    const txt = document.getElementById('ticketContact')?.textContent || '';
    navigator.clipboard?.writeText(txt).catch(() => {});
    showToast('Seller contact copied to clipboard!');
  });
  document.getElementById('ticketSaveBtn')?.addEventListener('click', () => {
    if (activeTicketItemId) toggleSaveItem(activeTicketItemId);
  });
  document.getElementById('inquiryForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = document.getElementById('inquiryMsg');
    const msg = input.value.trim();
    if (!msg || !activeTicketItemId) return;
    const item = state.listings.find((x) => x.id === activeTicketItemId);
    const senderLabel = state.user ? `${state.user.name} (${state.user.year} ${state.user.branch})` : 'RSCOE Guest Student';
    const inq = {
      id: `inq-${Date.now()}`,
      itemId: activeTicketItemId,
      itemTitle: item ? item.title : 'Campus Item',
      sellerId: item?.userId || null,
      message: msg,
      sender: senderLabel,
      createdAt: Date.now(),
    };
    state.inquiries.unshift(inq);
    pushLocalActivity('offer_sent', senderLabel, `${senderLabel} sent an offer on "${inq.itemTitle}"`, inq.itemId);
    saveState();
    const synced = await db.createInquiry(inq);
    input.value = '';
    renderSavedDrawer();
    showToast(synced ? 'Direct pickup offer synced live to Supabase!' : 'Direct pickup offer saved!');
  });

  document.getElementById('postPhotoFile')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      uploadedPhotoDataUrl = String(reader.result);
    };
    reader.readAsDataURL(file);
  });

  document.getElementById('postItemForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const mode = String(fd.get('mode'));
    const sellerLabel = state.user ? `${state.user.name} (${state.user.year} ${state.user.branch})` : 'RSCOE Student Seller';
    const newItem = {
      id: `item-${Date.now()}`,
      userId: state.user?.id || null,
      title: String(fd.get('title')).trim(),
      category: String(fd.get('category')),
      mode,
      price: mode === 'exchange' ? 0 : Math.max(0, Number(fd.get('price') || 0)),
      swapFor: String(fd.get('swapFor') || '').trim(),
      condition: String(fd.get('condition')),
      pickup: String(fd.get('pickup')).trim(),
      seller: sellerLabel,
      contact: String(fd.get('contact')).trim(),
      description: String(fd.get('description')).trim(),
      image: uploadedPhotoDataUrl || selectedPresetPhoto,
      status: 'available',
      buyerName: '',
      createdAt: Date.now(),
    };

    const res = await db.createListing(newItem);
    if (res.reason === 'auth_required') {
      closeModal('postModal');
      openModal('authModal');
      showToast('Sign in to publish live listings to Supabase.');
      return;
    }

    state.listings.unshift(newItem);
    pushLocalActivity('list_item', sellerLabel, `${sellerLabel} listed "${newItem.title}"`, newItem.id);
    saveState();
    activeStageIndex = 0;
    renderOrbitalStage();
    renderListingsGrid();
    renderSavedDrawer();
    e.target.reset();
    uploadedPhotoDataUrl = null;
    closeModal('postModal');
    showToast(res.synced ? 'Published live to Supabase PostgreSQL & 3D Stage!' : 'Published to 3D Stage & Local Ledger!');
    document.getElementById('stage')?.scrollIntoView({ behavior: 'smooth' });
  });

  // Multi-tab real-time sync even in Local Mode
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY && e.newValue) {
      try {
        const next = JSON.parse(e.newValue);
        if (Array.isArray(next.listings)) state.listings = next.listings;
        if (Array.isArray(next.transactions)) state.transactions = next.transactions;
        if (Array.isArray(next.inquiries)) state.inquiries = next.inquiries;
        if (Array.isArray(next.activityLog)) state.activityLog = next.activityLog;
        updateBadges();
        renderOrbitalStage();
        renderListingsGrid();
        renderSavedDrawer();
      } catch (_) {}
    }
  });
}

// =========================================================
// BOOTSTRAP
// =========================================================
async function boot() {
  mountAppShell();
  runPreloader();
  initDetentTicks();
  initPresetPhotoPicker();
  renderCategoryPills();
  renderOrbitalStage();
  renderListingsGrid();
  renderSavedDrawer();
  updateBadges();
  updateDbStatusUI();
  bindDetentControls();
  bindUI();
  initScrollSpy();
  initScrollZoomReveal();

  if (db.isLive()) {
    const restoredUser = await db.restoreSession();
    if (restoredUser) {
      state.user = restoredUser;
      saveState();
      updateBadges();
    }
    await syncFromSupabase();
    await startRealtimeSync();
  }

  try {
    const { Rscoe3DEngine } = await import('./scene3d.js');
    engine = new Rscoe3DEngine();
    new WebGLLiquidGlassCursor();
  } catch (err) {
    console.error('3D Engine init error:', err);
  }
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
