(() => {
  "use strict";

  const opening = document.getElementById("opening");
  const openBtn = document.getElementById("openBtn");
  const playPause = document.getElementById("playPause");
  const muteBtn = document.getElementById("muteBtn");
  const musicToggle = document.getElementById("musicToggle");
  const musicPlayer = document.querySelector(".music-player");
  const musicStatus = document.getElementById("musicStatus");
  const menuToggle = document.getElementById("menuToggle");
  const siteNav = document.getElementById("siteNav");

  // Client-provided audio track, played directly from the invitation.
  const weddingAudio = document.getElementById("weddingAudio");
  let isMuted = false;

  function setMusicStatus(message) {
    if (musicStatus) musicStatus.textContent = message;
  }

  function setPlaying(playing) {
    if (playPause) {
      playPause.textContent = playing ? "Ⅱ" : "▶";
      playPause.setAttribute("aria-label", playing ? "Pause music" : "Play music");
      playPause.title = playing ? "Pause music" : "Play music";
    }
    if (musicPlayer) musicPlayer.classList.toggle("is-playing", playing);
    setMusicStatus(playing ? "Music on" : "Music paused");
  }

  async function togglePlay() {
    if (!weddingAudio) return;
    if (weddingAudio.paused) {
      try {
        await weddingAudio.play();
      } catch (error) {
        setMusicStatus("Tap play again to start music");
      }
    } else {
      weddingAudio.pause();
    }
  }

  if (weddingAudio) weddingAudio.play().catch(() => setMusicStatus("Music will start when you open the invitation"));
  if (playPause) playPause.addEventListener("click", togglePlay);
  if (musicToggle) musicToggle.addEventListener("click", togglePlay);
  if (muteBtn && weddingAudio) muteBtn.addEventListener("click", () => {
    isMuted = !isMuted;
    weddingAudio.muted = isMuted;
    muteBtn.textContent = isMuted ? "⊘" : "♪";
    muteBtn.setAttribute("aria-label", isMuted ? "Unmute music" : "Mute music");
    muteBtn.title = isMuted ? "Unmute music" : "Mute music";
  });
  if (weddingAudio) {
    weddingAudio.addEventListener("play", () => setPlaying(true));
    weddingAudio.addEventListener("pause", () => setPlaying(false));
    weddingAudio.addEventListener("ended", () => setPlaying(false));
    weddingAudio.addEventListener("error", () => setMusicStatus("Audio could not load — please refresh"));
  }

  // Envelope opening: reveal the invitation after the flap animation.
  if (openBtn && opening) {
    openBtn.addEventListener("click", () => {
      if (opening.classList.contains("hide")) return;
      opening.classList.add("opened");
      openBtn.disabled = true;
      // Start the supplied track as the guest opens the invitation (browser-approved user gesture).
      togglePlay();
      window.setTimeout(() => {
        opening.classList.add("hide");
        document.body.classList.add("invitation-open");
      }, 850);
    });
  }

  // Mobile navigation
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

  const weddingDate = new Date("2026-12-03T00:00:00+05:30");
  const timer = document.getElementById("timer");
  const countdownMessage = document.getElementById("countdownMessage");
  const countdownTitle = document.getElementById("countdownTitle");
  function countdown() {
    const difference = weddingDate.getTime() - Date.now();
    if (difference <= 0) {
      ["days", "hours", "minutes", "seconds"].forEach((id) => {
        document.getElementById(id).textContent = "00";
      });
      countdownMessage.textContent = "Today is the day — let the celebrations begin!";
      countdownTitle.innerHTML = "Today we celebrate <em>forever</em>";
      timer.setAttribute("aria-label", "The wedding day has arrived");
      return;
    }
    const days = Math.floor(difference / 86400000);
    const hours = Math.floor((difference % 86400000) / 3600000);
    const minutes = Math.floor((difference % 3600000) / 60000);
    const seconds = Math.floor((difference % 60000) / 1000);
    document.getElementById("days").textContent = String(days);
    document.getElementById("hours").textContent = String(hours).padStart(2, "0");
    document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
    document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
  }
  countdown();
  window.setInterval(countdown, 1000);

  // Keep the RSVP details for the thank-you page WhatsApp handoff.
  // Netlify still receives the normal form POST; the guest then confirms Send in WhatsApp.
  const rsvpForm = document.getElementById("rsvpForm");
  if (rsvpForm) {
    rsvpForm.addEventListener("submit", () => {
      const formData = new FormData(rsvpForm);
      const details = {
        name: formData.get("name"),
        guests: formData.get("attendance") === "Yes" ? formData.get("guests") : "0",
        attendance: formData.get("attendance"),
        message: formData.get("message")
      };
      try { sessionStorage.setItem("hv-rsvp", JSON.stringify(details)); } catch (error) {}
    });
  }

  // Netlify Forms submit natively after deployment; no demo-only interception.
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealItems.forEach((item) => observer.observe(item));
  } else revealItems.forEach((item) => item.classList.add("visible"));
})();
