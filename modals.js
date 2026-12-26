export const MODALS_HTML = `
  <div id="detailModal" class="modal-backdrop" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="ticketTitle">
    <div class="ticket-modal">
      <div class="ticket-ribbon">
        <span>RSCOE CAMPUS EXCHANGE PASS</span>
        <span id="ticketStatusBadge" class="status-pill status-available">● AVAILABLE</span>
      </div>
      <button class="modal-close-btn" data-close-modal="detailModal" type="button" aria-label="Close">✕</button>
      <div class="ticket-upper">
        <div class="ticket-photo-wrap">
          <img id="ticketImg" src="" alt="Item photo" />
          <span id="ticketModeTag" class="mode-badge mode-both">Buy or Swap</span>
        </div>
        <div class="ticket-header-info">
          <div class="ticket-top-meta">
            <span id="ticketCategory" class="glass-badge">Category</span>
            <span id="ticketSerial" class="mono-tag muted">RSCOE-ES1311L-001</span>
          </div>
          <h3 id="ticketTitle" class="ticket-title">Item Title</h3>
          <p id="ticketDesc" class="ticket-desc"></p>
          <div class="ticket-price-row">
            <div>
              <span class="price-caption">ASKING PRICE</span>
              <strong id="ticketPrice" class="ticket-price">₹450</strong>
            </div>
            <div id="ticketSwapBox" class="ticket-swap-box">
              <span class="price-caption">OPEN TO SWAP FOR</span>
              <p id="ticketSwapText"></p>
            </div>
          </div>
          <div class="ticket-facts">
            <div class="fact-item"><span>Condition</span><strong id="ticketCondition">Good</strong></div>
            <div class="fact-item"><span>Pickup Landmark</span><strong id="ticketPickup">RSCOE Central Library Steps</strong></div>
            <div class="fact-item"><span>Verified Seller</span><strong id="ticketSeller">RSCOE Student</strong></div>
          </div>
        </div>
      </div>

      <div class="ticket-perforation" aria-hidden="true">
        <span class="notch-left"></span>
        <span class="perf-dashes"></span>
        <span class="notch-right"></span>
      </div>

      <div class="ticket-lower">
        <div id="ticketDealBar" class="ticket-deal-bar">
          <div id="ticketDealNote" class="ticket-deal-note">Instant campus order — recorded in real time.</div>
          <div class="ticket-deal-actions">
            <button id="ticketBuyBtn" class="tactile-btn tactile-primary" type="button"><span class="tactile-face">Buy Now →</span></button>
            <button id="ticketExchangeBtn" class="tactile-btn tactile-glass" type="button"><span class="tactile-face">⇄ Claim Exchange</span></button>
          </div>
        </div>

        <div id="sellerManageBar" class="seller-manage-bar hidden">
          <span class="price-caption">SELLER CONTROLS (YOUR LISTING)</span>
          <div class="ticket-deal-actions">
            <button id="sellerToggleStatusBtn" class="tactile-btn tactile-glass" type="button"><span class="tactile-face">Mark as Sold</span></button>
            <button id="sellerDeleteBtn" class="tactile-btn tactile-glass danger-btn" type="button"><span class="tactile-face">Delete Listing</span></button>
          </div>
        </div>

        <div class="ticket-contact-bar">
          <div>
            <span class="price-caption">DIRECT CAMPUS CONTACT</span>
            <code id="ticketContact" class="contact-code"></code>
          </div>
          <div class="ticket-contact-actions">
            <button id="copyContactBtn" class="tactile-btn tactile-glass" type="button"><span class="tactile-face">Copy Contact</span></button>
            <button id="ticketSaveBtn" class="tactile-btn tactile-glass" type="button"><span class="tactile-face">Save Item</span></button>
          </div>
        </div>
        <form id="inquiryForm" class="inquiry-form">
          <label for="inquiryMsg" class="price-caption">SEND DIRECT INQUIRY OR SWAP OFFER</label>
          <div class="inquiry-row">
            <input id="inquiryMsg" type="text" required placeholder="Hi! Is this still available? Can we meet at RSCOE Canteen after lecture?" />
            <button class="tactile-btn tactile-primary" type="submit"><span class="tactile-face">Send Offer →</span></button>
          </div>
        </form>
      </div>
    </div>
  </div>

  <div id="postModal" class="modal-backdrop" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="postModalTitle">
    <div class="glass-modal post-modal">
      <button class="modal-close-btn" data-close-modal="postModal" type="button" aria-label="Close">✕</button>
      <span class="mono-tag accent-indigo">NEW CAMPUS LISTING</span>
      <h3 id="postModalTitle" class="modal-title">Post an Item to RSCOE 3D Stage</h3>
      <form id="postItemForm" class="modal-form">
        <div class="form-grid-2">
          <label class="field"><span>Item Title *</span><input name="title" type="text" required placeholder="e.g. Scientific Calculator" /></label>
          <label class="field">
            <span>Category *</span>
            <select name="category" required>
              <option value="Books & Notes">Books &amp; Notes</option>
              <option value="Electronics">Electronics</option>
              <option value="Stationery & Drawing">Stationery &amp; Drawing</option>
              <option value="Calculators">Calculators</option>
              <option value="Lab Gear">Lab Gear</option>
              <option value="Hostel & Study">Hostel &amp; Study</option>
            </select>
          </label>
        </div>
        <div class="form-grid-3">
          <label class="field">
            <span>Listing Mode *</span>
            <select name="mode" id="postModeSelect" required>
              <option value="both">Buy or Swap</option>
              <option value="sale">For Sale</option>
              <option value="exchange">Exchange Only</option>
            </select>
          </label>
          <label class="field"><span>Price (₹)</span><input name="price" id="postPriceInput" type="number" min="0" value="350" /></label>
          <label class="field">
            <span>Condition *</span>
            <select name="condition" required>
              <option value="Like New">Like New</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
            </select>
          </label>
        </div>
        <div class="form-grid-2">
          <label class="field"><span>Swap Preference (Optional)</span><input name="swapFor" type="text" placeholder="e.g. TE OS Book or Breadboard Kit" /></label>
          <label class="field"><span>Campus Pickup Spot *</span><input name="pickup" type="text" required placeholder="e.g. RSCOE Central Library Steps" /></label>
        </div>
        <label class="field"><span>Description *</span><textarea name="description" rows="2" required placeholder="Share edition, usage condition, included accessories..."></textarea></label>
        <div class="form-grid-2">
          <label class="field"><span>Campus Contact Handle *</span><input name="contact" type="text" required placeholder="Department / Campus Contact" /></label>
          <label class="field"><span>Upload Photo (Optional)</span><input name="photoFile" id="postPhotoFile" type="file" accept="image/*" /></label>
        </div>
        <div class="field">
          <span>Or Pick a Campus Preset Photo</span>
          <div id="presetPhotoPicker" class="preset-photo-picker"></div>
        </div>
        <div class="modal-footer-actions">
          <button type="button" class="tactile-btn tactile-glass" data-close-modal="postModal"><span class="tactile-face">Cancel</span></button>
          <button type="submit" class="tactile-btn tactile-primary"><span class="tactile-face">Publish to 3D Marketplace →</span></button>
        </div>
      </form>
    </div>
  </div>

  <div id="authModal" class="modal-backdrop" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="authModalTitle">
    <div class="glass-modal auth-modal">
      <button class="modal-close-btn" data-close-modal="authModal" type="button" aria-label="Close">✕</button>
      <div class="db-status-row">
        <span class="mono-tag accent-indigo">RSCOE STUDENT ACCOUNT</span>
        <span id="dbStatusPill" class="db-status-pill">DB: LOCAL MODE</span>
      </div>
      <h3 id="authModalTitle" class="modal-title">Sign In or Register</h3>

      <div class="auth-tabs" role="tablist">
        <button class="auth-tab active" data-auth-tab="login" type="button">Sign In</button>
        <button class="auth-tab" data-auth-tab="register" type="button">Register</button>
        <button class="auth-tab" data-auth-tab="database" type="button">Supabase DB</button>
      </div>

      <div id="authErrorBox" class="auth-error hidden"></div>

      <div id="authTabLogin" class="auth-tab-pane">
        <form id="loginForm" class="modal-form">
          <label class="field"><span>RSCOE Email *</span><input name="email" type="email" required placeholder="shaurya.k@jspmrscoe.edu.in" /></label>
          <label class="field"><span>Password *</span><input name="password" type="password" required minlength="6" placeholder="Enter your password" /></label>
          <div class="modal-footer-actions">
            <button id="logoutBtn" type="button" class="tactile-btn tactile-glass hidden"><span class="tactile-face">Sign Out</span></button>
            <button type="submit" class="tactile-btn tactile-primary"><span class="tactile-face">Sign In →</span></button>
          </div>
        </form>
        <div class="or-divider"><span>OR QUICK JUDGE DEMO</span></div>
        <button id="quickDemoAuthBtn" class="tactile-btn tactile-glass full-width" type="button">
          <span class="tactile-face">⚡ 1-Click Demo Student (Shaurya • SE Computer)</span>
        </button>
      </div>

      <div id="authTabRegister" class="auth-tab-pane hidden">
        <form id="registerForm" class="modal-form">
          <label class="field"><span>Full Name *</span><input name="name" type="text" required placeholder="e.g. Shaurya Kumar" /></label>
          <div class="form-grid-2">
            <label class="field">
              <span>Branch *</span>
              <select name="branch" required>
                <option value="Computer">Computer</option>
                <option value="IT">IT</option>
                <option value="E&TC">E&amp;TC</option>
                <option value="Mechanical">Mechanical</option>
                <option value="Civil">Civil</option>
                <option value="Electrical">Electrical</option>
              </select>
            </label>
            <label class="field">
              <span>Year *</span>
              <select name="year" required>
                <option value="FE">FE</option>
                <option value="SE" selected>SE</option>
                <option value="TE">TE</option>
                <option value="BE">BE</option>
              </select>
            </label>
          </div>
          <label class="field"><span>RSCOE Email *</span><input name="email" type="email" required placeholder="name@jspmrscoe.edu.in" /></label>
          <label class="field"><span>Password (min 6 chars) *</span><input name="password" type="password" required minlength="6" placeholder="Create password" /></label>
          <div class="modal-footer-actions">
            <button type="submit" class="tactile-btn tactile-primary full-width"><span class="tactile-face">Create Student Account →</span></button>
          </div>
        </form>
      </div>

      <div id="authTabDatabase" class="auth-tab-pane hidden">
        <div class="db-help-box">
          Connect your free <strong>Supabase</strong> PostgreSQL database for real-time multi-device student registrations, sign-ins, listings, buy/sell orders &amp; live WebSocket sync. Run <code>supabase_schema.sql</code> in Supabase SQL Editor, then paste your Project URL and Anon Key below (or save them in <code>config.js</code>).
        </div>
        <form id="supabaseConfigForm" class="modal-form">
          <label class="field"><span>Supabase Project URL *</span><input id="supaHostInput" name="projectHost" type="text" placeholder="https://your-project.supabase.co" /></label>
          <label class="field"><span>Supabase Anon Public Key *</span><input id="supaKeyInput" name="anonKey" type="text" placeholder="eyJhbGciOi..." /></label>
          <div class="modal-footer-actions">
            <button id="clearSupaBtn" type="button" class="tactile-btn tactile-glass"><span class="tactile-face">Use Local Mode</span></button>
            <button type="submit" class="tactile-btn tactile-primary"><span class="tactile-face">Connect Supabase →</span></button>
          </div>
        </form>
      </div>
    </div>
  </div>

  <aside id="savedDrawer" class="drawer-backdrop" aria-hidden="true">
    <div class="glass-drawer">
      <div class="drawer-header">
        <div>
          <span class="mono-tag accent-indigo">REAL-TIME LEDGER</span>
          <h3>Orders, Saved &amp; Activity</h3>
        </div>
        <button class="modal-close-btn" data-close-modal="savedDrawer" type="button" aria-label="Close">✕</button>
      </div>
      <div class="drawer-body">
        <div class="drawer-section">
          <h4>Purchases &amp; Sales (<span id="drawerTxCount">0</span>)</h4>
          <div id="drawerTxList" class="drawer-list"></div>
        </div>
        <div class="drawer-section">
          <h4>Bookmarked Items (<span id="drawerSavedCount">0</span>)</h4>
          <div id="drawerSavedList" class="drawer-list"></div>
        </div>
        <div class="drawer-section">
          <h4>Direct Pickup Offers (<span id="drawerInquiryCount">0</span>)</h4>
          <div id="drawerInquiryList" class="drawer-list"></div>
        </div>
        <div class="drawer-section">
          <h4>Live Activity Log (<span id="drawerActivityCount">0</span>)</h4>
          <div id="drawerActivityList" class="drawer-list"></div>
        </div>
      </div>
    </div>
  </aside>

  <div id="toastStack" class="toast-stack" aria-live="polite"></div>
`;
