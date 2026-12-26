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
  var sections = document.querySelectorAll("main > section");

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


  document.addEventListener("keydown", e => {
    if(e.key==="Escape" && header.classList.contains("menu-open")){
      navToggle.click();
      navToggle.focus();
    }
  });

  const run = document.querySelector("#upload-demo");
  const steps = document.querySelectorAll(".flow div");
  const messages = [
    "S3 stores the original photo in a bucket.",
    "An upload event triggers Lambda to make a thumbnail.",
    "DynamoDB saves the photo key and caption. Upload complete."
  ];
  run.onclick = () => {
    if(run.getAttribute("aria-disabled")==="true") return;
    run.setAttribute("aria-disabled","true");
    steps.forEach((step,i) => {
      step.classList.remove("done");
      setTimeout(() => {
        step.classList.add("done");
        document.querySelector(".run output").textContent=messages[i];
        if(i===steps.length-1) run.removeAttribute("aria-disabled");
      },i*1900);
    });
  };
})();
