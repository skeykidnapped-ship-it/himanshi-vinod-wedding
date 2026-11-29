(() => {
  "use strict";

  // ---------- Settings ----------
  // Phone numbers: country code + number, digits only.
  const HOST_1 = "919716163735";
  const HOST_2 = "917742828533";
  const WEDDING_DATE = new Date("2026-12-03T00:00:00+05:30");

  const $ = (id) => document.getElementById(id);
  const waLink = (phone, text) =>
    "https://wa.me/" + phone + "?text=" + encodeURIComponent(text);

  // ---------- Elements ----------
  const opening = $("opening");
  const openBtn = $("openBtn");
  const audio = $("weddingAudio");
  const playPause = $("playPause");
  const muteBtn = $("muteBtn");
  const musicToggle = $("musicToggle");
  const musicPlayer = document.querySelector(".music-player");
  const musicStatus = $("musicStatus");
  const menuToggle = $("menuToggle");
  const siteNav = $("siteNav");

  // ---------- Music ----------
  function setPlaying(playing) {
    if (playPause) {
      playPause.textContent = playing ? "Ⅱ" : "▶";
      playPause.setAttribute("aria-label", playing ? "Pause music" : "Play music");
      playPause.title = playing ? "Pause music" : "Play music";
    }
    if (musicPlayer) musicPlayer.classList.toggle("is-playing", playing);
    if (musicStatus) musicStatus.textContent = playing ? "Music on" : "Music paused";
  }

  function playMusic() {
    if (!audio) return;
    const attempt = audio.play();
    if (attempt && typeof attempt.catch === "function") {
      attempt.catch(() => {
        if (musicStatus) musicStatus.textContent = "Tap play to listen";
      });
    }
  }

  function togglePlay() {
    if (!audio) return;
    if (audio.paused) playMusic();
    else audio.pause();
  }

  if (audio) {
    audio.addEventListener("play", () => setPlaying(true));
    audio.addEventListener("pause", () => setPlaying(false));
  }
  if (playPause) playPause.addEventListener("click", togglePlay);
  if (musicToggle) musicToggle.addEventListener("click", togglePlay);

  if (muteBtn && audio) {
    muteBtn.addEventListener("click", () => {
      audio.muted = !audio.muted;
      muteBtn.textContent = audio.muted ? "⊘" : "♪";
      muteBtn.setAttribute("aria-label", audio.muted ? "Unmute music" : "Mute music");
      muteBtn.title = audio.muted ? "Unmute music" : "Mute music";
    });
  }

  // ---------- Opening envelope ----------
  if (openBtn && opening) {
    openBtn.addEventListener("click", () => {
      if (opening.classList.contains("hide")) return;
      opening.classList.add("opened");
      openBtn.disabled = true;
      playMusic(); // a tap is allowed to start music on phones
      window.setTimeout(() => {
        opening.classList.add("hide");
        document.body.classList.add("invitation-open");
      }, 900);
    });
  }

  // ---------- Mobile menu ----------
  if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      menuToggle.setAttribute("aria-label", expanded ? "Open navigation" : "Close navigation");
      siteNav.classList.toggle("open", !expanded);
    });
    siteNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        siteNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation");
      });
    });
  }

  // ---------- Countdown ----------
  const timer = $("timer");
  function countdown() {
    if (!timer) return;
    const diff = WEDDING_DATE.getTime() - Date.now();
    if (diff <= 0) {
      ["days", "hours", "minutes", "seconds"].forEach((id) => {
        const el = $(id);
        if (el) el.textContent = "00";
      });
      const msg = $("countdownMessage");
      const title = $("countdownTitle");
      if (msg) msg.textContent = "Today is the day — let the celebrations begin!";
      if (title) title.innerHTML = "Today we celebrate <em>forever</em>";
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    $("days").textContent = String(d);
    $("hours").textContent = String(h).padStart(2, "0");
    $("minutes").textContent = String(m).padStart(2, "0");
    $("seconds").textContent = String(s).padStart(2, "0");
  }
  countdown();
  window.setInterval(countdown, 1000);

  // ---------- Scroll reveal (this was missing: it caused the blank screen) ----------
  const revealItems = document.querySelectorAll(".reveal");
  const showAll = () => revealItems.forEach((el) => el.classList.add("visible"));
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -20px 0px" }
    );
    revealItems.forEach((el) => observer.observe(el));
    // Safety net: never leave content hidden if something goes wrong.
    window.setTimeout(() => {
      revealItems.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 1.5) el.classList.add("visible");
      });
    }, 2500);
  } else {
    showAll();
  }

  // ---------- RSVP -> WhatsApp ----------
  const rsvpForm = $("rsvpForm");
  if (rsvpForm) {
    rsvpForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!rsvpForm.reportValidity()) return;

      const data = new FormData(rsvpForm);
      const name = String(data.get("name") || "").trim();
      const guests = String(data.get("guests") || "1");
      const attendance = data.get("attendance") === "Yes" ? "Joyfully accepting" : "Regretfully declining";
      const note = String(data.get("message") || "").trim();

      const lines = [
        "*Wedding RSVP – Himanshi & Vinod (3 Dec 2026)*",
        "Name: " + name,
        "Attending: " + attendance
      ];
      if (data.get("attendance") === "Yes") lines.push("Number of guests: " + guests);
      if (note) lines.push("Message: " + note);
      const text = lines.join("\n");

      $("rsvpWa1").href = waLink(HOST_1, text);
      $("rsvpWa2").href = waLink(HOST_2, text);
      const panel = $("rsvpSend");
      panel.hidden = false;
      panel.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  // ---------- Guestbook -> WhatsApp ----------
  const guestbookForm = $("guestbookForm");
  if (guestbookForm) {
    guestbookForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!guestbookForm.reportValidity()) return;

      const data = new FormData(guestbookForm);
      const name = String(data.get("guest-name") || "").trim();
      const message = String(data.get("guest-message") || "").trim();
      const text =
        "*Blessing for Himanshi & Vinod*\nFrom: " + name + "\n\n" + message;

      $("gbWa1").href = waLink(HOST_1, text);
      $("gbWa2").href = waLink(HOST_2, text);
      const panel = $("guestbookSend");
      panel.hidden = false;
      panel.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }
})();
