/* ==========================================================================
   PRAVAH — Main Site Script
   Sections: Events data | Loading screen | Rain/Smoke/Lightning FX |
   Cursor trail | Typing subtitle | Scroll reveals | Narrator (SpeechSynthesis)
   | Registration modal + validation | Contact form | Valkyr syringe |
   Back to top | Music toggle
   ========================================================================== */

/* ---------------------------------------------------------------------- */
/* EVENTS DATA                                                             */
/* ---------------------------------------------------------------------- */
const EVENTS = [
  { id: "coding", name: "Coding Competition", icon: "bi-code-slash", desc: "Solve algorithmic puzzles under pressure. Speed and accuracy both count.", date: "Mar 14, 2026 · 10:00 AM", venue: "Computer Lab 3" },
  { id: "hackathon", name: "Hackathon", icon: "bi-cpu", desc: "24-hour build sprint. Bring a team, ship a working prototype, defend it.", date: "Mar 14–15, 2026", venue: "Innovation Hub" },
  { id: "bgmi", name: "BGMI Tournament", icon: "bi-controller", desc: "Squad-based battle royale tournament. Bring your own squad of four.", date: "Mar 15, 2026 · 11:00 AM", venue: "Gaming Arena" },
  { id: "valorant", name: "Valorant Tournament", icon: "bi-crosshair", desc: "5v5 tactical shooter bracket. Single elimination, best of three finals.", date: "Mar 15, 2026 · 2:00 PM", venue: "Gaming Arena" },
  { id: "chess", name: "Chess", icon: "bi-suit-club-fill", desc: "Classic and blitz formats. Rated players and first-timers both welcome.", date: "Mar 14, 2026 · 9:00 AM", venue: "Seminar Hall B" },
  { id: "photography", name: "Photography", icon: "bi-camera-fill", desc: "On-the-spot theme reveal. Capture the fest's noir mood in your own frame.", date: "Mar 14–15, 2026", venue: "Campus Grounds" },
  { id: "dance", name: "Dance", icon: "bi-person-arms-up", desc: "Solo and group performances. Any style, any story, six minutes on stage.", date: "Mar 15, 2026 · 5:00 PM", venue: "Grand Auditorium" },
  { id: "singing", name: "Singing", icon: "bi-mic-fill", desc: "Open mic meets competition. Originals encouraged, covers welcome.", date: "Mar 15, 2026 · 3:00 PM", venue: "Grand Auditorium" },
  { id: "quiz", name: "Quiz", icon: "bi-question-diamond-fill", desc: "General knowledge, pop culture, and a merciless rapid-fire round.", date: "Mar 14, 2026 · 1:00 PM", venue: "Seminar Hall A" },
  { id: "robotics", name: "Robotics", icon: "bi-robot", desc: "Build and battle. Line-following and combat-bot categories both open.", date: "Mar 15, 2026 · 10:00 AM", venue: "Engineering Block" }
];

const NARRATOR_LINES = {
  typing: ["Every name tells a story...", "The record is listening.", "Careful. It's all on file now."],
  submit: ["You've entered another piece of the puzzle.", "Fate has a strange way of keeping records.", "Registration complete. Another chapter begins."],
  hover: ["Another choice waiting to be made.", "You know you want to click it.", "Consequences start here."]
};

/* ---------------------------------------------------------------------- */
/* LOADING SCREEN                                                          */
/* ---------------------------------------------------------------------- */
window.addEventListener("load", () => {
  const loader = document.getElementById("loading-screen");
  setTimeout(() => {
    loader.classList.add("hidden");
    document.body.style.overflow = "";
    startTypedSubtitle();
    runScrollReveals();
  }, 2200);
});
document.body.style.overflow = "hidden";

/* ---------------------------------------------------------------------- */
/* RENDER EVENT CARDS                                                      */
/* ---------------------------------------------------------------------- */
function renderEvents() {
  const grid = document.getElementById("eventsGrid");
  const select = document.getElementById("eventSelect");

  EVENTS.forEach((ev, i) => {
    const col = document.createElement("div");
    col.className = "col-sm-6 col-lg-4 reveal";
    col.innerHTML = `
      <article class="event-card">
        <span class="card-file-no">FILE #${String(i + 1).padStart(3, "0")}</span>
        <div class="event-poster"><i class="bi ${ev.icon}"></i></div>
        <div class="event-card-body">
          <h4>${ev.name}</h4>
          <p class="event-desc">${ev.desc}</p>
          <div class="event-meta">
            <span><i class="bi bi-calendar-event"></i>${ev.date}</span>
            <span><i class="bi bi-geo-alt"></i>${ev.venue}</span>
          </div>
          <button type="button" class="btn-event-register" data-event="${ev.id}" data-narrate="Every choice has consequences.">
            Register for This Case
          </button>
        </div>
      </article>`;
    grid.appendChild(col);

    const opt = document.createElement("option");
    opt.value = ev.id;
    opt.textContent = ev.name;
    select.appendChild(opt);
  });

  grid.querySelectorAll(".btn-event-register").forEach(btn => {
    btn.addEventListener("click", () => openRegisterModal(btn.dataset.event));
  });
}
renderEvents();

/* ---------------------------------------------------------------------- */
/* NAVBAR SCROLL STATE + BACK TO TOP                                       */
/* ---------------------------------------------------------------------- */
const nav = document.getElementById("mainNav");
const backToTop = document.getElementById("backToTop");
window.addEventListener("scroll", () => {
  const scrolled = window.scrollY > 40;
  nav.classList.toggle("scrolled", scrolled);
  backToTop.classList.toggle("show", window.scrollY > 500);
});
backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// collapse mobile nav on link click
document.querySelectorAll("#navMenu .nav-link").forEach(link => {
  link.addEventListener("click", () => {
    const menu = document.getElementById("navMenu");
    if (menu.classList.contains("show")) {
      bootstrap.Collapse.getOrCreateInstance(menu).hide();
    }
  });
});

/* ---------------------------------------------------------------------- */
/* TYPED SUBTITLE                                                          */
/* ---------------------------------------------------------------------- */
function startTypedSubtitle() {
  const el = document.getElementById("typedSubtitle");
  const text = "Every Choice Has Consequences.";
  let i = 0;
  el.textContent = "";
  (function type() {
    if (i <= text.length) {
      el.textContent = text.slice(0, i);
      i++;
      setTimeout(type, 55);
    }
  })();
}

/* ---------------------------------------------------------------------- */
/* SCROLL REVEAL (GSAP if available, else IntersectionObserver fallback)   */
/* ---------------------------------------------------------------------- */
function runScrollReveals() {
  const items = document.querySelectorAll(".reveal");
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    items.forEach((el, i) => {
      gsap.to(el, {
        opacity: 1, y: 0, duration: 0.8, delay: (i % 3) * 0.08,
        ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 88%" }
      });
    });
  } else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in-view"); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    items.forEach(el => io.observe(el));
  }
}

/* ---------------------------------------------------------------------- */
/* RAIN CANVAS                                                             */
/* ---------------------------------------------------------------------- */
(function initRain() {
  const canvas = document.getElementById("rain-canvas");
  const ctx = canvas.getContext("2d");
  let drops = [];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const count = Math.min(180, Math.floor(window.innerWidth / 8));
    drops = Array.from({ length: count }, makeDrop);
  }
  function makeDrop() {
    return {
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      len: 10 + Math.random() * 20,
      speed: 6 + Math.random() * 9,
      opacity: 0.1 + Math.random() * 0.35
    };
  }
  function tick() {
    if (!reduceMotion) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "rgba(200,210,220,0.5)";
      ctx.lineWidth = 1;
      drops.forEach(d => {
        ctx.globalAlpha = d.opacity;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 2, d.y + d.len);
        ctx.stroke();
        d.y += d.speed;
        d.x -= 0.6;
        if (d.y > canvas.height) { d.y = -20; d.x = Math.random() * canvas.width; }
      });
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(tick);
  }
  window.addEventListener("resize", resize);
  resize();
  tick();
})();

/* ---------------------------------------------------------------------- */
/* LIGHTNING FLASHES                                                       */
/* ---------------------------------------------------------------------- */
(function initLightning() {
  const flash = document.getElementById("lightning-flash");
  function schedule() {
    const delay = 9000 + Math.random() * 14000;
    setTimeout(() => {
      flash.classList.remove("flash"); void flash.offsetWidth;
      flash.classList.add("flash");
      document.body.classList.add("screen-flicker");
      setTimeout(() => document.body.classList.remove("screen-flicker"), 300);
      schedule();
    }, delay);
  }
  schedule();
})();

/* ---------------------------------------------------------------------- */
/* CURSOR TRAIL (blood-red particles) — desktop only                       */
/* ---------------------------------------------------------------------- */
(function initCursorTrail() {
  if (window.matchMedia("(pointer: coarse)").matches) return; // skip on touch devices
  const canvas = document.getElementById("cursor-trail");
  const ctx = canvas.getContext("2d");
  let particles = [];
  function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  window.addEventListener("resize", resize); resize();

  window.addEventListener("mousemove", e => {
    for (let i = 0; i < 2; i++) {
      particles.push({ x: e.clientX, y: e.clientY, r: 2 + Math.random() * 2.5, life: 1 });
    }
  });
  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      ctx.beginPath();
      ctx.fillStyle = `rgba(196,30,58,${p.life})`;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      p.life -= 0.04;
      p.y += 0.4;
    });
    particles = particles.filter(p => p.life > 0);
    requestAnimationFrame(tick);
  }
  tick();

  // bullet impact click animation
  window.addEventListener("click", e => {
    const ring = document.createElement("div");
    ring.style.cssText = `position:fixed;left:${e.clientX}px;top:${e.clientY}px;width:6px;height:6px;
      border:2px solid var(--glow);border-radius:50%;transform:translate(-50%,-50%);pointer-events:none;
      z-index:9999;opacity:0.9;transition:all .5s ease-out;`;
    document.body.appendChild(ring);
    requestAnimationFrame(() => {
      ring.style.width = "60px"; ring.style.height = "60px"; ring.style.opacity = "0";
    });
    setTimeout(() => ring.remove(), 550);
  });
})();

/* ---------------------------------------------------------------------- */
/* NARRATOR — SpeechSynthesis                                              */
/* Original, browser-native TTS tuned for a low, deliberate "noir"         */
/* delivery. Not a voice clone or impersonation of any actor.              */
/* ---------------------------------------------------------------------- */
const Narrator = (() => {
  let enabled = true;
  let lastSpoken = 0;

  function speak(text) {
    if (!enabled || !("speechSynthesis" in window)) return;
    const now = Date.now();
    if (now - lastSpoken < 1800) return; // throttle so lines don't overlap/spam
    lastSpoken = now;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.pitch = 0.55;   // low, gravelly
    utter.rate = 0.85;    // deliberate, unhurried
    utter.volume = 0.9;
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(v => /male|david|daniel|google uk english male/i.test(v.name));
    if (preferred) utter.voice = preferred;
    window.speechSynthesis.speak(utter);
  }

  function toggle(force) {
    enabled = force !== undefined ? force : !enabled;
    if (!enabled) window.speechSynthesis.cancel();
    return enabled;
  }

  function isEnabled() { return enabled; }

  return { speak, toggle, isEnabled };
})();

document.getElementById("narratorToggle").addEventListener("click", function () {
  const on = Narrator.toggle();
  this.setAttribute("aria-pressed", on);
  this.title = `Narrator voice (${on ? "on" : "off"})`;
  this.innerHTML = on ? '<i class="bi bi-mic-fill"></i>' : '<i class="bi bi-mic-mute-fill"></i>';
});

// hover narration on important buttons (throttled inside Narrator.speak)
document.addEventListener("mouseover", e => {
  const el = e.target.closest("[data-narrate]");
  if (el) Narrator.speak(el.dataset.narrate);
});

// typing narration (fires occasionally, not every keystroke)
let typingNarrationTimer = null;
document.addEventListener("input", e => {
  if (!e.target.closest(".noir-form")) return;
  clearTimeout(typingNarrationTimer);
  typingNarrationTimer = setTimeout(() => {
    const line = NARRATOR_LINES.typing[Math.floor(Math.random() * NARRATOR_LINES.typing.length)];
    Narrator.speak(line);
  }, 1200);
});

/* ---------------------------------------------------------------------- */
/* BACKGROUND MUSIC TOGGLE (OFF by default)                                */
/* ---------------------------------------------------------------------- */
const bgMusic = document.getElementById("bgMusic");
bgMusic.volume = 0.35;
document.getElementById("musicToggle").addEventListener("click", function () {
  const playing = this.getAttribute("aria-pressed") === "true";
  if (playing) {
    bgMusic.pause();
    this.setAttribute("aria-pressed", "false");
    this.title = "Background music (off)";
    this.innerHTML = '<i class="bi bi-music-note"></i>';
  } else {
    bgMusic.play().catch(() => { /* file not provided in demo — silently ignore */ });
    this.setAttribute("aria-pressed", "true");
    this.title = "Background music (on)";
    this.innerHTML = '<i class="bi bi-music-note-beamed"></i>';
  }
});

/* ---------------------------------------------------------------------- */
/* REGISTRATION MODAL                                                      */
/* ---------------------------------------------------------------------- */
const registerModalEl = document.getElementById("registerModal");
const registerModal = new bootstrap.Modal(registerModalEl);
const registrationForm = document.getElementById("registrationForm");
const successAnimation = document.getElementById("successAnimation");
const duplicateWarning = document.getElementById("duplicateWarning");

function openRegisterModal(eventId) {
  registrationForm.hidden = false;
  successAnimation.hidden = true;
  registrationForm.reset();
  registrationForm.classList.remove("was-validated");
  duplicateWarning.hidden = true;
  if (eventId) document.getElementById("eventSelect").value = eventId;
  registerModal.show();
}
document.getElementById("openGeneralRegister").addEventListener("click", () => openRegisterModal(null));

registrationForm.addEventListener("submit", async function (e) {
  e.preventDefault();
  e.stopPropagation();
  duplicateWarning.hidden = true;

  const phone = document.getElementById("phone");
  const emergency = document.getElementById("emergencyContact");
  phone.setCustomValidity(/^[6-9]\d{9}$/.test(phone.value) ? "" : "Invalid");
  emergency.setCustomValidity(/^\d{10}$/.test(emergency.value) ? "" : "Invalid");

  if (!this.checkValidity()) {
    this.classList.add("was-validated");
    const firstInvalid = this.querySelector(":invalid");
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  const record = {
    fullName: document.getElementById("fullName").value.trim(),
    collegeName: document.getElementById("collegeName").value.trim(),
    rollNumber: document.getElementById("rollNumber").value.trim(),
    email: document.getElementById("email").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    emergencyContact: document.getElementById("emergencyContact").value.trim(),
    department: document.getElementById("department").value.trim(),
    year: document.getElementById("year").value,
    gender: document.getElementById("gender").value,
    event: document.getElementById("eventSelect").value,
    teamName: document.getElementById("teamName").value.trim(),
    teamMembers: document.getElementById("teamMembers").value.trim(),
    notes: document.getElementById("notes").value.trim()
  };

  const submitBtn = registrationForm.querySelector("button[type=submit]");
  const submitLabel = document.getElementById("submitLabel");
  submitBtn.disabled = true;
  submitLabel.textContent = "CHECKING RECORDS...";

  try {
    const isDuplicate = await PravahDB.checkDuplicate(record);
    if (isDuplicate) {
      duplicateWarning.hidden = false;
      submitBtn.disabled = false;
      submitLabel.textContent = "SUBMIT TO THE RECORD";
      return;
    }

    await PravahDB.addRegistration(record);

    registrationForm.hidden = true;
    successAnimation.hidden = false;
    const line = NARRATOR_LINES.submit[Math.floor(Math.random() * NARRATOR_LINES.submit.length)];
    Narrator.speak(line);
  } catch (err) {
    console.error("Registration failed:", err);
    alert("Something went wrong saving your registration. Please try again.");
  } finally {
    submitBtn.disabled = false;
    submitLabel.textContent = "SUBMIT TO THE RECORD";
  }
});

document.getElementById("closeSuccessBtn").addEventListener("click", () => registerModal.hide());

/* ---------------------------------------------------------------------- */
/* CONTACT FORM                                                            */
/* ---------------------------------------------------------------------- */
const contactForm = document.getElementById("contactForm");
contactForm.addEventListener("submit", async function (e) {
  e.preventDefault();
  e.stopPropagation();
  if (!this.checkValidity()) {
    this.classList.add("was-validated");
    return;
  }
  const record = {
    name: document.getElementById("cName").value.trim(),
    email: document.getElementById("cEmail").value.trim(),
    message: document.getElementById("cMessage").value.trim()
  };
  await PravahDB.addContactMessage(record);
  this.reset();
  this.classList.remove("was-validated");
  Narrator.speak("Message received. We'll be in touch.");
  alert("Message sent. We'll be in touch soon.");
});

/* ---------------------------------------------------------------------- */
/* VALKYR SYRINGE EASTER EGG                                               */
/* ---------------------------------------------------------------------- */
const valkyrBtn = document.getElementById("valkyrSyringe");
const valkyrOverlay = document.getElementById("valkyrOverlay");
valkyrBtn.addEventListener("click", () => {
  document.body.classList.add("valkyr-active");
  valkyrOverlay.classList.add("active");
  document.body.classList.add("screen-flicker");
  Narrator.speak("You feel it kick in. Everything's sharper now.");
  if (window.gsap) {
    gsap.fromTo(valkyrBtn, { scale: 1 }, { scale: 1.4, duration: 0.3, yoyo: true, repeat: 3, ease: "power1.inOut" });
  }
  setTimeout(() => document.body.classList.remove("screen-flicker"), 300);
  setTimeout(() => {
    document.body.classList.remove("valkyr-active");
    valkyrOverlay.classList.remove("active");
  }, 8000);
});
