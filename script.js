document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const loader = document.querySelector(".page-loader");
  const header = document.querySelector(".site-header");
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileMenu = document.querySelector(".mobile-menu");
  const mobileLinks = document.querySelectorAll(".mobile-menu a");
  const whatsapp = document.querySelector(".whatsapp-float");
  const backTop = document.querySelector(".back-to-top");

  window.addEventListener("load", () => {
    setTimeout(() => loader.classList.add("loaded"), 500);
  });

  const handleScroll = () => {
    const scrolled = window.scrollY > 70;

    header.classList.toggle("scrolled", scrolled);
    whatsapp.classList.toggle("visible", window.scrollY > 500);
    backTop.classList.toggle("visible", window.scrollY > 700);
  };

  window.addEventListener("scroll", handleScroll);
  handleScroll();

  const closeMenu = () => {
    menuToggle.classList.remove("active");
    mobileMenu.classList.remove("open");
    body.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = mobileMenu.classList.toggle("open");

    menuToggle.classList.toggle("active", isOpen);
    body.classList.toggle("menu-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  mobileLinks.forEach(link => link.addEventListener("click", closeMenu));

  backTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  const revealElements = document.querySelectorAll(".reveal");

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    });
  }, {
    threshold: 0.12
  });

  revealElements.forEach(element => revealObserver.observe(element));

  const counters = document.querySelectorAll("[data-counter]");
  let countersStarted = false;

  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting || countersStarted) return;

      countersStarted = true;

      counters.forEach(counter => {
        const target = Number(counter.dataset.counter);
        const duration = 1500;
        const start = performance.now();

        const updateCounter = currentTime => {
          const progress = Math.min((currentTime - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);

          counter.textContent = Math.floor(target * eased);

          if (progress < 1) requestAnimationFrame(updateCounter);
        };

        requestAnimationFrame(updateCounter);
      });
    });
  }, { threshold: .6 });

  const authority = document.querySelector(".authority");
  if (authority) counterObserver.observe(authority);

  const filterButtons = document.querySelectorAll(".filter");
  const portfolioItems = document.querySelectorAll(".portfolio-item");

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      filterButtons.forEach(item => item.classList.remove("active"));
      button.classList.add("active");

      const filter = button.dataset.filter;

      portfolioItems.forEach(item => {
        const visible = filter === "all" || item.dataset.category === filter;

        item.style.display = visible ? "block" : "none";

        if (visible) {
          item.animate(
            [
              { opacity: 0, transform: "scale(.96)" },
              { opacity: 1, transform: "scale(1)" }
            ],
            { duration: 450, easing: "cubic-bezier(.22,.61,.36,1)" }
          );
        }
      });
    });
  });

  const lightbox = document.querySelector(".lightbox");
  const lightboxImage = lightbox.querySelector("img");
  const lightboxCategory = lightbox.querySelector("small");
  const lightboxTitle = lightbox.querySelector("h2");
  const lightboxDescription = lightbox.querySelector("p");
  const lightboxClose = document.querySelector(".lightbox-close");
  const lightboxPrev = document.querySelector(".lightbox-prev");
  const lightboxNext = document.querySelector(".lightbox-next");

  let currentProject = 0;
  const visibleProjects = () => [...portfolioItems].filter(item => item.style.display !== "none");

  const openLightbox = index => {
    const projects = visibleProjects();
    const project = projects[index];

    if (!project) return;

    currentProject = index;

    lightboxImage.src = project.querySelector("img").src;
    lightboxImage.alt = project.querySelector("img").alt;
    lightboxCategory.textContent = project.querySelector("small").textContent;
    lightboxTitle.textContent = project.dataset.title;
    lightboxDescription.textContent = project.dataset.description;

    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    body.classList.add("menu-open");
  };

  const closeLightbox = () => {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    body.classList.remove("menu-open");
  };

  const changeProject = direction => {
    const projects = visibleProjects();

    currentProject = (currentProject + direction + projects.length) % projects.length;
    openLightbox(currentProject);
  };

  portfolioItems.forEach(item => {
    item.addEventListener("click", () => {
      openLightbox(visibleProjects().indexOf(item));
    });
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightboxPrev.addEventListener("click", () => changeProject(-1));
  lightboxNext.addEventListener("click", () => changeProject(1));

  lightbox.addEventListener("click", event => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", event => {
    if (!lightbox.classList.contains("open")) return;

    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") changeProject(-1);
    if (event.key === "ArrowRight") changeProject(1);
  });

  const testimonials = [...document.querySelectorAll(".testimonial")];
  const dotsContainer = document.querySelector(".slider-dots");
  const previousButton = document.querySelector(".slider-button.prev");
  const nextButton = document.querySelector(".slider-button.next");
  const testimonialSlider = document.querySelector(".testimonial-slider");

  let currentTestimonial = 0;
  let autoplay;

  testimonials.forEach((_, index) => {
    const dot = document.createElement("button");
    dot.setAttribute("aria-label", `Ir para depoimento ${index + 1}`);

    dot.addEventListener("click", () => {
      showTestimonial(index);
      restartAutoplay();
    });

    dotsContainer.appendChild(dot);
  });

  const dots = [...dotsContainer.querySelectorAll("button")];

  const showTestimonial = index => {
    currentTestimonial = (index + testimonials.length) % testimonials.length;

    testimonials.forEach((testimonial, testimonialIndex) => {
      testimonial.classList.toggle("active", testimonialIndex === currentTestimonial);
    });

    dots.forEach((dot, dotIndex) => {
      dot.classList.toggle("active", dotIndex === currentTestimonial);
    });
  };

  const startAutoplay = () => {
    autoplay = setInterval(() => showTestimonial(currentTestimonial + 1), 5000);
  };

  const restartAutoplay = () => {
    clearInterval(autoplay);
    startAutoplay();
  };

  previousButton.addEventListener("click", () => {
    showTestimonial(currentTestimonial - 1);
    restartAutoplay();
  });

  nextButton.addEventListener("click", () => {
    showTestimonial(currentTestimonial + 1);
    restartAutoplay();
  });

  testimonialSlider.addEventListener("mouseenter", () => clearInterval(autoplay));
  testimonialSlider.addEventListener("mouseleave", startAutoplay);

  showTestimonial(0);
  startAutoplay();

  const form = document.querySelector("#contactForm");
  const successMessage = document.querySelector(".form-success");

  const validateField = field => {
    const error = field.parentElement.querySelector(".error");
    let message = "";

    if (!field.value.trim()) {
      message = "Este campo é obrigatório.";
    } else if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
      message = "Digite um e-mail válido.";
    } else if (field.name === "phone" && field.value.replace(/\D/g, "").length < 10) {
      message = "Digite um WhatsApp válido.";
    }

    error.textContent = message;
    field.style.borderColor = message ? "#a34b3b" : "";

    return !message;
  };

  form.querySelectorAll("input, select, textarea").forEach(field => {
    field.addEventListener("blur", () => validateField(field));
  });

  form.addEventListener("submit", event => {
    event.preventDefault();

    const fields = [...form.querySelectorAll("input, select, textarea")];
    const valid = fields.every(validateField);

    if (!valid) return;

    form.reset();
    successMessage.classList.add("visible");

    setTimeout(() => {
      successMessage.classList.remove("visible");
    }, 7000);
  });

  const parallaxElements = document.querySelectorAll(".about-image img, .editorial-image img");

  window.addEventListener("scroll", () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    parallaxElements.forEach(image => {
      const rect = image.getBoundingClientRect();
      const offset = (window.innerHeight / 2 - rect.top) * .035;
      image.style.transform = `translateY(${offset}px)`;
    });
  });
});
