(function () {
  "use strict";

  var header = document.getElementById("header");
  var burger = document.getElementById("burger");
  var mobileNav = document.getElementById("mobileNav");
  var mobileClose = document.getElementById("mobileClose");
  var filters = document.getElementById("filters");
  var grid = document.getElementById("galleryGrid") || document.body;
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

  /* плавающая кнопка «Вызвать замерщика» */
  var fabs = document.querySelectorAll("[data-fab]");
  function toggleFab() {
    fabs.forEach(function (el) {
      el.classList.toggle("is-visible", window.scrollY > 420);
    });
  }
  window.addEventListener("scroll", toggleFab, { passive: true });
  toggleFab();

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


  /* таймер акции */
  var timerRoot = document.getElementById("promoTimer");
  if (timerRoot) {
    var end = new Date(timerRoot.getAttribute("data-end") || "2027-01-06T23:59:59+03:00").getTime();
    var cells = {
      days: timerRoot.querySelector('[data-t="days"]'),
      hours: timerRoot.querySelector('[data-t="hours"]'),
      mins: timerRoot.querySelector('[data-t="mins"]'),
      secs: timerRoot.querySelector('[data-t="secs"]')
    };
    var tick = function () {
      var left = end - Date.now();
      if (left <= 0) {
        timerRoot.classList.add("is-over");
        timerRoot.innerHTML = "<p>Акция завершена — спросите о действующих условиях по телефону.</p>";
        clearInterval(timerId);
        return;
      }
      var s = Math.floor(left / 1000);
      cells.days.textContent = Math.floor(s / 86400);
      cells.hours.textContent = String(Math.floor((s % 86400) / 3600)).padStart(2, "0");
      cells.mins.textContent = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
      cells.secs.textContent = String(s % 60).padStart(2, "0");
    };
    var timerId = setInterval(tick, 1000);
    tick();
  }

  /* form -> email: Web3Forms (после получения ключа) либо mailto как запасной путь */
  var LEAD_ENDPOINT = ""; // https://api.web3forms.com/submit — включится после получения ключа
  var LEAD_KEY = ""; // ключ Web3Forms для meb37@yandex.ru
  var LEAD_EMAIL = "meb37@yandex.ru";

  function showStatus(kind, text) {
    var box = document.getElementById("formStatus");
    if (!box) return;
    box.textContent = text;
    box.className = "form__status is-visible " + kind;
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var name = (form.querySelector("#name") || {}).value || "";
      var phone = (form.querySelector("#phone") || {}).value || "";
      var comment = (form.querySelector("#comment") || {}).value || "";
      var button = form.querySelector("#formSubmit");

      if (!name.trim() || !phone.trim()) {
        showStatus("is-error", "Укажите имя и телефон — иначе мы не сможем перезвонить.");
        return;
      }

      var payload = {
        access_key: LEAD_KEY,
        subject: "Заявка с сайта МиК — " + name.trim(),
        from_name: "Сайт «МиК»",
        name: name.trim(),
        phone: phone.trim(),
        comment: comment.trim() || "—",
        page: location.href,
        botcheck: ""
      };

      if (!LEAD_ENDPOINT) {
        var subject = "Заявка с сайта: " + name.trim();
        var body = "Имя: " + name.trim() + "\nТелефон: " + phone.trim() +
          (comment.trim() ? "\nКомментарий: " + comment.trim() : "") +
          "\nСтраница: " + location.href;
        location.href = "mailto:" + LEAD_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
        showStatus("is-ok", "Открыли почтовое приложение — отправьте письмо. Если оно не открылось, позвоните: +7 (902) 747-33-63.");
        return;
      }

      if (button) { button.disabled = true; button.textContent = "Отправляем…"; }

      var body = new URLSearchParams();
      Object.keys(payload).forEach(function (key) { body.append(key, payload[key]); });

      fetch(LEAD_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString()
      })
        .then(function (response) {
          if (!response.ok) throw new Error("HTTP " + response.status);
          return response.text();
        })
        .then(function (text) {
          var data = {};
          try { data = JSON.parse(text); } catch (err) { data = {}; }
          if (data.success === "false" || data.success === false) {
            throw new Error(data.message || "rejected");
          }
          showStatus("is-ok", "Заявка отправлена. Перезвоним в рабочее время — Пн–Пт с 9:00 до 17:30.");
          form.reset();
        })
        .catch(function () {
          showStatus("is-error", "Не удалось отправить. Позвоните: +7 (902) 747-33-63 — примем заявку по телефону.");
        })
        .then(function () {
          if (button) { button.disabled = false; button.textContent = "Отправить заявку"; }
        });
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
