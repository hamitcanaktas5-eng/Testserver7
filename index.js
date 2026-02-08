(function () {
  const splash = document.getElementById("splash");
  const menuBtn = document.getElementById("menuBtn");
  const sidebar = document.getElementById("sidebar");
  const backdrop = document.getElementById("backdrop");
  const closeMenu = document.getElementById("closeMenu");

  const SPLASH_KEY = "roxy_splash_seen_v4";

  function hideSplash() {
    if (!splash) return;
    splash.classList.add("fadeOut");
    setTimeout(() => splash.classList.add("hidden"), 460);
  }

  try {
    const seen = localStorage.getItem(SPLASH_KEY);
    if (seen) splash.classList.add("hidden");
    else {
      setTimeout(() => {
        localStorage.setItem(SPLASH_KEY, "1");
        hideSplash();
      }, 3000);
    }
  } catch {
    setTimeout(hideSplash, 3000);
  }

  function openMenu() {
    sidebar.classList.add("open");
    sidebar.setAttribute("aria-hidden", "false");
    backdrop.hidden = false;
    menuBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }

  function closeMenuFn() {
    sidebar.classList.remove("open");
    sidebar.setAttribute("aria-hidden", "true");
    backdrop.hidden = true;
    menuBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  menuBtn?.addEventListener("click", openMenu);
  closeMenu?.addEventListener("click", closeMenuFn);
  backdrop?.addEventListener("click", closeMenuFn);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && sidebar.classList.contains("open")) closeMenuFn();
  });

  const page = document.documentElement.dataset.page || "home";
  document.querySelectorAll(".navItem").forEach((a) => {
    const p = a.getAttribute("data-page");
    if (p === page) a.classList.add("active");
    else a.classList.remove("active");
  });

  document.querySelectorAll(".serviceCard").forEach((c) => {
    c.addEventListener("mousemove", (e) => {
      const r = c.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      c.style.background =
        `radial-gradient(260px 180px at ${x}% ${y}%, rgba(124,92,255,.16), transparent 60%),
         linear-gradient(135deg, rgba(13,21,48,.8), rgba(7,11,24,.65))`;
    });
    c.addEventListener("mouseleave", () => {
      c.style.background = "";
    });
  });

  // ====== LIVE ADS (Admin -> Site) ======
  const ADS_KEY = "roxy_ads_db";

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function loadAds() {
    try {
      const raw = localStorage.getItem(ADS_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function serviceLabel(s) {
    if (s === "followers") return "Takipçi";
    if (s === "likes") return "Beğeni";
    if (s === "views") return "İzlenme";
    return "Sosyal Medya";
  }

  function adSubtitle(ad) {
    if (ad.kind === "sms") return `Fiyat: ${ad.priceTL}₺`;
    return `1000 Adet: ${ad.base1000PriceTL}₺ • Min: ${ad.minQty} • Max: ${ad.maxQty}`;
  }

  function adBadge(ad) {
    if (ad.kind === "sms") return "Sanal Numara";
    return serviceLabel(ad.service);
  }

  function adLink(ad) {
    return ad.kind === "sms" ? "sanal-numara.html" : "sosyal-medya.html";
  }

  function renderLiveAds() {
    const box = document.getElementById("liveAds");
    if (!box) return;

    const ads = loadAds()
      .filter((a) => a && a.active === true)
      .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")))
      .slice(0, 6);

    if (ads.length === 0) {
      box.innerHTML = `<div class="adEmpty">Şu an aktif ilan bulunmuyor.</div>`;
      return;
    }

    box.innerHTML = ads.map((ad) => `
      <a class="adCard" href="${adLink(ad)}">
        <div class="adTop">
          <div class="adTitle">${escapeHtml(ad.title || "")}</div>
          <div class="adTag">${escapeHtml(ad.apiName || "")}</div>
        </div>
        <div class="adSub">${escapeHtml(adSubtitle(ad))}</div>
        <div class="adBottom">
          <span class="adPill">${escapeHtml(adBadge(ad))}</span>
          <span class="adGo">Git →</span>
        </div>
      </a>
    `).join("");
  }

  document.addEventListener("DOMContentLoaded", renderLiveAds);
})();