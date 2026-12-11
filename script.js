/* ===================== PENGATURAN ===================== */
var CONFIG = {
  // CARA GANTI BACKGROUND:
  // 1. Taruh gambarnya satu folder dengan index.html (misalnya latar.jpg)
  // 2. Ganti nama di bawah, atau pakai link penuh: 'https://domain.com/build.png'
  // 3. Kosongkan ('') kalau mau latar polos dengan bintang dan meteor saja
  background: 'bg.jpg',

  dim: 0.6,        // kegelapan di atas gambar (0 - 1), makin besar makin gelap
  blur: 4,         // blur gambar dalam px (0 = tajam, 4 = sedikit blur, 8 = buram)
  logoLoopMs: 0    // ulangi animasi logo tiap X milidetik (0 = tidak diulang)
};

/* Salin alamat server */
(function () {
  var btn = document.getElementById('copyBtn');
  var box = document.getElementById('ipText');
  var lab = document.getElementById('copyLabel');
  var ico = btn.querySelector('.material-icons');
  var hint = document.getElementById('hint');
  var ip = box.textContent;
  var old = hint.textContent;
  var timer;

  function done(ok) {
    btn.classList.toggle('ok', ok);
    lab.textContent = ok ? 'Tersalin' : 'Salin manual';
    ico.textContent = ok ? 'check' : 'content_copy';
    hint.textContent = ok
      ? 'IP ' + ip + ' berhasil disalin!'
      : 'Teks IP sudah dipilih, tekan salin secara manual.';
    clearTimeout(timer);
    timer = setTimeout(function () {
      btn.classList.remove('ok');
      lab.textContent = 'Salin';
      ico.textContent = 'content_copy';
      hint.textContent = old;
    }, 2400);
  }

  function fallback() {
    var ok = false;
    try {
      var r = document.createRange();
      r.selectNodeContents(box);
      var sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
      ok = document.execCommand('copy');
    } catch (e) {}
    done(ok);
  }

  btn.addEventListener('click', function () {
    try {
      navigator.clipboard.writeText(ip).then(function () { done(true); }, fallback);
    } catch (e) {
      fallback();
    }
  });
})();

/* Gambar latar opsional */
(function () {
  var root = document.documentElement;
  root.style.setProperty('--bg-dim', CONFIG.dim);
  root.style.setProperty('--bg-blur', CONFIG.blur + 'px');
  if (!CONFIG.background) return;

  var img = new Image();
  img.onload = function () {
    root.style.setProperty('--bg-image', 'url("' + CONFIG.background + '")');
    document.body.classList.add('has-bg');
  };
  img.onerror = function () {};
  img.src = CONFIG.background;
})();

/* Animasi logo (klik untuk mengulang) */
(function () {
  var logo = document.getElementById('logoHero');
  if (!logo) return;

  function replay() {
    logo.classList.remove('draw');
    void logo.getBoundingClientRect(); // paksa browser menghitung ulang
    logo.classList.add('draw');
  }

  logo.addEventListener('click', replay);
  logo.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      replay();
    }
  });
  if (CONFIG.logoLoopMs > 0) setInterval(replay, CONFIG.logoLoopMs);
})();

/* Tandai menu sesuai section yang sedang dilihat */
(function () {
  var links = [].slice.call(document.querySelectorAll('header nav a[href^="#"]'));
  var map = {};
  links.forEach(function (a) {
    map[a.getAttribute('href').slice(1)] = a;
  });
  if (!('IntersectionObserver' in window)) return;

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      links.forEach(function (a) { a.removeAttribute('aria-current'); });
      var a = map[e.target.id];
      if (a) a.setAttribute('aria-current', 'true');
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  Object.keys(map).forEach(function (id) {
    var s = document.getElementById(id);
    if (s) io.observe(s);
  });
})();

/* Menu mobile */
(function () {
  var b = document.getElementById('menuBtn');
  var m = document.getElementById('menu');
  if (!b || !m) return;

  function set(open) {
    m.classList.toggle('open', open);
    b.setAttribute('aria-expanded', String(open));
    b.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
    b.firstElementChild.textContent = open ? 'close' : 'menu';
  }

  b.addEventListener('click', function () { set(!m.classList.contains('open')); });
  m.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  addEventListener('resize', function () { if (innerWidth > 860) set(false); });
})();
/* Bintang dan meteor */
(function () {
  var c = document.getElementById('stars');
  if (!c) return;
  var x = c.getContext('2d');
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var W, H, stars = [], meteor = null;

  function size() {
    var d = window.devicePixelRatio || 1;
    W = innerWidth;
    H = innerHeight;
    c.width = W * d;
    c.height = H * d;
    x.setTransform(d, 0, 0, d, 0, 0);
    stars = [];
    var n = Math.round(W * H / 6500);
    for (var i = 0; i < n; i++) {
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        s: Math.random() < 0.85 ? 2 : 4,
        a: Math.random() * 0.7 + 0.2,
        p: Math.random() * 6,
        v: Math.random() * 0.02 + 0.005,
        c: Math.random() < 0.35 ? '250,120,255' : '255,235,255'
      });
    }
  }

  function draw(t) {
    x.clearRect(0, 0, W, H);
    stars.forEach(function (o) {
      var a = reduce ? o.a : o.a * (0.55 + 0.45 * Math.sin(t * o.v * 0.1 + o.p));
      x.fillStyle = 'rgba(' + o.c + ',' + a + ')';
      x.beginPath();
      x.arc(o.x, o.y, o.s / 2 + 0.4, 0, 6.2832);
      x.fill();
    });

    if (!reduce) {
      if (!meteor && Math.random() < 0.004) {
        meteor = { x: Math.random() * W * 0.7, y: -10, vx: 6 + Math.random() * 3, vy: 3 + Math.random() * 2 };
      }
      if (meteor) {
        for (var k = 0; k < 10; k++) {
          x.fillStyle = 'rgba(255,255,255,' + ((1 - k / 10) * 0.9) + ')';
          var z = k < 2 ? 4 : 2;
          x.beginPath();
          x.arc(meteor.x - meteor.vx * k * 0.9, meteor.y - meteor.vy * k * 0.9, z / 2 + 0.6, 0, 6.2832);
          x.fill();
        }
        meteor.x += meteor.vx;
        meteor.y += meteor.vy;
        if (meteor.x > W + 40 || meteor.y > H + 40) meteor = null;
      }
      requestAnimationFrame(draw);
    }
  }

  size();
  addEventListener('resize', function () {
    // di HP, address bar yang naik-turun jangan sampai mengacak ulang bintang
    if (Math.abs(innerWidth - W) < 1 && Math.abs(innerHeight - H) < 150) return;
    size();
    if (reduce) draw(0);
  });
  requestAnimationFrame(draw);
})();

/* Animasi huruf per karakter pada tagline */
(function () {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var tg = document.querySelector('.tagline');
  if (!tg) return;
  var text = tg.textContent;
  tg.setAttribute('aria-label', text);
  tg.textContent = '';
  text.split('').forEach(function (ch, i) {
    if (ch === ' ') {
      tg.appendChild(document.createTextNode(' '));
      return;
    }
    var sp = document.createElement('span');
    sp.className = 'ch';
    sp.setAttribute('aria-hidden', 'true');
    sp.textContent = ch;
    sp.style.animationDelay = (0.5 + i * 0.04) + 's';
    tg.appendChild(sp);
  });
})();
/* Warnai kata "Cube" otomatis di judul dan logo */
(function () {
  var els = document.querySelectorAll('#beranda h1, .logo');
  [].forEach.call(els, function (el) {
    if (el.querySelector('.cube')) return;
    [].slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType !== 3 || !/gamma\s*cube/i.test(n.nodeValue)) return;
      var f = document.createDocumentFragment();
      f.appendChild(document.createTextNode('Gamma'));
      var s = document.createElement('span');
      s.className = 'cube';
      s.textContent = 'Cube';
      f.appendChild(s);
      n.parentNode.replaceChild(f, n);
    });
  });
})();