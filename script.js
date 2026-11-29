
(() => {
  "use strict";

  // OPEN INVITATION BUTTON
  const opening = document.getElementById("opening");
  const openBtn = document.getElementById("openBtn");

  if (openBtn && opening) {
    openBtn.addEventListener("click", () => {
      opening.classList.add("opened");
      setTimeout(() => {
        opening.classList.add("hide");
      }, 1050);
    });
  }

  // WHATSAPP RSVP
  const rsvpForm = document.getElementById("rsvpForm");

  if (rsvpForm) {
    rsvpForm.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!rsvpForm.reportValidity()) return;

      const data = new FormData(rsvpForm);

      const name = data.get("name");
      const guests = data.get("guests");
      const attendance = data.get("attendance");
      const message = data.get("message") || "No additional message";

      const whatsappMessage =
`✨ WEDDING RSVP ✨

Name: ${name}
Number of Guests: ${guests}
Attendance: ${attendance}

Message: ${message}`;

      const phone = "917742828533";

      const url = "https://wa.me/" + phone +
        "?text=" + encodeURIComponent(whatsappMessage);

      window.location.href = url;
    });
  }
})();
