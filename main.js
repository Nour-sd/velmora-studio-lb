(function initSiteLoader() {
  const loader = document.getElementById("siteLoader");
  const loaderProgress = document.getElementById("loaderProgress");

  if (!loader) {
    document.body.classList.add("site-loaded");
    return;
  }

  if (loaderProgress) {
    loaderProgress.textContent = "Opening Velmora Studio LB";
  }

  function hideLoader() {
    document.body.classList.add("site-loaded");

    loader.classList.add("is-hidden");
    loader.style.pointerEvents = "none";
    loader.style.touchAction = "none";

    setTimeout(() => {
      loader.remove();
    }, 600);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      setTimeout(hideLoader, 500);
    });
  } else {
    setTimeout(hideLoader, 500);
  }

  setTimeout(hideLoader, 2000);
})();
/* =====================================================
   Velmora Studio LB - Main JavaScript
   Handles menu, reveal animation, tilt cards, magnetic buttons,
   WhatsApp form, and the fizzy button effect.
===================================================== */

const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");
const cursorOrb = document.getElementById("cursorOrb");
const year = document.getElementById("year");

if (year) year.textContent = new Date().getFullYear();

/* Mobile navigation */
if (menuBtn && navLinks) {
  menuBtn.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("show");
    menuBtn.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("show");
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });
}

/* Soft cursor light */
window.addEventListener("pointermove", (event) => {
  if (!cursorOrb) return;
  cursorOrb.style.left = `${event.clientX}px`;
  cursorOrb.style.top = `${event.clientY}px`;
});

/* Reveal elements on scroll */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("visible");
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

/* 3D tilt cards */
document.querySelectorAll(".tilt-card").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const rotateX = (y / rect.height - 0.5) * -10;
    const rotateY = (x / rect.width - 0.5) * 10;

    card.style.setProperty("--x", `${x}px`);
    card.style.setProperty("--y", `${y}px`);
    card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
  });

  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
});

/* Magnetic button movement */
document.querySelectorAll(".magnetic").forEach((button) => {
  button.addEventListener("pointermove", (event) => {
    const rect = button.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    button.style.transform = `translate(${x * 0.12}px, ${y * 0.2}px) translateY(-4px)`;
  });

  button.addEventListener("pointerleave", () => {
    button.style.transform = "";
  });
});

/* WhatsApp contact form */
function sendWhatsAppMessage() {
  const name = document.getElementById("name")?.value.trim() || "";
  const service = document.getElementById("service")?.value.trim() || "";
  const message = document.getElementById("message")?.value.trim() || "";

  const text = [
    "Hello Nour, I want to start a project with Velmora Studio LB.",
    "",
    `Name: ${name}`,
    `Service: ${service}`,
    `Message: ${message}`,
  ].join("\n");

  window.open(`https://wa.me/96170148098?text=${encodeURIComponent(text)}`, "_blank");
  return false;
}

window.sendWhatsAppMessage = sendWhatsAppMessage;

/* Fizzy particles for buttons */
const particleColors = ["#36e8ff", "#b061ff", "#ff4fd8", "#ffd36e", "#ffffff"];

function createButtonBurst(button, count = 34) {
  const particleLayer = button.querySelector(".btn-particles");
  if (!particleLayer) return;

  button.classList.add("is-bursting");
  window.setTimeout(() => button.classList.remove("is-bursting"), 450);

  for (let i = 0; i < count; i += 1) {
    const particle = document.createElement("span");
    particle.className = "particle";

    const angle = Math.random() * Math.PI * 2;
    const distance = 35 + Math.random() * 85;
    const size = 4 + Math.random() * 7;

    particle.style.setProperty("--x", `${30 + Math.random() * 40}%`);
    particle.style.setProperty("--y", `${30 + Math.random() * 40}%`);
    particle.style.setProperty("--move-x", `${Math.cos(angle) * distance}px`);
    particle.style.setProperty("--move-y", `${Math.sin(angle) * distance}px`);
    particle.style.setProperty("--size", `${size}px`);
    particle.style.setProperty("--particle-color", particleColors[i % particleColors.length]);

    particleLayer.appendChild(particle);
    particle.addEventListener("animationend", () => particle.remove());
  }
}



document.querySelectorAll(".fizzy-btn").forEach((button) => {
  button.addEventListener("mouseenter", () => createButtonBurst(button, 16));
  button.addEventListener("click", () => createButtonBurst(button, 42));
});
Full Page
Invite & Earn
