// =========================================================
// RSCOE COLLEGE MARKETPLACE — SUPABASE AUTH + POSTGRES CLIENT
// Zero-dependency native fetch client for Supabase GoTrue Auth
// and PostgREST API, with automatic local fallback when keys
// have not been configured yet.
// =========================================================

import { SUPABASE_CONFIG } from './config.js';

const CREDS_KEY = 'rscoe_supabase_creds_v1';
const SESSION_KEY = 'rscoe_supabase_session_v1';
const LOCAL_USERS_KEY = 'rscoe_local_users_v1';

function normalizeBaseUrl(rawHost) {
  const cleaned = String(rawHost || '').trim().replace(/\/+$/, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('http://') || cleaned.startsWith('https://')) return cleaned;
  return `https://${cleaned}`;
}

export class MarketplaceDB {
  constructor() {
    this.creds = this.loadCreds();
    this.session = this.loadSession();
  }

  loadCreds() {
    try {
      const saved = JSON.parse(localStorage.getItem(CREDS_KEY) || 'null');
      if (saved && saved.projectHost && saved.anonKey) {
        return {
          url: normalizeBaseUrl(saved.projectHost),
          projectHost: saved.projectHost.trim(),
          anonKey: saved.anonKey.trim(),
        };
      }
    } catch (_) {}
    if (SUPABASE_CONFIG.projectHost && SUPABASE_CONFIG.anonKey) {
      return {
        url: normalizeBaseUrl(SUPABASE_CONFIG.projectHost),
        projectHost: SUPABASE_CONFIG.projectHost.trim(),
        anonKey: SUPABASE_CONFIG.anonKey.trim(),
      };
    }
    return { url: '', projectHost: '', anonKey: '' };
  }

  saveCreds(projectHost, anonKey) {
    const cleanHost = String(projectHost || '').trim();
    const cleanKey = String(anonKey || '').trim();
    if (!cleanHost || !cleanKey) {
      localStorage.removeItem(CREDS_KEY);
      this.creds = { url: '', projectHost: '', anonKey: '' };
      return false;
    }
    localStorage.setItem(CREDS_KEY, JSON.stringify({ projectHost: cleanHost, anonKey: cleanKey }));
    this.creds = { url: normalizeBaseUrl(cleanHost), projectHost: cleanHost, anonKey: cleanKey };
    return true;
  }

  isLive() {
    return Boolean(this.creds.url && this.creds.anonKey);
  }

  loadSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    } catch (_) {
      return null;
    }
  }

  saveSession(session) {
    this.session = session;
    if (session) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  }

  headers(withAuth = true) {
    const h = {
      'Content-Type': 'application/json',
      apikey: this.creds.anonKey,
    };
    if (withAuth && this.session?.access_token) {
      h.Authorization = `Bearer ${this.session.access_token}`;
    } else if (this.creds.anonKey) {
      h.Authorization = `Bearer ${this.creds.anonKey}`;
    }
    return h;
  }

  // ---------------- AUTH: REGISTER ----------------
  async register({ name, branch, year, email, password }) {
    const cleanEmail = email.trim().toLowerCase();
    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }

    if (!this.isLive()) {
      const users = this.loadLocalUsers();
      if (users.some((u) => u.email === cleanEmail)) {
        throw new Error('An account with this email already exists.');
      }
      const user = {
        id: `local-${Date.now()}`,
        name: name.trim(),
        branch,
        year,
        email: cleanEmail,
        passwordHash: btoa(password),
      };
      users.push(user);
      localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
      return {
        user: { id: user.id, name: user.name, branch: user.branch, year: user.year, email: user.email },
        mode: 'local',
        needsEmailConfirm: false,
      };
    }

    const res = await fetch(`${this.creds.url}/auth/v1/signup`, {
      method: 'POST',
      headers: this.headers(false),
      body: JSON.stringify({
        email: cleanEmail,
        password,
        data: { full_name: name.trim(), branch, year },
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.msg || data.error_description || data.message || 'Registration failed.');
    }

    const supaUser = data.user || data;
    const accessToken = data.access_token || null;
    if (accessToken) {
      this.saveSession({ access_token: accessToken, refresh_token: data.refresh_token, user: supaUser });
      // Upsert student profile row
      await fetch(`${this.creds.url}/rest/v1/profiles`, {
        method: 'POST',
        headers: { ...this.headers(true), Prefer: 'resolution=merge-duplicates' },
        body: JSON.stringify({
          id: supaUser.id,
          full_name: name.trim(),
          branch,
          year,
          email: cleanEmail,
        }),
      }).catch(() => {});
    }

    return {
      user: {
        id: supaUser.id,
        name: name.trim(),
        branch,
        year,
        email: cleanEmail,
      },
      mode: 'supabase',
      needsEmailConfirm: !accessToken,
    };
  }

  // ---------------- AUTH: SIGN IN ----------------
  async signIn({ email, password }) {
    const cleanEmail = email.trim().toLowerCase();
    if (!this.isLive()) {
      const users = this.loadLocalUsers();
      const match = users.find((u) => u.email === cleanEmail && u.passwordHash === btoa(password));
      if (!match) {
        throw new Error('Invalid email or password. Register first or use 1-Click Demo.');
      }
      return {
        user: { id: match.id, name: match.name, branch: match.branch, year: match.year, email: match.email },
        mode: 'local',
      };
    }

    const res = await fetch(`${this.creds.url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: this.headers(false),
      body: JSON.stringify({ email: cleanEmail, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error_description || data.msg || 'Invalid email or password.');
    }

    this.saveSession({ access_token: data.access_token, refresh_token: data.refresh_token, user: data.user });
    const meta = data.user?.user_metadata || {};
    let profile = {
      id: data.user.id,
      name: meta.full_name || cleanEmail.split('@')[0],
      branch: meta.branch || 'Computer',
      year: meta.year || 'SE',
      email: cleanEmail,
    };

    try {
      const pRes = await fetch(
        `${this.creds.url}/rest/v1/profiles?id=eq.${encodeURIComponent(data.user.id)}&select=*`,
        { headers: this.headers(true) }
      );
      if (pRes.ok) {
        const rows = await pRes.json();
        if (rows[0]) {
          profile = {
            id: rows[0].id,
            name: rows[0].full_name,
            branch: rows[0].branch,
            year: rows[0].year,
            email: rows[0].email,
          };
        }
      }
    } catch (_) {}

    return { user: profile, mode: 'supabase' };
  }

  async signOut() {
    if (this.isLive() && this.session?.access_token) {
      await fetch(`${this.creds.url}/auth/v1/logout`, {
        method: 'POST',
        headers: this.headers(true),
      }).catch(() => {});
    }
    this.saveSession(null);
  }

  loadLocalUsers() {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '[]');
    } catch (_) {
      return [];
    }
  }

  // ---------------- POSTGRESQL LISTINGS ----------------
  async fetchListings() {
    if (!this.isLive()) return null;
    try {
      const res = await fetch(`${this.creds.url}/rest/v1/listings?select=*&order=created_at.desc`, {
        headers: this.headers(false),
      });
      if (!res.ok) return null;
      const rows = await res.json();
      if (!Array.isArray(rows) || !rows.length) return [];
      return rows.map((r) => ({
        id: r.id,
        title: r.title,
        category: r.category,
        mode: r.mode,
        price: Number(r.price || 0),
        swapFor: r.swap_for || '',
        condition: r.condition,
        pickup: r.pickup,
        seller: r.seller,
        contact: r.contact,
        description: r.description,
        image: r.image,
        createdAt: Number(r.created_at || Date.now()),
      }));
    } catch (_) {
      return null;
    }
  }

  async createListing(item) {
    if (!this.isLive() || !this.session?.access_token) return false;
    try {
      const res = await fetch(`${this.creds.url}/rest/v1/listings`, {
        method: 'POST',
        headers: { ...this.headers(true), Prefer: 'return=minimal' },
        body: JSON.stringify({
          id: item.id,
          user_id: this.session.user?.id || null,
          title: item.title,
          category: item.category,
          mode: item.mode,
          price: Number(item.price || 0),
          swap_for: item.swapFor || '',
          condition: item.condition,
          pickup: item.pickup,
          seller: item.seller,
          contact: item.contact,
          description: item.description,
          image: item.image,
          created_at: item.createdAt,
        }),
      });
      return res.ok;
    } catch (_) {
      return false;
    }
  }

  // ---------------- POSTGRESQL SAVED & INQUIRIES ----------------
  async fetchSavedIds() {
    if (!this.isLive() || !this.session?.user?.id) return null;
    try {
      const res = await fetch(
        `${this.creds.url}/rest/v1/saved_items?user_id=eq.${encodeURIComponent(this.session.user.id)}&select=listing_id`,
        { headers: this.headers(true) }
      );
      if (!res.ok) return null;
      const rows = await res.json();
      return rows.map((r) => r.listing_id);
    } catch (_) {
      return null;
    }
  }

  async setSaved(listingId, isSaved) {
    if (!this.isLive() || !this.session?.user?.id) return false;
    try {
      if (isSaved) {
        await fetch(`${this.creds.url}/rest/v1/saved_items`, {
          method: 'POST',
          headers: { ...this.headers(true), Prefer: 'resolution=ignore-duplicates' },
          body: JSON.stringify({ user_id: this.session.user.id, listing_id: listingId }),
        });
      } else {
        await fetch(
          `${this.creds.url}/rest/v1/saved_items?user_id=eq.${encodeURIComponent(this.session.user.id)}&listing_id=eq.${encodeURIComponent(listingId)}`,
          { method: 'DELETE', headers: this.headers(true) }
        );
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  async createInquiry(inq) {
    if (!this.isLive() || !this.session?.access_token) return false;
    try {
      const res = await fetch(`${this.creds.url}/rest/v1/inquiries`, {
        method: 'POST',
        headers: { ...this.headers(true), Prefer: 'return=minimal' },
        body: JSON.stringify({
          id: inq.id,
          listing_id: inq.itemId,
          listing_title: inq.itemTitle,
          sender_id: this.session.user?.id || null,
          sender_name: inq.sender,
          message: inq.message,
          created_at: inq.createdAt,
        }),
      });
      return res.ok;
    } catch (_) {
      return false;
    }
  }
}
