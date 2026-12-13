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
  var lightboxCaption = document.getElementById("lightboxCaption");
  var lightboxCounter = document.getElementById("lightboxCounter");
  var lightboxPrev = document.getElementById("lightboxPrev");
  var lightboxNext = document.getElementById("lightboxNext");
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

  /* gallery filter: стиль + цена */
  var priceFilters = document.getElementById("priceFilters");
  var currentCat = "all";
  var currentPrice = "all";

  function inPriceBand(value, band) {
    if (band === "all" || !band) return true;
    if (band === "low") return value > 0 && value < 50000;
    if (band === "mid") return value >= 50000 && value < 70000;
    if (band === "high") return value >= 70000;
    return true;
  }

  function applyFilters() {
    if (!grid) return;
    grid.querySelectorAll(".card").forEach(function (card) {
      var catOk = currentCat === "all" || card.getAttribute("data-cat") === currentCat;
      var price = parseInt(card.getAttribute("data-price") || "0", 10);
      var priceOk = currentPrice === "all" || inPriceBand(price, currentPrice);
      card.classList.toggle("is-hidden", !(catOk && priceOk));
    });
    var counter = document.getElementById("filterCount");
    if (counter) {
      counter.textContent = grid.querySelectorAll(".card:not(.is-hidden)").length;
    }
  }

  function activate(name) {
    currentCat = name || "all";
    if (filters) {
      filters.querySelectorAll(".chip").forEach(function (chip) {
        chip.classList.toggle("is-active", chip.getAttribute("data-filter") === currentCat);
      });
    }
    applyFilters();
  }

  function activatePrice(band) {
    currentPrice = band || "all";
    if (priceFilters) {
      priceFilters.querySelectorAll(".chip").forEach(function (chip) {
        chip.classList.toggle("is-active", chip.getAttribute("data-price-filter") === currentPrice);
      });
    }
    applyFilters();
  }

  if (filters) {
    filters.addEventListener("click", function (event) {
      var chip = event.target.closest(".chip");
      if (!chip) return;
      activate(chip.getAttribute("data-filter"));
    });
  }

  if (priceFilters) {
    priceFilters.addEventListener("click", function (event) {
      var chip = event.target.closest(".chip");
      if (!chip) return;
      activatePrice(chip.getAttribute("data-price-filter"));
    });
  }

  document.querySelectorAll("[data-filter]").forEach(function (link) {
    if (link.closest("#filters") || link.closest("#priceFilters")) return;
    link.addEventListener("click", function () {
      activate(link.getAttribute("data-filter"));
    });
  });

  applyFilters();

  /* lightbox */
  var lbItems = [];
  var lbIndex = 0;

  function renderLightbox() {
    setProjectLink(lbItems);
    if (!lightbox || !lbItems.length) return;
    var item = lbItems[lbIndex] || {};
    lightboxImg.src = item.src || "";
    lightboxImg.alt = item.alt || "";
    if (lightboxCaption) lightboxCaption.textContent = item.caption || item.alt || "";
    var many = lbItems.length > 1;
    if (lightboxCounter) lightboxCounter.textContent = many ? (lbIndex + 1) + " / " + lbItems.length : "";
    updateOrderLink();
    if (lightboxPrev) lightboxPrev.hidden = !many;
    if (lightboxNext) lightboxNext.hidden = !many;
  }

  var lbTitle = "";

  function projectTitle(card) {
    var pageH1 = document.querySelector("h1");
    var fig = card && card.querySelector(".card__caption");
    var txt = fig ? fig.textContent.trim() : "";
    // в каталоге подпись карточки — «Название · цена · N фото»; на странице проекта — подпись кадра
    if (txt.indexOf(" · ") !== -1) return txt.split(" · ")[0].trim();
    return (pageH1 && pageH1.textContent.trim()) || document.title.split("—")[0].trim();
  }

  function updateOrderLink() {
    var order = document.getElementById("lightboxOrder");
    if (!order) return;
    var total = lbItems.length || 1;
    var src = (lbItems[lbIndex] || {}).src || "";
    var file = src.split("/").pop() || "";
    var pageUrl = location.href.split("#")[0];
    var url = "kontakty.html?proekt=" + encodeURIComponent(lbTitle) +
      "&foto=" + (lbIndex + 1) + "&vsego=" + total +
      "&kadr=" + encodeURIComponent(file) +
      "&ssylka=" + encodeURIComponent(pageUrl) + "#form";
    order.setAttribute("href", url);
    if (history.replaceState) history.replaceState(null, "", "#f" + (lbIndex + 1));
  }

  function setProjectLink(items) {
    var btn = document.getElementById("lightboxProject");
    if (!btn) return;
    var href = "";
    for (var i = 0; i < (items || []).length; i++) {
      if (items[i] && items[i].href) { href = items[i].href; break; }
    }
    if (href) {
      btn.setAttribute("href", href);
      btn.hidden = false;
    } else {
      btn.setAttribute("href", "#");
      btn.hidden = true;
    }
  }

  function openLightbox(items, start, title) {
    if (!lightbox || !items || !items.length) return;
    lbItems = items;
    lbTitle = title || "";
    lbIndex = Math.max(0, Math.min(start || 0, items.length - 1));
    setProjectLink(items);
    renderLightbox();
    lightbox.classList.add("is-open");
    document.body.classList.add("lb-open");
    document.body.style.overflow = "hidden";
  }

  function stepLightbox(direction) {
    if (lbItems.length < 2) return;
    lbIndex = (lbIndex + direction + lbItems.length) % lbItems.length;
    renderLightbox();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    document.body.classList.remove("lb-open");
    lightboxImg.removeAttribute("src");
    lbItems = [];
    lbTitle = "";
    if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
    document.body.style.overflow = "";
  }

  function cardItem(card) {
    var img = card.querySelector("img");
    var cap = card.querySelector(".card__caption");
    return {
      src: (img && (img.getAttribute("data-full") || img.getAttribute("src"))) || "",
      alt: (img && img.alt) || "",
      caption: ((cap && cap.textContent) || (img && img.alt) || "").trim()
    };
  }

  function galleryContainer(card) {
    return card.closest(".gallery") || card.parentElement || card;
  }

  function galleryItems(card) {
    var holder = galleryContainer(card);
    var cards = Array.prototype.slice.call(holder.querySelectorAll(".card"));
    var out = cards.map(cardItem).filter(function (it) { return it.src; });
    return out.length ? out : [cardItem(card)];
  }

  function projectItems(card) {
    var holder = card.closest("[data-project]");
    if (!holder && card.hasAttribute("data-project")) holder = card;
    if (!holder) return null;
    try {
      var arr = JSON.parse(holder.getAttribute("data-project") || "[]");
      return arr && arr.length ? arr : null;
    } catch (e) { return null; }
  }

  if (grid) {
    grid.addEventListener("click", function (event) {
      var card = event.target.closest(".card");
      if (!card || !lightboxImg) return;

      var project = projectItems(card);
      if (project) {
        var thumb = card.querySelector("img");
        var fileName = thumb ? (thumb.getAttribute("src") || "").split("/").pop() : "";
        var start = 0;
        for (var i = 0; i < project.length; i++) {
          if (fileName && project[i].src && project[i].src.indexOf(fileName) !== -1) { start = i; break; }
        }
        openLightbox(project, start, projectTitle(card));
        return;
      }

      var list = galleryItems(card);
      var cards = Array.prototype.slice.call(galleryContainer(card).querySelectorAll(".card"));
      var idx = cards.indexOf(card);
      openLightbox(list, idx > 0 ? Math.min(idx, list.length - 1) : 0, projectTitle(card));
    });
  }

  if (lightboxPrev) lightboxPrev.addEventListener("click", function (e) { e.stopPropagation(); stepLightbox(-1); });
  if (lightboxNext) lightboxNext.addEventListener("click", function (e) { e.stopPropagation(); stepLightbox(1); });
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
    if (lightbox && lightbox.classList.contains("is-open")) {
      if (event.key === "ArrowLeft") stepLightbox(-1);
      if (event.key === "ArrowRight") stepLightbox(1);
    }
  });

  if (lightbox) {
    var touchStartX = 0;
    lightbox.addEventListener("touchstart", function (e) {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    lightbox.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 45) stepLightbox(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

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



  /* снег в блоке акции */
  (function () {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var canvases = document.querySelectorAll(".snow");
    if (!canvases.length) return;

    canvases.forEach(function (canvas) {
      var ctx = canvas.getContext("2d");
      var flakes = [], w = 0, h = 0, raf = null;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);

      function resize() {
        var rect = canvas.getBoundingClientRect();
        w = rect.width;
        h = rect.height;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var count = Math.max(20, Math.round(w / 26));
        flakes = [];
        for (var i = 0; i < count; i++) {
          flakes.push({
            x: Math.random() * w,
            y: Math.random() * h,
            r: 0.9 + Math.random() * 2.1,
            vy: 0.3 + Math.random() * 0.7,
            vx: -0.2 + Math.random() * 0.4,
            a: 0.25 + Math.random() * 0.55,
            phase: Math.random() * Math.PI * 2
          });
        }
      }

      function draw() {
        ctx.clearRect(0, 0, w, h);
        for (var i = 0; i < flakes.length; i++) {
          var f = flakes[i];
          f.phase += 0.012;
          f.x += f.vx + Math.sin(f.phase) * 0.22;
          f.y += f.vy;
          if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
          if (f.x < -4) f.x = w + 4;
          if (f.x > w + 4) f.x = -4;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(255,255,255," + f.a + ")";
          ctx.fill();
        }
        raf = requestAnimationFrame(draw);
      }

      function start() { if (!raf) draw(); }
      function stop() { if (raf) { cancelAnimationFrame(raf); raf = null; } }

      resize();
      window.addEventListener("resize", function () { resize(); });

      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (e) { if (e.isIntersecting) { start(); } else { stop(); } });
        }, { threshold: 0.15 }).observe(canvas);
      } else {
        start();
      }

      document.addEventListener("visibilitychange", function () {
        if (document.hidden) { stop(); } else { start(); }
      });
    });
  })();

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

/* заявка «Хочу такую»: подставляем работу и кадр в форму */
  (function () {
    var params = new URLSearchParams(location.search);
    var proekt = params.get("proekt");
    var foto = params.get("foto");
    if (!proekt || !foto) return;
    var vsego = params.get("vsego") || "";
    var ssylka = params.get("ssylka") || "";
    var comment = document.getElementById("comment");
    if (!comment) return;
    var text = "Хочу такую по моим размерам: " + proekt + ", фото " + foto + (vsego ? " из " + vsego : "") + ".";
    if (ssylka) text += "\nСсылка на фото: " + ssylka + "#f" + foto;
    if (!comment.value.trim()) comment.value = text;
    var note = document.getElementById("orderNote");
    if (note) {
      note.innerHTML = "Выбранная работа: <strong>" + proekt.replace(/[<>&]/g, "") + "</strong>, фото " + foto + "." +
        (ssylka ? ' <a href="' + ssylka + "#f" + foto + '" target="_blank" rel="noopener">открыть фото</a>' : "");
      note.hidden = false;
    }
    var form = document.getElementById("form");
    if (form) form.scrollIntoView({ block: "center", behavior: "smooth" });
  })();

  /* прямая ссылка на кадр: project.html#f3 открывает нужное фото */
  (function () {
    var m = /^#f(\d+)$/.exec(location.hash || "");
    if (!m) return;
    var gallery = document.querySelector(".gallery[data-project]") || document.querySelector(".gallery");
    if (!gallery) return;
    var items = null;
    try { items = JSON.parse(gallery.getAttribute("data-project") || "[]"); } catch (e) { items = null; }
    if (!items || !items.length) {
      items = Array.prototype.slice.call(gallery.querySelectorAll(".card")).map(function (card) {
        var img = card.querySelector("img");
        return { src: (img && img.getAttribute("src")) || "", alt: (img && img.alt) || "", caption: (img && img.alt) || "" };
      });
    }
    if (!items.length) return;
    var n = Math.min(parseInt(m[1], 10), items.length);
    var h1 = document.querySelector("h1");
    openLightbox(items, Math.max(0, n - 1), (h1 && h1.textContent.trim()) || "");
  })();

  /* слайдер в первом экране: смена фото с паузой */
  (function () {
    var root = document.getElementById("heroSlider");
    if (!root) return;

    var slides = [].slice.call(root.querySelectorAll(".hero-slide"));
    var dots = [].slice.call(document.querySelectorAll(".hero-dot"));
    var prev = document.getElementById("heroPrev");
    var next = document.getElementById("heroNext");
    var pauseBtn = document.getElementById("heroPause");
    var counter = document.getElementById("heroCount");
    if (slides.length < 2) return;

    var index = 0;
    var playing = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var timer = null;
    var DELAY = 6000;

    var worksBtn = document.getElementById("heroWorks");

    function renderWorks() {
      if (!worksBtn) return;
      var slide = slides[index];
      var href = slide ? slide.getAttribute("data-href") : "";
      if (!playing && href) {
        worksBtn.textContent = "Смотреть проект";
        worksBtn.setAttribute("href", href);
      } else {
        worksBtn.textContent = "Смотреть работы";
        worksBtn.setAttribute("href", "raboty.html");
      }
    }

    function render() {
      slides.forEach(function (s, i) { s.classList.toggle("is-active", i === index); });
      renderWorks();
      dots.forEach(function (d, i) { d.classList.toggle("is-active", i === index); });
      if (counter) counter.textContent = (index + 1) + " / " + slides.length;
    }
    function go(to) { index = (to + slides.length) % slides.length; render(); }
    function stop() { clearInterval(timer); timer = null; }
    function start() {
      if (!playing) return;
      stop();
      timer = setInterval(function () { go(index + 1); }, DELAY);
    }
    function setPlaying(state) {
      playing = state;
      if (pauseBtn) {
        pauseBtn.textContent = state ? "Пауза" : "Продолжить";
        pauseBtn.setAttribute("aria-pressed", state ? "false" : "true");
      }
      state ? start() : stop();
      renderWorks();
    }

    if (prev) prev.addEventListener("click", function () { go(index - 1); start(); });
    if (next) next.addEventListener("click", function () { go(index + 1); start(); });
    dots.forEach(function (d, i) { d.addEventListener("click", function () { go(i); start(); }); });
    if (pauseBtn) pauseBtn.addEventListener("click", function () { setPlaying(!playing); });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else if (playing) start();
    });

    render();
    if (!playing && pauseBtn) { pauseBtn.textContent = "Продолжить"; pauseBtn.setAttribute("aria-pressed", "true"); }
    start();
  })();

  /* предзаполнение Яндекс-формы из карточки проекта */
  (function () {
    var frame = document.getElementById("yandexForm");
    if (!frame) return;
    var params = new URLSearchParams(location.search);
    var proekt = params.get("proekt");
    if (!proekt) return;

    var parts = [proekt];

    var link = params.get("ssylka");
    if (link) {
      var slug = link.split("/").pop().replace(/\.html.*$/, "");
      if (slug) parts.push(slug);
    }

    var kadr = params.get("kadr");
    if (kadr) {
      var origin = location.origin + location.pathname.replace(/[^/]*$/, "");
      parts.push("фото: " + origin + "assets/img/" + kadr);
    }

    var text = parts.join(" · ");

    var baseUrl = frame.getAttribute("data-base") || frame.src;
    var answer = "answer_short_text_9008996274136272";
    frame.src = baseUrl + "&" + answer + "=" + encodeURIComponent(text.slice(0, 200));
  })();

  /* окно с акцией: 10 секунд, повтор через 3 минуты, не больше 2 показов за визит */
  (function () {
    var modal = document.getElementById("promoModal");
    if (!modal) return;

    var MUTE = "mikPromoMute";     // галочка: молчим до конца просмотра
    var SHOWN = "mikPromoShown";   // сколько раз уже показали
    var NEXT = "mikPromoNext";     // когда показывать в следующий раз (метка времени)
    var FIRST_DELAY = 30000;
    var REPEAT_DELAY = 180000;
    var MAX_SHOWS = 2;
    var timer = null;

    function store(key, value) {
      try { sessionStorage.setItem(key, String(value)); } catch (e) {}
    }
    function load(key) {
      try {
        var v = sessionStorage.getItem(key);
        return v === null ? null : v;
      } catch (e) { return null; }
    }
    function muted() { return load(MUTE) === "1"; }
    function showsDone() { return parseInt(load(SHOWN) || "0", 10) || 0; }
    function isPromoPage() { return /akciya-vytyazhka\.html/.test(location.pathname); }
    function lightboxOpen() {
      var lb = document.getElementById("lightbox");
      return lb && lb.classList.contains("is-open");
    }

    function open() {
      if (!modal.hidden || showsDone() >= MAX_SHOWS) return;
      store(SHOWN, showsDone() + 1);
      store(NEXT, 0);
      modal.hidden = false;
      document.body.classList.add("promo-open");
      var closeBtn = modal.querySelector(".promo-modal__close");
      if (closeBtn) closeBtn.focus();
    }

    function schedule(delay) {
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (muted() || showsDone() >= MAX_SHOWS) return;
        if (lightboxOpen()) { schedule(5000); return; }
        open();
      }, Math.max(0, delay));
    }

    function close() {
      var never = document.getElementById("promoNever");
      modal.hidden = true;
      document.body.classList.remove("promo-open");
      if (never && never.checked) { store(MUTE, 1); return; }
      if (showsDone() >= MAX_SHOWS) return;
      store(NEXT, Date.now() + REPEAT_DELAY);
      schedule(REPEAT_DELAY);
    }

    modal.addEventListener("click", function (event) {
      if (event.target.closest("[data-promo-close]")) close();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !modal.hidden) close();
    });

    if (muted() || isPromoPage() || showsDone() >= MAX_SHOWS) return;

    var next = parseInt(load(NEXT) || "0", 10) || 0;
    var wait = next > Date.now() ? next - Date.now() : FIRST_DELAY;
    schedule(wait);
  })();

  /* form -> email: Web3Forms (после получения ключа) либо mailto как запасной путь */
  var LEAD_ENDPOINT = "https://api.web3forms.com/submit"; // приёмник заявок Web3Forms
  var LEAD_KEY = ""; // сюда вставляется ключ Web3Forms для meb37@yandex.ru
  var LEAD_EMAIL = "meb37@yandex.ru";

  function showStatus(kind, text) {
    var box = document.getElementById("formStatus");
    if (!box) return;
    box.textContent = text;
    box.className = "form__status is-visible " + kind;
  }

  var fileInput = document.getElementById("file");
  var fileList = document.getElementById("formFiles");

  function humanSize(bytes) {
    if (bytes >= 1048576) return (bytes / 1048576).toFixed(1).replace(".", ",") + " МБ";
    return Math.max(1, Math.round(bytes / 1024)) + " КБ";
  }

  function chosenFiles() {
    if (!fileInput || !fileInput.files) return [];
    return Array.prototype.slice.call(fileInput.files);
  }

  function renderFiles() {
    if (!fileList) return;
    var files = chosenFiles();
    if (!files.length) { fileList.hidden = true; fileList.innerHTML = ""; return; }
    fileList.innerHTML = files.map(function (f) {
      var big = f.size > 10 * 1048576 ? " — больше 10 МБ" : "";
      return "<li>" + f.name.replace(/[<>&]/g, "") + " <span>" + humanSize(f.size) + big + "</span></li>";
    }).join("");
    fileList.hidden = false;
  }

  if (fileInput) fileInput.addEventListener("change", renderFiles);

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

      var files = chosenFiles();
      if (files.length > 5) {
        showStatus("is-error", "Можно приложить не больше 5 файлов. Уберите лишние или пришлите их в WhatsApp.");
        return;
      }
      var tooBig = files.filter(function (f) { return f.size > 10 * 1048576; });
      if (tooBig.length) {
        showStatus("is-error", "Файл " + tooBig[0].name + " больше 10 МБ. Пришлите его в WhatsApp или на meb37@yandex.ru.");
        return;
      }
      var filesNote = files.length
        ? "\nФайлы (" + files.length + "): " + files.map(function (f) { return f.name + " (" + humanSize(f.size) + ")"; }).join(", ")
        : "";

      var payload = {
        access_key: LEAD_KEY,
        subject: "Заявка с сайта МиК — " + name.trim(),
        from_name: "Сайт «МиК»",
        name: name.trim(),
        phone: phone.trim(),
        comment: (comment.trim() || "—") + filesNote,
        page: location.href,
        botcheck: ""
      };

      if (!LEAD_ENDPOINT || !LEAD_KEY) {
        var subject = "Заявка с сайта: " + name.trim();
        var body = "Имя: " + name.trim() + "\nТелефон: " + phone.trim() +
          (comment.trim() ? "\nКомментарий: " + comment.trim() : "") +
          filesNote + "\nСтраница: " + location.href;
        location.href = "mailto:" + LEAD_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
        if (files.length) {
          showStatus("is-ok", "Письмо открыто — прикрепите к нему файлы вручную, их имена уже в тексте письма. Не получается — отправьте файлы в WhatsApp или на meb37@yandex.ru.");
        } else {
          showStatus("is-ok", "Открыли почтовое приложение — отправьте письмо. Если оно не открылось, позвоните: +7 (902) 747-33-63.");
        }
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

  /* видео о производстве: грузим и запускаем, когда блок появился на экране */
  const videoBlocks = document.querySelectorAll(".video-embed[data-video-src]");
  if (videoBlocks.length) {
    const loadVideo = (fig) => {
      if (fig.dataset.loaded === "1") return;
      fig.dataset.loaded = "1";
      const frame = document.createElement("iframe");
      frame.src = fig.dataset.videoSrc;
      frame.title = fig.dataset.videoTitle || "Видео о производстве";
      frame.setAttribute("allow", "clipboard-write; autoplay; fullscreen; picture-in-picture");
      frame.setAttribute("allowfullscreen", "");
      fig.appendChild(frame);
      fig.classList.add("is-loaded");
    };

    videoBlocks.forEach((fig) => {
      const btn = fig.querySelector(".video-embed__play");
      if (btn) btn.addEventListener("click", () => loadVideo(fig));
    });

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.55) {
            loadVideo(entry.target);
            io.unobserve(entry.target);
          }
        });
      }, { threshold: [0.55] });
      videoBlocks.forEach((fig) => { if (!fig.hasAttribute("data-video-click")) io.observe(fig); });
    }
  }

})();
