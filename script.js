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

  // Exact requested song. The video is hidden; only the invitation's music controls are visible.
  const SONG_EMBED_URL = "https://www.youtube-nocookie.com/embed/fQWgxAuTTZ8?autoplay=1&controls=0&playsinline=1&rel=0&enablejsapi=1";
  const weddingSongFrame = document.getElementById("weddingSongFrame");
  let musicStarted = false;
  let isMuted = false;
  let isPlaying = false;

  function setMusicStatus(message) {
    if (musicStatus) musicStatus.textContent = message;
  }

  function setPlaying(playing) {
    isPlaying = playing;
    if (playPause) {
      playPause.textContent = playing ? "Ⅱ" : "▶";
      playPause.setAttribute("aria-label", playing ? "Pause music" : "Play music");
    }
    if (musicPlayer) musicPlayer.classList.toggle("is-playing", playing);
    setMusicStatus(playing ? "Music on" : "Music paused");
  }

  function sendYouTubeCommand(func) {
    if (weddingSongFrame && musicStarted) {
      weddingSongFrame.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args: [] }), "*");
    }
  }

  function togglePlay() {
    if (!weddingSongFrame) return;
    if (!musicStarted) {
      weddingSongFrame.src = SONG_EMBED_URL;
      musicStarted = true;
      setPlaying(true);
    } else if (isPlaying) {
      sendYouTubeCommand("pauseVideo");
      setPlaying(false);
    } else {
      sendYouTubeCommand("playVideo");
      setPlaying(true);
    }
  }

  if (playPause) playPause.addEventListener("click", togglePlay);
  if (musicToggle) musicToggle.addEventListener("click", togglePlay);

  if (muteBtn) muteBtn.addEventListener("click", () => {
    isMuted = !isMuted;
    sendYouTubeCommand(isMuted ? "mute" : "unMute");
    muteBtn.textContent = isMuted ? "⊘" : "♪";
    muteBtn.setAttribute("aria-label", isMuted ? "Unmute music" : "Mute music");
    muteBtn.title = isMuted ? "Unmute music" : "Mute music";
  });

  // Envelope opening: reveal the invitation after the flap animation.
  if (openBtn && opening) {
    openBtn.addEventListener("click", () => {
      if (opening.classList.contains("hide")) return;
      opening.classList.add("opened");
      openBtn.disabled = true;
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
