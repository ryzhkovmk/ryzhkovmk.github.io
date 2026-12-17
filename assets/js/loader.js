(() => {
  const root = document.documentElement,
    el = document.querySelector("#pre"),
    start = performance.now();
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const flag = { ui: 0, fonts: 0, model: 0, poster: 0 };
  root.classList.add("starting");
  window.addEventListener("site:ready", () => {
    flag.ui = 45;
    document.fonts.ready.then(() => (flag.fonts = 15));
  });
  window.addEventListener("shape:ready", () => (flag.model = 25));
  window.addEventListener("DOMContentLoaded", () =>
    document
      .querySelector("#hero-img")
      .decode()
      .catch(() => {})
      .then(() => (flag.poster = 15)),
  );
  const canvas = el.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  let pointer = { x: -500, y: -500 },
    pulse = -2000;
  function resize() {
    const ratio = Math.min(2, devicePixelRatio);
    canvas.width = innerWidth * ratio;
    canvas.height = innerHeight * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);
  el.onpointermove = (e) => {
    pointer = { x: e.clientX, y: e.clientY };
  };
  el.onpointerdown = (e) => {
    el.onpointermove(e);
    pulse = performance.now();
  };
  function render(now, n) {
    const w = innerWidth,
      h = innerHeight,
      unit = Math.min(w, h) * 0.039;
    ctx.clearRect(0, 0, w, h);
    const t = reduce ? 1 : Math.min(1, (now - start) / 720);
    for (let i = -16; i <= 16; i++)
      for (let j = -10; j <= 10; j++) {
        const mark =
          Math.abs(i) <= 5 &&
          j >= -5 &&
          j <= 5 &&
          (Math.abs(i) === 5 ||
            Math.abs(j + 5 - Math.min(Math.abs(i), 5 - Math.abs(i)) * 2) <= 1);
        const a = i * 0.71 + j;
        const r = unit * (1 - t) ** 3 * 10;
        let x = w / 2 + i * unit + r * Math.cos(a),
          y = h * 0.47 + j * unit + r * Math.sin(a);
        let dist = Math.hypot(x - pointer.x, y - pointer.y);
        let ripple = reduce
          ? 0
          : Math.exp(-dist / 85) +
            Math.exp(-Math.abs(dist - (now - pulse) * 0.8) / 45);
        if (!reduce)
          y +=
            unit *
            (Math.sin(i * 0.42 + j * 0.34 + now * 0.004) *
              (mark ? 0.11 : 0.64) -
              ripple);
        const size = unit * ((mark ? 0.82 : 0.13) + 0.52 * ripple);
        ctx.fillStyle = mark
          ? i + 5 <= n / 10
            ? "#ffffff"
            : "#575757"
          : ripple > 0.22
            ? "#ffffff"
            : "#636363";
        ctx.beginPath();
        if (ctx.roundRect)
          ctx.roundRect(x - size / 2, y - size / 2, size, size, size * 0.24);
        else ctx.rect(x - size / 2, y - size / 2, size, size);
        ctx.fill();
      }
  }
  let progress = 0;
  function step(now) {
    const elapsed = now - start,
      ready = Object.values(flag).reduce((a, b) => a + b, 0);
    const target =
      elapsed > 4500
        ? 100
        : Math.min(ready, reduce ? 100 : (100 * elapsed) / 910);
    progress =
      reduce || elapsed > 4600
        ? target
        : Math.min(target, progress + Math.max(1, (target - progress) * 0.18));
    const n = Math.floor(progress);
    el.setAttribute("aria-valuenow", n);
    el.querySelector("strong").textContent = String(n) + "%";
    render(now, n);
    if (progress < 100) requestAnimationFrame(step);
    else
      setTimeout(
        () => {
          root.classList.remove("starting");
          window.removeEventListener("resize", resize);
          el.classList.add("done");
          setTimeout(() => el.remove(), 800);
          window.dispatchEvent(new Event("intro"));
        },
        reduce ? 0 : 60,
      );
  }
  requestAnimationFrame(step);
})();
