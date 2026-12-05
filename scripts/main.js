(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var desktop = window.matchMedia('(min-width: 900px)');

  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  var clock = document.getElementById('localClock');
  if (clock) {
    var timeFormat = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
      timeZone: 'Europe/Tallinn'
    });
    var tick = function () {
      clock.textContent = 'Tallinn ' + timeFormat.format(new Date());
    };
    tick();
    setInterval(tick, 1000);
  }

  var header = document.getElementById('siteHeader');
  var progress = document.getElementById('scrollProgress');
  var backTop = document.getElementById('backToTop');

  function onScroll() {
    var scrolled = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = 'scaleX(' + (max > 0 ? scrolled / max : 0) + ')';
    if (header) header.classList.toggle('is-scrolled', scrolled > 8);
    if (backTop) backTop.classList.toggle('is-on', scrolled > 480);
  }

  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  if (backTop) {
    backTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }

  var burger = document.getElementById('headerBurger');
  var nav = document.getElementById('siteNav');

  function syncInert() {
    if (!nav) return;
    nav.inert = desktop.matches ? false : !nav.classList.contains('is-open');
  }

  function setMenu(open) {
    if (!burger || !nav) return;
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('nav-lock', open);
    syncInert();
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      setMenu(!nav.classList.contains('is-open'));
    });

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setMenu(false); });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') setMenu(false);
    });

    desktop.addEventListener('change', function (event) {
      if (event.matches) setMenu(false);
      else syncInert();
    });

    syncInert();
  }

  document.body.classList.add('nav-ready');

  var reveals = document.querySelectorAll('.reveal');
  if (!reveals.length) return;

  var show = function (el) {
    var parent = el.parentElement;
    var siblings = parent ? Array.prototype.filter.call(parent.children, function (node) {
      return node.classList && node.classList.contains('reveal');
    }) : [el];
    var index = siblings.indexOf(el);
    el.style.transitionDelay = Math.min(Math.max(index, 0), 6) * 70 + 'ms';
    el.classList.add('is-visible');
  };

  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(show);
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      show(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });

  reveals.forEach(function (el) { observer.observe(el); });

  setTimeout(function () {
    reveals.forEach(function (el) {
      if (!el.classList.contains('is-visible')) show(el);
    });
  }, 2800);
})();
