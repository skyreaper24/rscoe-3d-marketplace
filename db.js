// =========================================================
// RSCOE COLLEGE MARKETPLACE — REAL-TIME SUPABASE POSTGRES CLIENT
// Uses official @supabase/supabase-js v2 (WebSocket Realtime +
// auto-refreshing JWT Auth + atomic Buy/Sell RPC), with full
// multi-tab Local Mode fallback until Supabase keys are added.
// =========================================================

import { SUPABASE_CONFIG } from './config.js';

const CREDS_KEY = 'rscoe_supabase_creds_v1';
const LOCAL_USERS_KEY = 'rscoe_local_users_v1';
const SUPABASE_CDN = 'https://esm.sh/@supabase/supabase-js@2';

function normalizeBaseUrl(rawHost) {
  const cleaned = String(rawHost || '').trim().replace(/\/+$/, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('http://') || cleaned.startsWith('https://')) return cleaned;
  return `https://${cleaned}`;
}

function mapListingRow(r) {
  return {
    id: r.id,
    userId: r.user_id || null,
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
    status: r.status || 'available',
    buyerId: r.buyer_id || null,
    buyerName: r.buyer_name || '',
    soldAt: r.sold_at ? Number(r.sold_at) : null,
    createdAt: Number(r.created_at || Date.now()),
  };
}

function mapTransactionRow(r) {
  return {
    id: r.id,
    listingId: r.listing_id,
    listingTitle: r.listing_title,
    dealType: r.deal_type,
    amount: Number(r.amount || 0),
    swapOffer: r.swap_offer || '',
    buyerId: r.buyer_id || null,
    buyerName: r.buyer_name,
    buyerEmail: r.buyer_email || '',
    sellerId: r.seller_id || null,
    sellerName: r.seller_name,
    pickupSpot: r.pickup_spot || '',
    status: r.status || 'confirmed',
    createdAt: Number(r.created_at || Date.now()),
  };
}

function mapInquiryRow(r) {
  return {
    id: r.id,
    itemId: r.listing_id,
    itemTitle: r.listing_title,
    senderId: r.sender_id || null,
    sender: r.sender_name,
    sellerId: r.seller_id || null,
    message: r.message,
    createdAt: Number(r.created_at || Date.now()),
  };
}

function mapActivityRow(r) {
  return {
    id: r.id,
    eventType: r.event_type,
    actorId: r.actor_id || null,
    actorName: r.actor_name,
    summary: r.summary,
    listingId: r.listing_id || '',
    createdAt: Number(r.created_at || Date.now()),
  };
}

export class MarketplaceDB {
  constructor() {
    this.creds = this.loadCreds();
    this.client = null;
    this.clientPromise = null;
    this.realtimeChannel = null;
    this.session = null;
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
    this.unsubscribeRealtime();
    this.client = null;
    this.clientPromise = null;
    this.session = null;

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

  async getClient() {
    if (!this.isLive()) return null;
    if (this.client) return this.client;
    if (!this.clientPromise) {
      this.clientPromise = import(SUPABASE_CDN)
        .then(({ createClient }) => {
          this.client = createClient(this.creds.url, this.creds.anonKey, {
            auth: {
              persistSession: true,
              autoRefreshToken: true,
              detectSessionInUrl: true,
            },
          });
          return this.client;
        })
        .catch((err) => {
          this.clientPromise = null;
          console.error('Supabase SDK load error:', err);
          return null;
        });
    }
    return this.clientPromise;
  }

  async restoreSession() {
    const sb = await this.getClient();
    if (!sb) return null;
    const { data } = await sb.auth.getSession();
    this.session = data?.session || null;
    if (!this.session?.user) return null;

    const u = this.session.user;
    const meta = u.user_metadata || {};
    let profile = {
      id: u.id,
      name: meta.full_name || (u.email ? u.email.split('@')[0] : 'RSCOE Student'),
      branch: meta.branch || 'Computer',
      year: meta.year || 'SE',
      email: u.email || '',
    };

    const { data: row } = await sb.from('profiles').select('*').eq('id', u.id).maybeSingle();
    if (row) {
      profile = {
        id: row.id,
        name: row.full_name,
        branch: row.branch,
        year: row.year,
        email: row.email,
      };
    }
    return profile;
  }

  // ---------------- REALTIME SUBSCRIPTION ----------------
  async subscribeRealtime(onChange) {
    this.unsubscribeRealtime();
    const sb = await this.getClient();
    if (!sb) return false;

    this.realtimeChannel = sb
      .channel('rscoe-marketplace-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'listings' }, (payload) => {
        onChange?.('listings', payload);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, (payload) => {
        onChange?.('transactions', payload);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'inquiries' }, (payload) => {
        onChange?.('inquiries', payload);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'activity_log' }, (payload) => {
        onChange?.('activity_log', payload);
      })
      .subscribe();

    return true;
  }

  unsubscribeRealtime() {
    if (this.realtimeChannel && this.client) {
      this.client.removeChannel(this.realtimeChannel);
    }
    this.realtimeChannel = null;
  }

  // ---------------- AUTH: REGISTER ----------------
  async register({ name, branch, year, email, password }) {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();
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
        name: cleanName,
        branch,
        year,
        email: cleanEmail,
        passwordHash: btoa(password),
        createdAt: Date.now(),
        lastSignInAt: Date.now(),
      };
      users.push(user);
      localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
      return {
        user: { id: user.id, name: user.name, branch: user.branch, year: user.year, email: user.email },
        mode: 'local',
        needsEmailConfirm: false,
      };
    }

    const sb = await this.getClient();
    if (!sb) throw new Error('Could not initialize Supabase client. Check your Project URL.');

    const { data, error } = await sb.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: { full_name: cleanName, branch, year },
      },
    });
    if (error) throw new Error(error.message || 'Registration failed.');

    const supaUser = data.user;
    this.session = data.session || null;

    if (this.session && supaUser) {
      await sb.from('profiles').upsert({
        id: supaUser.id,
        full_name: cleanName,
        branch,
        year,
        email: cleanEmail,
        last_sign_in_at: new Date().toISOString(),
      });
      await this.logActivity({
        eventType: 'register',
        actorName: `${cleanName} (${year} ${branch})`,
        summary: `${cleanName} registered a new RSCOE student account`,
      });
    }

    return {
      user: {
        id: supaUser?.id || `supa-${Date.now()}`,
        name: cleanName,
        branch,
        year,
        email: cleanEmail,
      },
      mode: 'supabase',
      needsEmailConfirm: !this.session,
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
      match.lastSignInAt = Date.now();
      localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
      return {
        user: { id: match.id, name: match.name, branch: match.branch, year: match.year, email: match.email },
        mode: 'local',
      };
    }

    const sb = await this.getClient();
    if (!sb) throw new Error('Could not initialize Supabase client.');

    const { data, error } = await sb.auth.signInWithPassword({ email: cleanEmail, password });
    if (error) throw new Error(error.message || 'Invalid email or password.');

    this.session = data.session;
    const u = data.user;
    const meta = u?.user_metadata || {};
    let profile = {
      id: u.id,
      name: meta.full_name || cleanEmail.split('@')[0],
      branch: meta.branch || 'Computer',
      year: meta.year || 'SE',
      email: cleanEmail,
    };

    await sb.from('profiles').upsert({
      id: u.id,
      full_name: profile.name,
      branch: profile.branch,
      year: profile.year,
      email: cleanEmail,
      last_sign_in_at: new Date().toISOString(),
    });

    const { data: row } = await sb.from('profiles').select('*').eq('id', u.id).maybeSingle();
    if (row) {
      profile = {
        id: row.id,
        name: row.full_name,
        branch: row.branch,
        year: row.year,
        email: row.email,
      };
    }

    await this.logActivity({
      eventType: 'sign_in',
      actorName: `${profile.name} (${profile.year} ${profile.branch})`,
      summary: `${profile.name} signed in to RSCOE Marketplace`,
    });

    return { user: profile, mode: 'supabase' };
  }

  async signOut() {
    const sb = await this.getClient();
    if (sb) {
      await sb.auth.signOut().catch(() => {});
    }
    this.session = null;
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
    const sb = await this.getClient();
    if (!sb) return null;
    const { data, error } = await sb
      .from('listings')
      .select('*')
      .order('created_at', { ascending: false });
    if (error || !Array.isArray(data)) return null;
    return data.map(mapListingRow);
  }

  async createListing(item) {
    const sb = await this.getClient();
    if (!sb) return { synced: false, reason: 'local' };
    if (!this.session?.user?.id) {
      return { synced: false, reason: 'auth_required' };
    }
    const { error } = await sb.from('listings').insert({
      id: item.id,
      user_id: this.session.user.id,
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
      status: 'available',
      created_at: item.createdAt,
    });
    if (error) {
      console.error('Supabase createListing error:', error);
      return { synced: false, reason: error.message };
    }
    await this.logActivity({
      eventType: 'list_item',
      actorName: item.seller,
      summary: `${item.seller} listed "${item.title}" (${item.mode === 'exchange' ? 'Exchange' : `₹${item.price}`})`,
      listingId: item.id,
    });
    return { synced: true };
  }

  async updateListingStatus(listingId, status, actorName = 'Seller', listingTitle = '') {
    const sb = await this.getClient();
    if (!sb || !this.session?.user?.id) return false;
    const updates = {
      status,
      sold_at: status === 'available' ? null : Date.now(),
    };
    if (status === 'available') {
      updates.buyer_id = null;
      updates.buyer_name = '';
    }
    const { error } = await sb
      .from('listings')
      .update(updates)
      .eq('id', listingId)
      .eq('user_id', this.session.user.id);
    if (error) return false;

    await this.logActivity({
      eventType: status === 'available' ? 'relist_item' : 'mark_sold',
      actorName,
      summary: status === 'available'
        ? `${actorName} re-listed "${listingTitle}" as available`
        : `${actorName} marked "${listingTitle}" as ${status}`,
      listingId,
    });
    return true;
  }

  async deleteListing(listingId) {
    const sb = await this.getClient();
    if (!sb || !this.session?.user?.id) return false;
    const { error } = await sb
      .from('listings')
      .delete()
      .eq('id', listingId)
      .eq('user_id', this.session.user.id);
    return !error;
  }

  // ---------------- ATOMIC BUY / EXCHANGE ----------------
  async buyOrExchangeListing({ txId, listingId, dealType, swapOffer = '', buyerName, buyerEmail = '' }) {
    const sb = await this.getClient();
    if (!sb) return { synced: false, mode: 'local' };
    if (!this.session?.user?.id) {
      throw new Error('Please sign in with your RSCOE account to complete a live purchase or exchange.');
    }
    const { data, error } = await sb.rpc('complete_marketplace_order', {
      p_tx_id: txId,
      p_listing_id: listingId,
      p_deal_type: dealType,
      p_swap_offer: swapOffer,
      p_buyer_name: buyerName,
      p_buyer_email: buyerEmail,
      p_now_ms: Date.now(),
    });
    if (error) {
      throw new Error(error.message || 'Could not complete order.');
    }
    return { synced: true, mode: 'supabase', data };
  }

  async fetchTransactions() {
    const sb = await this.getClient();
    if (!sb || !this.session?.user?.id) return null;
    const { data, error } = await sb
      .from('transactions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    if (error || !Array.isArray(data)) return null;
    return data.map(mapTransactionRow);
  }

  // ---------------- SAVED, INQUIRIES & ACTIVITY LOG ----------------
  async fetchSavedIds() {
    const sb = await this.getClient();
    if (!sb || !this.session?.user?.id) return null;
    const { data, error } = await sb
      .from('saved_items')
      .select('listing_id')
      .eq('user_id', this.session.user.id);
    if (error || !Array.isArray(data)) return null;
    return data.map((r) => r.listing_id);
  }

  async setSaved(listingId, isSaved) {
    const sb = await this.getClient();
    if (!sb || !this.session?.user?.id) return false;
    if (isSaved) {
      const { error } = await sb
        .from('saved_items')
        .upsert({ user_id: this.session.user.id, listing_id: listingId }, { onConflict: 'user_id,listing_id' });
      return !error;
    }
    const { error } = await sb
      .from('saved_items')
      .delete()
      .eq('user_id', this.session.user.id)
      .eq('listing_id', listingId);
    return !error;
  }

  async fetchInquiries() {
    const sb = await this.getClient();
    if (!sb || !this.session?.user?.id) return null;
    const { data, error } = await sb
      .from('inquiries')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    if (error || !Array.isArray(data)) return null;
    return data.map(mapInquiryRow);
  }

  async createInquiry(inq) {
    const sb = await this.getClient();
    if (!sb || !this.session?.user?.id) return false;
    const { error } = await sb.from('inquiries').insert({
      id: inq.id,
      listing_id: inq.itemId,
      listing_title: inq.itemTitle,
      sender_id: this.session.user.id,
      sender_name: inq.sender,
      seller_id: inq.sellerId || null,
      message: inq.message,
      created_at: inq.createdAt,
    });
    if (error) return false;
    await this.logActivity({
      eventType: 'offer_sent',
      actorName: inq.sender,
      summary: `${inq.sender} sent a pickup offer on "${inq.itemTitle}"`,
      listingId: inq.itemId,
    });
    return true;
  }

  async fetchActivityLog() {
    const sb = await this.getClient();
    if (!sb) return null;
    const { data, error } = await sb
      .from('activity_log')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(25);
    if (error || !Array.isArray(data)) return null;
    return data.map(mapActivityRow);
  }

  async logActivity({ eventType, actorName, summary, listingId = '' }) {
    const sb = await this.getClient();
    if (!sb || !this.session?.user?.id) return false;
    const { error } = await sb.from('activity_log').insert({
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      event_type: eventType,
      actor_id: this.session.user.id,
      actor_name: actorName,
      summary,
      listing_id: listingId,
      created_at: Date.now(),
    });
    return !error;
  }
}
