(function () {
  'use strict';

  document.querySelectorAll('.faq button').forEach(function (button) {
    var panel = document.getElementById(button.getAttribute('aria-controls'));
    if (!panel) return;
    button.addEventListener('click', function () {
      var open = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!open));
      panel.hidden = open;
    });
  });

  var form = document.getElementById('contactForm');
  if (!form) return;

  var success = document.getElementById('formSuccess');
  var successName = document.getElementById('successName');
  var another = document.getElementById('writeAnother');
  var count = document.getElementById('messageCount');

  var fields = [
    {
      el: document.getElementById('name'),
      error: document.getElementById('nameError'),
      test: function (value) { return value.trim().length >= 2; },
      msg: 'Please enter your name.'
    },
    {
      el: document.getElementById('email'),
      error: document.getElementById('emailError'),
      test: function (value) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()); },
      msg: 'Enter a valid email address.'
    },
    {
      el: document.getElementById('topic'),
      error: document.getElementById('topicError'),
      test: function (value) { return value !== ''; },
      msg: 'Choose a topic.'
    },
    {
      el: document.getElementById('message'),
      error: document.getElementById('messageError'),
      test: function (value) { return value.trim().length >= 20; },
      msg: 'Write at least 20 characters so the note is useful.'
    }
  ];

  function setError(field, text) {
    field.el.setAttribute('aria-invalid', text ? 'true' : 'false');
    field.error.textContent = text || '';
  }

  fields.forEach(function (field) {
    field.el.addEventListener('input', function () {
      if (field.test(field.el.value)) setError(field, '');
    });
  });

  var message = document.getElementById('message');
  if (message && count) {
    message.addEventListener('input', function () {
      count.textContent = String(message.value.trim().length);
    });
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var ok = true;
    var first = null;
    fields.forEach(function (field) {
      if (!field.test(field.el.value)) {
        setError(field, field.msg);
        ok = false;
        if (!first) first = field.el;
      } else {
        setError(field, '');
      }
    });
    if (!ok) {
      first.focus();
      return;
    }
    successName.textContent = document.getElementById('name').value.trim();
    form.hidden = true;
    success.hidden = false;
    success.focus();
  });

  if (another) {
    another.addEventListener('click', function () {
      form.reset();
      fields.forEach(function (field) { setError(field, ''); });
      if (count) count.textContent = '0';
      success.hidden = true;
      form.hidden = false;
      document.getElementById('name').focus();
    });
  }
})();
