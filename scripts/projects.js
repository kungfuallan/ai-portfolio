(function () {
  'use strict';

  var cards = Array.prototype.slice.call(document.querySelectorAll('.project'));
  var filters = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
  var search = document.getElementById('projectSearch');
  var empty = document.getElementById('projectsEmpty');
  var count = document.getElementById('projectCount');
  var current = 'all';

  function apply() {
    var query = search ? search.value.trim().toLowerCase() : '';
    var visible = 0;
    cards.forEach(function (card) {
      var categoryOk = current === 'all' || card.getAttribute('data-category') === current;
      var textOk = !query || card.textContent.toLowerCase().indexOf(query) !== -1;
      var show = categoryOk && textOk;
      card.classList.toggle('is-hidden', !show);
      if (show) visible += 1;
    });
    if (empty) empty.hidden = visible !== 0;
    if (count) {
      count.textContent = visible + (visible === 1 ? ' project' : ' projects');
    }
  }

  filters.forEach(function (button) {
    button.addEventListener('click', function () {
      current = button.getAttribute('data-filter');
      filters.forEach(function (item) {
        var on = item === button;
        item.classList.toggle('is-on', on);
        item.setAttribute('aria-pressed', String(on));
      });
      apply();
    });
  });

  if (search) {
    search.addEventListener('input', apply);
    document.addEventListener('keydown', function (event) {
      var tag = event.target && event.target.tagName;
      if (event.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        event.preventDefault();
        search.focus();
      }
    });
  }

  cards.forEach(function (card) {
    var button = card.querySelector('.project__toggle');
    var panel = card.querySelector('.project__panel');
    if (!button || !panel) return;
    button.addEventListener('click', function () {
      var open = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!open));
      button.textContent = open ? 'Details' : 'Hide details';
      panel.hidden = open;
    });
  });

  function openFromHash() {
    var id = location.hash.replace('#', '');
    if (!id) return;
    var card = document.getElementById(id);
    if (!card) return;
    var button = card.querySelector('.project__toggle');
    var panel = card.querySelector('.project__panel');
    if (!button || !panel) return;
    button.setAttribute('aria-expanded', 'true');
    button.textContent = 'Hide details';
    panel.hidden = false;
  }

  openFromHash();
  apply();

  var stage = document.getElementById('topoStage');
  var svg = document.getElementById('topoSvg');
  var reset = document.getElementById('topoReset');
  var addBtn = document.getElementById('topoAdd');
  var topoCount = document.getElementById('topoCount');
  if (!stage || !svg) return;

  var nodes = [];
  var routers = 0;
  var switches = 0;
  var limit = 8;

  function labelFor(index) {
    if (index % 2 === 0) {
      routers += 1;
      return 'R' + routers;
    }
    switches += 1;
    return 'S' + switches;
  }

  function draw() {
    stage.querySelectorAll('.topo__node').forEach(function (node) { node.remove(); });
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    nodes.forEach(function (node, index) {
      if (index > 0) {
        var prev = nodes[index - 1];
        var line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', prev.x);
        line.setAttribute('y1', prev.y);
        line.setAttribute('x2', node.x);
        line.setAttribute('y2', node.y);
        svg.appendChild(line);
      }
      var el = document.createElement('span');
      el.className = 'topo__node';
      el.style.left = node.x + '%';
      el.style.top = node.y + '%';
      el.textContent = node.label;
      stage.appendChild(el);
    });
    if (topoCount) {
      var noun = nodes.length === 1 ? ' node' : ' nodes';
      topoCount.textContent = nodes.length + noun + (nodes.length >= limit ? ' · limit reached' : '');
    }
  }

  function add(x, y) {
    if (nodes.length >= limit) return;
    nodes.push({
      x: Math.min(92, Math.max(8, x)),
      y: Math.min(88, Math.max(12, y)),
      label: labelFor(nodes.length)
    });
    draw();
  }

  stage.addEventListener('click', function (event) {
    var rect = stage.getBoundingClientRect();
    add((event.clientX - rect.left) / rect.width * 100, (event.clientY - rect.top) / rect.height * 100);
  });

  if (addBtn) {
    addBtn.addEventListener('click', function () {
      var angle = nodes.length / limit * Math.PI * 2;
      add(50 + Math.cos(angle) * 32, 50 + Math.sin(angle) * 28);
    });
  }

  if (reset) {
    reset.addEventListener('click', function () {
      nodes = [];
      routers = 0;
      switches = 0;
      draw();
    });
  }

  draw();
})();
