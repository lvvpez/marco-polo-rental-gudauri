/* Marco Polo. Aucune librairie. Sans ce fichier, sans WebGL ou en « animations réduites », la page reste complète. */
(function () {
  var R = document.documentElement, ici = document.currentScript ? document.currentScript.src.replace(/assets\/marco\.js.*/, '') : '';
  var $ = function (s, c) { return (c || document).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var lim = function (v, a, b) { return v < a ? a : v > b ? b : v; }, mel = function (a, b, t) { return a + (b - a) * t; };
  var pas = function (a, b, v) { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  if (!R.classList.contains('pret')) return;
  var img = ici + 'img/', petit = matchMedia('(max-aspect-ratio:19/20)').matches, tx = 0, ty = 0, mx2 = 0;
  addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  (function suit() { mx2 += (tx - mx2) * .06; if (!document.hidden) requestAnimationFrame(suit); else setTimeout(suit, 500); })();

  /* boucle d'une scène : tourne seulement à l'écran, onglet visible ; mesure le temps d'image et allège le dessin s'il le faut */
  function boucle(el, dessin, marge) {
    var va = false, vu = false, av = 0;
    function tour(n) { if (!vu || document.hidden) { va = false; av = 0; return; } var dt = av ? Math.min(n - av, 60) : 16; av = n; dessin(n, dt); requestAnimationFrame(tour); }
    function go() { if (!va && vu) { va = true; requestAnimationFrame(tour); } }
    new IntersectionObserver(function (l) { vu = l[l.length - 1].isIntersecting; go(); }, { rootMargin: marge || '60px 0px' }).observe(el);
    document.addEventListener('visibilitychange', go);
  }
  function velours(x) { x = lim(x, 0, 1); var a = x * x * (3 - 2 * x), b = 1 - Math.pow(1 - x, 3.6); return a * (1 - x) + b * x; } /* lourd au départ, long à s'arrêter */

  /* ---------- la chambre : le matin en haut de page, le soir en bas ---------- */
  var ouvre, apres = new Promise(function (ok) { ouvre = ok; setTimeout(ok, 3000); });
  function chambre(sec, soir) {
    var cadre = $('.cadre', sec), aff = $('.affiche', sec), titre = $('.titre', sec), suite = $('.suite', sec), W, H, por, S, cx, sy, oh, so, K = null, A = {}, B = {}, ph = [0, 0, 1, 1], fr = [0, 0, 1, 1];
    var m = petit ? '-m' : '', c = window.Chambre && Chambre(cadre, { vue: img + 'vue' + m + '.webp', prof: img + 'vue_d.jpg', drapeau: img + 'drapeau' + m + '.webp', jour: img + 'fenetre' + m + '.webp', nuit: img + 'fenetre-nuit' + m + '.jpg', chariot: soir ? '' : img + 'chariot' + m + '.webp', perdu: repli });
    function repli() { sec.classList.add('fixe'); if (aff && !aff.parentNode) cadre.insertBefore(aff, cadre.firstChild); ouvre(); }
    if (!c) { repli(); return; } if (aff) aff.remove(); /* l'image fixe ne sert que sans WebGL */
    function taille() {
      W = cadre.clientWidth; H = cadre.clientHeight; por = petit; oh = petit ? 2.05 : 1.85;
      S = petit ? (soir ? Math.max(W / 1.86, H * .66 / 2.05) : W / 2.28) : Math.max(W / 3.9, H / 2.32); cx = W * (por ? .5 : .52); sy = H * (petit ? .83 : .885); so = 2 * H;
      if (!soir) { /* le chariot chargé tient sur le sol, devant la fenêtre ; sur téléphone, juste au-dessus du titre */
        var bas = petit ? titre.offsetTop - 12 : H * .974, kp = petit ? Math.min((bas - 108) / 2.14, W * .62 / 1.2) : Math.min(H * .845, W * .60) / 2.06, yb = bas - .078 * kp; so = yb - .063 * kp - .012 * H; sy = so - .225 * S; K = { x: W * (petit ? .615 : .738) - .80 * kp, y: yb - 2.10 * kp, w: 1.60 * kp, h: 2.26 * kp };
      }
      var r = 1920 / 1286, h;
      if (por) { h = H * .72; A = { w: h * r, h: h, x: W * .285 - .4 * h * r, y: H * .17 - .145 * h }; h = H * 1.12; B = { w: h * r, h: h, x: W * .47 - .4 * h * r, y: Math.min(0, H * .17 - .145 * h) }; }
      else { h = Math.max(W * 1.08 / r, H * 1.17); A = { w: h * r, h: h, x: W * .52 - .4 * h * r, y: Math.max(H * .262 - .145 * h, H * 1.01 - h) }; h = Math.max(W * 1.18 / r, H * 1.2); B = { w: h * r, h: h, x: Math.min(0, W * .37 - .4 * h * r), y: Math.min(0, H * .17 - .145 * h) }; }
      if (soir) { A.h = Math.max((por ? 1.75 : 1.62) * W / r, H * (por ? .92 : 1.3)); A.w = A.h * r; A.x = W * (por ? .10 : .19) - .48 * A.w; A.y = Math.min(0, Math.max(H * (por ? .44 : .30) - .37 * A.h, H - A.h)); } /* le soir, le mât reste derrière le velours */
      c.taille();
    }
    taille(); addEventListener('resize', taille);
    var t0 = 0, p = 0, mx = 0, my = 0, od = 0, ox = 0, oy = 0, eg = null, ed = null, lg = 0, ld = 0, lent = 0, nb = 0, im = 0;
    if (!soir) cadre.addEventListener('pointermove', function (e) { var r = cadre.getBoundingClientRect(); ox = (e.clientX - r.left) / r.height; oy = (e.clientY - r.top) / r.height; od = Math.min(.16, od + (Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0)) * .0016); }, { passive: true });
    c.pret.then(function () { t0 = performance.now(); cadre.classList.add('vit'); ouvre(); }, repli);
    boucle(sec, function (now, dt) {
      if (!t0 || (c.lente && ++im % 6)) return;
      var t = (now - t0) / 1000, r = sec.getBoundingClientRect(), but, v = {}, k; if (c.lente) dt *= 6; k = 1 - Math.pow(.86, dt / 16);
      if (soir) but = lim((innerHeight - r.top) / Math.max(1, r.height), 0, 1); else but = lim(-r.top / Math.max(1, r.height - H), 0, 1);
      p += (but - p) * (Math.abs(but - p) > .4 ? 1 : k); mx += (tx - mx) * k * .5; my += (ty - my) * k * .5; od *= Math.pow(.965, dt / 16);
      if (!soir && but >= 1 && p > .996) return; /* la porte recouvre tout */
      var jour, expo, s, g, d, ez = 0, ab;
      if (!soir) {
        var o1 = velours((t - .30) / 3.3), o2 = velours((t - .42) / 3.1); jour = mel(.16, 1, pas(.35, 2.3, t)); expo = 1 + 1.5 * (1 - pas(.4, 2.5, t));
        ez = pas(0, .66, p); s = 1 / (1 - .80 * ez) * (1 + .05 * (1 - pas(.3, 4.2, t)));
        g = mel(.5, mel(por ? .035 : .415, por ? -.1 : .04, pas(0, .46, p)), o2); d = mel(.501, por ? .965 : .952, o1);
        var fo = por ? pas(.01, .13, p) : pas(.04, .22, p); titre.style.opacity = (1 - fo).toFixed(3); titre.style.transform = 'translate3d(' + (por ? 0 : -W * .09 * pas(0, .42, p)).toFixed(1) + 'px,' + (por ? -H * .05 * pas(0, .14, p) : 0).toFixed(1) + 'px,0)'; titre.style.visibility = fo > .98 ? 'hidden' : ''; if (suite) suite.style.opacity = (1 - pas(.005, .05, p)) * pas(2.6, 3.4, t);
        v.rais = pas(.4, 1.6, t) * (1.25 - .45 * pas(2, 4.5, t)) * (1 - pas(.15, .5, p)); v.neige = mel(.35, 1, pas(.2, .7, p)); v.vent = mel(1, 1.3, pas(.3, .9, p)) + .18 * Math.sin(t * .7); v.av = .05 * (1 - pas(0, 4, t)) * -1 + .34 * pas(.1, 1, p);
      } else {
        ab = pas(.25, 1, p); jour = .9; expo = 1; s = 1.10 - .10 * ab; g = mel(por ? .02 : .05, por ? .13 : .235, velours(ab)); d = 1 - g; v.rais = 0; v.neige = .5; v.vent = .7 + .15 * Math.sin(t * .6); v.av = .10 * (1 - ab); sec.style.setProperty('--lum', pas(.45, .95, p).toFixed(3));
      }
      var vx = cx, vy = sy - oh * S * .52, X0 = petit ? -1.5 : -2.6, Xl = petit ? 3 : 5.2, Zb = petit ? -2.45 : -.9, Zh = petit ? 5.05 : 3.3, zt = Zb + Zh, b = pas(0, .72, soir ? 0 : p), i;
      var px = -mx * S * .030, py = -my * S * .014;
      fr[0] = (vx + (cx + X0 * S - vx) * s + px * s) / W; fr[1] = (vy + (sy - zt * S - vy) * s + py * s) / H; fr[2] = Xl * S * s / W; fr[3] = Zh * S * s / H;
      var s2 = s * 1.03, gx = vx + (g * W - vx) * s2 / 1.03 + px * 1.5 * s2, dx = vx + (d * W - vx) * s2 / 1.03 + px * 1.5 * s2, ogx = vx + (-.05 * W - vx) * s2 / 1.03, odx = vx + (1.05 * W - vx) * s2 / 1.03;
      if (eg === null) { eg = gx; ed = dx; } var q = 16 / dt; lg += (lim(-(gx - eg) * q / H * 6.5, -.10, .10) - lg) * k * .6; ld += (lim((dx - ed) * q / H * 6.5, -.10, .10) - ld) * k * .6; eg = gx; ed = dx;
      ph[2] = mel(A.w, B.w, b); ph[3] = mel(A.h, B.h, b); ph[0] = Math.min(mel(A.x, B.x, b) - mx * W * .006, Math.max(gx, 0) - 6); ph[1] = mel(A.y, B.y, b) - my * H * .004;
      v.T = t % 600; v.jour = jour; v.expo = expo; v.soir = soir ? 1 : 0; v.n = por ? 4 : 9; v.ech = s2 * (por ? .8 : 1); v.lag = [lg, ld]; v.m = [mx, my]; v.fui = [por ? .40 : .46, .44]; v.od = [ox, oy, od];
      v.ph = [ph[0] / W, ph[1] / H, ph[2] / W, ph[3] / H]; v.fr = s > 4.6 ? [0, 0, 10, 10] : fr; v.rd = [ogx / H, gx / H, dx / H, odx / H]; v.cp = petit ? [.10, .76, 0] : [0, 1, 0];
      if (K) { /* il roule jusqu'à sa place pendant que le velours s'écarte, puis passe à côté de nous quand on avance */
        var sc = Math.pow(s, 1.35), ro = 1 - Math.pow(1 - lim((t - .35) / 2.7, 0, 1), 3), ta = Math.max(0, t - 2.55), kx = K.x + (1 - ro) * (por ? .42 : .20) * W, gl = pas(.02, .60, p) * W * (por ? 1.0 : .42);
        v.ch = [(vx + (kx - vx) * sc + gl - mx * S * .075) / W, (vy + (K.y - vy) * sc - my * S * .02) / H, K.w * sc / W, K.h * sc / H]; v.pen = -.0085 * Math.sin(ta * 6.5) * Math.exp(-ta * 1.9) + .010 * Math.pow(1 - lim((t - .35) / 2.7, 0, 1), 2); if (v.ch[0] > 1) v.ch[2] = 0;
        v.so = [(vy + (so - vy) * s + py * s) / H, .026 * S * s / H, s, por ? 11 : 9];
      } else { v.ch = [0, 0, 0, 0]; v.so = [9, 0, 1, 1]; v.pen = 0; }
      c.dessine(v);
      /* téléphone lent : on baisse la finesse du dessin, jamais le mouvement */
      if (t > 1 && dt < 60 && !c.lente) { lent += dt > 24 ? 1 : dt < 18 ? -.5 : 0; lent = Math.max(0, lent); if (lent > 40 && c.q > .55 && nb < 3) { c.q *= .8; nb++; lent = 0; c.taille(); } }
    });
  }
  var ma = $('.matin'), so = $('.soir'); if (ma) chambre(ma, false);
  if (so) { var ob = new IntersectionObserver(function (l) { if (l[0].isIntersecting) { ob.disconnect(); chambre(so, true); } }, { rootMargin: '900px 0px' }); ob.observe(so); }

  function image(u) { return new Promise(function (ok) { var i = new Image(); i.decoding = 'async'; i.onload = function () { i.decode ? i.decode().then(function () { ok(i); }, function () { ok(i); }) : ok(i); }; i.onerror = function () { ok(null); }; i.src = u; }); }

  /* ---------- la plaque pend à la poignée, la porte s'ouvre sur la piste ---------- */
  var po = $('.porte');
  if (po) (function () {
    var cadre = $('.cadre', po), cv = $('.toile', po), g = cv.getContext('2d'), bo = $('.bouton', po), bg = bo.getContext('2d'), mot = $('.mot', po), axe = $('.axe', po), per = $('.per', po), gond = $('.gond', po), carte = $('.carte', po), bal = $('.bal', po), tour = $('.tour', po), omb = $('.omb', po), geste = $('.geste', po), leg = $('.band', po), fixe = $('img', leg); fixe.remove();
    var N = 30, D = 2.6, HX = -.46, KX = .375, KZ = 1.04, m = petit ? '-m' : '', I = {}, L = [], W, H, d, S0, A, B, C, ax, ay, prete = false;
    var XM = petit ? [-.75, 1.5] : [-1.85, 3.7], XZ = petit ? [-.12, .82] : [-.85, 1.75];
    function charge() {
      Promise.all([['piste', 'piste'], ['mur', 'mur'], ['porte', 'porte'], ['zoom', 'porte-zoom']].map(function (n) { return image(img + n[1] + m + '.webp').then(function (i) { I[n[0]] = i; }); })).then(function () {
        if (!I.mur || !I.porte || !I.piste) { leg.insertBefore(fixe, leg.firstChild); po.classList.add('fixe'); return; } prete = true;
        var ordre = [0, 29, 15, 8, 22, 4, 12, 18, 26]; for (var i = 0; i < N; i++) if (ordre.indexOf(i) < 0) ordre.push(i);
        (function suite(k) { if (k >= ordre.length) return; Promise.all(ordre.slice(k, k + 4).map(function (n) { return image(img + 'v/v' + (n < 10 ? '0' : '') + n + '.webp').then(function (i) { L[n] = i; }); })).then(function () { suite(k + 4); }); })(0);
      });
    }
    var ob = new IntersectionObserver(function (l) { if (l[0].isIntersecting) { ob.disconnect(); apres.then(charge); } }, { rootMargin: '1400px 0px' }); ob.observe(po);
    function taille() {
      W = cadre.clientWidth; H = cadre.clientHeight; d = Math.min(devicePixelRatio || 1, 1.5); cv.width = Math.round(W * d); cv.height = Math.round(H * d);
      /* trois cadrages : la plaque en gros plan, la porte entière, la piste */
      var lb = petit ? mot.offsetTop + $('.more', mot).offsetTop : 0, hp = petit ? Math.min(.96 * W, H - lb - 98) : 0, sA = petit ? hp / .555 : Math.max(H * 1.02, W * .58), sB = petit ? Math.max(W / .86, H / 1.9) : Math.max(H / 1.80, W / 3.5), sC = petit ? Math.max(W / .42, H / .92) : Math.max(W / .50, H / .80);
      ax = petit ? Math.min(W * .64, W - 14 - .13 * sA) : W * .36; ay = petit ? lb + 14 + .086 * hp + Math.max(0, H - lb - 98 - hp) * .4 : H * .235;
      A = { s: sA, x: ax - KX * sA, y: ay - (1.2 - KZ) * sA }; B = { s: sB, x: W * (petit ? .5 : .5), y: H * .5 }; C = { s: sC, x: W * .5 - .10 * sC, y: H * .5 - .08 * sC };
      S0 = sA; per.style.perspective = (D * S0) + 'px'; per.style.perspectiveOrigin = '0 0';
      var w = .26 * S0, h = w * 640 / 300; carte.style.width = w + 'px'; carte.style.height = h + 'px'; carte.style.left = -w / 2 + 'px'; carte.style.top = -h * 55 / 640 + 'px';
      bo.width = bo.height = Math.ceil(.084 * sA * d); bo.style.width = bo.style.height = .084 * sA + 'px';
    }
    taille(); addEventListener('resize', taille); if (document.fonts && document.fonts.ready) document.fonts.ready.then(taille);
    var F = [], nF = petit ? 46 : 90; for (var i = 0; i < nF; i++) F.push({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random(), v: .5 + Math.random() * .6, r: .6 + Math.random() });
    /* pendule */
    var fi = 0, vf = 0, psi = 180, vise = 180, tenu = null, touche = false, p = 0, avp = 0, avq = 0, vu1 = false, dern = '';
    carte.addEventListener('pointerdown', function (e) { if (e.button) return; tenu = { x: e.clientX, y: e.clientY, f: fi, x0: e.clientX, t: performance.now(), v: 0 }; try { carte.setPointerCapture(e.pointerId); } catch (_) {} });
    carte.addEventListener('pointermove', function (e) { if (!tenu) return; var r = .40 * S0, but = lim(tenu.f - (e.clientX - tenu.x) / r, -.85, .85); vf = (but - fi) * 9; tenu.v = tenu.v * .6 + (e.clientX - tenu.x0) * .4; tenu.x0 = e.clientX; fi += (but - fi) * .5; touche = true; });
    function lache(e) { if (!tenu) return; var dx = e.clientX - tenu.x, bref = performance.now() - tenu.t < 420; if (e.type === 'pointerup' && (Math.abs(dx) < 8 && bref || bref && Math.abs(tenu.v) > 9)) retourne(dx < 0 ? -1 : 1); tenu = null; }
    carte.addEventListener('pointerup', lache); carte.addEventListener('pointercancel', lache);
    carte.addEventListener('click', function (e) { if (!e.detail) retourne(1); });
    function retourne(s) { vise += 180 * s; vf += .9 * s; touche = true; }
    function pose(im, X, Z, larg, haut, v, c, ox, oy) { c.drawImage(im, v.x + X * v.s - (ox || 0), v.y + (1.2 - Z) * v.s - (oy || 0), larg * v.s, haut * v.s); }
    boucle(po, function (now, dt) {
      if (!prete) return;
      var r = po.getBoundingClientRect(), but = lim(-r.top / Math.max(1, r.height - H), 0, 1), k = 1 - Math.pow(.86, dt / 16), dec = lim((H - r.top) / H, 0, 1);
      p += (but - p) * (Math.abs(but - p) > .4 ? 1 : k);
      var e1 = pas(.17, .46, p), e2 = lim((p - .42) / .42, 0, 1); e2 = e2 * e2 * (1.6 - .6 * e2); var q = pas(.22, .72, p), v = {}, ls = Math.log(A.s) + (Math.log(B.s) - Math.log(A.s)) * e1; ls += (Math.log(C.s) - ls) * e2; v.s = Math.exp(ls);
      var u1 = (v.s - A.s) / (B.s - A.s || 1); v.x = mel(mel(A.x, B.x, e1), C.x, e2); v.y = mel(mel(A.y, B.y, e1), C.y, e2);
      v.x -= mx2 * (petit ? 0 : 8) * (1 - e2);
      /* à l'arrivée, quelqu'un vient de retourner la plaque */
      if (!vu1 && dec > .62) { vu1 = true; vise = 360; vf = -1.5; }
      var vit = (p - avp) / dt * 16; avp = p; var dq = q - avq; avq = q; vf += lim(vit * 26, -.5, .5) + dq * 9;
      var h = dt / 1000, n = 3; if (!tenu) while (n--) { vf += (-34 * Math.sin(fi) - 1.25 * vf) * h / 3; fi += vf * h / 3; } fi = lim(fi, -1.1, 1.1); if (!tenu && dec > .5 && Math.abs(fi) < .012 && Math.abs(vf) < .05) vf += (Math.random() - .5) * .12;
      psi += (vise - psi) * (1 - Math.pow(.90, dt / 16)); var cp = Math.cos(psi * Math.PI / 180), i = Math.round(q * (N - 1)), j = i; if (!L[i]) for (j = i; j >= 0 && !L[j]; j--); var th = 88 * i / (N - 1), rad = th * Math.PI / 180;
      var cle = [v.s, v.x, v.y, i, j, p].map(function (x) { return x.toFixed(3); }).join();
      if (cle !== dern || q > .15) { dern = cle;
        g.setTransform(d, 0, 0, d, 0, 0);
        if (q > .001) {
          var ip = I.piste, z = Math.max(W / ip.width, H / ip.height) * mel(1.02, 1.20, pas(.3, 1, p)), pw = ip.width * z, ph = ip.height * z; g.globalAlpha = 1; g.drawImage(ip, (W - pw) * (petit ? .45 : .5) - mx2 * 6, (H - ph) * .46, pw, ph);
          var eb = 1 - pas(.24, .48, p); if (eb > .01) { g.globalAlpha = eb * .5; g.fillStyle = '#fdfaf4'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
          pose(I.mur, XM[0], 2.30, XM[1], 2.10, v, g);
          /* la lumière déborde à peine sur le mur */
          var gx = v.x + .06 * v.s, gy = v.y + .1 * v.s, gr = v.s * mel(.5, 1.7, q), dg = g.createRadialGradient(gx, gy, 0, gx, gy, gr), al = .16 * pas(0, .35, q) * (1 - pas(.62, .92, p)); if (al > .01) { dg.addColorStop(0, 'rgba(255,250,240,' + al.toFixed(3) + ')'); dg.addColorStop(.45, 'rgba(255,246,230,' + (al * .42).toFixed(3) + ')'); dg.addColorStop(1, 'rgba(255,244,224,0)'); g.fillStyle = dg; g.fillRect(0, 0, W, H); }
          if (L[j]) { g.save(); g.beginPath(); g.rect(v.x - .4572 * v.s, 0, W + 9e3, H); g.clip(); pose(L[j], -.47, 2.04, .94, 1.86, v, g); g.restore(); } /* le chant passe derrière le chambranle */
        }
        var fe = 1 - pas(.0, .05, q); if (fe > 0) { g.globalAlpha = fe; pose(I.porte, XM[0], 2.30, XM[1], 2.10, v, g); g.globalAlpha = 1; }
        var fz = (1 - pas(.0, .02, q)) * (1 - pas(.55, .95, e1)); if (fz > 0 && I.zoom) { g.globalAlpha = fz; pose(I.zoom, XZ[0], 1.62, XZ[1], 1.40, v, g); g.globalAlpha = 1; }
        if (q > .12) { /* neige qui entre */
          g.fillStyle = '#fff'; var nx = v.x, ny = v.y, amp = pas(.12, .6, q);
          for (var f = 0; f < nF; f++) { var o = F[f]; o.z -= o.v * h * .55; if (o.z < .06) { o.z = 1; o.x = Math.random() * 2 - 1; o.y = Math.random() * 2 - 1; } var X = nx + (o.x * .52 + Math.sin(now / 900 + f) * .04) * v.s * .9 / (o.z + .1), Y = ny + (o.y * .8 + (1 - o.z) * .25) * v.s * .7 / (o.z + .1), rr = o.r * 1.5 / (o.z + .16) * (petit ? .7 : 1); if (rr > 9 || X < -9 || X > W + 9 || Y < -9 || Y > H + 9) continue; g.globalAlpha = amp * lim((1 - o.z) * 3, 0, 1) * .8; g.beginPath(); g.arc(X, Y, rr, 0, 6.3); g.fill(); } g.globalAlpha = 1; }
      }
      /* la plaque, dans la même perspective que la porte */
      var ec = v.s / S0; axe.style.transform = 'translate3d(' + v.x.toFixed(2) + 'px,' + v.y.toFixed(2) + 'px,0) scale(' + ec.toFixed(4) + ')';
      gond.style.transform = 'translate3d(' + (HX * S0).toFixed(1) + 'px,' + ((1.2 - KZ) * S0).toFixed(1) + 'px,' + (-.022 * S0).toFixed(1) + 'px) rotateY(' + th.toFixed(2) + 'deg) translate3d(' + (.835 * S0).toFixed(1) + 'px,0,' + (.034 * S0).toFixed(1) + 'px)';
      bal.style.transform = 'rotate(' + (fi * 57.3).toFixed(2) + 'deg)'; tour.style.transform = 'translateZ(' + (Math.abs(Math.sin(psi * Math.PI / 180)) * .134 * S0 + 2).toFixed(1) + 'px) rotateY(' + psi.toFixed(2) + 'deg)';
      omb.style.transform = 'translate(' + (.016 * S0 + fi * 8).toFixed(1) + 'px,' + (.020 * S0).toFixed(1) + 'px) scaleX(' + Math.max(.06, Math.abs(cp)).toFixed(3) + ')';
      var ca = q < .90 ? 1 : 0; /* vue par la tranche : elle disparaît sans fondu */ axe.style.opacity = ca.toFixed(3); axe.style.visibility = ca < .02 ? 'hidden' : '';
      /* le bouton de porte repasse devant la plaque */
      var kx = HX + .835 * Math.cos(rad) + .072 * Math.sin(rad), kY = .022 + .835 * Math.sin(rad) - .072 * Math.cos(rad), fk = D / (D + kY), bx = v.x + kx * fk * v.s, by = v.y + (1.2 - KZ) * fk * v.s, br = .0354 * fk * v.s, bs = bo.width / d, src = q < .02 ? (fz > .5 && I.zoom ? I.zoom : I.porte) : L[j];
      if (src && ca > .02 && br > 2) { bg.setTransform(d, 0, 0, d, 0, 0); bg.clearRect(0, 0, bs, bs); bg.save(); bg.beginPath(); bg.arc(bs / 2, bs / 2, br, 0, 6.3); bg.clip(); var oX = bx - bs / 2, oY = by - bs / 2; if (src === I.zoom) pose(src, XZ[0], 1.62, XZ[1], 1.40, v, bg, oX, oY); else if (src === I.porte) pose(src, XM[0], 2.30, XM[1], 2.10, v, bg, oX, oY); else pose(src, -.47, 2.04, .94, 1.86, v, bg, oX, oY); bg.restore(); bo.style.transform = 'translate3d(' + oX.toFixed(2) + 'px,' + oY.toFixed(2) + 'px,0)'; }
      bo.style.opacity = ca.toFixed(3);
      var fm = pas(.18, .34, p); mot.style.opacity = (1 - fm).toFixed(3); mot.style.visibility = fm > .98 ? 'hidden' : ''; mot.style.marginTop = ''; cadre.style.setProperty('--ombre', (1 - pas(.18, .38, p)).toFixed(3));
      var gz = .56 * v.s; geste.style.transform = petit ? 'translate3d(20px,' + (v.y + (1.2 - KZ) * v.s + .24 * v.s).toFixed(1) + 'px,0)' : 'translate3d(' + (v.x + KX * v.s).toFixed(1) + 'px,' + (v.y + (1.2 - KZ) * v.s + gz).toFixed(1) + 'px,0) translateX(-50%)'; geste.style.opacity = (1 - pas(.08, .18, p)) * (touche ? 0 : 1) * pas(.85, 1, dec);
      leg.style.opacity = pas(.86, .95, p).toFixed(3);
    }, '100px 0px');
  })();

  /* ---------- ce qu'on peut prendre : l'objet change au crochet ---------- */
  var pe = $('.penderie');
  if (pe) (function () {
    var O = $$('img', pe), li = $$('.plate li'), n = -1;
    function va(k) { if (k === n) return; n = k; O.forEach(function (o, i) { o.classList.toggle('on', i === k); }); li.forEach(function (l, i) { l.classList.toggle('ici', i === k); }); }
    li.forEach(function (l, i) { l.addEventListener('pointerenter', function () { va(i); }); l.addEventListener('focusin', function () { va(i); }); });
    O.forEach(function (o) { o.loading = 'eager'; });
    function lit() { var y = innerHeight * .56, k = 0, r = pe.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; li.forEach(function (l, i) { if (l.getBoundingClientRect().top < y) k = i; }); va(k); }
    addEventListener('scroll', lit, { passive: true }); va(0);
  })();

  /* ---------- le tableau à crochets : on décroche, la note s'écrit ---------- */
  var ra = $('.rack');
  if (ra) (function () {
    var It = $$('.item', ra), note = $('.note'), ul = $('ul', note), t0 = 0, E = It.map(function (b, i) { return { b: b, p: $('.pend', b), f: 0, v: 0, y: -1, t: .30 + i * .26, pris: false, pose: false }; }), dx = 0, lx = 0, ly = 0;
    E.forEach(function (e) { e.p.style.opacity = 0; });
    Promise.all($$('img', ra).map(function (i) { return i.decode ? i.decode().catch(function () {}) : 0; })).then(part); setTimeout(part, 2500);
    function part() { if (!t0) t0 = performance.now(); }
    function tinte(e) { var t = $('.ting', e.b); t.classList.remove('va'); void t.offsetWidth; t.classList.add('va'); }
    addEventListener('pointermove', function (e) { var vx = e.clientX - lx; lx = e.clientX; ly = e.clientY; E.forEach(function (o) { if (o.pris || !o.pose) return; var r = o.b.getBoundingClientRect(); if (lx > r.left && lx < r.right && ly > r.top + r.height * .15 && ly < r.bottom) o.v -= lim(vx, -30, 30) * .012 * lim((ly - r.top) / r.height, .2, 1); }); }, { passive: true });
    boucle(ra, function (now, dt) {
      if (!t0) return; var t = (now - t0) / 1000, h = dt / 1000;
      E.forEach(function (e, i) {
        if (e.pris) return; var x = lim((t - e.t) / .30, 0, 1); if (x < 1) { e.p.style.opacity = lim(x * 3, 0, 1); e.p.style.transform = 'translate3d(0,' + (-(1 - x * x) * 46).toFixed(1) + 'px,0) rotate(' + (i % 2 ? 5 : -5) + 'deg)'; return; }
        if (!e.pose) { e.pose = true; e.p.style.opacity = 1; e.f = (i % 2 ? 5 : -5) / 57.3; e.v = i % 2 ? 1.1 : -1.1; tinte(e); }
        var w = i === 2 ? 52 : 24; for (var n = 0; n < 3; n++) { e.v += (-w * Math.sin(e.f) - 1.5 * e.v) * h / 3; e.f += e.v * h / 3; } e.f = lim(e.f, -.7, .7); e.p.style.transform = 'rotate(' + (e.f * 57.3 + .35 * Math.sin(t * .9 + i * 2)).toFixed(2) + 'deg)';
      });
    });
    function vole(im, de, vers, inv) { var c = im.cloneNode(); c.className = 'vol3'; c.style.width = de.width + 'px'; c.style.height = de.height + 'px'; document.body.appendChild(c); var a = 'translate(' + de.left + 'px,' + de.top + 'px)', z = Math.min(.24, 70 / de.height), b = 'translate(' + (vers.left + 10 - de.width * (1 - z) / 2 + (de.width * z) / 2) + 'px,' + (vers.top + vers.height / 2 - de.height / 2) + 'px) scale(' + z + ') rotate(' + 24 + 'deg)', mi = 'translate(' + (de.left + (vers.left - de.left) * .3) + 'px,' + (de.top - 60) + 'px) scale(.86) rotate(-7deg)', K = [{ transform: a, opacity: 1 }, { transform: mi, opacity: 1, offset: .38 }, { transform: b, opacity: 0 }]; if (inv) K.reverse(), K[1].offset = .62; var n = c.animate(K, { duration: 780, easing: 'cubic-bezier(.4,0,.3,1)' }); n.onfinish = function () { c.remove(); }; return n; }
    E.forEach(function (e) {
      e.b.addEventListener('click', function () {
        var im = $('img', e.b), say = document.getElementById(e.b.dataset.pour), r; if (!t0 || !e.pose && !e.pris) return; tinte(e); e.b.setAttribute('aria-pressed', String(!e.pris));
        if (!e.pris) {
          e.pris = true; r = im.getBoundingClientRect(); var li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span'); b.textContent = $('h3', say).textContent; s.textContent = $('p', say).textContent; li.appendChild(b); li.appendChild(s); ul.appendChild(li); e.li = li; note.classList.add('plein', 'haut'); e.p.style.opacity = 0; var q = li.getBoundingClientRect(); vole(im, r, q.width ? q : { left: innerWidth / 2, top: innerHeight - 120, height: 40 });
          E.forEach(function (o) { if (o !== e) o.v += (Math.random() - .5) * .7; });
        } else {
          r = e.li.getBoundingClientRect(); e.li.remove(); e.pris = false; e.f = 0; e.v = 0; e.p.style.transform = ''; var de = im.getBoundingClientRect(); vole(im, de, r, true).onfinish = function () { $$('.vol3').forEach(function (x) { x.remove(); }); e.p.style.opacity = 1; e.f = .09; e.v = 1; tinte(e); };
          if (!ul.children.length) note.classList.remove('plein', 'haut');
        }
      });
    });
    $('.ferme', note).addEventListener('click', function () { note.classList.remove('haut'); });
    var pr = $('.price'); if (pr) new IntersectionObserver(function (l) { if (l[0].isIntersecting) note.classList.remove('haut'); }).observe(pr);
  })();

  /* ---------- la cabine s'ouvre ; flocons ---------- */
  var sky = $('.sky');
  if (sky) (function () {
    var va = function () { sky.classList.add('ouvre'); }; Promise.all($$('img', sky).map(function (i) { return i.decode ? i.decode().catch(function () {}) : 0; })).then(va); setTimeout(va, 2500);
    var c = $('.flocons', sky), g = c.getContext('2d'), W, H, d, F = [], n = innerWidth < 700 ? 44 : 90;
    function taille() { W = sky.clientWidth; H = sky.clientHeight; d = Math.min(devicePixelRatio || 1, 1.5); c.width = W * d; c.height = H * d; } taille(); addEventListener('resize', taille);
    for (var i = 0; i < n; i++) F.push([Math.random(), Math.random(), .3 + Math.random()]);
    var im = $('img', sky);
    boucle(sky, function (now, dt) { g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); g.fillStyle = '#fff'; F.forEach(function (f, i) { f[1] += dt * .000055 * f[2] * 1.6; f[0] += dt * .00003 * f[2] + Math.sin(now / 1400 + i) * .0002 + mx2 * .0002 * f[2]; if (f[1] > 1.02) { f[1] = -.02; f[0] = Math.random(); } if (f[0] > 1.02) f[0] = -.02; if (f[0] < -.03) f[0] = 1.02; g.globalAlpha = .35 + .45 * (f[2] - .3); g.beginPath(); g.arc(f[0] * W, f[1] * H, f[2] * 2.1, 0, 6.3); g.fill(); }); });
  })();

  /* la note s'écrit à la main ; on coche ce qu'on a noté */
  var pad = $('.pad'); if (pad) {
    $$('li button', pad).forEach(function (b, i) { b.style.setProperty('--i', i); b.addEventListener('click', function () { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); }); });
    if (pad.getBoundingClientRect().top > innerHeight * .8) { pad.classList.add('att'); var op = new IntersectionObserver(function (l) { if (l[0].isIntersecting) { op.disconnect(); pad.classList.remove('att'); pad.classList.add('ecrit'); } }, { threshold: .35 }); op.observe(pad); }
  }

  /* photo du snowboardeur : elle glisse un peu dans son cadre */
  var ri = $('.price-i img'); if (ri) { var gl = function () { var r = ri.parentElement.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) ri.style.transform = 'translate3d(0,' + (((r.top + r.height / 2) / innerHeight - .5) * -7).toFixed(2) + '%,0) scale(1.16)'; }; addEventListener('scroll', gl, { passive: true }); gl(); }

  /* arrivées */
  var arr = new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('la'); arr.unobserve(e.target); } }); }, { rootMargin: '0px 0px -7% 0px' });
  $$('.plate h2,.plate li,.plate p,.says h2,.says .lead,.say,.price-t>*,.book h2,.book .lead,.card h2,.card .bigtel,.card dl>div').forEach(function (e) { if (e.getBoundingClientRect().top < innerHeight) return; e.style.setProperty('--d', Math.min([].indexOf.call(e.parentElement.children, e), 4) * .07 + 's'); e.classList.add('av'); arr.observe(e); });
})();
