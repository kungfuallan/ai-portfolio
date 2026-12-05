(function () {
  'use strict';

  var fills = document.querySelectorAll('.skill__fill');
  if (!fills.length) return;

  function mark(el) { el.classList.add('is-in'); }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    fills.forEach(mark);
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      mark(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.45 });

  fills.forEach(function (el) { observer.observe(el); });

  setTimeout(function () {
    fills.forEach(mark);
  }, 2600);
})();
