/**
 * ARGENTINA GATEWAY - SHARED NAVIGATION, MARKET TICKER & FOOTER ENGINE
 * Actualizado con Market Ticker fijo superior y logotipos de fondo transparente.
 */

document.addEventListener("DOMContentLoaded", () => {
  const currentPath = window.location.pathname.split("/").pop() || "index.html";

  // Market Ticker superior
  const tickerHTML = `
    <div id="market-ticker" role="region" aria-label="Market Ticker">
      <div class="ticker-inner" style="display: flex; justify-content: space-between; align-items: center; width: 100%; max-width: 1400px; margin: 0 auto; padding: 0 24px; font-family: var(--font-data); font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color:white;">
        <div style="display: flex; gap: 20px; overflow-x: auto; white-space: nowrap; scrollbar-width: none;">
          <span style="display: flex; align-items: center; gap: 6px;">
            <span style="color: var(--ag-copper);">MERVAL:</span> <strong>1,842,500</strong> <span style="color: #10B981;">+1.45%</span>
          </span>
          <span data-ticker="RIGI: inversión aprobada acumulada" style="display: flex; align-items: center; gap: 6px;">
            <span style="color: var(--ag-copper);">RIGI:</span> <strong data-ticker-value>—</strong> <span data-ticker-change></span>
          </span>
          <span data-ticker="Dólar mayorista (Com. A3500)" style="display: flex; align-items: center; gap: 6px;">
            <span style="color: var(--ag-copper);">USD/ARS:</span> <strong data-ticker-value>—</strong> <span data-ticker-change></span>
          </span>
          <span data-ticker="Riesgo país (EMBI)" style="display: flex; align-items: center; gap: 6px;">
            <span style="color: var(--ag-copper);">Country Risk:</span> <strong data-ticker-value>—</strong> <span data-ticker-change></span>
          </span>
          <span data-ticker="Inflación mensual (IPC INDEC)" style="display: flex; align-items: center; gap: 6px;">
            <span style="color: var(--ag-copper);">Inflation (m/m):</span> <strong data-ticker-value>—</strong> <span data-ticker-change></span>
          </span>
        </div>
        <div style="display: none; @media(min-width: 1024px){display:flex;} align-items: center; gap: 8px; color: var(--ag-copper); white-space: nowrap;">
          <span>AG SYSTEM: <strong style="color: #10B981;">ONLINE</strong></span>
        </div>
      </div>
    </div>
  `;

  const navHTML = `
    <nav id="main-nav" role="navigation" aria-label="Main Navigation">
      <div class="nav-inner">
        <a href="index.html" class="nav-logo" title="Argentina Gateway Home">
          <img src="Logo AG tr1.png" alt="Argentina Gateway - Strategic Intelligence Platform Logo" class="nav-logo-img" style="background: transparent; border: none; box-shadow: none;">
         
        </a>

        <ul class="nav-links">
          <li><a href="outlook.html" ${currentPath === "outlook.html" ? 'aria-current="page"' : ''}>AG Outlook™</a></li>
          <li><a href="radar.html" ${currentPath === "radar.html" ? 'aria-current="page"' : ''}>AG Radar™</a></li>
          <li><a href="network.html" ${currentPath === "network.html" ? 'aria-current="page"' : ''}>AG Network™</a></li>
          <li><a href="why-argentina.html" ${currentPath === "why-argentina.html" ? 'aria-current="page"' : ''}>Why Argentina</a></li>
           <li><a href="sectors.html" ${currentPath === "sectors.html" ? 'aria-current="page"' : ''}>Sectors</a></li>
          <li><a href="contact.html" class="nav-cta">Get Access</a></li>
        </ul>

        <button class="nav-toggle" aria-label="Abrir menú principal" aria-expanded="false" id="navToggleBtn">
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>

      <div class="mobile-menu" id="mobileMenu">
        <a href="outlook.html" ${currentPath === "outlook.html" ? 'aria-current="page"' : ''}>AG Outlook™</a>
        <a href="radar.html" ${currentPath === "radar.html" ? 'aria-current="page"' : ''}>AG Radar™</a>
        <a href="network.html" ${currentPath === "network.html" ? 'aria-current="page"' : ''}>AG Network™</a>
         <a href="why-argentina.html" ${currentPath === "why-argentina.html" ? 'aria-current="page"' : ''}>Why Argentina</a>
        <a href="contact.html" class="m-cta">Get Access</a>
      </div>
    </nav>
  `;

  const footerHTML = `
    <footer role="contentinfo">
      <div class="ft-in">
        <div class="ft-grid">
          <div class="ft-brand">
            <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px;">
              <img src="Logo AG tr1.png" alt="Argentina Gateway Logo" style="height: 36px; width: auto; object-fit: contain; background: transparent; border: none; box-shadow: none;">
              <span style="font-family: var(--font-data); font-size: 13px; font-weight: 550; color: var(--ag-paper); letter-spacing: 0.05em;"></span>
            </div>
            <p>Independent strategic intelligence for companies selling, sourcing, investing and operating across Argentina's key sectors.</p>
            <p style="font-family: var(--font-data); font-size: 12px; color: var(--ag-copper); margin-top: 12px;">Market → Sector → Project → Milestone → Procurement</p>
          </div>
                    <div class="ft-col">
            <h5>Products</h5>
            <a href="outlook.html" title="AG Outlook Commercial Intelligence">AG Outlook™</a>
            <a href="radar.html" title="AG Radar Project & Procurement">AG Radar™</a>
            <a href="network.html" title="AG Network Business Directory">AG Network™</a>
          </div>
          <div class="ft-col">
            <h5>Sectors</h5>
            <a href="sectors.html#oil-gas" title="Energy and LNG Sector Intelligence">Energy</a>
            <a href="sectors.html#lithium" title="Mining and Critical Minerals Intelligence">Mining</a>
            <a href="critical-infrastructure.html" title="Critical Infrastructure Intelligence">Critical Infrastructure</a>
          </div>
          <div class="ft-col">
            <h5>Platform</h5>
            <a href="methodology.html" title="Methodology and Verifiable Intel">Methodology</a>
            <a href="index.html#products" title="Intelligence System Architecture">Intelligence System</a>
            <a href="knowledge.html" title="Contact">Knowledge</a>
          </div>
        </div>
       <div class="ft-bottom">
          <p>&copy; ${new Date().getFullYear()} Argentina Gateway by Cyrano SAS, France. All rights reserved.</p>
          <div style="display: flex; gap: 20px;">
          
          <li><a href="about.html" class="nav-cta">About</a></li>
            <a href="privacy.html">Privacy Policy</a>
            <a href="terms.html">Terms of Use</a>
            <li><a href="contact.html" class="nav-cta">Contact</a></li>
          </div>
        </div>
      </div>
    </footer>
  `;

  // Inyectar el Ticker y el Nav en el placeholder del header
  const navPlaceholder = document.getElementById("nav-placeholder");
  if (navPlaceholder) {
    navPlaceholder.innerHTML = tickerHTML + navHTML;
  }

  const footerPlaceholder = document.getElementById("footer-placeholder");
  if (footerPlaceholder) footerPlaceholder.innerHTML = footerHTML;

  // Valores del ticker en vivo desde Supabase (refresco cada 5 min)
  updateMarketTicker();
  setInterval(updateMarketTicker, 5 * 60 * 1000);

  // Lógica del menú móvil
  const navToggleBtn = document.getElementById("navToggleBtn");
  const mobileMenu = document.getElementById("mobileMenu");

  if (navToggleBtn && mobileMenu) {
    navToggleBtn.addEventListener("click", () => {
      mobileMenu.classList.toggle("open");
      const isOpen = mobileMenu.classList.contains("open");
      navToggleBtn.setAttribute("aria-expanded", isOpen);
    });
  }

  // Inyectar estilos para mantener tanto el ticker como el header fijos (sticky) arriba
  if (!document.getElementById("sticky-header-style")) {
    const stickyHeaderStyle = document.createElement("style");
    stickyHeaderStyle.id = "sticky-header-style";
    stickyHeaderStyle.innerHTML = `
      #nav-placeholder {
        position: sticky;
        top: 0;
        z-index: 1000;
        width: 100%;
      }
      #market-ticker {
        background-color: #525E66; /* Cambiado al celeste del logo */
       order-bottom: 1px solid rgba(255, 255, 255, 0.2);
        height: 32px;
        display: flex;
        align-items: center;
        backdrop-filter: blur(8px);
      }
      #main-nav {
        position: relative;
        width: 100%;
      }
    `;
    document.head.appendChild(stickyHeaderStyle);
  }
});
/**
 * MARKET TICKER - datos en vivo desde Supabase
 * Llama a la función public.get_market_ticker() (ver ticker/get_market_ticker.sql).
 * La clave publishable es pública por diseño: solo permite ejecutar esa función.
 */
const SUPABASE_URL = "https://lhtjrtumabcmhhettwcq.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_g7SQKhVFavES_S7AIPlolQ_SW7ITbn5";

// Formato de cada indicador; upIsGood=false pinta en rojo las subas (riesgo país, dólar)
const TICKER_FORMATS = {
  "RIGI: inversión aprobada acumulada": { upIsGood: true,  format: (v) => `USD ${(v / 1000).toLocaleString("en-US", { maximumFractionDigits: 1 })}B` },
  "Dólar mayorista (Com. A3500)":       { upIsGood: false, format: (v) => v.toLocaleString("en-US", { maximumFractionDigits: 2 }) },
  "Riesgo país (EMBI)":                 { upIsGood: false, format: (v) => `${v.toLocaleString("en-US")} bps` },
  "Inflación mensual (IPC INDEC)":      { upIsGood: false, format: (v) => `${v.toLocaleString("en-US", { minimumFractionDigits: 1 })}%` },
};

async function updateMarketTicker() {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_market_ticker`, {
      method: "POST",
      headers: { apikey: SUPABASE_PUBLISHABLE_KEY, "Content-Type": "application/json" },
      body: "{}",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rows = await res.json();

    rows.forEach((row) => {
      const item = document.querySelector(`[data-ticker="${CSS.escape(row.indicator_name)}"]`);
      const fmt = TICKER_FORMATS[row.indicator_name];
      if (!item || !fmt) return;

      const value = Number(row.value);
      item.querySelector("[data-ticker-value]").textContent = fmt.format(value);
      item.title = `As of ${row.as_of_date}`;

      const changeEl = item.querySelector("[data-ticker-change]");
      if (row.change_pct === null) {
        changeEl.textContent = "";
        return;
      }
      const change = Number(row.change_pct);
      changeEl.textContent = `${change > 0 ? "+" : ""}${change.toFixed(2)}%`;
      const good = change === 0 ? null : (change > 0) === fmt.upIsGood;
      changeEl.style.color = good === null ? "#9CA3AF" : good ? "#10B981" : "#EF4444";
    });
  } catch (err) {
    // Si falla, el ticker queda con los últimos valores mostrados
    console.warn("Market ticker: no se pudieron cargar los datos", err);
  }
}
