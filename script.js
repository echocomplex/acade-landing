(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var supportsObserver = 'IntersectionObserver' in window;

  var header = document.querySelector('.site-header');
  var nav = document.getElementById('primary-nav');
  var navToggle = document.getElementById('navToggle');

  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }

  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Открыть меню');
  }

  if (nav && navToggle) {
    navToggle.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
    });

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeNav);
    });

    document.addEventListener('click', function (event) {
      if (!nav.classList.contains('is-open')) return;
      if (nav.contains(event.target) || navToggle.contains(event.target)) return;
      closeNav();
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeNav();
    });

    var mobileQuery = window.matchMedia('(min-width: 981px)');
    var handleDesktop = function (event) {
      if (event.matches) closeNav();
    };
    if (typeof mobileQuery.addEventListener === 'function') {
      mobileQuery.addEventListener('change', handleDesktop);
    }
  }

  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  var revealSelector = [
    '.section-head',
    '.pain-card',
    '.time-tax',
    '.turn',
    '.turn-sub',
    '.compare',
    '.modules-head',
    '.module',
    '.subject-note',
    '.format-card',
    '.format-cta',
    '.step',
    '.how-note',
    '.quote',
    '.quotes-note',
    '.price-card',
    '.pricing-note',
    '.value-strip',
    '.faq details',
    '.faq-more',
    '.cta-copy',
    '.lead-form',
    '.subject-strip'
  ].join(', ');

  var revealItems = document.querySelectorAll(revealSelector);

  if (reduceMotion || !supportsObserver) {
    revealItems.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    var counters = new Map();

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    revealItems.forEach(function (el) {
      el.classList.add('reveal');
      var parent = el.parentElement;
      var index = counters.get(parent) || 0;
      counters.set(parent, index + 1);
      el.style.setProperty('--d', Math.min(index * 70, 420) + 'ms');
      observer.observe(el);
    });
  }

  var faqItems = document.querySelectorAll('.faq details');
  faqItems.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (!item.open) return;
      faqItems.forEach(function (other) {
        if (other !== item) other.open = false;
      });
    });
  });

  var form = document.getElementById('leadForm');
  if (form) {
    var FORM_ENDPOINT = 'https://formsubmit.co/ajax/nutfitcommercial@gmail.com';
    var METRIKA_ID = 113534810;

    var nameInput = form.querySelector('#lead-name');
    var contactInput = form.querySelector('#lead-contact');
    var subjectInput = form.querySelector('#lead-subject');
    var hint = form.querySelector('#formHint');
    var resetButton = form.querySelector('#formReset');
    var submitButton = form.querySelector('#leadSubmit');
    var successTitle = form.querySelector('.form-success h3');
    var honeyInput = form.querySelector('[name="_honey"]');
    var pageField = form.querySelector('#leadPage');
    var referrerField = form.querySelector('#leadReferrer');
    var hintDefault = hint ? hint.textContent : '';
    var submitDefaultHtml = submitButton ? submitButton.innerHTML : '';
    var isSubmitting = false;

    var utmFields = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
    var utmInputs = {};
    utmFields.forEach(function (key) {
      utmInputs[key] = form.querySelector('[name="' + key + '"]');
    });

    if (successTitle) successTitle.setAttribute('tabindex', '-1');

    function hydrateHiddenFields() {
      if (pageField) pageField.value = window.location.href;
      if (referrerField) referrerField.value = document.referrer || '';

      if (!window.URLSearchParams) return;
      var params = new URLSearchParams(window.location.search);
      utmFields.forEach(function (key) {
        var input = utmInputs[key];
        var value = params.get(key);
        if (input && value) input.value = value.slice(0, 200);
      });
    }

    hydrateHiddenFields();

    function setHint(message, isError) {
      if (!hint) return;
      hint.textContent = message;
      hint.classList.toggle('is-error', Boolean(isError));
    }

    function markInvalid(input) {
      input.classList.add('invalid');
      input.setAttribute('aria-invalid', 'true');
    }

    function clearInvalid(input) {
      input.classList.remove('invalid');
      input.removeAttribute('aria-invalid');
    }

    function setLoading(loading) {
      if (submitButton) {
        submitButton.disabled = loading;
        submitButton.classList.toggle('is-loading', loading);
        if (loading) {
          submitButton.textContent = 'Отправляем…';
        } else {
          submitButton.innerHTML = submitDefaultHtml;
        }
      }
      form.setAttribute('aria-busy', loading ? 'true' : 'false');
    }

    function showSuccess(trackGoal) {
      form.classList.add('is-sent');
      setHint(hintDefault, false);
      if (successTitle) successTitle.focus();
      if (trackGoal && typeof window.ym === 'function') {
        window.ym(METRIKA_ID, 'reachGoal', 'lead_form');
      }
    }

    function showError(message) {
      setHint(message || 'Не удалось отправить заявку. Попробуйте ещё раз или позвоните: +7 (993) 625-71-02.', true);
    }

    function getSubjectLabel() {
      if (!subjectInput) return '';
      var option = subjectInput.options[subjectInput.selectedIndex];
      return option ? option.textContent.trim() : subjectInput.value;
    }

    function readValue(input) {
      return input ? input.value.trim() : '';
    }

    [nameInput, contactInput].forEach(function (input) {
      if (!input) return;
      input.addEventListener('input', function () {
        clearInvalid(input);
        setHint(hintDefault, false);
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      if (isSubmitting) return;

      var isValid = true;
      var firstInvalid = null;

      [nameInput, contactInput].forEach(function (input) {
        if (input) clearInvalid(input);
      });

      if (!nameInput || nameInput.value.trim().length < 2) {
        if (nameInput) {
          markInvalid(nameInput);
          firstInvalid = firstInvalid || nameInput;
        }
        isValid = false;
      }

      var contactValue = contactInput ? contactInput.value.trim() : '';
      var isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contactValue);
      var digits = contactValue.replace(/\D/g, '');
      var isPhone = digits.length >= 10 && digits.length <= 15;

      if (!contactInput || (!isEmail && !isPhone)) {
        if (contactInput) {
          markInvalid(contactInput);
          firstInvalid = firstInvalid || contactInput;
        }
        isValid = false;
      }

      if (!isValid) {
        setHint('Проверьте имя и контакт: нужен e-mail или телефон.', true);
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      if (honeyInput && honeyInput.value.trim()) {
        showSuccess(false);
        return;
      }

      if (!window.fetch) {
        form.submit();
        return;
      }

      isSubmitting = true;
      setLoading(true);
      setHint('Отправляем заявку…', false);

      var nameValue = nameInput.value.trim();
      var subjectLabel = getSubjectLabel();
      var payload = {
        name: nameValue,
        contact: contactValue,
        subject: subjectLabel,
        page: window.location.href,
        referrer: document.referrer || '',
        _subject: 'Новая заявка Acade AI: ' + nameValue + ' · ' + subjectLabel,
        _template: 'table',
        _captcha: 'false'
      };

      if (isEmail) payload._replyto = contactValue;

      utmFields.forEach(function (key) {
        var input = utmInputs[key];
        if (input && input.value.trim()) payload[key] = input.value.trim();
      });

      var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timeoutId = controller
        ? window.setTimeout(function () { controller.abort(); }, 45000)
        : null;
      var slowNoticeId = window.setTimeout(function () {
        if (isSubmitting) {
          setHint('Сервис отвечает дольше обычного — ещё отправляем. Не закрывайте страницу.', false);
        }
      }, 12000);

      fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload),
        signal: controller ? controller.signal : undefined
      })
        .then(function (response) {
          return response.json().catch(function () { return {}; }).then(function (data) {
            if (!response.ok) throw new Error('FormSubmit HTTP ' + response.status);
            if (data && (data.success === false || data.success === 'false')) {
              throw new Error('FormSubmit rejected the request');
            }
            return data;
          });
        })
        .then(function () {
          isSubmitting = false;
          if (timeoutId) window.clearTimeout(timeoutId);
          if (slowNoticeId) window.clearTimeout(slowNoticeId);
          setLoading(false);
          showSuccess(true);
        })
        .catch(function (error) {
          isSubmitting = false;
          if (timeoutId) window.clearTimeout(timeoutId);
          if (slowNoticeId) window.clearTimeout(slowNoticeId);
          setLoading(false);
          if (error && error.name === 'AbortError') {
            showError('Сервис не ответил вовремя. Проверьте соединение и попробуйте ещё раз.');
          } else {
            showError();
          }
          if (window.console && typeof window.console.warn === 'function') {
            window.console.warn('Acade form submission failed:', error);
          }
        });
    });

    if (resetButton) {
      resetButton.addEventListener('click', function () {
        form.classList.remove('is-sent');
        form.reset();
        hydrateHiddenFields();
        isSubmitting = false;
        setLoading(false);
        if (nameInput) clearInvalid(nameInput);
        if (contactInput) clearInvalid(contactInput);
        setHint(hintDefault, false);
        if (nameInput) nameInput.focus();
      });
    }
  }
})();
