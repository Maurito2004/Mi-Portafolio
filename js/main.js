/* =========================================================
   Portafolio · Mauro Matias Mamani
   JavaScript vanilla, sin dependencias
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- Entrada del hero ---------- */
  root.classList.add('js');
  $$('[data-enter]').forEach(function (el, i) { el.style.setProperty('--i', i); });
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { root.classList.add('is-ready'); });
  });

  /* ---------- Año del footer ---------- */
  var yearEl = $('[data-year]');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Tema claro / oscuro ---------- */
  var themeBtn = $('[data-theme-toggle]');
  var themeMeta = $$('meta[name="theme-color"]');

  function applyTheme(theme, persist) {
    root.setAttribute('data-theme', theme);
    var next = theme === 'dark' ? 'claro' : 'oscuro';
    if (themeBtn) themeBtn.setAttribute('aria-label', 'Cambiar a modo ' + next);
    themeMeta.forEach(function (m) { m.setAttribute('content', theme === 'dark' ? '#0B0F19' : '#F6F8FB'); });
    if (persist) {
      try { localStorage.setItem('theme', theme); } catch (e) { /* modo privado */ }
    }
  }
  applyTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark', false);

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
    });
  }

  /* ---------- Header: borde al hacer scroll ---------- */
  var header = $('.site-header');
  function onScroll() { if (header) header.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Menú móvil ---------- */
  var menuBtn = $('[data-menu-toggle]');
  var menu = $('#nav-menu');

  function setMenu(open) {
    if (!menuBtn || !menu) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.classList.toggle('is-open', open);
  }

  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () {
      var open = menuBtn.getAttribute('aria-expanded') !== 'true';
      setMenu(open);
      if (open) { var first = $('a', menu); if (first) first.focus(); }
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        setMenu(false); menuBtn.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (menuBtn.getAttribute('aria-expanded') === 'true' && !menu.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
    });
    window.matchMedia('(min-width: 961px)').addEventListener('change', function (e) { if (e.matches) setMenu(false); });
  }

  /* ---------- Sección activa en la navegación ---------- */
  var navLinks = $$('.nav-links a');
  if ('IntersectionObserver' in window && navLinks.length) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) { a.removeAttribute('aria-current'); });
        var link = byId[entry.target.id];
        if (link) link.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---------- Botón de CV: solo se habilita si el PDF existe ---------- */
  var cvBtn = $('[data-cv]');
  if (cvBtn) {
    var block = function (e) { if (cvBtn.getAttribute('aria-disabled') === 'true') e.preventDefault(); };
    cvBtn.addEventListener('click', block);
    if (location.protocol !== 'file:' && window.fetch) {
      fetch(cvBtn.getAttribute('href'), { method: 'HEAD', cache: 'no-store' })
        .then(function (res) {
          var type = res.headers.get('content-type') || '';
          if (res.ok && type.indexOf('html') === -1) {
            cvBtn.classList.remove('is-disabled');
            cvBtn.removeAttribute('aria-disabled');
            cvBtn.removeAttribute('tabindex');
            var label = $('[data-cv-label]', cvBtn);
            if (label) label.textContent = 'Descargar CV';
          }
        })
        .catch(function () { /* queda deshabilitado */ });
    }
  }

  /* ---------- Filtros de proyectos ---------- */
  var grid = $('[data-projects]');
  var filters = $$('[data-filter]');
  var status = $('[data-filter-status]');
  var cards = grid ? $$('.project', grid) : [];

  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      filters.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      var shown = 0;
      cards.forEach(function (card) {
        var match = f === 'all' || card.getAttribute('data-category') === f;
        var wasHidden = card.hidden;
        card.hidden = !match;
        if (match) {
          shown++;
          if (wasHidden && !reduceMotion.matches) {
            card.classList.remove('is-entering');
            void card.offsetWidth; // reinicia la animación
            card.classList.add('is-entering');
          }
        }
      });
      grid.classList.toggle('is-filtered', f !== 'all');
      grid.setAttribute('data-count', String(shown));
      if (status) status.textContent = shown === 1 ? 'Se muestra 1 proyecto.' : 'Se muestran ' + shown + ' proyectos.';
    });
  });

  /* ---------- Modal accesible ---------- */
  var modal = $('[data-modal]');
  var panel = modal ? $('.modal-panel', modal) : null;
  var content = modal ? $('[data-modal-content]', modal) : null;
  var lastFocus = null;
  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function openModal(key, trigger) {
    var tpl = document.getElementById('detail-' + key);
    if (!modal || !tpl) return;
    lastFocus = trigger || document.activeElement;
    content.innerHTML = '';
    content.appendChild(tpl.content.cloneNode(true));
    modal.classList.remove('is-closing');
    modal.hidden = false;
    document.body.classList.add('has-modal');
    var closeBtn = $('.modal-close', modal);
    (closeBtn || panel).focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    var finish = function () {
      modal.hidden = true;
      modal.classList.remove('is-closing');
      content.innerHTML = '';
      document.body.classList.remove('has-modal');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    };
    if (reduceMotion.matches) { finish(); return; }
    modal.classList.add('is-closing');
    setTimeout(finish, 160);
  }

  $$('[data-open-detail]').forEach(function (btn) {
    btn.addEventListener('click', function () { openModal(btn.getAttribute('data-open-detail'), btn); });
  });

  if (modal) {
    $$('[data-modal-close]', modal).forEach(function (el) { el.addEventListener('click', closeModal); });
    modal.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
      if (e.key !== 'Tab') return;
      var items = $$(FOCUSABLE, panel).filter(function (el) { return el.offsetParent !== null; });
      if (!items.length) { e.preventDefault(); return; }
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* ---------- Portapapeles ---------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? resolve() : reject(new Error('copy')); }
      catch (err) { reject(err); }
      finally { document.body.removeChild(ta); }
    });
  }

  var copyBtn = $('[data-copy]');
  var copyStatus = $('[data-copy-status]');
  var copyTimer;
  if (copyBtn) {
    var copyLabel = $('[data-copy-label]', copyBtn);
    copyBtn.addEventListener('click', function () {
      copyText(copyBtn.getAttribute('data-copy')).then(function () {
        copyBtn.classList.add('is-copied');
        copyLabel.textContent = 'Copiado';
        if (copyStatus) copyStatus.textContent = 'Email copiado al portapapeles.';
        clearTimeout(copyTimer);
        copyTimer = setTimeout(function () {
          copyBtn.classList.remove('is-copied');
          copyLabel.textContent = 'Copiar email';
          if (copyStatus) copyStatus.textContent = '';
        }, 2200);
      }).catch(function () {
        copyLabel.textContent = 'No se pudo copiar';
        if (copyStatus) copyStatus.textContent = 'No se pudo copiar. El email es mauromamani2004@gmail.com';
      });
    });
  }

  /* ---------- Formulario de contacto ---------- */
  var form = $('[data-contact-form]');
  if (form) {
    var TO = 'mauromamani2004@gmail.com';
    var fields = {
      nombre: $('#f-nombre', form),
      email: $('#f-email', form),
      mensaje: $('#f-mensaje', form)
    };
    var formStatus = $('[data-form-status]', form);
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    var messages = {
      nombre: function (v) { return v ? '' : 'Escribí tu nombre.'; },
      email: function (v) {
        if (!v) return 'Escribí tu email para que pueda responderte.';
        return EMAIL_RE.test(v) ? '' : 'Revisá el email: parece incompleto (ej.: nombre@dominio.com).';
      },
      mensaje: function (v) { return v ? '' : 'Contame en qué te puedo ayudar.'; }
    };

    function validateField(name) {
      var input = fields[name];
      var msg = messages[name](input.value.trim());
      var errEl = $('[data-error-for="' + input.id + '"]', form);
      errEl.textContent = msg;
      if (msg) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
      return !msg;
    }

    function validateAll() {
      var firstBad = null;
      Object.keys(fields).forEach(function (name) {
        if (!validateField(name) && !firstBad) firstBad = fields[name];
      });
      if (firstBad) firstBad.focus();
      return !firstBad;
    }

    Object.keys(fields).forEach(function (name) {
      fields[name].addEventListener('blur', function () { if (fields[name].value.trim()) validateField(name); });
      fields[name].addEventListener('input', function () { if (fields[name].getAttribute('aria-invalid') === 'true') validateField(name); });
    });

    function buildMessage() {
      return 'Hola Mauro,\n\n' + fields.mensaje.value.trim() +
        '\n\n—\n' + fields.nombre.value.trim() + '\n' + fields.email.value.trim();
    }

    function setStatus(text, ok) {
      formStatus.textContent = text;
      formStatus.classList.toggle('is-ok', !!ok);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateAll()) { setStatus('Revisá los campos marcados.', false); return; }
      var subject = 'Contacto desde el portafolio · ' + fields.nombre.value.trim();
      var href = 'mailto:' + TO + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(buildMessage());
      window.location.href = href;
      setStatus('Abriendo tu programa de correo… Si no se abre, usá “Copiar mensaje” y pegalo en un mail a ' + TO + '.', true);
    });

    var copyMsgBtn = $('[data-copy-message]', form);
    if (copyMsgBtn) {
      var copyMsgLabel = $('[data-copy-message-label]', copyMsgBtn);
      var msgTimer;
      copyMsgBtn.addEventListener('click', function () {
        if (!validateAll()) { setStatus('Completá los campos antes de copiar el mensaje.', false); return; }
        copyText('Para: ' + TO + '\n\n' + buildMessage()).then(function () {
          copyMsgLabel.textContent = 'Copiado';
          setStatus('Mensaje copiado. Pegalo en un mail a ' + TO + '.', true);
          clearTimeout(msgTimer);
          msgTimer = setTimeout(function () { copyMsgLabel.textContent = 'Copiar mensaje'; }, 2200);
        }).catch(function () {
          setStatus('No se pudo copiar. Escribime directo a ' + TO + '.', false);
        });
      });
    }
  }

  /* ---------- Aparición al hacer scroll ---------- */
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    var ITEMS = '.project, .tl-item, .edu-item, .pillar';
    var targets = $$(ITEMS);
    $$('.section .container > *').forEach(function (el) {
      if (!el.matches(ITEMS) && !el.querySelector(ITEMS) && !el.matches('.sr-only')) targets.push(el);
    });
    var reveal = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        reveal.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    targets.forEach(function (el) {
      var sibs = Array.prototype.filter.call(el.parentNode.children, function (c) { return targets.indexOf(c) !== -1; });
      el.style.setProperty('--d', String(Math.min(sibs.indexOf(el), 5)));
      el.classList.add('reveal');
      reveal.observe(el);
    });
  }
})();
