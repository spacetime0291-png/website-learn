/**
 * SkolAce Living Motion Kit (V5+ Choreography Primitives)
 * Centralized GSAP 60 FPS helpers so NO frame ever sits static > 2 seconds.
 * All animations are timeline-scrubbable (100% deterministic via masterTl.time(t)).
 */

(function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";

  function svgEl(tag, attrs = {}, text = null) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== null && v !== undefined) node.setAttribute(k, String(v));
    }
    if (text !== null && text !== undefined) node.textContent = String(text);
    return node;
  }

  function computeSvgLength(el) {
    if (!el) return 0;
    const tag = (el.tagName || "").toLowerCase();
    if (tag === "circle") {
      const r = parseFloat(el.getAttribute("r") || "0");
      if (r > 0) return Math.ceil(2 * Math.PI * r) + 4;
    } else if (tag === "rect") {
      const w = parseFloat(el.getAttribute("width") || "0");
      const h = parseFloat(el.getAttribute("height") || "0");
      if (w > 0 || h > 0) return Math.ceil(2 * (w + h)) + 4;
    } else if (tag === "line") {
      const x1 = parseFloat(el.getAttribute("x1") || "0");
      const y1 = parseFloat(el.getAttribute("y1") || "0");
      const x2 = parseFloat(el.getAttribute("x2") || "0");
      const y2 = parseFloat(el.getAttribute("y2") || "0");
      return Math.ceil(Math.hypot(x2 - x1, y2 - y1)) + 4;
    } else if (tag === "ellipse") {
      const rx = parseFloat(el.getAttribute("rx") || "0");
      const ry = parseFloat(el.getAttribute("ry") || "0");
      if (rx > 0 || ry > 0) {
        return Math.ceil(Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)))) + 4;
      }
    }
    try {
      if (typeof el.getTotalLength === "function") {
        const len = el.getTotalLength();
        if (Number.isFinite(len) && len > 1) return Math.ceil(len) + 4;
      }
    } catch {
      // Fallback below for detached elements
    }
    return 900;
  }

  function prepDraw(el, length = null) {
    if (!el) return 0;
    const len = length || computeSvgLength(el);
    gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
    return len;
  }

  function drawPath(tl, el, atTime, duration = 0.72, ease = "power2.out", length = null) {
    if (!el) return;
    prepDraw(el, length);
    tl.to(el, { strokeDashoffset: 0, duration, ease }, atTime);
    if (el.getAttribute && el.getAttribute("data-keep-dash") !== "1") {
      tl.set(el, { strokeDasharray: "none" }, atTime + duration);
    }
  }

  function marchingDash(tl, el, start, end, dash = "10 8", speedPx = 34) {
    if (!el || end <= start) return;
    const dur = Math.max(0.5, end - start);
    const totalOffset = -Math.round(dur * speedPx);
    gsap.set(el, { strokeDasharray: dash, strokeDashoffset: 0 });
    tl.to(el, { strokeDashoffset: totalOffset, duration: dur, ease: "none" }, start);
  }

  function ambientFloat(tl, el, start, end, ampY = 3, ampRot = 0) {
    if (!el || end - start < 1.2) return;
    const halfPeriod = 1.65;
    const cycles = Math.max(1, Math.floor((end - start) / (halfPeriod * 2)));
    const step = (end - start) / (cycles * 2);
    for (let i = 0; i < cycles; i++) {
      const tUp = start + i * 2 * step;
      const tDown = tUp + step;
      tl.to(
        el,
        { y: -ampY, rotation: ampRot, duration: step, ease: "sine.inOut" },
        tUp
      );
      tl.to(
        el,
        { y: 0, rotation: 0, duration: step, ease: "sine.inOut" },
        tDown
      );
    }
  }

  function attachCameraRig(tl, rig, start, end, cues = []) {
    if (!rig || end <= start) return;
    const dur = end - start;
    // Continuous subtle breathing drift when no custom cues override
    if (!cues || cues.length === 0) {
      const mid = start + dur * 0.5;
      tl.to(rig, { scale: 1.024, x: 0, y: 0, duration: dur * 0.48, ease: "sine.inOut" }, start + 0.1)
        .to(rig, { scale: 1.0, x: 0, y: 0, duration: dur * 0.48, ease: "sine.inOut" }, mid);
      return;
    }

    cues.forEach((cue) => {
      tl.to(
        rig,
        {
          scale: Math.min(1.09, Math.max(0.98, Number(cue.scale ?? 1.02))),
          x: Math.max(-36, Math.min(36, Number(cue.x ?? 0))),
          y: Math.max(-28, Math.min(28, Number(cue.y ?? 0))),
          duration: Number(cue.duration ?? 1.1),
          ease: cue.ease || "power2.inOut",
        },
        Number(cue.at ?? start)
      );
    });
    // Return gently to 1.0 before scene exit
    const settleAt = Math.max(start + 0.4, end - 0.85);
    tl.to(rig, { scale: 1, x: 0, y: 0, duration: 0.65, ease: "power2.inOut" }, settleAt);
  }

  function shakeCamera(tl, rig, atTime, amp = 3, dur = 0.18) {
    if (!rig) return;
    const q = dur / 4;
    tl.to(rig, { x: -amp, y: amp * 0.6, duration: q, ease: "none" }, atTime)
      .to(rig, { x: amp, y: -amp * 0.6, duration: q, ease: "none" }, atTime + q)
      .to(rig, { x: -amp * 0.6, y: amp * 0.4, duration: q, ease: "none" }, atTime + q * 2)
      .to(rig, { x: 0, y: 0, duration: q, ease: "none" }, atTime + q * 3);
  }

  function sparkBurst(tl, parentSvg, cx, cy, colorVar, atTime, count = 7, radius = 52) {
    if (!parentSvg) return [];
    const wrap = svgEl("g", { transform: `translate(${cx}, ${cy})` });
    const parts = [];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + 0.25;
      const dx = Math.cos(angle) * radius;
      const dy = Math.sin(angle) * radius;
      const shard = svgEl("circle", {
        cx: 0,
        cy: 0,
        r: i % 2 === 0 ? 5 : 3.5,
        fill: colorVar || "var(--v-accent)",
      });
      gsap.set(shard, { autoAlpha: 0, scale: 0.35, transformOrigin: "0px 0px" });
      wrap.appendChild(shard);
      parts.push({ shard, dx, dy });
    }
    parentSvg.appendChild(wrap);

    parts.forEach(({ shard, dx, dy }, idx) => {
      tl.to(shard, { autoAlpha: 1, scale: 1.15, duration: 0.11, ease: "power2.out" }, atTime + idx * 0.012);
      tl.to(
        shard,
        { x: dx, y: dy, autoAlpha: 0, scale: 0.2, duration: 0.45, ease: "power3.out" },
        atTime + 0.06 + idx * 0.012
      );
    });
    return parts;
  }

  function springSwing(tl, el, atTime, fromVars = {}, toVars = {}) {
    if (!el) return;
    gsap.set(el, { autoAlpha: 0, ...fromVars });
    tl.to(
      el,
      {
        autoAlpha: 1,
        x: 0,
        y: 0,
        rotation: 0,
        scale: 1,
        duration: 0.78,
        ease: "elastic.out(1, 0.55)",
        ...toVars,
      },
      atTime
    );
  }

  function pulseHalo(tl, el, atTime, count = 2) {
    if (!el) return;
    for (let i = 0; i < count; i++) {
      const t = atTime + i * 0.75;
      tl.to(el, { scale: 1.07, duration: 0.32, ease: "power2.out" }, t)
        .to(el, { scale: 1.0, duration: 0.38, ease: "power2.inOut" }, t + 0.32);
    }
  }

  function revealMaskText(tl, el, atTime, duration = 0.48) {
    if (!el) return;
    gsap.set(el, { opacity: 0, y: 14, clipPath: "inset(0% 0% 100% 0%)" });
    tl.to(
      el,
      {
        opacity: 1,
        y: 0,
        clipPath: "inset(0% 0% 0% 0%)",
        duration,
        ease: "power3.out",
      },
      atTime
    );
  }

  function sweepHighlighter(tl, markEl, atTime, duration = 0.65) {
    if (!markEl) return;
    gsap.set(markEl, { "--mark-progress": 0 });
    tl.to(markEl, { "--mark-progress": 1, duration, ease: "power2.out" }, atTime);
  }

  function strikeMultiLine(tl, strikeEls, atTime, duration = 0.42) {
    const els = Array.isArray(strikeEls) ? strikeEls : [strikeEls];
    els.forEach((el, idx) => {
      if (!el) return;
      if (el.tagName && el.tagName.toLowerCase() === "line") {
        drawPath(tl, el, atTime + idx * 0.14, duration, "power2.out");
      } else {
        gsap.set(el, { scaleX: 0, transformOrigin: "left center" });
        tl.to(el, { scaleX: 1, duration, ease: "power2.out" }, atTime + idx * 0.14);
      }
    });
  }

  function revealSlide(tl, el, atTime, dir = "up", dur = 0.52, sfxCtx = null, sfxName = null) {
    if (!el) return;
    const init = { opacity: 0 };
    const ease = dir === "pop" ? "back.out(1.32)" : "power3.out";
    if (dir === "left") {
      init.x = -26;
      init.y = 0;
    } else if (dir === "right") {
      init.x = 26;
      init.y = 0;
    } else if (dir === "pop") {
      init.scale = 0.92;
      init.y = 10;
    } else {
      init.y = 16;
      init.clipPath = "inset(0% 0% 100% 0%)";
    }
    gsap.set(el, init);
    if (sfxCtx && sfxName && typeof sfxCtx.sfx === "function") {
      tl.call(() => sfxCtx.sfx(sfxName), null, atTime);
    }
    tl.to(
      el,
      {
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        clipPath: "inset(0% 0% 0% 0%)",
        duration: dur,
        ease,
      },
      atTime
    );
  }

  function focusBand(tl, el, focusStart, focusEnd, opts = {}) {
    if (!el || focusEnd <= focusStart) return;
    const liftY = Number(opts.liftY ?? -3);
    const dimOpacity = Number(opts.dimOpacity ?? 0.84);
    tl.to(
      el,
      {
        y: liftY,
        opacity: 1,
        boxShadow: "0 0 0 2px var(--v-accent), 0 12px 26px var(--v-accent-soft)",
        duration: 0.34,
        ease: "power2.out",
      },
      focusStart
    );
    if (opts.settle !== false) {
      tl.to(
        el,
        {
          y: 0,
          opacity: dimOpacity,
          boxShadow: "0 0 0 0px transparent, 0 0 0 transparent",
          duration: 0.36,
          ease: "power2.inOut",
        },
        Math.max(focusStart + 0.4, focusEnd - 0.08)
      );
    }
  }

  function scheduleFocusSequence(tl, items, sceneEnd = null) {
    if (!Array.isArray(items) || items.length === 0) return;
    items.forEach((item, idx) => {
      if (!item || !item.el) return;
      const at = Number(item.at ?? 0);
      const nextAt = idx + 1 < items.length ? Number(items[idx + 1].at ?? at + 2.5) : null;
      const fEnd = Number(item.focusEnd ?? nextAt ?? (sceneEnd ? sceneEnd - 0.35 : at + 3.0));
      revealSlide(tl, item.el, at, item.dir || "up", item.dur || 0.5, item.ctx, item.sfx);
      if (fEnd > at + 0.55) {
        focusBand(tl, item.el, at + 0.12, fEnd, {
          dimOpacity: item.dimAfter !== false ? 0.86 : 1,
          settle: idx + 1 < items.length || (sceneEnd && sceneEnd - fEnd > 0.6),
        });
      }
    });
    if (sceneEnd && items.length > 1) {
      const lastRestore = Math.max(0.2, sceneEnd - 0.55);
      items.forEach((item) => {
        if (item && item.el) {
          tl.to(item.el, { opacity: 1, y: 0, boxShadow: "0 0 0 0px transparent", duration: 0.3 }, lastRestore);
        }
      });
    }
  }

  window.SkolAceMotionKit = {
    svgEl,
    prepDraw,
    drawPath,
    marchingDash,
    ambientFloat,
    attachCameraRig,
    shakeCamera,
    sparkBurst,
    springSwing,
    pulseHalo,
    revealMaskText,
    revealSlide,
    focusBand,
    scheduleFocusSequence,
    sweepHighlighter,
    strikeMultiLine,
  };
})();
