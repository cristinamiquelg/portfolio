// Fade in secuencial: cada elemento aparece al entrar en pantalla,
// uno detrás de otro, en el orden del documento.
// Quién soy (.type) se escribe letra a letra.
(function () {
  var FADE = "h1, h2, h3, p:not(.type), li:not(.group), .bar > a";
  var STEP = 0.15; // segundos entre un elemento y el siguiente

  var items = document.querySelectorAll(FADE);
  var typed = document.querySelectorAll(".type");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Volver arriba: visible cuando la portada ya no se ve
  var cover = document.getElementById("top");
  var toTop = document.querySelector(".to-top");
  if (cover && toTop) {
    toTop.addEventListener("click", function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      cover.focus({ preventScroll: true });
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        toTop.classList.toggle("show", entries[0].intersectionRatio < 0.5);
      }, { threshold: [0, 0.5, 1] }).observe(cover);
    } else {
      toTop.classList.add("show");
    }
  }

  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
    typed.forEach(function (el) { el.classList.add("done"); });
    return;
  }

  var fader = new IntersectionObserver(function (entries) {
    var i = 0;
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.style.transitionDelay = (i++ * STEP) + "s";
      entry.target.classList.add("in");
      fader.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -5% 0px" });

  items.forEach(function (el) { fader.observe(el); });

  if (!typed.length) return;

  // Cada párrafo se parte en lo ya escrito (.shown) y lo que falta (.rest,
  // transparente), así el texto no salta de línea mientras se escribe.
  var parts = Array.prototype.map.call(typed, function (p) {
    var text = p.textContent;
    var shown = document.createElement("span");
    var rest = document.createElement("span");
    shown.className = "shown";
    rest.textContent = text;
    p.textContent = "";
    p.appendChild(shown);
    p.appendChild(rest);
    return { p: p, text: text, shown: shown, rest: rest };
  });

  var caret = document.createElement("span");
  caret.className = "caret";
  caret.setAttribute("aria-hidden", "true");
  caret.textContent = "⁠"; // sin ancho y sin permitir saltos de línea

  function type(i, n) {
    var part = parts[i];
    if (n === 0) part.p.insertBefore(caret, part.rest);
    part.shown.textContent = part.text.slice(0, n);
    part.rest.textContent = part.text.slice(n);

    if (n < part.text.length) {
      var last = part.text.charAt(n - 1);
      var delay = 4 + Math.random() * 14;
      if (/[.?!]/.test(last)) delay += 180;
      else if (/[,;:]/.test(last)) delay += 80;
      setTimeout(function () { type(i, n + 1); }, delay);
    } else if (i + 1 < parts.length) {
      setTimeout(function () { type(i + 1, 0); }, 350);
    }
  }

  var starter = new IntersectionObserver(function (entries) {
    if (!entries.some(function (e) { return e.isIntersecting; })) return;
    starter.disconnect();
    setTimeout(function () { type(0, 0); }, 700); // tras el fade del título
  }, { rootMargin: "0px 0px -15% 0px" });

  starter.observe(typed[0]);
})();
