// Fade in secuencial: cada elemento aparece al entrar en pantalla,
// uno detrás de otro, en el orden del documento.
(function () {
  var items = document.querySelectorAll("h1, h2, h3, p, li, .bar > a");

  if (!("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
    return;
  }

  var STEP = 0.15; // segundos entre un elemento y el siguiente

  var observer = new IntersectionObserver(function (entries) {
    var i = 0;
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.style.transitionDelay = (i++ * STEP) + "s";
      entry.target.classList.add("in");
      observer.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -5% 0px" });

  items.forEach(function (el) { observer.observe(el); });
})();
