
const rsvpForm = document.getElementById("rsvpForm");
const rsvpFeedback = document.getElementById("rsvpFeedback");

rsvpForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!rsvpForm.reportValidity()) return;

  const formData = new FormData(rsvpForm);

  const name = formData.get("name");
  const guests = formData.get("guests");
  const attendance = formData.get("attendance");
  const message = formData.get("message") || "No additional message";

  const whatsappMessage = `
✨ WEDDING RSVP ✨

Name: ${name}
Number of Guests: ${guests}
Attendance: ${attendance}

Message: ${message}

Sent from the wedding invitation website.
  `;

  const phoneNumber = "917742828533";

  const whatsappURL =
    `https://wa.me/${phoneNumber}?text=${encodeURIComponent(whatsappMessage)}`;

  const whatsappWindow = window.open(
    whatsappURL,
    "_blank",
    "noopener,noreferrer"
  );

  if (!whatsappWindow) {
    window.location.href = whatsappURL;
  }

  rsvpFeedback.textContent =
    "Thank you! Please send your RSVP on WhatsApp to confirm.";
});
