const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    navLinks.classList.toggle("is-open", !isOpen);
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      navLinks.classList.remove("is-open");
    });
  });
}

const printButton = document.querySelector("#print-page");
if (printButton) {
  printButton.addEventListener("click", () => window.print());
}

const promptDetails = Array.from(document.querySelectorAll(".prompt-item"));
let promptOpenStateBeforePrint = null;
window.addEventListener("beforeprint", () => {
  promptOpenStateBeforePrint = promptDetails.map((details) => details.open);
  promptDetails.forEach((details) => {
    details.open = true;
  });
});
window.addEventListener("afterprint", () => {
  if (promptOpenStateBeforePrint === null) return;
  promptDetails.forEach((details, index) => {
    details.open = promptOpenStateBeforePrint[index];
  });
  promptOpenStateBeforePrint = null;
});

const carousel = document.querySelector("#hero-carousel");
if (carousel) {
  const slides = Array.from(carousel.querySelectorAll(".carousel-slide"));
  const dots = Array.from(carousel.querySelectorAll(".carousel-dot"));
  const previous = carousel.querySelector(".carousel-arrow.prev");
  const next = carousel.querySelector(".carousel-arrow.next");
  const toggle = carousel.querySelector(".carousel-toggle");
  const video = carousel.querySelector("video");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let activeIndex = 0;
  let timer = null;
  let isPaused = prefersReducedMotion;

  const setActiveSlide = (nextIndex) => {
    activeIndex = (nextIndex + slides.length) % slides.length;

    slides.forEach((slide, index) => {
      const active = index === activeIndex;
      slide.hidden = !active;
      slide.classList.toggle("is-active", active);
      if (active) {
        slide.setAttribute("aria-current", "true");
      } else {
        slide.removeAttribute("aria-current");
      }
      dots[index].classList.toggle("is-active", active);
      dots[index].setAttribute("aria-current", String(active));
    });

    if (video) {
      if (activeIndex === 0 && !isPaused) {
        video.play().catch(() => {
          carousel.classList.add("video-needs-play");
        });
      } else {
        video.pause();
      }
    }
  };

  const stopTimer = () => {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  };

  const startTimer = () => {
    stopTimer();
    const userIsInteracting = carousel.matches(":hover") || carousel.contains(document.activeElement);
    if (!isPaused && !prefersReducedMotion && !userIsInteracting) {
      timer = window.setInterval(() => setActiveSlide(activeIndex + 1), 6500);
    }
  };

  previous.addEventListener("click", () => {
    setActiveSlide(activeIndex - 1);
    startTimer();
  });
  next.addEventListener("click", () => {
    setActiveSlide(activeIndex + 1);
    startTimer();
  });
  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      setActiveSlide(index);
      startTimer();
    });
  });

  toggle.addEventListener("click", () => {
    isPaused = !isPaused;
    toggle.setAttribute("aria-pressed", String(isPaused));
    toggle.textContent = isPaused ? "Continuar carrusel" : "Pausar carrusel";
    if (isPaused && video) {
      video.pause();
    }
    if (!isPaused && activeIndex === 0 && video) {
      video.play().catch(() => carousel.classList.add("video-needs-play"));
    }
    startTimer();
  });

  carousel.addEventListener("mouseenter", stopTimer);
  carousel.addEventListener("mouseleave", startTimer);
  carousel.addEventListener("focusin", stopTimer);
  carousel.addEventListener("focusout", (event) => {
    if (!carousel.contains(event.relatedTarget)) startTimer();
  });

  if (prefersReducedMotion) {
    if (video) video.pause();
    toggle.textContent = "Carrusel pausado";
    toggle.setAttribute("aria-pressed", "true");
  } else {
    startTimer();
  }
}
