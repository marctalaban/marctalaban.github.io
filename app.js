/* app.js: tema, idioma, menú del móvil, ventanas de detalle, comanda y tazas.
   Necesita I18N, de i18n.js, que se carga antes (los dos van con defer). */

(function () {
  "use strict";

  /* Cada parte arranca por separado: si una falla, las demás siguen. */
  function safe(name, fn) {
    try { fn(); }
    catch (err) { console.warn("[portfolio] " + name + " failed to initialise:", err); }
  }

  var hasI18N = (typeof I18N !== "undefined" && I18N && I18N.en);
  var root = document.documentElement;
  var EMAIL = "mrctalaban@gmail.com";
  var THEME_KEY = "mt-theme", LANG_KEY = "mt-lang";
  var lang = "en";
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function $(id) { return document.getElementById(id); }
  function store(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* modo privado */ } }
  function read(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function t(key) { return hasI18N ? (I18N[lang][key] || I18N.en[key] || "") : ""; }
  function each(sel, fn) { document.querySelectorAll(sel).forEach(fn); }
  function isDark() { return root.getAttribute("data-theme") === "dark"; }

  /* Los nombres de los botones dependen del idioma y de su estado. */
  function labels() {
    if (!hasI18N) return;
    $("themeToggle").setAttribute("aria-label", t(isDark() ? "theme.toLight" : "theme.toDark"));
    var open = $("menuToggle").getAttribute("aria-expanded") === "true";
    $("menuToggle").setAttribute("aria-label", t(open ? "nav.close" : "nav.open"));
  }

  /* ---------------- tema ---------------- */
  safe("theme", function () {
    function setTheme(theme) {
      root.setAttribute("data-theme", theme);
      document.querySelector('meta[name="theme-color"]').setAttribute("content", theme === "dark" ? "#2B1A10" : "#EFC04A");
      labels();
    }
    setTheme(isDark() ? "dark" : "light");
    $("themeToggle").addEventListener("click", function () {
      var next = isDark() ? "light" : "dark";
      store(THEME_KEY, next);
      if (document.startViewTransition && !calm) document.startViewTransition(function () { setTheme(next); });
      else setTheme(next);
    });
  });

  /* ---------------- idioma ---------------- */
  safe("language", function () {
    var btn = $("langToggle");
    if (!hasI18N) { btn.hidden = true; return; }

    function detect() {
      var param = new URLSearchParams(location.search).get("lang");   // 1. ?lang= en el enlace
      if (param === "es" || param === "en") return param;
      var saved = read(LANG_KEY);                                     // 2. lo que eligió la última vez
      if (saved === "es" || saved === "en") return saved;
      return /^(es|ca)/i.test(navigator.language || "") ? "es" : "en"; // 3. el navegador
    }
    function apply(next) {
      lang = next;
      root.setAttribute("lang", next);
      each("[data-i18n]", function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
      each("[data-i18n-html]", function (el) { el.innerHTML = t(el.getAttribute("data-i18n-html")); });
      each("[data-i18n-alt]", function (el) { el.alt = t(el.getAttribute("data-i18n-alt")); });
      each("[data-i18n-label]", function (el) { el.setAttribute("aria-label", t(el.getAttribute("data-i18n-label"))); });
      // El detalle trae los dos idiomas en el HTML; aquí solo cambia qué título nombra la ventana.
      each("dialog", function (d) { d.setAttribute("aria-labelledby", d.id + (next === "es" ? "-te" : "-t")); });
      document.title = t("meta.title");
      document.querySelector('meta[name="description"]').setAttribute("content", t("meta.desc"));
      labels();
    }
    apply(detect());
    btn.addEventListener("click", function () {
      apply(lang === "es" ? "en" : "es");
      store(LANG_KEY, lang);
    });
  });

  /* ---------------- menú del móvil ---------------- */
  safe("mobile menu", function () {
    var btn = $("menuToggle"), nav = $("siteNav");
    var behind = [$("main"), $("contact")];

    function setMenu(open) {
      nav.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", String(open));
      root.classList.toggle("locked", open);
      behind.forEach(function (el) { el.inert = open; });
      if (open) window.scrollTo({ top: 0, behavior: "instant" });
      labels();
    }
    function isOpen() { return nav.classList.contains("open"); }

    btn.addEventListener("click", function () { setMenu(!isOpen()); });
    nav.addEventListener("click", function (e) { if (isOpen() && e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && isOpen()) { setMenu(false); btn.focus(); }
    });
    window.matchMedia("(min-width: 1101px)").addEventListener("change", function () { if (isOpen()) setMenu(false); });
  });

  /* ---------------- ventanas de detalle ----------------
     Son <dialog> nativos: Esc, el foco y la vuelta al botón vienen de serie. */
  safe("sheets", function () {
    each("[data-open]", function (btn) {
      var sheet = $(btn.getAttribute("data-open"));
      btn.setAttribute("aria-haspopup", "dialog");
      btn.addEventListener("click", function () { sheet.showModal(); sheet.scrollTop = 0; });
    });
    // Cerrar al pulsar fuera, para navegadores que aún no entienden closedby.
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      each("dialog", function (d) {
        d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
      });
    }
  });

  /* ---------------- las tazas llegan en orden ----------------
     Solo se esconden las que aún no se ven, y solo si hay quien las enseñe. */
  safe("cups", function () {
    if (calm || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.remove("wait");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -15% 0px" });
    each(".cups", function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add("wait");
      io.observe(el);
    });
  });

  /* ---------------- la comanda ----------------
     No hay servidor: se prepara el correo y lo envía el visitante. */
  safe("order", function () {
    var form = $("orderForm");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var topic = form.querySelector("[name=topic]:checked + span").textContent;
      var name = form.elements.namedItem("name").value.trim();
      var text = form.elements.namedItem("message").value.trim();
      location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(topic + " · " + name) +
        "&body=" + encodeURIComponent(text + "\n\n" + name);
      $("orderNote").textContent = t("f.done");
    });
  });

  /* ---------------- para curiosos ---------------- */
  safe("for the curious", function () {
    var wink = [
      "%cSo you opened the console.",
      "",
      "Short version: yes, a lot of this page was written with AI help.",
      "So is a growing share of the code running in production everywhere,",
      "and pretending otherwise is just a slower way of falling behind.",
      "",
      "What doesn't get outsourced: knowing why the 06:00 load failed,",
      "deciding what the number actually means, and being the one who",
      "tells a client their favourite report has been wrong for a year.",
      "",
      "I use the tools. I own the output. Those are different skills and",
      "I'd rather have both.",
      "",
      "If you got this far you're exactly the kind of person I like working",
      "with — " + EMAIL + ". Tell me what the AI got wrong."
    ].join("\n");

    console.log(wink, "font-family:Georgia,serif;font-size:22px;font-weight:bold");

    var cup = [
      "        ) ) )",
      "       ( ( (",
      "    ___________",
      "   |           |__",
      "   |           |  |",
      "   |           |__|",
      "    \\_________/",
      "  -----------------", ""
    ].join("\n");
    $("eggBtn").addEventListener("click", function () {
      console.log("%c" + cup + "\n" + t("egg.ticket") + "\n" + EMAIL, "font:14px/1.45 ui-monospace,Menlo,monospace");
      $("eggNote").textContent = t("egg.done");
    });
  });
})();
