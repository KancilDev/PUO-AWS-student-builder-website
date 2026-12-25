/* AWS Student Builders @ PUO — site interactions */

(function () {
  "use strict";

  /* ---------- Lucide icons ---------- */
  if (window.lucide) {
    window.lucide.createIcons();
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ---------- Mobile menu toggle ---------- */
  var header = document.getElementById("siteHeader");
  var navToggle = document.getElementById("navToggle");

  if (header && navToggle) {
    navToggle.addEventListener("click", function () {
      var open = header.classList.toggle("menu-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    // Close the menu after picking a link (mobile only)
    document.querySelectorAll(".mobile-menu a").forEach(function (link) {
      link.addEventListener("click", function () {
        header.classList.remove("menu-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Active nav link on scroll ---------- */
  var navLinks = document.querySelectorAll(".nav-links a");
  var sections = ["about", "activities", "learn", "builder", "events", "hall-of-fame", "team", "contact", "hero"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  function setActiveLink() {
    var pos = window.scrollY + 120;
    var currentId = "hero";

    sections.forEach(function (section) {
      if (pos >= section.offsetTop) {
        currentId = section.id;
      }
    });

    navLinks.forEach(function (link) {
      link.classList.toggle("active", link.getAttribute("href") === "#" + currentId);
    });
  }

  window.addEventListener("scroll", setActiveLink, { passive: true });
  setActiveLink();

  /* ---------- Subtle reveal on scroll ---------- */
  var revealTargets = document.querySelectorAll(
    ".card, .honor, .team-card, .poster-card, .about-figure, .events-copy, .contact-info, .map-card, .terminal-card"
  );

  if ("IntersectionObserver" in window) {
    revealTargets.forEach(function (el) { el.classList.add("reveal"); });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealTargets.forEach(function (el) { observer.observe(el); });
  }
})();
