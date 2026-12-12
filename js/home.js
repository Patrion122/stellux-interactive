(function () {
  "use strict";

  const ROOT = "";
  const M = ROOT + "assets/media/";

  const GALLERIES = {
    "left-left-left": {
      title: "Left! Left! LEFT!",
      trailer: "fmeGiWyVaEY",
      trailerPoster: M + "left-left-left/banner.webp?v=20261001f",
      images: [
        { src: M + "left-left-left/01-full.webp?v=20261212", alt: "Both hands on the wheel on a forest road" },
        { src: M + "left-left-left/02-full.webp?v=20261212", alt: "Co-driver holding the route map inside the car" },
        { src: M + "left-left-left/03-full.webp?v=20261212", alt: "Mud splashing over the windshield with the wipers up" },
        { src: M + "left-left-left/04-full.webp?v=20261212", alt: "Driver gripping the wheel with mud covering the windshield" },
      ],
    },
    trisector: {
      title: "Trisector",
      trailer: "iSI3nxN5IPo",
      images: [1, 2, 3, 4, 5, 6].map((n) => ({ src: M + "trisector/0" + n + "-full.webp", alt: "Trisector screenshot " + n })),
    },
    swiftkill: {
      title: "SWIFTKILL",
      trailer: "tYMcud0uNGM",
      images: [1, 2, 3, 4, 5, 6].map((n) => ({ src: M + "swiftkill/0" + n + "-full.webp", alt: "SWIFTKILL screenshot " + n })),
    },
  };

  // ── Mobile menu ──
  const menu = document.querySelector(".menu");
  const nav = document.querySelector(".nav");
  function closeMenu() {
    nav.classList.remove("open");
    menu.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-label", "Open menu");
  }
  menu.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

  // ── Active stage in nav ──
  const links = Array.from(nav.querySelectorAll('a[href^="#"]'))
    .map((link) => ({ link, section: document.querySelector(link.getAttribute("href")) }))
    .filter((x) => x.section);
  let ticking = false;
  function updateNav() {
    ticking = false;
    const probe = window.innerHeight * 0.35;
    let active = null;
    links.forEach((x) => { if (x.section.getBoundingClientRect().top <= probe) active = x; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) active = links[links.length - 1];
    links.forEach((x) => {
      if (x === active) x.link.setAttribute("aria-current", "true");
      else x.link.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(updateNav); } }, { passive: true });
  updateNav();

  // ── Lightbox ──
  const dialog = document.getElementById("lightbox");
  const stage = dialog.querySelector(".lightbox-stage");
  const caption = dialog.querySelector(".lightbox-caption");
  const titleEl = document.getElementById("lightbox-title");
  const prevBtn = dialog.querySelector(".lightbox-prev");
  const nextBtn = dialog.querySelector(".lightbox-next");
  let slides = [];
  let nodes = [];
  let index = 0;

  function stopTrailer() {
    nodes.forEach((n) => {
      if (n.dataset.type !== "trailer") return;
      const f = n.querySelector("iframe");
      if (f) f.remove();
      n.querySelector(".yt-facade").hidden = false;
    });
  }

  function playTrailer(node, id, title) {
    node.querySelector(".yt-facade").hidden = true;
    if (node.querySelector("iframe")) return;
    const f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1";
    f.title = title;
    f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
    f.allowFullscreen = true;
    node.appendChild(f);
  }

  function build(slide) {
    if (slide.type === "image") {
      const img = document.createElement("img");
      img.className = "lightbox-slide";
      img.dataset.type = "image";
      img.src = slide.src;
      img.alt = slide.alt;
      img.hidden = true;
      return img;
    }
    const wrap = document.createElement("div");
    wrap.className = "lightbox-slide";
    wrap.dataset.type = "trailer";
    wrap.hidden = true;
    const facade = document.createElement("button");
    facade.type = "button";
    facade.className = "yt-facade";
    facade.setAttribute("aria-label", "Play trailer");
    const poster = document.createElement("img");
    poster.src = slide.poster;
    poster.alt = slide.alt;
    const play = document.createElement("span");
    play.className = "yt-play";
    play.innerHTML = "<span></span>";
    facade.append(poster, play);
    facade.addEventListener("click", () => playTrailer(wrap, slide.id, slide.alt));
    wrap.appendChild(facade);
    return wrap;
  }

  function render(autoplay) {
    stopTrailer();
    nodes.forEach((n, i) => { n.hidden = i !== index; });
    const s = slides[index];
    if (autoplay && s.type === "trailer") playTrailer(nodes[index], s.id, s.alt);
    const pos = String(index + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0");
    caption.textContent = pos + " · " + (s.type === "trailer" ? "Trailer" : s.alt);
    prevBtn.hidden = nextBtn.hidden = slides.length < 2;
  }

  function openGallery(id, start) {
    const g = GALLERIES[id];
    if (!g) return;
    slides = [];
    if (g.trailer) slides.push({ type: "trailer", id: g.trailer, poster: g.trailerPoster || g.images[0].src, alt: g.title + " trailer" });
    g.images.forEach((im) => slides.push({ type: "image", src: im.src, alt: im.alt }));
    titleEl.textContent = g.title;
    if (start === "trailer") index = 0;
    else if (start && /^\d+$/.test(start)) index = g.trailer ? +start : +start - 1;
    else index = g.trailer ? 1 : 0;
    if (index < 0 || index >= slides.length) index = 0;
    stage.replaceChildren();
    nodes = slides.map(build);
    nodes.forEach((n) => stage.appendChild(n));
    render(start === "trailer");
    dialog.showModal();
  }

  function step(d) {
    if (slides.length < 2) return;
    index = (index + d + slides.length) % slides.length;
    render(false);
  }

  document.querySelectorAll("[data-gallery]").forEach((el) => {
    el.addEventListener("click", () => openGallery(el.dataset.gallery, el.dataset.start));
  });
  prevBtn.addEventListener("click", () => step(-1));
  nextBtn.addEventListener("click", () => step(1));
  dialog.querySelector(".lightbox-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("close", stopTrailer);
  dialog.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  let tx = 0;
  let ty = 0;
  stage.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    const t = e.changedTouches[0];
    const dx = t.clientX - tx;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(t.clientY - ty) * 1.5) step(dx < 0 ? 1 : -1);
  }, { passive: true });

  // ── Email: click to copy ──
  document.querySelectorAll('a[href^="mailto:"]').forEach((link) => {
    link.addEventListener("click", async (e) => {
      e.preventDefault();
      const email = link.getAttribute("href").replace(/^mailto:/i, "");
      let ok = false;
      try { await navigator.clipboard.writeText(email); ok = true; } catch (_) { ok = false; }
      const hint = link.querySelector("[data-copy-hint]");
      if (!hint || link.dataset.busy) return;
      link.dataset.busy = "1";
      const orig = hint.textContent;
      hint.textContent = ok ? "Copied ✓" : "Copy failed";
      link.dataset.copied = ok ? "1" : "0";
      setTimeout(() => { hint.textContent = orig; link.dataset.copied = "0"; delete link.dataset.busy; }, 1800);
    });
  });

  document.getElementById("year").textContent = String(new Date().getFullYear());

  // ── Header: solid once you leave the hero ──
  const bar = document.querySelector(".bar");
  const onScroll = () => bar.classList.toggle("is-solid", window.scrollY > 24);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ── In-page links: scroll, then correct once the scroll settles ──
  // Mobile Chrome can resize the viewport (address bar) mid-scroll and stop short.
  const scrollPad = () => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const goTo = (target) => {
    const offset = () => target.getBoundingClientRect().top - scrollPad();
    const behavior = still ? "auto" : "smooth";
    window.scrollTo({ top: window.scrollY + offset(), behavior });
    let fixed = false;
    const fix = () => {
      if (fixed) return;
      fixed = true;
      if (Math.abs(offset()) > 2) window.scrollTo({ top: window.scrollY + offset(), behavior });
    };
    if ("onscrollend" in window) window.addEventListener("scrollend", fix, { once: true });
    setTimeout(fix, 1200);
  };
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    const id = a.getAttribute("href");
    if (id.length < 2) return;
    a.addEventListener("click", (e) => {
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (location.hash !== id) history.pushState(null, "", id);
      goTo(target);
    });
  });

  // ── Starfield: drifts quietly, gentle parallax when you scroll ──
  const canvas = document.getElementById("stars");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let stars = [];
    let w = 0;
    let h = 0;
    let warp = 0;
    let lastY = window.scrollY;
    let visible = true;
    let running = false;

    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.offsetWidth;
      h = canvas.offsetHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round((w * h) / 5200);
      stars = Array.from({ length: count }, () => {
        const z = Math.random();
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          z,
          r: z > 0.92 ? 1.4 : 0.3 + z * 0.9,
          a: 0.2 + z * 0.6,
          t: Math.random() * Math.PI * 2,
          s: Math.random() * 0.012 + 0.004,
        };
      });
    }

    window.addEventListener("scroll", () => {
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      warp = Math.max(-3, Math.min(3, warp + dy * 0.04));
    }, { passive: true });

    function draw() {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#f2ede5";
      for (const s of stars) {
        const depth = 0.25 + s.z * 0.75;
        const vy = warp * depth;
        s.t += s.s;
        s.x -= 0.03 + s.z * 0.05;
        s.y -= vy;
        if (s.x < -2) s.x = w + 2;
        if (s.y < -40) s.y += h + 80;
        if (s.y > h + 40) s.y -= h + 80;
        ctx.globalAlpha = s.a * (0.65 + 0.35 * Math.sin(s.t));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      warp *= 0.94;
      if (Math.abs(warp) < 0.01) warp = 0;
      if (visible) requestAnimationFrame(draw);
      else running = false;
    }

    function start() {
      if (running || still) return;
      running = true;
      requestAnimationFrame(draw);
    }

    size();
    if (still) draw();
    else start();
    window.addEventListener("resize", () => { size(); if (still) draw(); });
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    }).observe(canvas);
  }

  if (!still && "IntersectionObserver" in window) {
    // ── Scroll reveal ──
    const groups = [
      [".feature-main", ".feature-side"],
      [".shots .shot"],
      [".section-head"],
      [".games .game"],
      [".studio h2", ".studio-body"],
      [".contact h2", ".contact-lead", ".mail", ".channels"],
    ];
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });

    groups.forEach((group) => {
      document.querySelectorAll(group.join(",")).forEach((el, i) => {
        el.classList.add("reveal");
        el.style.setProperty("--d", (i * 0.09).toFixed(2) + "s");
        io.observe(el);
      });
    });

    // ── The car drives in ──
    const art = document.querySelector(".feature-art");
    art.classList.add("drive");
    io.observe(art);

    // ── Count up the wishlists ──
    const counter = document.querySelector("[data-count]");
    if (counter) {
      const target = parseInt(counter.dataset.count, 10);
      const finalText = counter.textContent;
      counter.style.display = "inline-block";
      counter.style.minWidth = counter.getBoundingClientRect().width + "px";
      counter.textContent = "0K+";
      const cio = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        cio.disconnect();
        const t0 = performance.now();
        const dur = 1600;
        (function tick(now) {
          const p = Math.min(1, (now - t0) / dur);
          const eased = 1 - Math.pow(1 - p, 4);
          counter.textContent = Math.round(target * eased) + "K+";
          if (p < 1) requestAnimationFrame(tick);
          else counter.textContent = finalText;
        })(t0);
      }, { threshold: 0.6 });
      cio.observe(counter);
    }
  }
})();
