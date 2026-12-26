export const SECTIONS_HTML = `
  <div id="preloader" class="preloader" aria-hidden="true">
    <div class="preloader-core">
      <div class="helix-ring"><span></span><span></span><span></span></div>
      <div class="preloader-meta">
        <span class="mono-tag">RSCOE // ES1311L</span>
        <span id="preloaderPct" class="preloader-pct">00%</span>
      </div>
      <div class="preloader-bar"><div id="preloaderFill" class="preloader-fill"></div></div>
    </div>
  </div>

  <canvas id="webgl-canvas" aria-hidden="true"></canvas>
  <canvas id="hud-canvas" aria-hidden="true"></canvas>
  <canvas id="glass-cursor-canvas" aria-hidden="true"></canvas>

  <header class="glass-nav-wrap">
    <nav class="glass-nav" aria-label="Primary Navigation">
      <a href="#hero" class="brand-lockup">
        <span class="brand-orb-dot"></span>
        <span class="brand-text">
          <strong>RSCOE</strong>
          <small>MARKETPLACE 3D</small>
        </span>
      </a>
      <div class="nav-links">
        <a href="#stage" class="nav-link active" data-chapter="1">3D Stage</a>
        <a href="#marketplace" class="nav-link" data-chapter="2">Browse</a>
        <a href="#architecture" class="nav-link" data-chapter="3">How It Works</a>
        <a href="#roadmap" class="nav-link" data-chapter="4">Roadmap</a>
      </div>
      <div class="nav-actions">
        <button id="openSavedBtn" class="glass-icon-btn" type="button" title="Saved & Activity">
          <span class="btn-label-sm">Saved</span>
          <span id="savedCountBadge" class="count-pill">0</span>
        </button>
        <button id="openPostBtn" class="tactile-btn tactile-primary" type="button">
          <span class="tactile-face">+ Post Item</span>
        </button>
        <button id="openAuthBtn" class="glass-user-btn" type="button">
          <span class="status-dot"></span>
          <span id="authBtnLabel">Student Profile</span>
        </button>
      </div>
    </nav>
  </header>

  <aside class="chapter-rail" aria-label="Page Chapters">
    <button class="chapter-pip active" data-target="#hero" data-index="0"><span>01</span><em>Hero</em></button>
    <button class="chapter-pip" data-target="#stage" data-index="1"><span>02</span><em>3D Stage</em></button>
    <button class="chapter-pip" data-target="#marketplace" data-index="2"><span>03</span><em>Market</em></button>
    <button class="chapter-pip" data-target="#architecture" data-index="3"><span>04</span><em>System</em></button>
    <button class="chapter-pip" data-target="#roadmap" data-index="4"><span>05</span><em>Roadmap</em></button>
  </aside>

  <main>
    <section id="hero" class="section hero-section" data-chapter-index="0">
      <div class="hero-inner">
        <div class="hero-top-pill">
          <span class="pulse-dot"></span>
          <span class="mono-tag">COMMUNITY ENGAGEMENT PROJECT • ES1311L</span>
          <span class="divider-dot">•</span>
          <span class="mono-tag muted">MOVE CURSOR TO SWEEP WEBGL2 LIQUID GLASS</span>
        </div>

        <div class="monolith-title-wrap">
          <h1 class="monolith-title" aria-label="RSCOE Campus Marketplace">
            <span class="title-line line-back">RSCOE</span>
            <span class="title-line line-front">MARKETPLACE</span>
          </h1>
          <p class="hero-subtitle">
            The verified <strong>student-to-student</strong> 3D hub to buy, sell &amp; swap engineering books, calculators, lab gear, and electronics right on campus—zero middlemen, zero WhatsApp chaos.
          </p>
        </div>

        <div class="hero-cta-zone" id="elasticCtaZone">
          <canvas id="elasticCanvas" class="elastic-canvas" aria-hidden="true"></canvas>
          <a href="#stage" id="elasticPrimaryBtn" class="elastic-pill-btn">
            <span class="elastic-sheen"></span>
            <span class="elastic-label">Enter 3D Stage →</span>
          </a>
          <button id="heroPostBtn" class="tactile-btn tactile-glass" type="button">
            <span class="tactile-face">List Your Gear</span>
          </button>
          <button id="heroDemoLoginBtn" class="tactile-btn tactile-ghost" type="button">
            <span class="tactile-face">1-Click Demo Student</span>
          </button>
        </div>

        <div class="hero-bottom-bar">
          <div class="hud-control-dock" role="group" aria-label="3D Particle HUD Modes">
            <span class="hud-dock-label">WEBGL HUD</span>
            <button class="hud-mode-btn active" data-hud="track" type="button">TRACK</button>
            <button class="hud-mode-btn active" data-hud="links" type="button">LINKS</button>
            <button class="hud-mode-btn active" data-hud="scan" type="button">SCAN</button>
            <button class="hud-mode-btn" data-hud="pulse" type="button">PULSE</button>
          </div>

          <div class="hero-metrics">
            <div class="metric-chip"><strong id="heroListingCount">6</strong><span>Active Listings</span></div>
            <div class="metric-chip"><strong>₹0</strong><span>Platform Fees</span></div>
            <div class="metric-chip"><strong>100%</strong><span>RSCOE Verified</span></div>
          </div>
        </div>
      </div>
    </section>

    <section id="scrollZoomPortal" class="szr-section" aria-label="Scroll Zoom Reveal Showcase">
      <div class="szr-sticky">
        <div class="szr-side-word szr-left" id="szrWordLeft" aria-hidden="true">CAMPUS</div>
        <div class="szr-side-word szr-right" id="szrWordRight" aria-hidden="true">EXCHANGE</div>
        <div class="szr-frame" id="szrFrame">
          <img src="assets/item_6.jpg" alt="RSCOE Student Study & Tech Exchange" class="szr-media" />
          <div class="szr-scrim"></div>
          <div class="szr-overlay" id="szrOverlay">
            <span class="mono-tag">SCROLL ZOOM REVEAL // RSCOE PUNE</span>
            <h2>Every Semester. Zero Waste.</h2>
            <p>Pass down books, drafters, calculators, Arduino kits &amp; hostel gear directly across FE–BE branches with verified campus handoffs.</p>
          </div>
        </div>
      </div>
    </section>

    <section id="stage" class="band-stone stage-section" data-chapter-index="1">
      <div class="section-inner">
        <div class="section-header-row">
          <div>
            <span class="chapter-kicker">02 // INTERACTIVE 3D SHOWCASE</span>
            <h2 class="section-title">Orbit Campus Essentials</h2>
          </div>
          <p class="section-desc">
            Spin the physical <strong>DetentKnob</strong> dial, drag the stage, or use arrow keys to orbit featured RSCOE listings. Click the active card to inspect its Campus Pickup Pass.
          </p>
        </div>

        <div class="orbital-stage-shell zoom-reveal" id="orbitalStageShell">
          <div id="stageBgWord" class="stage-bg-word" aria-hidden="true">BOOKS &amp; NOTES</div>
          <div class="stage-pedestal" aria-hidden="true"><div class="pedestal-ring"></div></div>
          <div id="orbitalTrack" class="orbital-track" role="region" aria-label="3D Product Carousel"></div>

          <div class="stage-inspector-bar">
            <div class="stage-active-info">
              <div class="stage-badges">
                <span id="stageCatBadge" class="glass-badge">Books &amp; Notes</span>
                <span id="stageModeBadge" class="mode-badge mode-both">Buy or Swap</span>
                <span id="stageCondBadge" class="cond-badge">Good</span>
              </div>
              <h3 id="stageItemTitle" class="stage-item-title">SE Computer Engineering Books + Handwritten Spiral Notes Bundle</h3>
              <p id="stageItemMeta" class="stage-item-meta">Pickup: RSCOE Central Library Steps</p>
            </div>
            <div class="stage-active-cta">
              <div class="stage-price-block">
                <span class="price-caption">CAMPUS PRICE</span>
                <strong id="stageItemPrice" class="stage-price">₹450</strong>
              </div>
              <button id="stageInspectBtn" class="tactile-btn tactile-primary" type="button">
                <span class="tactile-face">Inspect Pass →</span>
              </button>
            </div>
          </div>

          <div class="detent-console">
            <button id="stagePrevBtn" class="tactile-btn tactile-round" type="button" aria-label="Previous Item">
              <span class="tactile-face">←</span>
            </button>
            <div class="detent-knob-module">
              <div id="detentTicks" class="detent-ticks" aria-hidden="true"></div>
              <div id="detentKnob" class="detent-knob" tabindex="0" role="slider" aria-label="Rotate 3D Product Showcase" aria-valuemin="1" aria-valuemax="6" aria-valuenow="1">
                <div class="knob-cap">
                  <span class="knob-indicator"></span>
                  <span id="knobIndexReadout" class="knob-readout">01</span>
                </div>
              </div>
              <div class="detent-caption">
                <span class="mono-tag">DETENT DIAL</span>
                <small>Drag, scroll, or use ← →</small>
              </div>
            </div>
            <button id="stageNextBtn" class="tactile-btn tactile-round" type="button" aria-label="Next Item">
              <span class="tactile-face">→</span>
            </button>
          </div>
        </div>
      </div>
    </section>

    <section id="marketplace" class="band-light marketplace-section" data-chapter-index="2">
      <div class="section-inner">
        <div class="section-header-row">
          <div>
            <span class="chapter-kicker">03 // LIVE CAMPUS DIRECTORY</span>
            <h2 class="section-title">Browse Verified Listings</h2>
          </div>
          <div class="results-counter-pill"><span id="gridCountText">Showing 6 of 6 listings</span></div>
        </div>

        <div class="filter-glass-panel zoom-reveal">
          <div class="search-input-wrap">
            <input id="searchInput" type="search" placeholder="Search books, calculator, Arduino, drafter, pickup spot..." autocomplete="off" />
          </div>
          <div class="filter-selects">
            <select id="modeFilter" aria-label="Filter by Mode">
              <option value="all">All Modes</option>
              <option value="sale">For Sale</option>
              <option value="exchange">Exchange Only</option>
              <option value="both">Buy or Swap</option>
            </select>
            <select id="conditionFilter" aria-label="Filter by Condition">
              <option value="all">Any Condition</option>
              <option value="Like New">Like New</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
            </select>
            <select id="sortFilter" aria-label="Sort Listings">
              <option value="newest">Sort: Featured</option>
              <option value="price-asc">Price: Low → High</option>
              <option value="price-desc">Price: High → Low</option>
            </select>
          </div>
        </div>

        <div id="categoryPills" class="category-pills" role="tablist" aria-label="Item Categories"></div>
        <div id="listingsGrid" class="listings-grid"></div>
      </div>
    </section>

    <section id="architecture" class="band-stone architecture-section" data-chapter-index="3">
      <div class="section-inner">
        <div class="section-header-row">
          <div>
            <span class="chapter-kicker">04 // PROJECT ARCHITECTURE</span>
            <h2 class="section-title">Built by RSCOE Students, for Students</h2>
          </div>
          <p class="section-desc">
            Solving campus textbook waste, scattered WhatsApp threads, and unsafe external resale sites with one verified student network.
          </p>
        </div>

        <div class="bento-grid zoom-reveal">
          <article class="glass-card bento-problem">
            <span class="mono-tag accent-rose">THE CAMPUS PROBLEM</span>
            <h3>Why Students Lose Money Every Semester</h3>
            <ul class="clean-list">
              <li><strong>Too Expensive:</strong> New reference books, engineering drafters, lab coats, and microcontrollers drain student budgets each term.</li>
              <li><strong>Scattered Info:</strong> Listings vanish inside noisy WhatsApp groups and personal DMs with zero search or filtering.</li>
              <li><strong>No Central Trust:</strong> General e-commerce &amp; public resale platforms invite outsiders and awkward off-campus meetups.</li>
            </ul>
          </article>

          <article class="glass-card bento-solution">
            <span class="mono-tag accent-emerald">OUR ANSWER</span>
            <h3>One Verified Campus Exchange</h3>
            <div class="solution-pills">
              <div class="sol-chip"><strong>Affordability</strong><span>Up to 70% savings on semester gear</span></div>
              <div class="sol-chip"><strong>Convenience</strong><span>Meet at Library, Canteen, or Building A</span></div>
              <div class="sol-chip"><strong>Sustainability</strong><span>Extend lifecycle of academic hardware</span></div>
              <div class="sol-chip"><strong>Community</strong><span>Exclusive to RSCOE campus peers</span></div>
            </div>
          </article>

          <article class="glass-card bento-flow">
            <span class="mono-tag accent-indigo">4-STEP CAMPUS WORKFLOW</span>
            <div class="flow-steps">
              <div class="flow-step"><span class="step-num">01</span><h4>Set Campus Profile</h4><p>Select your RSCOE branch, year, and college identity in seconds.</p></div>
              <div class="flow-step"><span class="step-num">02</span><h4>Post Your Item</h4><p>Upload a photo, choose Sale, Exchange, or Both, and set a campus pickup spot.</p></div>
              <div class="flow-step"><span class="step-num">03</span><h4>Search &amp; Orbit</h4><p>Filter by subject, condition, or budget—or spin the 3D showcase stage.</p></div>
              <div class="flow-step"><span class="step-num">04</span><h4>Meet &amp; Swap</h4><p>Send a direct inquiry, copy seller contact, and hand off safely on campus.</p></div>
            </div>
          </article>

          <article class="glass-card bento-stack">
            <span class="mono-tag accent-cyan">SYSTEM TECH STACK</span>
            <h3>Production Campus Architecture</h3>
            <div class="stack-rows">
              <div class="stack-row"><span class="stack-layer">FRONTEND</span><strong>HTML5 • CSS3 • Vanilla JS • Three.js WebGL2 Liquid Glass</strong></div>
              <div class="stack-row"><span class="stack-layer">AUTH &amp; IDENTITY</span><strong>Supabase GoTrue JWT (Real Sign Up, Login &amp; Sessions)</strong></div>
              <div class="stack-row"><span class="stack-layer">DATABASE</span><strong>Supabase PostgreSQL + Row Level Security (RLS)</strong></div>
              <div class="stack-row"><span class="stack-layer">DEPLOYMENT</span><strong>Vercel Global Edge + Hybrid Offline Fallback</strong></div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section id="roadmap" class="band-light roadmap-section" data-chapter-index="4">
      <div class="section-inner">
        <div class="section-header-row">
          <div>
            <span class="chapter-kicker">05 // EXECUTION ROADMAP</span>
            <h2 class="section-title">From Campus Survey to Launch</h2>
          </div>
        </div>

        <div class="roadmap-track zoom-reveal">
          <div class="roadmap-node done"><span class="node-idx">01</span><h4>Survey Students</h4><p>Collected pain points across FE–BE branches on textbook &amp; lab gear costs.</p><span class="node-status">Completed</span></div>
          <div class="roadmap-node done"><span class="node-idx">02</span><h4>Design Phase</h4><p>Crafted student-first UX, pickup pass flow, and 3D WebGL visual identity.</p><span class="node-status">Completed</span></div>
          <div class="roadmap-node active"><span class="node-idx">03</span><h4>Develop</h4><p>Interactive 3D frontend live with listings, search, filters, profiles &amp; swap offers.</p><span class="node-status">In Progress</span></div>
          <div class="roadmap-node"><span class="node-idx">04</span><h4>Test &amp; Refine</h4><p>Pilot testing with RSCOE departments and Flask + SQLite backend integration.</p><span class="node-status">Next</span></div>
          <div class="roadmap-node"><span class="node-idx">05</span><h4>Campus Launch</h4><p>Full rollout to all JSPM's RSCOE students ahead of next semester's book rush.</p><span class="node-status">Planned</span></div>
        </div>

        <footer class="site-footer glass-card zoom-reveal">
          <div class="footer-left">
            <div class="brand-lockup">
              <span class="brand-orb-dot"></span>
              <span class="brand-text">
                <strong>RSCOE College Marketplace</strong>
                <small>Community Engagement Project (ES1311L)</small>
              </span>
            </div>
            <p class="team-credit">Team: <strong>Sanskruti, Sneha, Shaurya, Krishna &amp; Vishal</strong> • Built for RSCOE Students</p>
          </div>
          <div class="footer-right">
            <button id="footerPostBtn" class="tactile-btn tactile-primary" type="button"><span class="tactile-face">+ Post Campus Item</span></button>
            <a href="#hero" class="tactile-btn tactile-glass"><span class="tactile-face">Back to Top ↑</span></a>
          </div>
        </footer>
      </div>
    </section>
  </main>
`;
