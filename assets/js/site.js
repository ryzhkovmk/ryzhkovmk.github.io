(async function () {
  const $ = (s, r = document) => r.querySelector(s);
  const mk = (t, c, txt) => {
    const n = document.createElement(t);
    if (c) n.className = c;
    if (txt != null) n.textContent = txt;
    return n;
  };

  const params = new URLSearchParams(location.search);
  let stored;
  try {
    stored = localStorage.getItem("pf-lang");
  } catch {}
  let lang = params.get("lang") || stored || "ru";
  if (!["ru", "en"].includes(lang)) lang = "en";

  function icon(name) {
    const m = {
      instagram:
        '<path d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077" fill="currentColor"/>',
      telegram:
        '<path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" fill="currentColor"/>',
      whatsapp:
        '<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" fill="currentColor"/>',
      youtube:
        '<path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" fill="currentColor"/>',
      spotify:
        '<path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" fill="currentColor"/>',
      apple:
        '<path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" fill="currentColor"/>',
      web: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 12h18M12 3c3 3.4 3 14.6 0 18M12 3c-3 3.4-3 14.6 0 18" fill="none" stroke="currentColor" stroke-width="1.4"/>',
      yandexmusic:
        '<path transform="scale(.75)" fill="currentColor" d="m29.626 12.13.109.543-4.32 1.039L30 17.093l-.047.575-5.116-1.893 3.666 6.732-.312.497-4.79-5.43 1.264 9.432-.546.419-3.073-9.277L16.008 30h-.796l2.605-12.596-13.15 7.151-.468-.636 11.045-9.137L2 13.34l.14-.792 12.745-1.054-9.235-5.26.468-.527L16.46 9.151 11.235 2.59l.577-.171 6.785 5.429L17.957 2h.469l2.698 6.05 2.403-4.065.405.233-.499 5.026 3.947-1.892.312.341-2.684 3.63z"/>',
      vk: '<path d="m9.489.004.729-.003h3.564l.73.003.914.01.433.007.418.011.403.014.388.016.374.021.36.025.345.03.333.033c1.74.196 2.933.616 3.833 1.516.9.9 1.32 2.092 1.516 3.833l.034.333.029.346.025.36.02.373.025.588.012.41.013.644.009.915.004.98-.001 3.313-.003.73-.01.914-.007.433-.011.418-.014.403-.016.388-.021.374-.025.36-.03.345-.033.333c-.196 1.74-.616 2.933-1.516 3.833-.9.9-2.092 1.32-3.833 1.516l-.333.034-.346.029-.36.025-.373.02-.588.025-.41.012-.644.013-.915.009-.98.004-3.313-.001-.73-.003-.914-.01-.433-.007-.418-.011-.403-.014-.388-.016-.374-.021-.36-.025-.345-.03-.333-.033c-1.74-.196-2.933-.616-3.833-1.516-.9-.9-1.32-2.092-1.516-3.833l-.034-.333-.029-.346-.025-.36-.02-.373-.025-.588-.012-.41-.013-.644-.009-.915-.004-.98.001-3.313.003-.73.01-.914.007-.433.011-.418.014-.403.016-.388.021-.374.025-.36.03-.345.033-.333c.196-1.74.616-2.933 1.516-3.833.9-.9 2.092-1.32 3.833-1.516l.333-.034.346-.029.36-.025.373-.02.588-.025.41-.012.644-.013.915-.009ZM6.79 7.3H4.05c.13 6.24 3.25 9.99 8.72 9.99h.31v-3.57c2.01.2 3.53 1.67 4.14 3.57h2.84c-.78-2.84-2.83-4.41-4.11-5.01 1.28-.74 3.08-2.54 3.51-4.98h-2.58c-.56 1.98-2.22 3.78-3.8 3.95V7.3H10.5v6.92c-1.6-.4-3.62-2.34-3.71-6.92Z" fill="currentColor"/>',
    };
    return (
      '<span class="brandico"><svg viewBox="0 0 24 24" aria-hidden="true">' +
      (m[name] || "") +
      "</svg></span>"
    );
  }
  function iconFor(l) {
    if (l.icon) return l.icon;
    const s = (l.label || "").toLowerCase();
    if (s.includes("instagram")) return "instagram";
    if (s.includes("whatsapp")) return "whatsapp";
    if (s.includes("telegram") || s.includes("бот") || s.includes("bot"))
      return "telegram";
    if (s.includes("spotify")) return "spotify";
    if (s.includes("apple")) return "apple";
    if (s.includes("youtube")) return "youtube";
    if (s.includes("yandex") || s.includes("яндекс")) return "yandexmusic";
    if (s.includes("vk") || s.includes("вк")) return "vk";
    return "";
  }
  const STRIP = [
    "AI creator",
    "Graphic design",
    "AI imagery",
    "Video editing",
    "Web design",
    "Music",
  ];

  async function load(l) {
    if (window.portfolio?.[l]) return window.portfolio[l];
    const r = await fetch("content/" + l + ".json", { cache: "no-store" });
    if (!r.ok) throw new Error("content " + l);
    return r.json();
  }

  function renderPeriod({ days, columns, totals }) {
    const locale = lang === "ru" ? "ru-RU" : "en-US";
    const table = $("#wd-period");
    $("thead tr", table).replaceChildren(
      ...columns.map((text) => {
        const col = mk("th", null, text);
        col.scope = "col";
        return col;
      }),
    );
    $("tbody", table).replaceChildren(
      ...totals.map(({ label, value, signed, decimals, growth }) => {
        const row = mk("tr");
        const heading = mk("th", null, label);
        heading.scope = "row";
        if (growth) {
          const rate = mk(
            "span",
            "wd-growth",
            "+" + growth.value.toLocaleString(locale) + "%",
          );
          rate.title = growth.label;
          heading.append(" ", rate);
        }
        const format = (n, precision = 0) =>
          n.toLocaleString(locale, {
            maximumFractionDigits: precision,
            signDisplay: signed ? "exceptZero" : "auto",
          });
        row.append(
          heading,
          mk("td", null, format(value)),
          mk("td", null, format((value * 7) / days, decimals)),
        );
        return row;
      }),
    );
  }

  // Keep the actual audio element mounted while the dashboard changes size.
  function switchMusicPanel(mode, modes) {
    if (mode.getAttribute("aria-pressed") === "true") return;
    const host = $(".np-panels");
    const start = host.getBoundingClientRect().height;
    const previous = host.querySelector(":scope > :not([hidden])");
    host.getAnimations({ subtree: true }).forEach((a) => {
      a.onfinish = null;
      a.cancel();
    });
    for (const button of modes) {
      button.setAttribute("aria-pressed", String(mode === button));
      const view = document.getElementById(
        button.getAttribute("aria-controls"),
      );
      view.classList.remove("leaving");
      view.inert = view.hidden = button !== mode;
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const panel = document.getElementById(mode.getAttribute("aria-controls"));
    const stats = panel.id === "analytics";
    const ease = "cubic-bezier(.22,.74,.24,1)";
    const end = host.getBoundingClientRect().height;
    // Keep the outgoing panel just long enough for a local crossfade.
    previous.classList.add("leaving");
    const exit = previous.animate(
      [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: "translateX(" + (stats ? -12 : 12) + "px)" },
      ],
      { duration: 185, easing: "ease-out", fill: "forwards" },
    );
    exit.onfinish = () => {
      previous.classList.remove("leaving");
      exit.cancel();
    };
    host.animate(
      [
        { height: start + "px", overflow: "clip" },
        { height: end + "px", overflow: "clip" },
      ],
      { duration: 460, easing: ease },
    );
    panel.animate(
      [
        { opacity: 0, transform: "translateX(" + (stats ? 18 : -18) + "px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 400, delay: 88, fill: "backwards", easing: ease },
    );
    const rows = panel.querySelectorAll(stats ? ".bar i" : ".np-item");
    rows.forEach((row, i) =>
      row.animate(
        [
          { transform: stats ? "scaleX(0)" : "translateY(8px)", opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        {
          duration: stats ? 590 : 280,
          delay: 140 + (stats ? i * 45 : Math.floor(i / 2) * 32),
          fill: "backwards",
          easing: ease,
        },
      ),
    );
  }
  function revealMusic() {
    if ($("#music").hidden)
      $('.np-modes button[aria-controls="music"]').click();
  }
  document.addEventListener(
    "click",
    (e) => {
      if (e.target.closest('a[href="#music"]')) revealMusic();
    },
    true,
  );
  window.addEventListener("hashchange", () => {
    if (location.hash === "#music") revealMusic();
  });
  function render(c) {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((a) => {
      const k = a.getAttribute("data-i18n").split(".")[1];
      a.textContent = k === "tochka" ? c.work.tochka.title : c.nav[k] || k;
    });

    $("#hero-eyebrow").textContent = c.hero.eyebrow;
    $("#hero-title-1").textContent = c.hero.title1;
    $("#hero-title-2").textContent = c.hero.title2;
    $("#hero-lead").textContent = c.hero.lead;
    $("#hero-highlights").replaceChildren(
      ...c.hero.highlights.map(({ id, value, label }) => {
        const project = c.work.projects.find((p) => p.id === id);
        const link = mk("a");
        link.href = project.anchor;
        const metric = mk("span");
        metric.append(mk("b", null, value), " " + label);
        link.append(mk("strong", null, project.title), metric);
        return link;
      }),
    );
    $("#hero-cta").textContent = c.hero.cta;
    $("#hero-cta2").textContent = c.hero.cta2;
    $("#hero-card-title").textContent = c.hero.card.title;
    $("#hero-card-text").textContent = c.hero.card.text;

    const strip = $("#strip");
    strip.innerHTML = "";
    [...STRIP, ...STRIP, ...STRIP, ...STRIP].forEach((s) =>
      strip.appendChild(mk("span", null, s)),
    );

    $("#about-label").textContent = c.about.label;
    $("#about-title").textContent = c.about.title;
    $("#about-body").textContent = c.about.body;
    $("#about-second").textContent = c.about.second;
    $("#about-third").textContent = c.about.third;
    $("#about-quote").textContent = c.about.pullquote;
    const aboutImg = document.querySelector(".about .shot img");
    if (aboutImg && c.about.image) aboutImg.src = c.about.image;

    const facts = $("#facts");
    facts.innerHTML = "";
    c.facts.forEach((f) => {
      const d = mk("div", "fact" + (f.accent ? " accent" : ""));
      d.append(mk("b", null, f.k), mk("span", null, f.v));
      facts.appendChild(d);
    });

    $("#practice-label").textContent = c.practice.label;
    $("#practice-title").textContent = c.practice.title;
    const pg = $("#practice-items");
    pg.innerHTML = "";
    c.practice.items.forEach((it) => {
      const d = mk("div", "pitem");
      const link = mk("a", "text-link", it.t);
      link.href = it.anchor;
      const title = mk("b");
      title.append(link);
      d.append(mk("span", "i", it.n), title, mk("p", null, it.d));
      pg.appendChild(d);
    });

    $("#skills-label").textContent = c.skills.label;
    $("#skills-title").textContent = c.skills.title;
    const sg = $("#skills-groups");
    sg.innerHTML = "";
    c.skills.groups.forEach((g) => {
      const box = mk("div", "sgroup");
      box.appendChild(mk("h4", null, g.t));
      const ul = mk("ul");
      g.items.forEach((i) => ul.appendChild(mk("li", null, i)));
      box.appendChild(ul);
      sg.appendChild(box);
    });

    $("#mood-label").textContent = c.mood.label;
    $("#mood-title").textContent = c.mood.title;
    $("#mood-note").textContent = c.mood.note;
    const mg = $("#mood-grid");
    mg.innerHTML = "";
    c.mood.items.forEach((it) => {
      const fig = document.createElement("figure");
      fig.className = "mitem";

      const img = document.createElement("img");
      img.loading = "lazy";
      img.alt = it.cap;
      img.src = it.grid || it.src;
      img.decoding = "async";
      const cap = document.createElement("figcaption");
      cap.className = "cap";
      cap.textContent = it.title || it.cap;
      fig.append(img, cap);
      mg.appendChild(fig);
    });

    const np = c.nepropal;
    const nf = new Intl.NumberFormat(lang === "ru" ? "ru-RU" : "en-US");
    $("#np-label").textContent = np.label;
    $("#np-title").textContent = np.title;
    $("#np-text").textContent = np.text;
    $("#np-photo-cap").textContent = np.photoCaption;
    const modes = document.querySelectorAll(".np-modes button");
    modes.forEach((mode, i) => {
      mode.textContent = (
        lang === "ru" ? ["Слушать", "Статистика"] : ["Listen", "Statistics"]
      )[i];
      mode.onclick = () => switchMusicPanel(mode, modes);
    });
    $("#np-stats-title").textContent = np.statsTitle;
    $("#np-period").textContent = np.period;

    const stats = $("#np-stats");
    stats.innerHTML = "";
    [np.total, np.daily, np.over30, np.releases].forEach((s) => {
      const d = mk("div", "np-stat");
      d.append(mk("b", null, nf.format(s.value)), mk("span", null, s.label));
      stats.appendChild(d);
    });

    const plats = $("#np-platforms");
    plats.innerHTML = "";
    const maxv = Math.max(...np.platforms.map((p) => p.value));
    np.platforms.forEach((p) => {
      const row = mk("div", "np-plat");
      const bar = mk("span", "bar");
      const fill = mk("i");
      fill.style.width = ((p.value / maxv) * 100).toFixed(1) + "%";
      bar.appendChild(fill);
      row.append(
        mk("span", "nm", p.name),
        bar,
        mk("span", "vl", nf.format(p.value)),
      );
      plats.appendChild(row);
    });

    $("#np-peaks-title").textContent = np.peaksTitle;
    $("#np-peaks-note").textContent = np.peaksNote;
    const peaks = $("#np-peaks");
    peaks.innerHTML = "";
    np.peaks.forEach((p, i) => {
      const d = mk("div", "peak");
      const cov = mk("div", "cov");
      if (p.cover) {
        const im = document.createElement("img");
        im.loading = "lazy";
        im.src = p.cover;
        im.alt = p.title;
        im.decoding = "async";
        cov.appendChild(im);
      }
      const bar = mk("div", "bar");
      const fill = mk("i");
      fill.style.width = p.share + "%";
      bar.appendChild(fill);
      const num = mk("div", "num");
      num.append(
        mk("b", null, nf.format(p.plays)),
        mk("span", null, lang === "ru" ? "прослушиваний" : "streams"),
      );
      d.append(
        cov,
        mk("h4", "nm", p.title),
        num,
        bar,
        mk("span", "lbl", "#" + (i + 1)),
      );
      peaks.appendChild(d);
    });

    $("#np-player-hint").textContent = np.playerHint;
    const list = $("#np-list");
    list.innerHTML = "";
    const audio = $("#np-audio");
    const playBtn = $("#np-play");
    $("#np-progress").classList.toggle(
      "local-wave",
      location.protocol === "file:",
    );
    let idx = Number(audio.dataset.index || 0);
    const playing = () => !audio.paused;

    function fmt(t) {
      if (!isFinite(t)) return "0:00";
      const m = Math.floor(t / 60),
        s = Math.floor(t % 60);
      return m + ":" + String(s).padStart(2, "0");
    }
    function load(i, autoplay) {
      idx = (i + np.tracks.length) % np.tracks.length;
      const t = np.tracks[idx];
      audio.dataset.index = idx;
      if (audio.getAttribute("src") !== t.src) {
        audio.src = t.src;
        $("#seek").value = "0";
        $("#seek").style.setProperty("--played", "0%");
      }
      $("#np-progress").style.setProperty(
        "--wave",
        "url('" +
          new URL("assets/img/wave" + idx + ".svg", document.baseURI).href +
          "')",
      );
      $("#current-cover").src = t.cover;
      const number = (n) => String(n).padStart(2, "0");
      $("#np-player-title").textContent =
        np.playerTitle +
        "  " +
        number(idx + 1) +
        " / " +
        number(np.tracks.length);
      $("#sleeve").setAttribute(
        "aria-label",
        lang === "ru"
          ? "Открыть обложку «" + t.title + "»"
          : "View cover for " + t.title,
      );
      $("#dock img").src = t.cover;
      $("#dock b").textContent = t.title;
      $("#rejoin").setAttribute(
        "aria-label",
        (lang === "ru" ? "Вернуться к плееру · " : "Back to player · ") +
          t.title,
      );
      $("#np-track-name").textContent = t.title;
      list
        .querySelectorAll(".np-item")
        .forEach((b, k) => b.classList.toggle("on", k === idx));
      if (autoplay) audio.play().catch(() => {});
    }
    np.tracks.forEach((t, i) => {
      const b = mk("button", "np-item");
      b.type = "button";
      b.append(
        mk("span", "n", String(i + 1).padStart(2, "0")),
        mk("span", null, t.title),
      );
      b.onclick = () => {
        if (idx === i && playing()) audio.pause();
        else load(i, true);
      };
      list.appendChild(b);
    });
    playBtn.onclick = () => {
      if (!audio.getAttribute("src")) {
        load(0, true);
        return;
      }
      if (audio.paused) audio.play().catch(() => {});
      else audio.pause();
    };
    const svgPrev =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h2v12H6zm3 6l9-6v12z"/></svg>';
    const svgNext =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 6h2v12h-2zM6 6l9 6-9 6z"/></svg>';
    const svgPlay =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>';
    const svgPause =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zm6 0h4v14h-4z"/></svg>';
    $("#np-prev").innerHTML = svgPrev;
    $("#np-next").innerHTML = svgNext;
    function syncTransport() {
      playBtn.innerHTML = playing() ? svgPause : svgPlay;
    }
    load(idx, false);
    $("#np-prev").onclick = () => load(idx - 1, true);
    $("#np-next").onclick = () => load(idx + 1, true);
    audio.onplay = audio.onpause = syncTransport;
    syncTransport();
    audio.onloadedmetadata = audio.ontimeupdate = () => {
      const p = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
      $("#np-progress i").style.width = p + "%";
      $("#np-progress").setAttribute("aria-valuenow", Math.floor(p));
      $("#seek").value = p * 10;
      $("#np-cur").textContent = fmt(audio.currentTime);
      $("#np-dur").textContent = fmt(audio.duration || 45);
    };
    audio.ontimeupdate();
    audio.onended = () => load(idx + 1, true);
    $("#np-progress").onclick = (e) => {
      if (!audio.duration) return;
      const r = e.currentTarget.getBoundingClientRect();
      audio.currentTime = ((e.clientX - r.left) / r.width) * audio.duration;
    };

    const vids = $("#np-videos");
    vids.innerHTML = "";
    const rowH = document.createElement("div");
    rowH.className = "np-videos-row np-h";
    const rowV = document.createElement("div");
    rowV.className = "np-videos-row np-v";
    vids.append(rowH, rowV);
    np.videos.forEach((v, i) => {
      const el2 = document.createElement("video");
      el2.src = v.src;
      el2.poster = v.src.replace(".mp4", "-poster.webp");
      el2.muted = true;
      el2.loop = true;
      el2.playsInline = true;
      el2.preload = "none";
      const clip = mk("div", "np-clip");
      clip.append(el2);
      (v.orientation === "vertical" ? rowV : rowH).append(clip);
    });

    $("#np-links-title").textContent = np.linksTitle;
    const lk = $("#np-links");
    lk.innerHTML = "";
    np.links.forEach((l) => {
      const a = mk("a");
      a.href = l.href;
      a.target = "_blank";
      a.rel = "noopener";
      a.innerHTML = icon(iconFor(l)) + "<span>" + l.label + "</span>";
      lk.appendChild(a);
    });
    $("#np-found-title").textContent = np.foundTitle;
    $("#np-found-text").textContent = np.foundText;
    const fl = $("#np-found-link");
    fl.href = np.foundHref;
    fl.textContent = np.foundTitle;

    $("#work-label").textContent = c.work.label;
    $("#work-title").textContent = c.work.title;
    $("#work-sub").textContent = c.work.sub;
    const grid = $("#projects");
    grid.innerHTML = "";
    c.work.projects.forEach((p, i) => {
      const a = mk("article", "card w" + (i + 1));
      a.setAttribute("data-reveal", "");
      const img = document.createElement("img");
      img.loading = "lazy";
      img.src = p.image;
      img.alt = "";
      const art = mk("div", "art");
      art.append(img);
      a.appendChild(art);
      const body = mk("div", "body");
      body.append(
        mk("span", "kind", p.kind),
        mk("h3", null, p.title),
        mk("p", null, p.desc),
      );
      if (p.action) {
        const entry = mk("a", "entry", p.action);
        entry.href = p.id === "nepropal" ? "#music" : p.anchor;
        entry.setAttribute("aria-label", p.action + " · " + p.title);
        body.append(entry);
      } else {
        a.id = p.id;
        body.append(mk("p", null, p.detail));
      }
      a.appendChild(body);
      grid.appendChild(a);
    });

    const tk = c.work.tochka;
    if (tk) {
      $("#tk-title").textContent = tk.title;
      $("#tk-note").textContent = tk.note;
      $("#tk-process").textContent = tk.process || "";
      const row = $("#tk-row");
      row.querySelectorAll("video").forEach((v) => v.pause());
      row.innerHTML = "";
      [...tk.items]
        .sort((a, b) => a.src.localeCompare(b.src))
        .forEach((it, i) => {
          const cell = document.createElement("div");
          cell.className = "tk-cell";
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "tk-item";
          const v = document.createElement("video");
          v.src = it.src;
          v.poster = it.poster;
          v.muted = true;
          v.loop = true;
          v.playsInline = true;
          v.preload = "none";
          v.setAttribute("muted", "");
          const cap = document.createElement("span");
          cap.className = "tk-cap";
          cap.textContent =
            String(i + 1).padStart(2, "0") + (it.label ? " · " + it.label : "");
          const meter = mk("i", "film-progress");
          v.ontimeupdate = () =>
            (meter.style.transform =
              "scaleX(" + (v.currentTime / v.duration || 0) + ")");
          btn.append(v, cap, meter);
          const snd = document.createElement("button");
          snd.type = "button";
          snd.className = "tk-snd";
          cell.append(btn, snd);
          row.appendChild(cell);
        });
    }

    $("#q-label").textContent = c.qualities.label;
    $("#q-title").textContent = c.qualities.title;
    const qg = $("#q-items");
    qg.innerHTML = "";
    c.qualities.items.forEach((it, i) => {
      const item = mk("article", "q-item");
      const title = mk("h3");
      title.append(mk("span", "n", String(i + 1).padStart(2, "0")), it.t);
      const project = mk("a");
      project.href = it.anchor;
      const thumb = mk("img");
      thumb.loading = "lazy";
      thumb.src = it.thumb;
      thumb.alt = "";
      project.append(thumb, it.project);
      item.append(title, mk("p", null, it.desc), project);
      qg.append(item);
    });
    const me = c.socials.items[0];
    $("#socials").href = me.href;
    $("#socials img").src = me.image;
    $("#socials img").alt = me.name;
    $("#socials b").textContent = me.handle;
    $("#socials small").textContent = "Instagram";
    const rz = c.randomizer;
    $("#rz-label").textContent = rz.label;
    $("#rz-title").textContent = rz.title;
    $("#rz-text").textContent = rz.text;
    $("#rz-access").textContent = rz.access;
    $("#rz-screens-title").textContent = rz.screensTitle;

    $("#rz-highlights").replaceChildren(
      ...rz.chips.map((t) => mk("b", null, t)),
    );
    $("#rz-theme-1").textContent = rz.phones[0].theme;
    $("#rz-theme-2").textContent = rz.phones[1].theme;

    $("#rz-season-text").textContent = rz.season.text;
    const rzLinks = $("#rz-links");
    rzLinks.innerHTML = "";
    rz.links.forEach((l) => {
      const a = mk("a", "rz-link rz-link-" + (l.kind || "ghost"));
      a.href = l.href;
      a.target = "_blank";
      a.rel = "noopener";
      a.innerHTML =
        (l.icon ? icon(iconFor(l)) : "") + "<span>" + l.label + "</span>";
      rzLinks.appendChild(a);
    });

    const rzThumbs = $("#rz-thumbs");
    rzThumbs.replaceChildren(
      ...rz.steps.map((step, i) => {
        const screen = rz.screens[step.screen];
        const link = mk("button", "rz-scene");
        link.type = "button";
        link.setAttribute("aria-haspopup", "dialog");
        const img = mk("img");
        img.src = screen.src;
        img.loading = "lazy";
        img.decoding = "async";
        img.alt = screen.cap;
        const copy = mk("span", "scene-copy");
        copy.append(
          mk("small", null, "0" + (i + 1)),
          mk("b", null, step.t),
          mk("span", null, step.d),
        );
        link.append(img, copy);
        link.onclick = () => window.showScreens(rz.screens, step.screen);
        return link;
      }),
    );
    $("#rz-all").textContent = rz.all;
    $("#rz-all").onclick = () => window.showScreens(rz.screens);
    const rzScreen = $("#rz-screen");
    rzScreen.src = rz.phones[0].src;
    rzScreen.alt = rz.phones[0].theme;
    document.querySelector(".rz-phone-xmas img").alt = rz.phones[1].theme;

    const wd = c.wanderer;
    $(".wd-caption").textContent = wd.reelsNote;
    const edu = wd.edu;
    $("#wd-edu-title").textContent = edu.title;
    $("#wd-edu-text").textContent = edu.text;
    const eduBox = $("#wd-edu-videos");
    edu.items.forEach((item, index) => {
      // Keep playback and selection when the visitor changes language.
      let lesson = eduBox.children[index];
      if (!lesson) {
        lesson = mk("article", "lesson");
        const frame = mk("button", "lesson-frame");
        frame.type = "button";
        const video = mk("video");
        video.muted =
          video.defaultMuted =
          video.loop =
          video.playsInline =
            true;
        video.preload = "none";
        video.setAttribute("muted", "");
        video.setAttribute("aria-hidden", "true");
        video.poster = item.src.replace(".mp4", "-start.jpg");
        video.src = item.src;
        frame.append(video);
        const info = mk("div", "lesson-info");
        const number = mk("div", "lesson-number meta");
        const title = mk("h4");
        title.id = "lesson-title-" + index;
        lesson.setAttribute("aria-labelledby", title.id);
        const chapters = mk("div", "chapters");
        const bar = mk("div", "lesson-bar");
        const play = mk("button", "lesson-play");
        play.type = "button";
        play.innerHTML =
          '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path class="play" d="M6 4.7Q6 3.2 7.5 4l13 7.2q1.35.8 0 1.6l-13 7.2Q6 20.8 6 19.3Z"/><path class="pause" d="M5 5h5v14H5zM14 5h5v14h-5z"/></svg>';
        const seek = mk("input", "lesson-scrub");
        seek.type = "range";
        seek.min = "0";
        seek.max = item.duration;
        seek.step = "0.1";
        seek.value = "0";
        bar.append(play, seek, mk("span", "lesson-clock"));
        info.append(number, title, chapters, bar);
        lesson.append(frame, info);
        eduBox.append(lesson);
      }
      $(".lesson-number", lesson).textContent =
        edu.label + " " + String(index + 1).padStart(2, "0");
      $("h4", lesson).textContent = item.cap;
      $(".chapters", lesson).replaceChildren(
        ...item.chapters.map(([at, text]) => {
          const jump = mk("button", "chapter");
          jump.type = "button";
          jump.dataset.at = at;
          jump.append(
            mk("span", null, "0:" + String(at).padStart(2, "0")),
            mk("span", null, text),
          );
          return jump;
        }),
      );
    });

    $("#wd-label").textContent = wd.label;
    $("#wd-title").textContent = wd.title;
    $("#wd-text").textContent = wd.text;
    $("#wd-note").textContent = wd.statsNote;
    $("#wd-period-title").textContent = wd.periodTitle;

    const wdLinkEl = $("#wd-link");
    wdLinkEl.href = wd.links[0].href;
    wdLinkEl.innerHTML =
      icon("instagram") + "<span>" + wd.links[0].label + "</span>";

    const wdFig = $("#wd-figures");
    wdFig.innerHTML = "";
    wd.figures.forEach((s, i) => {
      const d = mk("div", "wd-fig");
      d.style.transitionDelay = i * 90 + "ms";
      d.append(mk("b", null, s.k), mk("span", null, s.v));
      wdFig.appendChild(d);
      setTimeout(() => d.classList.add("on"), 80 + i * 90);
    });

    renderPeriod(wd.period);
    const wdPlayer = $("#wd-player");
    const wdPlay = $("#wd-play");
    const wdCounter = $("#wd-counter");
    let wdIndex = Number(wdPlayer.dataset.index || 0);
    const wdLoad = (i, autoplay) => {
      wdIndex = (i + wd.videos.length) % wd.videos.length;
      const v = wd.videos[wdIndex];
      wdPlayer.dataset.index = wdIndex;
      if (wdPlayer.getAttribute("src") !== v.src) wdPlayer.src = v.src;
      wdPlayer.poster = v.src.replace(".mp4", "-poster.webp");
      wdCounter.textContent =
        String(wdIndex + 1).padStart(2, "0") +
        " / " +
        String(wd.videos.length).padStart(2, "0");
      document
        .querySelectorAll(".wd-thumb")
        .forEach((b, k) => b.classList.toggle("on", k === wdIndex));
      if (autoplay) wdPlayer.play().catch(() => {});
    };
    $("#wd-process-title").textContent = wd.process.title;
    const wdProc = $("#wd-process");
    wdProc.innerHTML = "";
    wd.process.steps.forEach((s) => {
      const li = document.createElement("li");
      li.append(mk("b", null, s.t), mk("span", null, s.d));
      wdProc.appendChild(li);
    });

    const wdThumbs = $("#wd-thumbs");
    wdThumbs.innerHTML = "";
    wd.videos.forEach((v, i) => {
      const b = mk("button", "wd-thumb");
      b.type = "button";
      const im = document.createElement("img");
      im.loading = "lazy";
      im.src = v.src.replace(".mp4", "-poster.webp");
      im.alt = "";
      b.appendChild(im);
      b.setAttribute("aria-label", "Reel " + (i + 1));
      b.onclick = () => wdLoad(i, true);
      wdThumbs.appendChild(b);
    });
    wdLoad(wdIndex, false);
    wdPlay.onclick = () => {
      if (wdPlayer.paused) {
        wdPlayer.play().catch(() => {});
      } else wdPlayer.pause();
    };
    wdPlayer.onplay = () => {
      wdPlay.setAttribute("aria-label", lang === "ru" ? "Пауза" : "Pause");
      wdPlay.textContent = "❚❚";
    };
    wdPlayer.onpause = () => {
      wdPlay.setAttribute(
        "aria-label",
        lang === "ru" ? "Смотреть видео" : "Play video",
      );
      wdPlay.textContent = "▶";
    };

    $("#contact-label").textContent = c.contact.label;
    $("#contact-title").textContent = c.contact.title;
    $("#contact-accent").textContent = c.contact.accent;
    $("#contact-note").textContent = c.contact.note;
    const direct = $("#direct");
    direct.innerHTML = "";
    c.contact.direct.forEach((d) => {
      const a = mk("a");
      a.className = "chat-" + d.icon;
      a.innerHTML = icon(iconFor(d));
      a.append(mk("span", null, d.label));
      a.href = d.href;
      a.target = "_blank";
      a.rel = "noopener";
      direct.appendChild(a);
    });
    const groups = $("#groups");
    groups.innerHTML = "";
    c.contact.groups.forEach((g) => {
      const box = mk("details", "group");
      box.appendChild(mk("summary", null, g.title));
      g.links.forEach((l) => {
        const a = mk("a");
        a.href = l.href;
        a.target = "_blank";
        a.rel = "noopener";
        a.innerHTML = icon(iconFor(l)) + "<span>" + l.label + "</span>";
        a.setAttribute("aria-label", g.title + " · " + l.label);
        box.appendChild(a);
      });
      if (g.note) box.appendChild(mk("p", "note", g.note));
      groups.appendChild(box);
    });

    $("#foot-left").textContent = c.footer.left;
    $("#foot-right").textContent = c.footer.right;
    document.title =
      lang === "ru"
        ? "Михаил Рыжков — AI-креатор"
        : c.site.name + " — AI creator";
    document.querySelector('meta[name="description"]').content = c.hero.lead;
  }

  async function setLang(l, persist = true) {
    const current =
      persist && scrollY > innerHeight * 0.65
        ? [...document.querySelectorAll("main>section")].find(
            (el) => el.getBoundingClientRect().bottom > innerHeight * 0.25,
          )
        : null;
    const relative = current
      ? (scrollY - current.offsetTop) / current.offsetHeight
      : 0;
    lang = l;
    if (persist)
      try {
        localStorage.setItem("pf-lang", l);
      } catch {}
    $("#lang-en").setAttribute("aria-pressed", String(l === "en"));
    $("#lang-ru").setAttribute("aria-pressed", String(l === "ru"));
    if (persist && params.has("lang") && location.protocol !== "file:") {
      const url = new URL(location.href);
      url.searchParams.set("lang", l);
      history.replaceState(null, "", url);
    }
    const data = await load(l).catch(() => window.portfolio[l]);
    if (lang !== l) return;
    render(data);
    window.dispatchEvent(new CustomEvent("portfolio:render", { detail: data }));
    if (current)
      window.scrollTo({
        top: current.offsetTop + current.offsetHeight * relative,
        behavior: "instant",
      });
    if (!window.__siteReady) {
      window.__siteReady = true;
      requestAnimationFrame(() =>
        window.dispatchEvent(new Event("site:ready")),
      );
    }
  }
  $("#lang-en").onclick = () => setLang("en");
  $("#lang-ru").onclick = () => setLang("ru");

  const hdr = $("#hdr");
  addEventListener("scroll", () => hdr.classList.toggle("on", scrollY > 24), {
    passive: true,
  });
  const burger = $("#burger"),
    nav = $("#nav");
  function setMenu(open) {
    burger.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("open", open);
    if (open) {
      nav.scrollTop = 0;
      nav.querySelector("a").focus({ preventScroll: true });
    }
  }
  burger.onclick = () => setMenu(!nav.classList.contains("open"));
  nav.addEventListener("click", (e) => {
    const link = e.target.closest("a");
    if (!link) return;
    setMenu(false);
    const dest = $(link.hash);
    if (dest) {
      dest.tabIndex = -1;
      dest.focus({ preventScroll: true });
    }
  });
  document.addEventListener("focusin", (e) => {
    if (nav.classList.contains("open") && !e.target.closest("#nav,#burger"))
      setMenu(false);
  });
  nav.addEventListener("keydown", (e) => {
    if (
      !["Tab", "ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(
        e.key,
      )
    )
      return;
    const step =
      e.key === "Tab"
        ? e.shiftKey
          ? -1
          : 1
        : { ArrowDown: 1, ArrowUp: -1, ArrowLeft: -1, ArrowRight: 1 }[e.key];
    const links = Array.from(nav.querySelectorAll("a,button"));
    const link = links[links.indexOf(e.target) + step];
    if (link) {
      e.preventDefault();
      link.focus({ preventScroll: true });
      link.scrollIntoView({ block: "nearest", behavior: "instant" });
    } else if (e.key === "Tab" && e.shiftKey) {
      e.preventDefault();
      setMenu(false);
      burger.focus({ preventScroll: true });
    }
  });
  setLang(lang, false);
})();
