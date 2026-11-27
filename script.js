/* =========================================================
   FRIEZAA FRY — connect page script
   ========================================================= */

/* ---------- SETTINGS (edit here) ---------- */
const OPEN_HOUR = 16;      // 4:00 PM
const OPEN_MIN = 0;
const CLOSE_HOUR = 0;      // 12:30 AM (next day)
const CLOSE_MIN = 30;
const TIMEZONE = "Asia/Kolkata";

/* ---------- OPEN / CLOSED STATUS ---------- */
const statusEl = document.getElementById("status");
const statusMain = document.getElementById("statusMain");
const statusSub = document.getElementById("statusSub");

function fmt(h, m) {
  const ap = h >= 12 ? "PM" : "AM";
  const hh = h % 12 === 0 ? 12 : h % 12;
  return hh + ":" + String(m).padStart(2, "0") + " " + ap;
}

function minutesNowIST() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const h = parseInt(parts.find((p) => p.type === "hour").value, 10) % 24;
  const m = parseInt(parts.find((p) => p.type === "minute").value, 10);
  return h * 60 + m;
}

function updateStatus() {
  const now = minutesNowIST();
  const open = OPEN_HOUR * 60 + OPEN_MIN;
  const close = CLOSE_HOUR * 60 + CLOSE_MIN;

  // open from 4:00 PM until midnight, plus midnight until 12:30 AM
  const isOpen = now >= open || now < close;

  if (isOpen) {
    statusEl.dataset.state = "open";
    statusMain.textContent = "Open Now";
    statusSub.textContent = "Serving till " + fmt(CLOSE_HOUR, CLOSE_MIN);
  } else {
    statusEl.dataset.state = "closed";
    statusMain.textContent = "Closed";
    statusSub.textContent = "Opens today at " + fmt(OPEN_HOUR, OPEN_MIN);
  }
}
updateStatus();
setInterval(updateStatus, 30000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) updateStatus(); });

/* ---------- MENU VIEWER ---------- */
const modal = document.getElementById("menuModal");
const openBtn = document.getElementById("openMenu");
const closeBtn = document.getElementById("closeMenu");
const tabs = document.querySelectorAll(".tab");
const imgs = document.querySelectorAll(".menu-img");
const body = document.getElementById("menuBody");

function openMenu() {
  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
function closeMenu() {
  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  imgs.forEach((i) => i.classList.remove("zoomed"));
}

openBtn.addEventListener("click", openMenu);
closeBtn.addEventListener("click", closeMenu);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const page = Number(tab.dataset.page);
    tabs.forEach((t) => t.classList.toggle("active", t === tab));
    imgs.forEach((img, i) => {
      img.hidden = i !== page;
      img.classList.remove("zoomed");
    });
    body.scrollTo({ top: 0, behavior: "smooth" });
  });
});

imgs.forEach((img) => img.addEventListener("click", () => img.classList.toggle("zoomed")));

/* ---------- FOOTER YEAR ---------- */
document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- EMBERS (floating sparks) ---------- */
(function embers() {
  const canvas = document.getElementById("embers");
  const ctx = canvas.getContext("2d");
  if (!ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let w, h, dpr;
  const sparks = [];
  const COUNT = 38;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.width = window.innerWidth * dpr;
    h = canvas.height = window.innerHeight * dpr;
  }

  function make(initial) {
    return {
      x: Math.random() * w,
      y: initial ? Math.random() * h : h + 10 * dpr,
      r: (Math.random() * 2 + 0.8) * dpr,
      vy: (Math.random() * 0.6 + 0.25) * dpr,
      drift: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.02 + 0.005,
      a: Math.random() * 0.6 + 0.3,
    };
  }

  resize();
  for (let i = 0; i < COUNT; i++) sparks.push(make(true));
  window.addEventListener("resize", resize);

  function frame() {
    ctx.clearRect(0, 0, w, h);
    for (const s of sparks) {
      s.y -= s.vy;
      s.drift += s.speed;
      s.x += Math.sin(s.drift) * 0.5 * dpr;
      const life = s.y / h;
      const alpha = s.a * Math.min(1, life * 1.6);

      ctx.beginPath();
      ctx.fillStyle = "rgba(255," + Math.floor(100 + Math.random() * 60) + ",0," + alpha + ")";
      ctx.shadowColor = "rgba(255,122,0,0.9)";
      ctx.shadowBlur = 8 * dpr;
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();

      if (s.y < -10) Object.assign(s, make(false));
    }
    requestAnimationFrame(frame);
  }
  frame();
})();
