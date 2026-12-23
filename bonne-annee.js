// Bonne année 2027 sur le site (24/12/2026) — page d'accueil seulement, du 1er au 7 janvier 2027 (heure de Paris),
// une seule fois par visiteur : le cœur du logo bat, des cœurs montent, « Bonne année 2027. », puis le site (≈ 4 s, un clic ferme).
// Même moteur que l'appli (bonne-annee.js de l'appli), plus court et sans prénom.
// Essai avant la date : ouvrir https://www.ocoeurdelarue.org/?bonne-annee=1 (rien n'est retenu).
(function () {
  var DEBUT = Date.UTC(2026, 11, 31, 23, 0, 0);   // 1er janvier 2027, 00h00 à Paris
  var FIN = Date.UTC(2027, 0, 7, 23, 0, 0);       // 8 janvier 2027, 00h00 à Paris
  var VU = 'oclr-site-bonne-annee-2027';
  var essai = /[?&]bonne-annee=1\b/.test(location.search);
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { if (essai) return; try { localStorage.setItem(k, v); } catch (e) { /* stockage indisponible */ } },
  };
  var REDUCE = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COLORS = ['#C8102E', '#A00D25', '#F6F3ED', '#111111'];
  var SOURIS = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;

  var CSS = '\
.ba{position:fixed;inset:0;z-index:2147483000;background:#fff;display:grid;place-items:center;text-align:center;cursor:pointer;opacity:0;font-family:var(--text,Inter),system-ui,sans-serif;-webkit-tap-highlight-color:transparent}\
.ba canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}\
.ba-in{position:relative;display:flex;flex-direction:column;align-items:center;padding:0 28px}\
.ba-in::before{content:"";position:absolute;left:50%;top:60%;width:170%;height:150%;transform:translate(-50%,-50%);background:radial-gradient(closest-side,rgba(255,255,255,.98),rgba(255,255,255,.93) 60%,rgba(255,255,255,0));pointer-events:none}\
.ba-disc{position:absolute;top:-34px;left:50%;width:188px;height:188px;margin-left:-94px;border-radius:50%;background:#F6F3ED;transform:scale(0)}\
.ba-heart{position:relative;width:104px;height:auto;transform:scale(0)}\
.ba-title{position:relative;margin:30px 0 0;font-family:var(--display,"Inter Tight"),system-ui,sans-serif;font-weight:900;font-size:46px;line-height:1;letter-spacing:-.035em;color:#111;opacity:0;transform:translateY(14px)}\
.ba-title span{display:block}.ba-title i{font-style:normal;color:#C8102E}\
.ba-sub{position:relative;margin:16px 0 0;font-size:17px;line-height:1.45;color:#666;max-width:26ch;opacity:0;transform:translateY(10px)}\
.ba-hint{position:absolute;bottom:calc(42px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);width:max-content;font-size:13px;color:#666;background:rgba(255,255,255,.92);border-radius:999px;padding:6px 14px;opacity:0}\
@media (min-width:900px){.ba-heart{width:120px}.ba-disc{width:216px;height:216px;margin-left:-108px;top:-40px}.ba-title{font-size:72px}.ba-title span{display:inline}.ba-sub{font-size:20px;max-width:none}}\
.ba.run{opacity:1}\
.ba.run .ba-disc{animation:ba-disc .7s cubic-bezier(.22,.61,.24,1) .05s forwards}\
.ba.run .ba-heart{animation:ba-pop .6s cubic-bezier(.2,1.5,.4,1) .15s forwards,ba-beat .9s ease-in-out 1s 2}\
.ba.run .ba-title{animation:ba-rise .6s cubic-bezier(.22,.61,.24,1) .75s forwards}\
.ba.run .ba-sub{animation:ba-rise .6s cubic-bezier(.22,.61,.24,1) 1.15s forwards}\
.ba.run .ba-hint{animation:ba-fade .5s ease 1.6s forwards}\
.ba.out{animation:ba-leave .7s cubic-bezier(.22,.61,.24,1) forwards}\
@keyframes ba-disc{to{transform:scale(1)}}@keyframes ba-pop{to{transform:scale(1)}}\
@keyframes ba-beat{0%,100%{transform:scale(1)}20%{transform:scale(1.13)}40%{transform:scale(1)}60%{transform:scale(1.08)}}\
@keyframes ba-rise{to{opacity:1;transform:none}}@keyframes ba-fade{to{opacity:1}}\
@keyframes ba-leave{from{opacity:1}to{opacity:0;transform:scale(1.03)}}\
@media (prefers-reduced-motion:reduce){.ba.run .ba-disc,.ba.run .ba-heart{animation:none;transform:scale(1)}.ba.run .ba-title,.ba.run .ba-sub,.ba.run .ba-hint{animation:none;opacity:1;transform:none}}\
';

  function style() {
    if (document.getElementById('ba-style')) return;
    var s = document.createElement('style'); s.id = 'ba-style'; s.textContent = CSS; document.head.appendChild(s);
  }

  // ── Les cœurs : une salve à chaque battement, puis des centaines qui montent et remplissent l'écran ──
  function coeurs(canvas, ox, oy) {
    if (REDUCE || !canvas.getContext || !window.Path2D) return function () {};
    var k = Math.min(2, window.devicePixelRatio || 1);
    var W = canvas.width = canvas.offsetWidth * k, H = canvas.height = canvas.offsetHeight * k;
    var ctx = canvas.getContext('2d');
    var scale = canvas.offsetWidth >= 900 ? 1.5 : 1;
    var HEART = new Path2D('M0 .5C-.62 .06-.56-.48 0-.2C.56-.48 .62 .06 0 .5Z');
    function pick() { var r = Math.random(); return r < .58 ? COLORS[0] : r < .68 ? COLORS[1] : r < .9 ? COLORS[2] : COLORS[3]; }
    function draw(c, s, alpha) {
      ctx.globalAlpha = alpha; ctx.save(); ctx.scale(s, s); ctx.fillStyle = c; ctx.fill(HEART);
      if (c === '#F6F3ED') { ctx.lineWidth = 1.4 * k / s; ctx.strokeStyle = '#E8E4DE'; ctx.stroke(HEART); }
      ctx.restore();
    }
    function spray(n, p0, p1, delay) {
      var out = [];
      for (var i = 0; i < n; i++) {
        var a = -Math.PI / 2 + (Math.random() - .5) * Math.PI * 1.6, v = (p0 + Math.random() * p1) * scale;
        out.push({ x: ox * k, y: oy * k, vx: Math.cos(a) * v * k * .9, vy: Math.sin(a) * v * k, s: (11 + Math.random() * 11) * k * scale,
          rot: (Math.random() - .5) * .9, vr: (Math.random() - .5) * .06, c: pick(), t0: delay });
      }
      return out;
    }
    var parts = [].concat(spray(80, 5, 9, 0), spray(55, 4, 7, .9));
    var rising = [], spawned = 0, raf, t0 = performance.now(), last = t0;
    function want(t) { return t < .4 ? 0 : Math.floor(30 * (t - .4) + 40 * (t - .4) * (t - .4)); }
    function step(now) {
      var t = (now - t0) / 1000, dt = Math.min(2, (now - last) / 16.7); last = now;
      ctx.clearRect(0, 0, W, H);
      var goal = Math.min(want(t), 260);
      while (spawned < goal && t < 2.6) {
        spawned++;
        rising.push({ x: Math.random() * W, y: H + (20 + Math.random() * 60) * k, vy: -(3 + Math.random() * 2.6) * k * scale, ph: Math.random() * 6.28,
          sw: (6 + Math.random() * 12) * k, s: (12 + Math.random() * 26) * k * scale, c: pick(), a: .45 + Math.random() * .45, born: t });
      }
      var fade = Math.max(0, 1 - Math.max(0, t - 3.2) / .6);
      rising.forEach(function (f) {
        f.y += f.vy * dt;
        if (f.y < -40 * k) return;
        ctx.save(); ctx.translate(f.x + Math.sin(t * 1.6 + f.ph) * f.sw, f.y); ctx.rotate(Math.sin(t * 1.2 + f.ph) * .25);
        draw(f.c, f.s, f.a * Math.min(1, (t - f.born) * 2.5) * fade); ctx.restore();
      });
      parts.forEach(function (p) {
        if (t < p.t0) return;
        p.vy += .3 * k * dt; p.vx *= .985; p.vy *= .985; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        draw(p.c, p.s, Math.max(0, 1 - Math.max(0, t - p.t0 - 1.4)) * fade); ctx.restore();
      });
      ctx.globalAlpha = 1;
      if (t < 4) raf = requestAnimationFrame(step); else ctx.clearRect(0, 0, W, H);
    }
    raf = requestAnimationFrame(step);
    return function () { cancelAnimationFrame(raf); };
  }

  function animation(ensuite) {
    style();
    var ba = document.createElement('div');
    ba.className = 'ba'; ba.setAttribute('role', 'dialog'); ba.setAttribute('aria-label', 'Bonne année 2027'); ba.tabIndex = -1;
    ba.innerHTML = '<canvas aria-hidden="true"></canvas><div class="ba-in"><span class="ba-disc"></span>' +
      '<img class="ba-heart" src="/photos/coeur-logo.png" alt="">' +
      '<p class="ba-title"><span>Bonne année</span> <span>2027<i>.</i></span></p>' +
      '<p class="ba-sub">Merci d’être à nos côtés. On continue ensemble.</p></div>' +
      '<p class="ba-hint">' + (SOURIS ? 'Clique' : 'Touche') + ' pour continuer</p>';
    document.body.appendChild(ba);
    var stop = function () {}, timers = [], fini = false;
    function close() {
      if (fini) return; fini = true;
      timers.forEach(clearTimeout); stop();
      ba.classList.add('out');
      setTimeout(function () { ba.remove(); document.removeEventListener('keydown', onKey); ensuite(); }, 720);
    }
    function onKey(e) { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') close(); }
    ba.addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    requestAnimationFrame(function () {
      ba.classList.add('run'); ba.focus({ preventScroll: true });
      timers.push(setTimeout(function () {
        var h = ba.querySelector('.ba-heart').getBoundingClientRect();
        stop = coeurs(ba.querySelector('canvas'), h.left + h.width / 2, h.top + h.height / 2);
      }, 520));
      timers.push(setTimeout(close, REDUCE ? 2500 : 3800));
    });
  }

  if (/bot|crawl|spider|slurp|lighthouse|headless/i.test(navigator.userAgent) && !essai) return;   // pas pour les robots des moteurs de recherche
  var maintenant = Date.now();
  if (!essai && (maintenant < DEBUT || maintenant >= FIN || store.get(VU))) return;
  store.set(VU, '1');
  function lancer() { setTimeout(function () { animation(function () {}); }, 150); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lancer); else lancer();
})();
