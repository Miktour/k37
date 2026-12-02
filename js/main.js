(function () {
  "use strict";

  var header = document.getElementById("header");
  var burger = document.getElementById("burger");
  var mobileNav = document.getElementById("mobileNav");
  var mobileClose = document.getElementById("mobileClose");
  var filters = document.getElementById("filters");
  var grid = document.getElementById("galleryGrid");
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightboxImg");
  var lightboxClose = document.getElementById("lightboxClose");
  var form = document.getElementById("form");

  var PHONE = "79027473363";

  /* header state */
  function onScroll() {
    if (!header) return;
    if (window.scrollY > 40) header.classList.add("is-solid");
    else header.classList.remove("is-solid");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* mobile menu */
  function closeMenu() {
    if (!mobileNav) return;
    mobileNav.classList.remove("is-open");
    document.body.style.overflow = "";
  }
  if (burger && mobileNav) {
    burger.addEventListener("click", function () {
      mobileNav.classList.add("is-open");
      document.body.style.overflow = "hidden";
    });
  }
  if (mobileClose) mobileClose.addEventListener("click", closeMenu);
  if (mobileNav) {
    mobileNav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
  }

  /* gallery filter */
  function activate(name) {
    if (!grid) return;
    if (filters) {
      filters.querySelectorAll(".chip").forEach(function (chip) {
        chip.classList.toggle("is-active", chip.getAttribute("data-filter") === name);
      });
    }
    grid.querySelectorAll(".card").forEach(function (card) {
      var match = name === "all" || card.getAttribute("data-cat") === name;
      card.classList.toggle("is-hidden", !match);
    });
  }

  if (filters) {
    filters.addEventListener("click", function (event) {
      var chip = event.target.closest(".chip");
      if (!chip) return;
      activate(chip.getAttribute("data-filter"));
    });
  }

  document.querySelectorAll("[data-filter]").forEach(function (link) {
    if (link.closest("#filters")) return;
    link.addEventListener("click", function () {
      activate(link.getAttribute("data-filter"));
    });
  });

  /* lightbox */
  function openLightbox(src, alt) {
    if (!lightbox) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt || "";
    lightbox.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    lightboxImg.removeAttribute("src");
    document.body.style.overflow = "";
  }

  if (grid) {
    grid.addEventListener("click", function (event) {
      var card = event.target.closest(".card");
      if (!card) return;
      var img = card.querySelector("img");
      openLightbox(img.getAttribute("data-full") || img.src, img.alt);
    });
  }
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeLightbox();
      closeMenu();
    }
  });

  /* reveal on scroll */
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && items.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* form -> WhatsApp */
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var name = (form.querySelector("#name") || {}).value || "";
      var phone = (form.querySelector("#phone") || {}).value || "";
      var comment = (form.querySelector("#comment") || {}).value || "";
      if (!name.trim() || !phone.trim()) {
        alert("Пожалуйста, укажите имя и телефон.");
        return;
      }
      var text =
        "Заявка с сайта\n" +
        "Имя: " + name + "\n" +
        "Телефон: " + phone +
        (comment.trim() ? "\nКомментарий: " + comment : "");
      window.open("https://wa.me/" + PHONE + "?text=" + encodeURIComponent(text), "_blank");
      form.reset();
    });
  }

  /* simple phone input formatting */
  var phoneInput = document.getElementById("phone");
  if (phoneInput) {
    phoneInput.addEventListener("input", function () {
      var digits = phoneInput.value.replace(/\D/g, "").slice(0, 11);
      if (!digits) { phoneInput.value = ""; return; }
      if (digits[0] === "8") digits = "7" + digits.slice(1);
      if (digits[0] !== "7") digits = "7" + digits;
      var out = "+7";
      if (digits.length > 1) out += " (" + digits.slice(1, 4);
      if (digits.length >= 4) out += ") " + digits.slice(4, 7);
      if (digits.length >= 7) out += "-" + digits.slice(7, 9);
      if (digits.length >= 9) out += "-" + digits.slice(9, 11);
      phoneInput.value = out;
    });
  }
})();
