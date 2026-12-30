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
  var sections = ["hero", "mission", "about", "activities", "path", "learn", "builder", "events", "hall-of-fame", "team", "contact", "collaborate"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  const rail = document.createElement("nav");
  rail.className = "chapter-index";
  rail.setAttribute("aria-label","Chapters");
  document.querySelectorAll("#mobileMenu a[href^='#']").forEach(link=>{
    const copy=link.cloneNode(true);
    const label=document.createElement("span");
    label.append(copy.lastChild);
    copy.append(label);
    rail.append(copy);
  });
  document.body.append(rail);
  const chapters=document.querySelectorAll(".chapter-index a,#mobileMenu a[href^='#']");
  let previousChapter;
  function setActiveLink() {
    var pos = window.scrollY + 120;
    var currentId = "hero";

    sections.forEach(function (section) {
      if (pos >= section.getBoundingClientRect().top + window.scrollY) {
        currentId = section.id;
      }
    });

    if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2) currentId="collaborate";
    if(previousChapter!==currentId){
      previousChapter=currentId;
      chapters.forEach(link=>{
        if(link.hash==="#"+currentId)link.setAttribute("aria-current","location");
        else link.removeAttribute("aria-current");
      });
    }
    if (currentId === "builder" || currentId === "path") currentId = "learn";
    if (currentId === "collaborate") currentId = "contact";
    navLinks.forEach(function (link) {
      link.classList.toggle("active", link.getAttribute("href") === "#" + currentId);
    });
  }

  window.addEventListener("scroll", setActiveLink, { passive: true });
  setActiveLink();

  /* ---------- Subtle reveal on scroll ---------- */
  var revealTargets = document.querySelectorAll(
    ".card, .honor, .team-card, .poster-card, .events-copy, .contact-info, .map-card, .terminal-card"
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
