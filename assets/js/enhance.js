(() => {
  const $ = (s) => document.querySelector(s),
    all = (s) => Array.from(document.querySelectorAll(s));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const t = (ru, en) => (document.documentElement.lang === "ru" ? ru : en);
  const label = (el, str) => el.setAttribute("aria-label", str);
  const two = (n) => String(n).padStart(2, "0");
  const move = (el, frames, duration = 700, delay = 0) => {
    if (!reduced.matches && el?.animate)
      el.animate(frames, {
        duration,
        delay,
        fill: "backwards",
        easing: "cubic-bezier(.16,.78,.2,1)",
      });
  };
  const canvas = $(".frame canvas"),
    poster = $("#hero-img");
  let form = 2,
    scene;
  function select(step) {
    form = (form + step + 3) % 3;
    if (scene) scene.change(form);
    else {
      poster.src = "assets/img/form" + form + ".webp";
      move(poster, [{ opacity: 0.3, transform: "scale(.84)" }, {}]);
    }
    $("#shape-n").textContent = two(((form + 1) % 3) + 1);
  }
  $("#prev-shape").onclick = () => select(-1);
  $("#next-shape").onclick = () => select(1);
  canvas.onkeydown = (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      scene?.rotate(e.key === "ArrowRight" ? 0.6 : -0.6);
    }
    if (e.key === "Enter") select(1);
  };
  function fallback() {
    scene = null;
    canvas.hidden = true;
    poster.src = "assets/img/form" + form + ".webp";
    poster.hidden = false;
  }
  window.addEventListener(
    "sceneReady",
    () => {
      try {
        if (
          !canvas.getContext("webgl2", {
            alpha: true,
            antialias: true,
            powerPreference: "low-power",
          })
        )
          throw Error("WebGL2 unavailable");
        scene = window.mountSculpture(canvas, form, () => {
          if (!analyser || ambient.paused) return 0;
          analyser.getByteFrequencyData(frequencies);
          return Math.max(0, frequencies[1] / 180 - 0.38);
        });
        canvas.addEventListener("webglcontextlost", fallback);
        poster.hidden = true;
      } catch {
        fallback();
      }
      window.dispatchEvent(new Event("shape:ready"));
    },
    { once: true },
  );
  window.addEventListener(
    "load",
    () => {
      if (!scene && !canvas.hidden) {
        fallback();
        window.dispatchEvent(new Event("shape:ready"));
      }
    },
    { once: true },
  );
  const fx = $("#fx"),
    ambient = $("#ambient"),
    audio = $("#np-audio"),
    dock = $("#dock"),
    seek = $("#seek");
  let enabled = false,
    context,
    gain,
    analyser,
    frequencies,
    mutedByMedia = false,
    clickClip;
  function prepare() {
    if (ambient.hasAttribute("src")) return;
    ambient.src = "assets/audio/monume.mp3";
    ambient.volume = 0.2;
    if (location.protocol !== "file:" && window.AudioContext) {
      try {
        context = new AudioContext();
        gain = context.createGain();
        gain.gain.value = 0.18;
        analyser = context.createAnalyser();
        analyser.fftSize = 256;
        frequencies = new Uint8Array(analyser.frequencyBinCount);
        context
          .createMediaElementSource(ambient)
          .connect(analyser)
          .connect(gain)
          .connect(context.destination);
        ambient.volume = 1;
        const audioContext = context;
        fetch("assets/audio/click.mp3")
          .then((res) => res.arrayBuffer())
          .then((bytes) => audioContext.decodeAudioData(bytes))
          .then((buffer) => {
            clickClip = buffer;
          })
          .catch(() => {});
      } catch {
        context = null;
      }
    }
    if (!context) clickClip = new Audio("assets/audio/click.mp3");
  }
  function clickSound() {
    if (!enabled || !clickClip || document.hidden || mutedByMedia) return;
    if (context) {
      const voice = context.createBufferSource(),
        bus = context.createGain();
      voice.buffer = clickClip;
      bus.gain.value = 0.34;
      voice.connect(bus).connect(context.destination);
      voice.start();
    } else {
      clickClip.volume = 0.34;
      clickClip.currentTime = 0;
      clickClip.play().catch(() => {});
    }
  }
  function mix() {
    mutedByMedia =
      !audio.paused || all("video").some((v) => !v.paused && !v.muted);
    if (!enabled || mutedByMedia || document.hidden) {
      ambient.pause();
      return;
    }
    if (ambient.paused)
      ambient.play().catch((err) => {
        if (err.name !== "AbortError") {
          enabled = false;
          fx.setAttribute("aria-pressed", "false");
        }
      });
  }
  // An invitation on the first screen, never a gate or autoplay trigger.
  const invite = $("#sound-invite");
  try {
    invite.hidden = sessionStorage.getItem("mono:skipInvite") === "yes";
  } catch {
    invite.hidden = false;
  }
  function closeInvite() {
    if (invite.hidden || invite.inert) return;
    if (
      invite.contains(document.activeElement) &&
      document.activeElement.matches(":focus-visible")
    ) {
      $("#hero-highlights a").focus({ preventScroll: true });
    }
    invite.inert = true;
    if (reduced.matches || invite.getBoundingClientRect().bottom <= 0) {
      const wasAbove = invite.getBoundingClientRect().bottom <= 0;
      const top = scrollY - invite.offsetHeight;
      invite.hidden = true;
      if (wasAbove) scrollTo({ top, behavior: "instant" });
      return;
    }
    invite.animate(
      [
        { height: invite.offsetHeight + "px", opacity: 1 },
        { height: "0px", opacity: 0 },
      ],
      { duration: 320, easing: "cubic-bezier(.25,.75,.22,1)" },
    ).onfinish = () => {
      invite.hidden = true;
    };
  }
  function dismissInvite() {
    try {
      sessionStorage.setItem("mono:skipInvite", "yes");
    } catch {}
    closeInvite();
  }
  $("#invite-dismiss").onclick = dismissInvite;
  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      !invite.hidden &&
      !gallery.open &&
      !$("#nav").classList.contains("open") &&
      invite.getBoundingClientRect().bottom > 0
    )
      dismissInvite();
  });
  $("#invite-on").onclick = () => {
    if (!enabled) fx.click();
  };
  fx.onclick = () => {
    enabled = !enabled;
    fx.setAttribute("aria-pressed", String(enabled));
    if (enabled) {
      closeInvite();
      prepare();
      context?.resume().catch(() => {});
    }
    mix();
  };
  document.addEventListener(
    "click",
    (e) => {
      if (
        e.isTrusted &&
        !e.target.closest(".buddy,.frames") &&
        e.target.closest("button,a,[role=button],#groups summary")
      )
        clickSound();
    },
    true,
  );
  document.addEventListener("visibilitychange", mix);
  for (const name of ["play", "pause", "volumechange", "ended"]) {
    document.addEventListener(
      name,
      (e) => {
        const v = e.target;
        if (v === audio && !audio.paused)
          all("video").forEach((m) => {
            if (!m.muted) m.pause();
          });
        else if (v instanceof HTMLVideoElement) {
          if (!v.paused && !v.muted) audio.pause();
          if (v.id === "wd-player")
            label(
              $("#wd-play"),
              v.paused ? t("Смотреть", "Play") : t("Пауза", "Pause"),
            );
        } else if (v !== audio) return;
        mix();
      },
      true,
    );
  }

  // Only the nepropal player and its floating controls share audio.
  let used = false,
    inPlayer = false;
  const updateDock = () => {
    dock.hidden = inPlayer || !used;
  };
  new IntersectionObserver(
    ([entry]) => {
      inPlayer = entry.isIntersecting;
      updateDock();
    },
    { rootMargin: "-80px 0px 0px 0px" },
  ).observe($(".np-player-top"));
  function mirror() {
    const play = audio.paused ? t("Слушать", "Play") : t("Пауза", "Pause");
    label($("#np-play"), play);
    for (const button of all("#dock [data-key]")) {
      const target = $("#np-" + button.dataset.key);
      button.innerHTML = target.innerHTML;
      label(button, target.getAttribute("aria-label"));
      button.onclick = () => target.click();
    }
    all(".peak").forEach((el, i) => {
      const active = +audio.dataset.index === i && !audio.paused;
      el.classList.toggle("on", active);
      el.querySelector(".listen").innerHTML = active
        ? $("#np-play").innerHTML
        : '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>';
      label(
        el.querySelector(".listen"),
        (active ? play : t("Слушать", "Play")) +
          " · " +
          el.querySelector(".nm").textContent,
      );
    });
    updateDock();
  }
  audio.addEventListener("play", () => {
    used = true;
    requestAnimationFrame(mirror);
  });
  audio.addEventListener("pause", () => requestAnimationFrame(mirror));
  audio.addEventListener("timeupdate", () =>
    seek.style.setProperty("--played", seek.value / 10 + "%"),
  );
  seek.oninput = () => {
    if (audio.duration)
      audio.currentTime = (audio.duration * seek.value) / 1000;
  };
  $("#np-progress").onkeydown = (e) => {
    if (
      !["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key) ||
      !audio.duration
    )
      return;
    e.preventDefault();
    audio.currentTime =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? audio.duration
          : Math.max(
              0,
              Math.min(
                audio.duration,
                audio.currentTime + (e.key === "ArrowRight" ? 5 : -5),
              ),
            );
  };
  $("#rejoin").onclick = () => {
    $(".np-modes button").click();
    $(".np-player").scrollIntoView({ block: "center" });
  };
  $("#stop").onclick = () => {
    audio.pause();
    used = false;
    updateDock();
  };

  const gallery = $("#gallery"),
    media = $("#media");
  let collection = [],
    position = 0,
    onChange;
  function present(offset) {
    position = (position + offset + collection.length) % collection.length;
    onChange?.(position);
    const film = collection[position];
    const { cap, seconds } = film;
    const tall =
      film.portrait &&
      matchMedia("(max-width:820px) and (orientation:portrait)").matches;
    const src = tall ? film.portrait : film.src;
    const single = collection.length === 1;
    $("#earlier").hidden = $("#later").hidden = single;
    gallery.classList.toggle("show-film", !!seconds);
    gallery.classList.toggle("wide-film", !!film.portrait && !tall);
    gallery.classList.toggle("tall-film", !!tall);
    const video = /\.mp4$/.test(src);
    const el = document.createElement(video ? "video" : "img");
    if (video) {
      el.playsInline = true;
      el.controls = true;
      el.loop = !seconds;
      el.muted =
        !!film.silent || (!!seconds && !film.portrait && previewsMuted);
      if (seconds) el.poster = src.replace(".mp4", "-poster.webp");
      label(el, cap || t("Видео", "Video") + " " + (position + 1));
    } else el.alt = cap;
    el.src = src;
    media.querySelector("video")?.pause();
    media.replaceChildren(el);
    $(".browse span").textContent = single
      ? cap
      : two(position + 1) +
        " / " +
        two(collection.length) +
        (cap && !seconds ? " · " + cap : "");
    if (video) {
      for (const other of all("video")) {
        if (!el.muted && other !== el && !other.muted) other.pause();
      }
      el.play().catch(() => {});
    }
    move(
      el,
      [
        {
          opacity: 0.25,
          transform: "translateX(" + 20 * offset + "px) scale(.96)",
        },
        {},
      ],
      380,
    );
  }
  // Only the overlay adds a history entry. Changing slides stays in that entry.
  let viewerEntry, returnPoint;
  addEventListener("popstate", (e) => {
    if (
      viewerEntry &&
      e.state?.portfolioViewer === viewerEntry &&
      !gallery.open
    ) {
      returnPoint = { top: scrollY, href: location.href };
      gallery.showModal();
      present(0);
      return;
    }
    if (!returnPoint) return;
    const { top, href } = returnPoint;
    returnPoint = null;
    if (gallery.open) gallery.close();
    // WebKit may scroll to an earlier fragment when traversing the same URL.
    // Keep history traversal instant until the fragment has been processed.
    const root = document.documentElement;
    root.classList.add("viewer-return");
    function restore() {
      if (
        !gallery.open &&
        location.href === href &&
        Math.abs(scrollY - top) > 1
      )
        window.scrollTo({ top, behavior: "instant" });
    }
    restore();
    requestAnimationFrame(() => {
      restore();
      requestAnimationFrame(() => {
        restore();
        root.classList.remove("viewer-return");
      });
    });
  });
  window.showScreens = (items, i = 0, select) => {
    stopPreview();
    stopClips();
    onChange = select;
    collection = items;
    position = i;
    if (!gallery.open) {
      try {
        viewerEntry = Date.now();
        history.pushState({ portfolioViewer: viewerEntry }, "");
        returnPoint = { top: scrollY, href: location.href };
      } catch {
        viewerEntry = null;
        returnPoint = null;
      }
      gallery.showModal();
    }
    present(0);
  };
  $("#earlier").onclick = () => present(-1);
  $("#later").onclick = () => present(1);
  $("#exit").onclick = () => gallery.close();
  gallery.onkeydown = (e) => {
    if (e.target.tagName === "VIDEO" || collection.length < 2) return;
    if (e.key === "ArrowLeft") present(-1);
    if (e.key === "ArrowRight") present(1);
  };
  gallery.onclick = (e) => {
    if ([gallery, media].includes(e.target)) gallery.close();
  };
  let swipe;
  media.addEventListener(
    "touchstart",
    (e) => {
      swipe = null;
      if (e.touches.length !== 1 || collection.length < 2) return;
      const touch = e.touches[0];
      // Leave both native video control strips available for scrubbing.
      if (e.target.tagName === "VIDEO") {
        const rect = e.target.getBoundingClientRect();
        if (touch.clientY < rect.top + 64 || touch.clientY > rect.bottom - 80)
          return;
      } else if (e.target.tagName !== "IMG") return;
      swipe = touch;
    },
    { passive: true },
  );
  media.addEventListener(
    "touchend",
    (e) => {
      if (!swipe || e.touches.length) return;
      const dx = e.changedTouches[0].clientX - swipe.clientX;
      const dy = e.changedTouches[0].clientY - swipe.clientY;
      swipe = null;
      if (Math.abs(dx) > Math.max(42, Math.abs(dy) * 1.5))
        present(dx < 0 ? 1 : -1);
    },
    { passive: true },
  );
  gallery.onclose = () => {
    if (gallery.open) return;
    if (returnPoint && history.state?.portfolioViewer === viewerEntry) {
      document.documentElement.classList.add("viewer-return");
      history.back();
    }
    media.querySelector("video")?.pause();
    media.replaceChildren();
    mix();
  };
  function bindOpen(el, fn, title) {
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    label(el, title);
    el.onclick = fn;
    el.onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        el.click();
      }
    };
  }
  $("#projects").onclick = (e) => {
    if (!e.target.closest("a,button"))
      e.target.closest(".card")?.querySelector(".entry")?.click();
  };
  const nav = $("#nav");
  function close() {
    if (nav.classList.contains("open")) $("#burger").click();
  }
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#nav,#burger")) close();
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      close();
      $("#burger").focus({ preventScroll: true });
    }
  });
  const sections = all("main>section");
  const clearAreas = all(
    "#next-shape, #wd-edu-videos, #game-steps, #game-film, .film-strip, #film-choices, .film-audio, #projects, .jump-links, .rz-gallery, .groups, #np-videos, #np-peaks, #mood-tools, .tk-row, .rz-devices, .np-foot, .wd-profile, .wd-thumbs, #socials, .np-dash, #q-items, #skills-groups, #practice-items, #mood-grid, .frames",
  );
  const prog = $(".prog"),
    buddy = $(".buddy"),
    sprite = $(".buddy svg"),
    note = $("#buddy-note"),
    gaze = $(".gaze");
  const lines = {
    hero: [
      "Привет! Я Пиксель. Покажу, что сделал Миша.",
      "Hi, I’m Pixel. Let me show you Misha’s work.",
    ],
    about: [
      "Я Пиксель. Миша за кадром.",
      "I’m Pixel. Misha’s behind the camera.",
    ],
    practice: ["Монтируем в четыре лапы.", "All four paws on the edit."],
    skills: [
      "Сам нашёл клавишу Delete.",
      "I found the Delete key all by myself.",
    ],
    mood: ["Залипнем здесь ненадолго?", "Let’s linger here a little?"],
    work: ["У меня тут есть любимчики", "I have a few favourites here."],
    nepropal: [
      "Я тут мурчу на бэк-вокале.",
      "That’s me purring on backing vocals.",
    ],
    showcase: [
      "А кота в мультфильмах заметили?",
      "Did you spot the cat in the cartoons?",
    ],
    wanderer: ["Тсс… я слежу за птицами.", "Shh… I’m watching the birds."],
    randomizer: ["А меня на свидание возьмёшь?", "Can I come on the date too?"],
    qualities: [
      "Моя суперсила — сидеть смирно",
      "My superpower is sitting still.",
    ],
    contact: ["Ну что, напишем Мише?", "Shall we say hi to Misha?"],
  };
  let idleTimer,
    hintTimer,
    tilt,
    lastY = 0,
    lastWake = 0;
  function wake(force = false) {
    if (reduced.matches) return;
    const now = performance.now();
    if (!force && now - lastWake < 900) return;
    lastWake = now;
    buddy.classList.remove("asleep");
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      if (!reduced.matches && !note.textContent) buddy.classList.add("asleep");
    }, 22000);
  }
  // Greet once per tab. Keep the regular section hints available on demand.
  const hello = $("#pixel-hello");
  let helloTimer;
  function endHello() {
    if (!helloTimer) return;
    clearTimeout(helloTimer);
    helloTimer = null;
    prog.classList.remove("greeting");
  }
  function greet() {
    if (
      scrollY > 1 ||
      active !== 0 ||
      document.hidden ||
      note.textContent ||
      nav.classList.contains("open") ||
      gallery.open
    )
      return;
    try {
      if (sessionStorage.getItem("mono:hello")) return;
      sessionStorage.setItem("mono:hello", "yes");
    } catch {}
    hello.textContent = smallScreen.matches
      ? t("Привет!", "Hi!")
      : t("Привет, я Пиксель!", "Hi, I’m Pixel!");
    if (!smallScreen.matches) {
      // On short screens the shape controls share Pixel's baseline.
      const controls = $(".stage .switch").getBoundingClientRect();
      const card = $(".stage .card").getBoundingClientRect();
      const top = Math.min(controls.top, card.top);
      const bottom = prog.getBoundingClientRect().bottom;
      if (
        controls.bottom > bottom - hello.offsetHeight - 10 &&
        top < bottom + 8
      )
        hello.style.bottom = bottom - top + 12 + "px";
    }
    prog.classList.add("greeting");
    helloTimer = setTimeout(endHello, 2600);
  }
  function quiet() {
    endHello();
    clearTimeout(hintTimer);
    buddy.setAttribute("aria-expanded", "false");
    note.textContent = "";
  }
  function speak() {
    endHello();
    const pair = lines[sections[active]?.id];
    if (!pair) return;
    wake(true);
    note.textContent = t(...pair);
    buddy.setAttribute("aria-expanded", "true");
    clearTimeout(hintTimer);
    hintTimer = setTimeout(quiet, 4500);
  }
  buddy.onpointerenter = (e) => {
    if (e.pointerType === "mouse") speak();
  };
  buddy.onpointerleave = (e) => {
    if (e.pointerType === "mouse") quiet();
  };
  buddy.onfocus = () => {
    if (buddy.matches(":focus-visible")) speak();
  };
  buddy.onblur = quiet;
  buddy.onclick = () => {
    speak();
    move(
      sprite,
      [
        { transform: "translateY(0)" },
        {
          transform: smallScreen.matches
            ? "translateY(-6px) rotate(-6deg)"
            : "translateY(-15px) rotate(-8deg)",
          offset: 0.42,
        },
        { transform: "translateY(0)" },
      ],
      480,
    );
  };
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") quiet();
    wake();
  });
  addEventListener("pointerdown", (e) => {
    if (!buddy.contains(e.target)) quiet();
    wake();
  });
  addEventListener("pointermove", (e) => {
    if (reduced.matches || e.pointerType !== "mouse") return;
    wake();
    const x = e.clientX - (smallScreen.matches ? 72 : innerWidth - 60),
      y = e.clientY - (smallScreen.matches ? 32 : innerHeight - 77);
    const d = Math.max(120, Math.hypot(x, y));
    gaze.style.transform =
      "translate(" + (x * 2.7) / d + "px," + (y * 2.3) / d + "px)";
  });
  // Keep the cat visible. Where a tile runs underneath, only the part of
  // the button in the outer margin should receive pointer events.
  function positionBuddy() {
    if (smallScreen.matches) {
      prog.classList.remove("over-controls");
      prog.style.removeProperty("--pass-through");
      return;
    }
    const badge = prog.getBoundingClientRect();
    let overlap = 0;
    for (const area of clearAreas) {
      const rect = area.getBoundingClientRect();
      if (
        rect.height &&
        rect.left < badge.right &&
        rect.top < badge.bottom &&
        rect.bottom > badge.top - 52
      )
        overlap = Math.max(overlap, rect.right - badge.left);
    }
    prog.classList.toggle("over-controls", overlap > 0);
    prog.style.setProperty("--pass-through", Math.ceil(overlap) + "px");
  }
  function sectionBuddy(index) {
    const n = two(index),
      total = two(sections.length - 1);
    buddy.querySelector("b").textContent = n;
    buddy.querySelector("span").textContent = "/ " + total;
    const sectionName = index
      ? sections[index]
          .querySelector(".meta")
          ?.textContent?.split("—")
          .pop()
          .trim()
      : t("Начало", "Home");
    label(
      buddy,
      (sectionName ? sectionName + " · " : "") +
        t(
          "Кот Пиксель · раздел " + n + " из " + total + ". Показать реплику",
          "Pixel the cat · section " + n + " of " + total + ". Show message",
        ),
    );
    if (note.textContent) speak();
  }
  // Keep Pixel beside the logo, even when the mini-player joins the header.
  const smallScreen = matchMedia("(max-width:820px)");
  const dockSlot = document.createComment("player");
  dock.before(dockSlot);
  function pinMobileUI() {
    endHello();
    if (smallScreen.matches) $(".hdr .lang").before(prog, dock);
    else dockSlot.after(dock, prog);
  }
  pinMobileUI();
  wake(true);
  smallScreen.addEventListener("change", pinMobileUI);
  reduced.addEventListener("change", () => {
    if (reduced.matches) {
      tilt?.cancel();
    }
  });
  let frame = 0,
    active = -1;
  // Opening a group or changing a playlist can move content without a scroll.
  const buddyLayout = new ResizeObserver(() => {
    positionBuddy();
  });
  for (const element of [...sections, ...clearAreas, dock])
    buddyLayout.observe(element);
  function scroll() {
    frame = 0;
    const y = window.scrollY;
    if (helloTimer && y !== lastY) endHello();
    const index =
      y + innerHeight >= document.documentElement.scrollHeight - 2
        ? sections.length - 1
        : sections.reduce(
            (active, el, i) =>
              el.getBoundingClientRect().top <= innerHeight * 0.42 ? i : active,
            0,
          );
    positionBuddy();
    if (index !== active) {
      active = index;
      sectionBuddy(index);
      const current = sections[index].id;
      const isProject = [
        "nepropal",
        "showcase",
        "wanderer",
        "randomizer",
      ].includes(current);
      for (const link of all(".quick a"))
        link.classList.toggle(
          "active",
          link.hash === "#" + (isProject ? "work" : current),
        );
    }
    const current = sections[index].id;
    let marker = current;
    if (current === "showcase") {
      marker = "tochka";
      for (const id of ["shorts", "fossil-loop"]) {
        if ($("#" + id).getBoundingClientRect().top <= innerHeight * 0.42)
          marker = id;
      }
    }
    if (nav.dataset.current !== marker) {
      nav.dataset.current = marker;
      for (const link of all("#nav a")) {
        link.classList.toggle("active", link.hash === "#" + marker);
        if (link.hash === "#" + marker)
          link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
    }
    if (y !== lastY && !reduced.matches) {
      wake();
      if (!tilt || tilt.playState === "finished") {
        tilt = $(".pet-head").animate(
          [
            { rotate: "0deg" },
            { rotate: y > lastY ? "6deg" : "-6deg" },
            { rotate: "0deg" },
          ],
          { duration: 430, easing: "ease-in-out" },
        );
      }
    }
    lastY = y;
    $("#hdr").style.setProperty(
      "--read",
      Math.min(
        1,
        Math.max(0, y / (document.documentElement.scrollHeight - innerHeight)),
      ),
    );
    scene?.progress(Math.max(0, Math.min(1, y / innerHeight)));
  }
  addEventListener(
    "scroll",
    () => {
      if (!frame) frame = requestAnimationFrame(scroll);
    },
    { passive: true },
  );
  addEventListener("resize", () => {
    if (prog.classList.contains("greeting")) endHello();
    close();
    scroll();
  });
  // Keep the tilted frames and their shadows intact throughout the entrance.
  const entrances = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entrances.unobserve(entry.target);
        entry.target.classList.remove("await-entry");
      }
    },
    { rootMargin: "0px 0px 32px 0px" },
  );
  for (const row of all(".tk-row")) {
    if (
      !reduced.matches &&
      row.getBoundingClientRect().top > innerHeight + 32
    ) {
      row.classList.add("await-entry");
      entrances.observe(row);
    }
  }
  // Each lesson has a single, uncropped player. The timecodes and scrubber
  // follow the video clock even when the frame is paused.
  const lessonObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const lesson = entry.target;
        lesson.classList.toggle("in-view", entry.intersectionRatio >= 0.18);
        syncLesson(lesson);
      }
    },
    { threshold: 0.18 },
  );
  let selectedLesson = 0;
  function selectLesson(lesson) {
    const lessons = all(".lesson");
    selectedLesson = lessons.indexOf(lesson);
    for (const other of lessons)
      if (other !== lesson) other.querySelector("video").pause();
  }
  function syncLesson(lesson) {
    const v = lesson.querySelector("video");
    if (
      all(".lesson")[selectedLesson] === lesson &&
      lesson.classList.contains("in-view") &&
      !document.hidden &&
      !gallery.open &&
      !lesson.classList.contains("held") &&
      !reduced.matches
    ) {
      v.play().catch(() => {});
    } else v.pause();
  }
  function syncLessons() {
    all(".lesson").forEach(syncLesson);
  }
  new MutationObserver(syncLessons).observe(gallery, {
    attributes: true,
    attributeFilter: ["open"],
  });
  document.addEventListener("visibilitychange", syncLessons);
  addEventListener("pageshow", syncLessons);
  reduced.addEventListener("change", syncLessons);
  function localizeLessons() {
    for (const lesson of all(".lesson")) {
      const v = lesson.querySelector("video");
      const title = lesson.querySelector("h4").textContent;
      const frame = lesson.querySelector(".lesson-frame");
      const play = lesson.querySelector(".lesson-play");
      const seek = lesson.querySelector(".lesson-scrub");
      const clock = lesson.querySelector(".lesson-clock");
      const chapters = [...lesson.querySelectorAll(".chapter")];
      let activeChapter;
      function tick() {
        if (v.duration) seek.max = v.duration;
        const current = v.currentTime;
        const duration = Number(seek.max);
        const stamp =
          "0:" + two(Math.floor(current)) + " / 0:" + two(Math.round(duration));
        seek.value = current;
        seek.style.setProperty("--played", (100 * current) / duration + "%");
        if (stamp !== clock.textContent) {
          seek.setAttribute("aria-valuetext", stamp);
          clock.textContent = stamp;
        }
        const next = chapters.find(
          (_, i) =>
            !chapters[i + 1] || current < Number(chapters[i + 1].dataset.at),
        );
        if (activeChapter !== next) {
          activeChapter?.removeAttribute("aria-current");
          next.setAttribute("aria-current", "true");
          activeChapter = next;
        }
      }
      function showControl() {
        lesson.classList.toggle("playing", !v.paused);
        const action = v.paused ? t("Смотреть", "Play") : t("Пауза", "Pause");
        for (const btn of [frame, play]) label(btn, action + " · " + title);
      }
      function start() {
        selectLesson(lesson);
        lesson.classList.remove("held");
        v.play().catch(showControl);
      }
      frame.onclick = play.onclick = () => {
        if (v.paused) start();
        else {
          lesson.classList.add("held");
          v.pause();
        }
      };
      for (const chapter of chapters) {
        chapter.onclick = () => {
          v.currentTime = Number(chapter.dataset.at);
          start();
        };
      }
      label(seek, t("Перемотка", "Seek") + " · " + title);
      seek.oninput = () => {
        selectLesson(lesson);
        v.currentTime = seek.valueAsNumber;
      };
      v.onplay = v.onpause = showControl;
      v.ontimeupdate = v.onloadedmetadata = tick;
      tick();
      showControl();
      lessonObserver.observe(lesson);
    }
  }

  let observer, videoObserver;
  function stopClips() {
    stopBank();
    for (const clip of all("#np-videos video")) clip.pause();
  }
  window.addEventListener("blur", stopClips);
  document.addEventListener("visibilitychange", stopClips);
  function observe() {
    observer?.disconnect();
    videoObserver?.disconnect();
    videoObserver = new IntersectionObserver(
      (entries) => {
        for (const { target: v, isIntersecting } of entries) {
          if (!isIntersecting) {
            v.pause();
            if (bankOwner === v) stopBank();
          } else if (!v.closest(".tk-cell") && !reduced.matches)
            v.play().catch(() => {});
        }
      },
      { threshold: 0.12 },
    );
    localizeLessons();
    all("main video")
      .filter((v) => !v.closest(".lesson,.film-slot,#np-videos"))
      .forEach((v) => videoObserver.observe(v));
    if (reduced.matches) return;
    observer = new IntersectionObserver(
      (entries) => {
        let stagger = 0;
        for (const { target: el, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(el);
          if (el.matches(".head h2,.contact h2,.wd-mag h2,.rz-copy h2")) {
            move(
              el,
              [
                {
                  opacity: 0.1,
                  clipPath: "inset(0 0 92% 0)",
                  transform: "translateY(25px)",
                },
                { opacity: 1, clipPath: "inset(-10%)", transform: "none" },
              ],
              780,
            );
          } else if (el.matches(".shot,.np-photo")) {
            move(
              el,
              [
                {
                  clipPath: "inset(8% 10% round 40px)",
                  transform: "translateY(24px) scale(.97)",
                },
                { clipPath: "inset(0% 0% round 18px)", transform: "none" },
              ],
              920,
            );
          } else {
            move(
              el,
              [
                {
                  opacity: 0.25,
                  transform:
                    "perspective(900px) translateY(36px) rotateX(-5deg)",
                },
                { opacity: 1, transform: "none" },
              ],
              720,
              Math.min(5, stagger++) * 50,
            );
          }
        }
      },
      { rootMargin: "0px 0px -2% 0px" },
    );
    all(
      ".head h2,.head .n,.contact h2,.wd-mag h2,.rz-copy h2,.about-grid>*,.facts,.pitem,.sgroup,.q-item,.work .card,.np-photo,.peak,.np-videos-row,.wd-device-wrap,.wd-profile,.rz-device-col,.group",
    ).forEach((el) => observer.observe(el));
  }
  // The frames stay mounted across language changes. The two outer slots
  // sit past the crop, so a wrap never has to fly across the visible strip.
  const frames = $(".frames");
  const stills = all(".still");
  const toggle = $(".frame-auto");
  const half = Math.floor(stills.length / 2);
  let frameIndex = half,
    paused = reduced.matches,
    visible = false,
    timer,
    startPoint;
  function scheduleFrames() {
    clearTimeout(timer);
    if (!paused && visible && !document.hidden && !startPoint)
      timer = setTimeout(() => stepFrames(1), 4600);
  }
  function displayFrame() {
    stills.forEach((still, i) => {
      const offset =
        ((i - frameIndex + half + stills.length) % stills.length) - half;
      // Skip the transition when an offscreen frame wraps to the other edge.
      still.classList.toggle(
        "rewind",
        Math.abs(Number(still.dataset.pos) - offset) > half,
      );
      still.dataset.pos = offset;
      still.setAttribute("aria-hidden", String(offset !== 0));
    });
    scheduleFrames();
  }
  function stepFrames(direction) {
    frameIndex = (frameIndex + direction + stills.length) % stills.length;
    displayFrame();
  }
  function setPaused(value) {
    paused = value;
    toggle.classList.toggle("paused", paused);
    label(
      toggle,
      paused
        ? t("Включить смену кадров", "Start slideshow")
        : t("Приостановить смену кадров", "Pause slideshow"),
    );
    $(".stills").setAttribute("aria-live", paused ? "polite" : "off");
    scheduleFrames();
  }
  function localizeFrames(items) {
    label($(".frame-prev"), t("Предыдущий кадр", "Previous frame"));
    label($(".frame-next"), t("Следующий кадр", "Next frame"));
    frames.setAttribute("aria-roledescription", t("Карусель", "Carousel"));
    for (const el of stills) {
      const img = el.firstElementChild;
      img.alt =
        items.find((item) => item.grid === img.getAttribute("src"))?.cap || "";
    }
    setPaused(paused);
    displayFrame();
  }
  $(".frame-prev").onclick = () => stepFrames(-1);
  $(".frame-next").onclick = () => stepFrames(1);
  toggle.onclick = () => setPaused(!paused);
  frames.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      stepFrames(e.key === "ArrowRight" ? 1 : -1);
    }
  });
  frames.addEventListener("focusin", (e) => {
    if (e.target.matches(":focus-visible")) setPaused(true);
  });
  const strip = $(".stills");
  strip.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    startPoint = {
      x: e.clientX,
      y: e.clientY,
      offset: Number(e.target.closest(".still")?.dataset.pos || 0),
    };
    strip.setPointerCapture(e.pointerId);
    scheduleFrames();
  };
  strip.onpointerup = (e) => {
    if (!startPoint || !e.isPrimary) return;
    const dx = e.clientX - startPoint.x,
      dy = e.clientY - startPoint.y;
    const { offset } = startPoint;
    startPoint = null;
    if (Math.abs(dx) > Math.max(32, Math.abs(dy) * 1.3))
      stepFrames(dx < 0 ? 1 : -1);
    else if (offset && Math.hypot(dx, dy) < 8) stepFrames(offset);
    else scheduleFrames();
  };
  strip.onlostpointercapture = () => {
    if (!startPoint) return;
    startPoint = null;
    scheduleFrames();
  };
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.25;
      scheduleFrames();
    },
    { threshold: 0.25 },
  ).observe(frames);
  document.addEventListener("visibilitychange", scheduleFrames);
  reduced.addEventListener("change", () => setPaused(reduced.matches));

  function setupReferences(mood) {
    const tools = $("#mood-tools"),
      grid = $("#mood-grid");
    tools.replaceChildren();
    let category = 0,
      expanded = false;
    const more = $("#mood-more");
    more.onclick = () => {
      expanded = !expanded;
      layout(false);
      if (!expanded) tools.scrollIntoView({ block: "start" });
    };
    const items = all(".mitem").map((el, i) => ({ el, ref: mood.items[i] }));
    let visible = [];
    for (const item of items) {
      bindOpen(
        item.el,
        () =>
          window.showScreens(
            visible.map((it) => it.ref),
            visible.indexOf(item),
          ),
        item.ref.cap,
      );
    }
    const filters = mood.filters.map((name, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = name;
      button.setAttribute("aria-controls", "mood-grid");
      button.onclick = () => {
        category = i;
        layout(true);
      };
      tools.append(button);
      return button;
    });
    const random = document.createElement("button");
    random.type = "button";
    random.className = "shuffle";
    random.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" transform="rotate(-10 12 12)"/><path stroke-width="3" stroke-linecap="round" d="M7 9h.01M12 12h.01M17 15h.01"/></svg>';
    label(random, mood.shuffle);
    random.title = mood.shuffle;
    random.onclick = () => {
      // Keep wide shots in landscape slots, especially on narrow phones.
      const sets = category
        ? [[0, 1, 2]]
        : [
            [0, 7, 10],
            [1, 4, 6],
            [3, 8],
            [2, 5, 9, 11],
          ];
      for (const slots of sets) {
        for (let k = slots.length - 1; k > 0; k--) {
          const i = slots[k],
            j = slots[Math.floor(Math.random() * k)];
          [visible[i], visible[j]] = [visible[j], visible[i]];
        }
      }
      layout(false);
    };
    tools.append(random);
    function layout(reset) {
      grid.classList.toggle("is-filtered", category !== 0);
      filters.forEach((b, i) =>
        b.setAttribute("aria-pressed", String(i === category)),
      );
      if (reset)
        visible = category
          ? items.filter((item) => item.ref.category === category)
          : [0, 6, 9, 3, 4, 11, 1, 7, 8, 2, 10, 5].map((i) => items[i]);
      const compact = category === 0 && !expanded;
      grid.classList.toggle("is-compact", compact);
      more.hidden = !!category;
      more.textContent = expanded
        ? t("Свернуть", "Show fewer")
        : t("Все ", "All ") + items.length;
      more.setAttribute("aria-expanded", String(expanded));
      grid.replaceChildren(
        ...(compact ? visible.slice(0, 6) : visible).map((item) => item.el),
      );
      if (!reduced.matches)
        grid.animate([{ opacity: 0.66 }, { opacity: 1 }], { duration: 280 });
    }
    layout(true);
  }
  // Only the hovered tile owns the shared preview. A mouse move prevents
  // accidentally playing sound when the page scrolls under a parked pointer.
  const canHover = matchMedia("(any-hover: hover)");
  const preview = document.createElement("video");
  preview.playsInline = true;
  preview.preload = "none";
  preview.loop = true;
  preview.className = "film-preview";
  preview.setAttribute("aria-hidden", "true");
  const sound = document.createElement("button");
  sound.type = "button";
  sound.className = "preview-sound";
  sound.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path fill="currentColor" stroke="none" d="M2 9h4l6-5v16l-6-5H2z"/><path class="waves" d="M15.5 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/><path class="cross" d="m16 10 5 5m0-5-5 5"/></svg><span></span>';
  let hovered,
    hoverTimer,
    previewsMuted = false;
  function previewVolume(muted, blocked = false) {
    preview.muted = muted;
    sound.classList.toggle("muted", muted);
    sound.lastElementChild.textContent = blocked ? t("Звук", "Sound") : "";
    label(
      sound,
      muted ? t("Включить звук", "Unmute") : t("Выключить звук", "Mute"),
    );
  }
  function syncFilmSound() {
    if (bankOwner) bankOwner.muted = previewsMuted;
    for (const button of all(".film-audio")) {
      if (!button.firstElementChild)
        button.append(
          sound.firstElementChild.cloneNode(true),
          document.createElement("span"),
        );
      button.lastElementChild.textContent = t("Звук роликов", "Video sound");
      button.setAttribute("aria-pressed", String(!previewsMuted));
      button.onclick = () => {
        previewsMuted = !previewsMuted;
        if (hovered) {
          previewVolume(previewsMuted);
          playPreview(hovered);
        }
        syncFilmSound();
      };
    }
  }
  function stopPreview() {
    clearTimeout(hoverTimer);
    if (!hovered) return;
    hovered.classList.remove("previewing");
    hovered.style.removeProperty("--played");
    hovered = null;
    inSight.unobserve(preview);
    preview.pause();
    preview.remove();
    sound.remove();
    preview.removeAttribute("src");
    preview.load();
    mix();
  }
  // Share the same audible autoplay policy between reels and bank studies.
  async function tryPlayback(video, current, onBlocked, onFailure) {
    try {
      await video.play();
    } catch (error) {
      if (!current() || error.name === "AbortError") return;
      if (error.name !== "NotAllowedError" || video.muted) return onFailure();
      onBlocked();
      try {
        await video.play();
      } catch (retry) {
        if (current() && retry.name !== "AbortError") onFailure();
      }
    }
  }
  async function playPreview(slot) {
    stopBank();
    await tryPlayback(
      preview,
      () => hovered === slot,
      () => previewVolume(true, true),
      stopPreview,
    );
    if (hovered === slot && !preview.paused) slot.classList.add("previewing");
  }
  let bankOwner, bankTimer;
  function stopBank() {
    clearTimeout(bankTimer);
    if (!bankOwner) return;
    const video = bankOwner;
    bankOwner = null;
    video.pause();
    video.muted = true;
  }
  function setupBank() {
    stopBank();
    all(".tk-cell").forEach((cell) => {
      const button = cell.querySelector(".tk-item"),
        video = cell.querySelector("video"),
        toggle = cell.querySelector(".tk-snd");
      const caption = cell.querySelector(".tk-cap").textContent;
      toggle.append(sound.firstElementChild.cloneNode(true));
      const update = () => {
        const playing = !video.paused,
          audible = playing && !video.muted;
        button.classList.toggle("on", playing);
        label(
          button,
          (playing
            ? t("Приостановить ролик ", "Pause video ")
            : t("Смотреть ролик ", "Play video ")) + caption,
        );
        toggle.setAttribute("aria-pressed", String(audible));
        label(
          toggle,
          audible ? t("Выключить звук", "Mute") : t("Включить звук", "Unmute"),
        );
      };
      function play(muted) {
        clearTimeout(bankTimer);
        stopPreview();
        if (bankOwner !== video) stopBank();
        bankOwner = video;
        video.muted = muted;
        tryPlayback(
          video,
          () => bankOwner === video,
          () => {
            video.muted = true;
            update();
          },
          stopBank,
        );
        update();
      }
      video.onplay = video.onvolumechange = update;
      video.onpause = () => {
        if (video.paused && bankOwner === video) stopBank();
        update();
      };
      cell.onpointermove = (event) => {
        if (
          event.pointerType !== "mouse" ||
          !canHover.matches ||
          event.buttons ||
          gallery.open ||
          document.hidden ||
          cell.classList.contains("pointed")
        )
          return;
        cell.classList.add("pointed");
        if (reduced.matches || !video.paused) return;
        clearTimeout(bankTimer);
        bankTimer = setTimeout(() => {
          if (
            cell.isConnected &&
            !document.hidden &&
            !gallery.open &&
            cell.matches(":hover")
          )
            play(previewsMuted);
        }, 110);
      };
      cell.onpointerleave = cell.onpointercancel = (event) => {
        cell.classList.remove("pointed");
        if (event.pointerType === "mouse") {
          clearTimeout(bankTimer);
          if (bankOwner === video) stopBank();
        }
      };
      button.onclick = () => {
        if (video.paused) play(previewsMuted);
        else stopBank();
      };
      toggle.onclick = () => {
        previewsMuted = !video.paused && !video.muted;
        play(previewsMuted);
        syncFilmSound();
      };
      update();
    });
  }
  sound.onclick = () => {
    previewsMuted = !preview.muted;
    syncFilmSound();
    previewVolume(previewsMuted);
    playPreview(hovered);
  };
  preview.ontimeupdate = () => {
    if (hovered && preview.duration)
      hovered.style.setProperty(
        "--played",
        preview.currentTime / preview.duration,
      );
  };
  const inSight = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.target === preview && !e.isIntersecting))
      stopPreview();
  });
  function previewSlot(button, film) {
    const slot = document.createElement("div");
    slot.className = "film-slot";
    slot.append(button);
    slot.onpointermove = (event) => {
      if (
        event.pointerType !== "mouse" ||
        !canHover.matches ||
        event.buttons ||
        gallery.open ||
        document.hidden ||
        hovered === slot
      )
        return;
      stopPreview();
      hovered = slot;
      hoverTimer = setTimeout(() => {
        if (gallery.open || document.hidden || !slot.isConnected)
          return stopPreview();
        button.firstElementChild.prepend(preview);
        slot.append(sound);
        preview.src = film.src;
        previewVolume(previewsMuted);
        inSight.observe(preview);
        playPreview(slot);
      }, 110);
    };
    slot.onpointerleave = slot.onpointercancel = () => {
      if (hovered === slot) stopPreview();
    };
    return slot;
  }
  addEventListener("blur", stopPreview);
  addEventListener("pagehide", stopPreview);
  document.addEventListener("visibilitychange", stopPreview);

  function gameProcess(game) {
    $("#game-scope").replaceChildren(
      ...game.scope.map(([value, name, explanation]) => {
        const row = document.createElement("div");
        const term = document.createElement("dt");
        const detail = document.createElement("dd");
        term.textContent = value + " " + name;
        detail.textContent = explanation;
        row.append(term, detail);
        return row;
      }),
    );
    $("#game-process-title").textContent = game.process;
    const screens = game.steps.flatMap((step) => step.images);
    $("#game-steps").replaceChildren(
      ...game.steps.map((step, i) => {
        const row = document.createElement("li");
        const open = document.createElement("button");
        open.type = "button";
        open.setAttribute("aria-haspopup", "dialog");
        label(open, t("Открыть изображения · ", "View images · ") + step.title);
        const thumb = document.createElement("img");
        thumb.loading = "lazy";
        thumb.decoding = "async";
        thumb.src = step.thumb;
        thumb.alt = step.images[0].cap;
        const count = document.createElement("span");
        count.textContent = step.images.length;
        count.setAttribute("aria-hidden", "true");
        open.append(thumb, count);
        open.onclick = () =>
          window.showScreens(screens, screens.indexOf(step.images[0]));
        const title = document.createElement("h5");
        title.textContent = step.title;
        const copy = document.createElement("p");
        copy.textContent = step.text;
        if (i === 0) {
          const pair = document.createElement("div");
          pair.className = "art-pair";
          const left = thumb.cloneNode();
          left.src = step.images[1].src;
          left.alt = step.images[1].cap;
          thumb.src = step.images[0].src;
          const slider = document.createElement("input");
          slider.type = "range";
          slider.value = "50";
          label(slider, game.compare);
          slider.title = game.compare;
          slider.oninput = () =>
            pair.style.setProperty("--split", slider.value + "%");
          const divider = document.createElement("i");
          divider.setAttribute("aria-hidden", "true");
          pair.append(thumb, left, divider, slider);
          open.className = "pair-open";
          open.textContent = "⤢";
          pair.append(open);
          row.append(pair);
        } else row.append(open);
        row.append(title, copy);
        return row;
      }),
    );
  }
  let chosen = 0;
  const posterFor = (film) => film.src.replace(".mp4", "-poster.webp");
  // Fetch only the other tab's visible stills near the reel, never its video.
  if (!navigator.connection?.saveData) {
    const upcoming = new IntersectionObserver(
      ([entry], observer) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const { groups } =
          window.portfolio[document.documentElement.lang].work.shorts;
        groups.forEach((group, i) => {
          if (i === chosen) return;
          const visible = smallScreen.matches
            ? Math.ceil(innerWidth / Math.min(205, innerWidth * 0.405))
            : group.items.length;
          group.items.slice(0, visible).forEach((film) => {
            const image = new Image();
            image.fetchPriority = "low";
            image.src = posterFor(film);
            image.decode().catch(() => {});
          });
        });
      },
      { rootMargin: "440px 0px" },
    );
    upcoming.observe($("#shorts"));
  }
  function filmButton(button, items, index, action) {
    const film = items[index];
    const cover = document.createElement("img");
    cover.loading = "lazy";
    cover.decoding = "async";
    cover.src = posterFor(film);
    cover.alt = "";
    const frame = document.createElement("span");
    frame.className = "film-cover";
    frame.append(cover);
    if (action) {
      const play = document.createElement("span");
      play.className = "film-play";
      play.textContent = action;
      frame.append(play);
    }
    const time = document.createElement("span");
    time.className = "film-time";
    time.textContent = "0:" + two(film.seconds);
    frame.append(time);
    button.type = "button";
    button.className = "film-tile";
    button.replaceChildren(frame);
    button.setAttribute("aria-haspopup", "dialog");
    label(
      button,
      (action || t("Смотреть", "Play")) +
        " · " +
        film.cap +
        " · " +
        time.textContent,
    );
    button.onclick = () => window.showScreens(items, index);
    return button;
  }
  function films(target, items) {
    target.style.setProperty("--count", items.length);
    target.replaceChildren(
      ...items.map((_, i) => {
        const slot = previewSlot(
          filmButton(document.createElement("button"), items, i),
          items[i],
        );
        if (target.id === "shorts-list") {
          const offset =
            items.length > 1 ? (i / (items.length - 1)) * 2 - 1 : 0;
          slot.style.setProperty("--angle", offset * 3 + "deg");
          slot.style.setProperty("--dip", offset * offset * 7 + "%");
        }
        return slot;
      }),
    );
    target.scrollLeft = 0;
  }
  // Fade only the outgoing posters. Keep the live strip and its scroll observer.
  function changeReels(group, direction) {
    stopPreview();
    const strip = $("#shorts-list"),
      stage = strip.parentElement;
    const caption = $("#shorts-text");
    stage.querySelector(".leaving")?.remove();
    const before = caption.getBoundingClientRect().height;
    caption.getAnimations().forEach((a) => a.cancel());
    const animate = direction && !reduced.matches && strip.animate;
    if (animate) {
      const last = document.createElement("div");
      last.className = "film-strip leaving";
      last.inert = true;
      last.setAttribute("aria-hidden", "true");
      last.style.setProperty("--count", strip.childElementCount);
      const left = strip.scrollLeft;
      last.append(...strip.children);
      stage.append(last);
      last.scrollLeft = left;
      const fade = last.animate(
        [
          { opacity: 1, transform: "none" },
          { opacity: 0, transform: "translateX(" + -14 * direction + "px)" },
        ],
        { duration: 180, easing: "ease-out", fill: "forwards" },
      );
      fade.onfinish = fade.oncancel = () => last.remove();
    }
    caption.textContent = group.text;
    films(strip, group.items);
    if (!animate) return;
    move(
      caption,
      [
        {
          height: before + "px",
          opacity: 0,
          transform: "translateX(" + direction * 10 + "px)",
        },
        {
          height: caption.getBoundingClientRect().height + "px",
          opacity: 1,
          transform: "none",
        },
      ],
      420,
    );
    [...strip.children].forEach((slot, i) => {
      const order = direction > 0 ? i : strip.childElementCount - 1 - i;
      move(
        slot,
        [
          { opacity: 0, transform: "translate(" + direction * 22 + "px, 5px)" },
          { opacity: 1, transform: "none" },
        ],
        400,
        78 + order * 22,
      );
    });
  }
  function showreels(c) {
    const { shorts, game } = c.work;
    $("#shorts-title").textContent = shorts.title;
    const choose = (n) => {
      const direction = Math.sign(n - chosen);
      chosen = n;
      all("#film-choices button").forEach((el, k) =>
        el.setAttribute("aria-pressed", String(k === n)),
      );
      changeReels(shorts.groups[n], direction);
    };
    $("#film-choices").replaceChildren(
      ...shorts.groups.map((group, i) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = group.label;
        const count = document.createElement("sup");
        count.textContent = two(group.items.length);
        button.append(count);
        button.setAttribute("aria-controls", "shorts-list");
        button.onclick = () => {
          if (chosen !== i) choose(i);
        };
        return button;
      }),
    );
    choose(chosen);
    for (const key of ["label", "title", "lead", "detail"])
      $("#game-" + key).textContent = game[key];
    gameProcess(game);
    filmButton($("#game-film"), [game.clip], 0, game.action);
    const dates = c.randomizer.films;
    $("#date-films-title").textContent = dates.title;
    $("#date-films-text").textContent = dates.text;
    films($("#date-films-list"), dates.items);
  }
  function init(c) {
    setupBank();
    showreels(c);
    syncFilmSound();
    $("#invite-text").textContent = t(
      "Со звуком приятнее",
      "Better with sound",
    );
    $("#invite-on").textContent = t("Включить звук", "Enable sound");
    label($("#invite-dismiss"), t("Закрыть подсказку", "Dismiss suggestion"));
    $("#fx span").textContent = t("Музыка сайта", "Site music");
    $(".wd-caption").textContent = t(
      "Записи экрана · интерфейс Instagram · без звука",
      "Screen recordings · Instagram · muted",
    );
    label(gallery, t("Просмотр", "Gallery"));
    label($("#nav"), t("Разделы", "Navigation"));
    label(
      $(".brand"),
      t("Михаил Рыжков · В начало", "Mikhail Ryzhkov · Back to top"),
    );
    label($(".lang"), t("Язык", "Language"));
    if ($("#pre")) label($("#pre"), t("Загрузка", "Loading"));
    const title = t("Закрыть", "Close"),
      next = t("Вперёд", "Next"),
      prev = t("Назад", "Previous");
    label(fx, t("Музыка и звуки сайта", "Background music and sounds"));
    label(
      canvas,
      t(
        "3D-фигура. Вращай мышью или стрелками, Enter меняет форму",
        "3D object. Drag or use arrows to rotate, Enter to switch",
      ),
    );
    label($("#burger"), t("Меню", "Menu"));
    for (const el of all("#next-shape,#later,#np-next")) label(el, next);
    for (const el of all("#prev-shape,#earlier,#np-prev")) label(el, prev);
    for (const el of all("#exit,#stop")) label(el, title);
    for (const el of all("#seek,#np-progress"))
      label(el, t("Перемотка", "Seek"));
    all(".peak").forEach((el, i) => {
      const btn = document.createElement("button");
      btn.className = "listen";
      el.append(btn);
      el.onclick = () => all(".np-item")[i].click();
    });
    const sleeves = c.nepropal.tracks.map(({ cover, title }) => ({
      src: cover,
      cap: "nepropal · " + title,
    }));
    const viewArtwork = () =>
      window.showScreens(sleeves, Number(audio.dataset.index || 0));
    $("#sleeve").onclick = viewArtwork;
    $("#np-player-title").onclick = viewArtwork;
    localizeFrames(c.mood.items);
    setupReferences(c.mood);
    all(".rz-phone").forEach((el, i) =>
      bindOpen(
        el,
        () =>
          window.showScreens(
            c.randomizer.screens,
            c.randomizer.screens.findIndex(
              (s) => s.src === c.randomizer.phones[i].src,
            ),
          ),
        c.randomizer.phones[i].theme,
      ),
    );
    const clips = all("#np-videos video");
    const items = clips.map((el) => ({
      src: el.getAttribute("src"),
      cap: "",
      silent: true,
    }));
    clips.forEach((v, i) => {
      bindOpen(
        v,
        () => {
          v.pause();
          window.showScreens(items, i);
        },
        t("Открыть видео ", "Open video ") + (i + 1),
      );
      v.onplay = () => v.parentElement.classList.add("running");
      v.onpause = () => v.parentElement?.classList.remove("running");
      v.onpointermove = (e) => {
        if (
          e.pointerType !== "mouse" ||
          e.buttons ||
          !v.paused ||
          reduced.matches ||
          gallery.open ||
          document.hidden ||
          !canHover.matches
        )
          return;
        clips.forEach((other) => {
          if (other !== v) other.pause();
        });
        v.play().catch(() => {});
      };
      v.onpointerleave = v.onblur = () => v.pause();
    });
    mirror();
    mix();
    observe();
    active = -1;
    scroll();
  }
  addEventListener("portfolio:render", (e) => init(e.detail));
  if (window.__siteReady) init(window.portfolio[document.documentElement.lang]);
  addEventListener("intro", () => {
    const anchor = document.getElementById(location.hash.slice(1));
    if (anchor && anchor.closest("main"))
      anchor.scrollIntoView({ behavior: "instant" });
    all(".copy>*").forEach((el, i) =>
      move(
        el,
        [
          { transform: "translateY(26px)", opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        760,
        i * 75,
      ),
    );
    move(
      $(".frame"),
      [
        { transform: "rotate(-14deg) scale(.7)", opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      1150,
    );
    scroll();
    if (!anchor || anchor === $("#top") || anchor === $(".hero"))
      helloTimer = setTimeout(greet, 1050);
  });
})();
