// Firefly forest intro. Tweak the numbers at the top to change the feel.
(() => {
  const sec = document.getElementById("intro"); if (!sec) return;
  const FLIES = 30, REVEAL = 190, EASE = 0.09;      // ambient fireflies, glow distance (px), how lazily the light follows
  const cv = document.getElementById("fly"), ctx = cv.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v) => Math.max(0, Math.min(1, v));
  let W, H, raf;

  // --- pine trees (two layers for depth) ---
  let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pines = (n, hMin, hMax, fill, cls) => {
    let d = "";
    for (let i = 0; i < n; i++) {
      const x = (i + .5) * 1200 / n + r() * 30 - 15, h = hMin + r() * (hMax - hMin), w = h * .3, b = 300;
      d += `M${x} ${b - h}L${x + w * .55} ${b - h * .6}L${x + w * .3} ${b - h * .6}L${x + w * .8} ${b - h * .3}L${x + w * .45} ${b - h * .3}L${x + w} ${b - h * .05}L${x - w} ${b - h * .05}L${x - w * .45} ${b - h * .3}L${x - w * .8} ${b - h * .3}L${x - w * .3} ${b - h * .6}L${x - w * .55} ${b - h * .6}ZM${x - 4} ${b - h * .05}h8v${h * .05}h-8z`;
    }
    return `<svg class="${cls}" viewBox="0 0 1200 300" preserveAspectRatio="none"><path d="${d}" fill="${fill}"/><rect y="288" width="1200" height="12" fill="${fill}"/></svg>`;
  };
  document.getElementById("trees").innerHTML = pines(11, 170, 280, "#0a1237", "back") + pines(8, 150, 290, "#050920", "front");

  // --- sizing ---
  const discs = [...sec.querySelectorAll(".disc")];
  let spots = [];
  function size() {
    const b = sec.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    W = b.width; H = b.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    spots = discs.map((el) => [el.offsetLeft + el.offsetWidth / 2, el.offsetTop + el.offsetHeight / 2]);
  }
  size(); addEventListener("resize", size);

  // --- state ---
  const m = { x: W * .3, y: H * .4 }, trail = [], sparks = [], ptr = { x: 0, y: 0, t: -9999 };
  const flies = Array.from({ length: FLIES }, () => ({ x: rnd(0, W), y: rnd(H * .1, H * .9), a: rnd(0, 6.28), s: rnd(.2, .6), p: rnd(0, 6.28), r: rnd(1.2, 2.6), c: Math.random() < .2 ? "242,182,198" : "247,217,91" }));
  const glow = (x, y, rad, c, a) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.3); ctx.fill();
  };
  const point = (e) => { const b = sec.getBoundingClientRect(); ptr.x = e.clientX - b.left; ptr.y = e.clientY - b.top; ptr.t = performance.now(); };
  sec.addEventListener("pointermove", point);
  sec.addEventListener("pointerleave", () => (ptr.t = -9999));
  sec.addEventListener("pointerdown", (e) => {
    point(e);
    for (let i = 0; i < 14; i++) sparks.push({ x: ptr.x, y: ptr.y, vx: rnd(-2, 2), vy: rnd(-2.4, 1), l: 1 });
  });

  function frame(t) {
    if (!reduce) raf = requestAnimationFrame(frame);
    ctx.clearRect(0, 0, W, H);
    const idle = t - ptr.t > 2500;                       // wander on its own when nobody is moving
    const tx = idle ? W * (.5 + .32 * Math.sin(t / 2600)) : ptr.x, ty = idle ? H * (.5 + .26 * Math.sin(t / 1900 + 1)) : ptr.y;
    m.x += (tx - m.x) * EASE; m.y += (ty - m.y) * EASE;
    const x = m.x + Math.sin(t / 230) * 3, y = m.y + Math.cos(t / 190) * 3;
    sec.style.setProperty("--px", (m.x / W - .5).toFixed(3));

    for (const f of flies) {                              // ambient fireflies drift, and lean toward the light
      f.a += rnd(-.06, .06); f.x += Math.cos(f.a) * f.s; f.y += Math.sin(f.a) * f.s;
      const dx = x - f.x, dy = y - f.y, d = Math.hypot(dx, dy);
      if (d < 240 && d > 40) { f.x += dx * .004; f.y += dy * .004; }
      if (f.x < 0) f.x = W; if (f.x > W) f.x = 0; if (f.y < 0) f.y = H; if (f.y > H) f.y = 0;
      glow(f.x, f.y, f.r * 7, f.c, .25 + .35 * Math.abs(Math.sin(t / 700 + f.p)));
      ctx.fillStyle = `rgb(${f.c})`; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * .6, 0, 6.3); ctx.fill();
    }
    trail.push([x, y]); if (trail.length > 24) trail.shift();
    trail.forEach(([a, b], i) => { const k = i / trail.length; glow(a, b, 3 + k * 9, "247,217,91", k * .22); });
    glow(x, y, 46, "247,217,91", .35 + .15 * Math.sin(t / 120));
    ctx.fillStyle = "#FFF6C9"; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 6.3); ctx.fill();

    for (let i = sparks.length - 1; i >= 0; i--) {         // click sparkles
      const s = sparks[i]; s.x += s.vx; s.y += s.vy; s.vy += .04; s.l -= .02;
      if (s.l <= 0) { sparks.splice(i, 1); continue; }
      glow(s.x, s.y, 8, "242,182,198", s.l * .8);
    }
    discs.forEach((el, i) => {                             // reveal discoveries near the light
      const near = el.hasAttribute("data-secret") ? 110 : REVEAL;
      const o = clamp(1 - (Math.hypot(x - spots[i][0], y - spots[i][1]) - 40) / near);
      if (Math.abs(o - (el._o || 0)) > .01) { el._o = o; el.style.setProperty("--o", o.toFixed(2)); }
    });
  }
  if (reduce) frame(0);
  else new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) raf = requestAnimationFrame(frame); }).observe(sec);

  // --- hidden secrets ---
  const toast = document.getElementById("toast");
  sec.querySelectorAll("[data-secret]").forEach((el) => el.addEventListener("click", (e) => {
    e.preventDefault(); toast.textContent = "你找到一个小秘密 ✦ A little secret!"; toast.classList.add("show");
    setTimeout(() => { toast.classList.remove("show"); toast.textContent = "快了!Coming soon ✦"; }, 2000);
  }));
})();
