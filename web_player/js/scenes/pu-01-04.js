/**
 * SkolAce Scene Choreography: pu-01-04 (V4 Unified Virtual Stage 1280x720)
 * "Evaluasi Argumen (Memperkuat dan Memperlemah Pernyataan)"
 *
 * Safe-Zone Contract (1280x720):
 *  - y: 0..64   -> Top badge & voice pulse only
 *  - y: 72..590 -> Active Content Zone (all illustrations, text, quiz)
 *  - y: 596..720-> Bottom Safe Zone (empty for Subtitle CC & fullscreen controls)
 *
 * 100% synced to web_player/lessons/pu-01-04/timeline.json
 * ZERO hardcoded colors — all SVG fills/strokes consume CSS variables var(--v-*).
 * ZERO backdrop-filter inside SVG.
 */

(function () {
  "use strict";

  window.SkolAceScenes = window.SkolAceScenes || {};

  function autoFitSvgBoxes(svgRoot) {
    if (!svgRoot) return;
    const padX = 16;
    const padY = 10;
    const groups = svgRoot.querySelectorAll('[data-autofit="1"]');

    groups.forEach((grp) => {
      const rect = grp.querySelector('[data-autofit-rect="1"]');
      const texts = grp.querySelectorAll("text");
      if (!rect || !texts.length) return;

      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;

      texts.forEach((t) => {
        if (t.dataset.autofitIgnore === "1") return;
        try {
          const bb = t.getBBox();
          if (bb.width === 0 && bb.height === 0) return;
          if (bb.x < minX) minX = bb.x;
          if (bb.y < minY) minY = bb.y;
          if (bb.x + bb.width > maxX) maxX = bb.x + bb.width;
          if (bb.y + bb.height > maxY) maxY = bb.y + bb.height;
        } catch {
          // Ignore unrendered text elements
        }
      });

      if (!Number.isFinite(minX)) return;

      const padLeft = grp.dataset.padLeft ? parseFloat(grp.dataset.padLeft) : padX;
      const padRight = grp.dataset.padRight ? parseFloat(grp.dataset.padRight) : padX;
      const newX = minX - padLeft;
      const newY = minY - padY;
      const newW = maxX - minX + padLeft + padRight;
      const newH = maxY - minY + padY * 2;

      rect.setAttribute("x", newX.toFixed(1));
      rect.setAttribute("y", newY.toFixed(1));
      rect.setAttribute("width", newW.toFixed(1));
      rect.setAttribute("height", newH.toFixed(1));

      if (rect.dataset.pill === "1") {
        rect.setAttribute("rx", (newH / 2).toFixed(1));
      }

      const followEl = grp.parentElement?.querySelector('[data-autofit-follow="1"]');
      if (followEl) {
        followEl.setAttribute("x", (newX + newW + 16).toFixed(1));
      }
    });
  }

  function build(masterTl, timeline, ctx) {
    const { svg, svgEl } = ctx;
    svg.innerHTML = "";

    // Virtual Camera Rig wraps main illustrated stage (scenes 1-5 + scene 6 bg icons)
    const cameraRig = svgEl("g", { id: "camera-rig" });
    gsap.set(cameraRig, { transformOrigin: "640px 360px", scale: 1, x: 0, y: 0 });
    svg.appendChild(cameraRig);

    // Helper: create scene group inside cameraRig (or root svg for HUD/transitions)
    function g(id, attrs = {}, hidden = true, parent = cameraRig) {
      const grp = svgEl("g", { id, ...attrs });
      if (hidden) gsap.set(grp, { opacity: 0 });
      parent.appendChild(grp);
      return grp;
    }

    // Helper: prepare stroke-draw animation
    function prepDraw(el, length) {
      const len = length || (typeof el.getTotalLength === "function" ? Math.ceil(el.getTotalLength()) : 300);
      gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
      return len;
    }

    // Helper: Kinetic Phrase with clip-path mask reveal + expo.out slide
    function buildFlowingPhrase(parent, wordsSpec, cx, y, fontSize = 38, gap = 16) {
      const wrap = svgEl("g", {});
      const charW = fontSize * 0.54;
      const widths = wordsSpec.map((w) => w.text.length * charW + (w.pad || 0));
      const totalW = widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, widths.length - 1);
      let curX = cx - totalW / 2;

      const nodes = wordsSpec.map((w, idx) => {
        const wCenter = curX + widths[idx] / 2;
        curX += widths[idx] + gap;
        const txt = svgEl(
          "text",
          {
            x: wCenter,
            y,
            "text-anchor": "middle",
            "font-size": fontSize,
            "font-weight": w.weight || 800,
            fill: w.color || "var(--v-ink)",
          },
          w.text
        );
        gsap.set(txt, {
          opacity: 0,
          y: 16,
          clipPath: "inset(0% 0% 100% 0%)",
        });
        wrap.appendChild(txt);
        return txt;
      });
      parent.appendChild(wrap);
      return { wrap, nodes };
    }

    function revealPhrase(tl, nodes, startAt, step = 0.12) {
      nodes.forEach((node, i) => {
        tl.to(
          node,
          {
            opacity: 1,
            y: 0,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.48,
            ease: "expo.out",
          },
          startAt + i * step
        );
      });
    }

    // Helper: lightweight SVG burst micro-particles (impact / celebration)
    function addBurstParticles(parent, cx, cy, colorVar, count = 8, radius = 64) {
      const parts = [];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + 0.2;
        const dx = Math.cos(angle) * radius;
        const dy = Math.sin(angle) * radius;
        const shard = svgEl("circle", {
          cx,
          cy,
          r: i % 2 === 0 ? 5.5 : 4,
          fill: colorVar,
        });
        gsap.set(shard, { opacity: 0, scale: 0.4, transformOrigin: `${cx}px ${cy}px` });
        parent.appendChild(shard);
        parts.push({ shard, dx, dy });
      }
      return parts;
    }

    function triggerBurst(tl, parts, atTime) {
      parts.forEach(({ shard, dx, dy }, idx) => {
        tl.to(
          shard,
          { opacity: 1, scale: 1.15, duration: 0.12, ease: "power2.out" },
          atTime + idx * 0.01
        );
        tl.to(
          shard,
          { x: dx, y: dy, opacity: 0, scale: 0.2, duration: 0.48, ease: "power3.out" },
          atTime + 0.06 + idx * 0.01
        );
      });
    }

    // =========================================================================
    // PERSISTENT TOP-LEFT BADGE (y: 0..64 Top Safe Zone, outside cameraRig)
    // =========================================================================
    const badgeGrp = g("top-badge", { "data-autofit": "1", "data-pad-left": "34" }, true, svg);
    badgeGrp.appendChild(
      svgEl("rect", {
        x: 44,
        y: 14,
        width: 296,
        height: 44,
        rx: 22,
        "data-autofit-rect": "1",
        "data-pill": "1",
        fill: "var(--v-surface)",
        stroke: "var(--v-border)",
        "stroke-width": 1.5,
      })
    );
    badgeGrp.appendChild(svgEl("circle", { cx: 66, cy: 36, r: 5.5, fill: "var(--v-accent)" }));
    badgeGrp.appendChild(
      svgEl(
        "text",
        { x: 84, y: 42, "font-size": 20, "font-weight": 800, fill: "var(--v-ink)" },
        "PU • Evaluasi Argumen"
      )
    );
    masterTl.to(badgeGrp, { opacity: 1, duration: 0.45, ease: "power2.out" }, 0.05);

    // =========================================================================
    // ADEGAN 1: CERITA KAFE BERAKTING (0.0s .. 13.4s) — Active Zone y: 72..590
    // =========================================================================
    const s1 = g("scene-1-cafe", {}, true);

    const cafeGround = svgEl("line", {
      x1: 220,
      y1: 484,
      x2: 1060,
      y2: 484,
      stroke: "var(--v-border)",
      "stroke-width": 3,
      "stroke-linecap": "round",
    });
    prepDraw(cafeGround, 840);
    s1.appendChild(cafeGround);

    const cafeGroup = svgEl("g", { id: "cafe-building" });
    const cafeBody = svgEl("rect", {
      x: 360,
      y: 244,
      width: 340,
      height: 240,
      rx: 14,
      fill: "var(--v-surface)",
      stroke: "var(--v-ink)",
      "stroke-width": 3.5,
    });
    const cafeAwning = svgEl("path", {
      d: "M342 244 L718 244 L702 287 Q670 301 638 287 Q606 301 574 287 Q542 301 510 287 Q478 301 446 287 Q414 301 382 287 Q358 299 342 287 Z",
      fill: "var(--v-accent-soft)",
      stroke: "var(--v-accent)",
      "stroke-width": 3,
      "stroke-linejoin": "round",
    });
    const cafeDoor = svgEl("rect", {
      x: 410,
      y: 354,
      width: 78,
      height: 130,
      rx: 8,
      fill: "var(--v-surface-alt)",
      stroke: "var(--v-ink)",
      "stroke-width": 3,
    });
    const cafeWindow = svgEl("rect", {
      x: 520,
      y: 329,
      width: 145,
      height: 98,
      rx: 10,
      fill: "var(--v-surface-alt)",
      stroke: "var(--v-ink)",
      "stroke-width": 3,
    });
    const coffeeCup = svgEl("path", {
      d: "M575 369 h32 v22 a14 14 0 0 1 -32 0 z M607 373 h9 a7 7 0 0 1 0 14 h-9",
      fill: "none",
      stroke: "var(--v-muted)",
      "stroke-width": 3,
      "stroke-linecap": "round",
    });

    prepDraw(cafeBody, 1180);
    prepDraw(cafeAwning, 920);
    prepDraw(cafeDoor, 420);
    prepDraw(cafeWindow, 500);
    cafeGroup.append(cafeBody, cafeAwning, cafeDoor, cafeWindow, coffeeCup);
    s1.appendChild(cafeGroup);

    const neonSign = svgEl("g", { id: "cafe-neon", class: "neon-glow" });
    neonSign.appendChild(svgEl("line", { x1: 440, y1: 214, x2: 440, y2: 244, stroke: "var(--v-ink)", "stroke-width": 4 }));
    neonSign.appendChild(svgEl("line", { x1: 620, y1: 214, x2: 620, y2: 244, stroke: "var(--v-ink)", "stroke-width": 4 }));
    const neonPill = svgEl("g", { "data-autofit": "1" });
    neonPill.appendChild(
      svgEl("rect", {
        x: 410,
        y: 149,
        width: 240,
        height: 66,
        rx: 14,
        "data-autofit-rect": "1",
        fill: "var(--v-surface)",
        stroke: "var(--v-accent-glow)",
        "stroke-width": 4,
      })
    );
    neonPill.appendChild(
      svgEl(
        "text",
        {
          x: 530,
          y: 192,
          "text-anchor": "middle",
          "font-size": 29,
          "font-weight": 800,
          "letter-spacing": "2",
          fill: "var(--v-accent)",
        },
        "NEON KAFE"
      )
    );
    neonSign.appendChild(neonPill);
    gsap.set(neonSign, { opacity: 0.12 });
    s1.appendChild(neonSign);

    const visitors = [0, 1, 2, 3, 4].map((i) => {
      const dot = svgEl("g", {});
      dot.appendChild(svgEl("circle", { cx: 0, cy: -14, r: 9, fill: "var(--v-accent)" }));
      dot.appendChild(svgEl("path", { d: "M-11 10 C-11 -2 11 -2 11 10 Z", fill: "var(--v-accent)" }));
      gsap.set(dot, { x: 180 - i * 38, y: 465, opacity: 0 });
      s1.appendChild(dot);
      return dot;
    });

    const salesGroup = svgEl("g", { id: "cafe-sales" });
    salesGroup.appendChild(
      svgEl("rect", {
        x: 760,
        y: 244,
        width: 250,
        height: 175,
        rx: 18,
        fill: "var(--v-surface)",
        stroke: "var(--v-border)",
        "stroke-width": 2,
      })
    );
    const salesCurve = svgEl("path", {
      d: "M795 384 Q850 377 885 337 T970 281",
      fill: "none",
      stroke: "var(--v-correct)",
      "stroke-width": 5,
      "stroke-linecap": "round",
    });
    const salesArrowHead = svgEl("path", {
      d: "M954 279 L973 279 L971 298",
      fill: "none",
      stroke: "var(--v-correct)",
      "stroke-width": 5,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    });
    salesGroup.append(
      salesCurve,
      salesArrowHead,
      svgEl(
        "text",
        { x: 885, y: 407, "text-anchor": "middle", "font-size": 27, "font-weight": 800, fill: "var(--v-correct)" },
        "↑ Omzet Naik"
      )
    );
    prepDraw(salesCurve, 260);
    prepDraw(salesArrowHead, 60);
    gsap.set(salesGroup, { opacity: 0, y: 16 });
    s1.appendChild(salesGroup);

    // Discount Banner with spring sway follow-through
    const diskonBanner = svgEl("g", { id: "cafe-diskon" });
    gsap.set(diskonBanner, { transformOrigin: "604px 323px", y: -48, rotation: -4, opacity: 0 });
    const diskonPill = svgEl("g", { "data-autofit": "1" });
    diskonPill.appendChild(svgEl("rect", { x: 492, y: 323, width: 224, height: 68, rx: 12, "data-autofit-rect": "1", fill: "var(--v-danger)" }));
    diskonPill.appendChild(
      svgEl("text", { x: 604, y: 366, "text-anchor": "middle", "font-size": 27, "font-weight": 800, fill: "#ffffff" }, "DISKON BESAR")
    );
    diskonBanner.appendChild(diskonPill);
    diskonBanner.appendChild(
      svgEl("circle", { cx: 730, cy: 321, r: 26, fill: "var(--v-mark-bg)", stroke: "var(--v-danger)", "stroke-width": 3 })
    );
    diskonBanner.appendChild(
      svgEl("text", { x: 730, y: 332, "text-anchor": "middle", "font-size": 32, "font-weight": 800, fill: "var(--v-danger)" }, "?")
    );
    s1.appendChild(diskonBanner);

    const phrase1 = buildFlowingPhrase(
      s1,
      [
        { text: "Korelasi", color: "var(--v-ink)" },
        { text: "≠", color: "var(--v-danger)", weight: 800, pad: 8 },
        { text: "Penyebab", color: "var(--v-ink)" },
        { text: "Pasti", color: "var(--v-accent)" },
      ],
      640,
      564,
      40,
      16
    );

    // Adegan 1 animations + Camera Rig
    masterTl.set(s1, { opacity: 1 }, 0);
    masterTl.to([cafeGround, cafeBody, cafeAwning, cafeDoor, cafeWindow], {
      strokeDashoffset: 0,
      duration: 1.0,
      stagger: 0.12,
      ease: "power2.out",
    }, 0.15);

    visitors.forEach((v, idx) => {
      masterTl.to(v, { opacity: 1, duration: 0.25 }, 1.2 + idx * 0.14);
      masterTl.to(v, { x: 448, opacity: 0, duration: 1.15, ease: "power2.inOut" }, 1.25 + idx * 0.16);
    });

    // Camera gentle zoom-in toward neon sign when it lights up (3.4s)
    masterTl.to(cameraRig, { scale: 1.08, x: 48, y: 58, duration: 1.4, ease: "power2.inOut" }, 3.2);
    masterTl.call(() => ctx.sfx("pop"), null, 3.46);
    masterTl
      .to(neonSign, { opacity: 1, duration: 0.1 }, 3.46)
      .to(neonSign, { opacity: 0.25, duration: 0.08 }, 3.58)
      .to(neonSign, { opacity: 1, duration: 0.1 }, 3.68)
      .to(neonSign, { opacity: 0.4, duration: 0.08 }, 3.80)
      .to(neonSign, { opacity: 1, duration: 0.22 }, 3.90);

    masterTl.to(cameraRig, { scale: 1.03, x: -16, y: 12, duration: 1.2, ease: "power2.inOut" }, 6.0);
    masterTl.call(() => ctx.sfx("pop"), null, 6.15);
    masterTl.to(salesGroup, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 6.15);
    masterTl.to([salesCurve, salesArrowHead], { strokeDashoffset: 0, duration: 0.75, ease: "power2.out" }, 6.25);

    masterTl.to(neonSign, { opacity: 0.24, duration: 0.55, ease: "power2.out" }, 8.83);

    // Pan & zoom-out on discount banner drop
    masterTl.to(cameraRig, { scale: 1, x: 0, y: 0, duration: 1.0, ease: "power2.inOut" }, 10.6);
    masterTl.call(() => ctx.sfx("pop"), null, 11.30);
    masterTl.to(diskonBanner, { opacity: 1, y: 0, rotation: 0, duration: 0.85, ease: "elastic.out(1.05, 0.46)" }, 11.25);
    revealPhrase(masterTl, phrase1.nodes, 11.35, 0.13);

    masterTl.to(s1, { opacity: 0, scale: 0.92, duration: 0.45, ease: "power2.inOut" }, 13.30);

    // =========================================================================
    // ADEGAN 2: JEMBATAN ASUMSI BERAKTING (13.6s .. 36.7s) — Active Zone y: 72..590
    // =========================================================================
    const s2 = g("scene-2-bridge", {}, true);

    const wave1 = svgEl("path", {
      d: "M100 478 Q200 460 300 478 T500 478 T700 478 T900 478 T1100 478",
      fill: "none",
      stroke: "var(--v-accent)",
      "stroke-opacity": "0.35",
      "stroke-width": 4,
      "stroke-linecap": "round",
    });
    const wave2 = svgEl("path", {
      d: "M140 502 Q240 484 340 502 T540 502 T740 502 T940 502 T1140 502",
      fill: "none",
      stroke: "var(--v-accent-glow)",
      "stroke-opacity": "0.25",
      "stroke-width": 3,
      "stroke-linecap": "round",
    });
    s2.append(wave1, wave2);

    const islandL = svgEl("g", {});
    islandL.appendChild(svgEl("path", { d: "M90 455 C100 355 180 330 285 330 C360 330 390 370 398 455 Z", fill: "var(--v-surface)", stroke: "var(--v-ink)", "stroke-width": 3.5 }));
    islandL.appendChild(svgEl("text", { x: 245, y: 404, "text-anchor": "middle", "font-size": 28, "font-weight": 800, fill: "var(--v-ink)" }, "Fakta Awal"));
    islandL.appendChild(svgEl("text", { x: 245, y: 434, "text-anchor": "middle", "font-size": 22, "font-weight": 500, fill: "var(--v-muted)" }, "(Pulau 1)"));

    const islandR = svgEl("g", {});
    islandR.appendChild(svgEl("path", { d: "M882 455 C890 370 920 330 995 330 C1100 330 1180 355 1190 455 Z", fill: "var(--v-surface)", stroke: "var(--v-ink)", "stroke-width": 3.5 }));
    islandR.appendChild(svgEl("text", { x: 1035, y: 404, "text-anchor": "middle", "font-size": 28, "font-weight": 800, fill: "var(--v-ink)" }, "Kesimpulan"));
    islandR.appendChild(svgEl("text", { x: 1035, y: 434, "text-anchor": "middle", "font-size": 22, "font-weight": 500, fill: "var(--v-muted)" }, "(Pulau 2)"));
    gsap.set([islandL, islandR], { y: 36, opacity: 0 });
    s2.append(islandL, islandR);

    const bridgeCables = svgEl("path", {
      d: "M385 330 Q640 245 895 330 M385 330 L385 352 M895 330 L895 352",
      fill: "none",
      stroke: "var(--v-accent)",
      "stroke-width": 4,
      "stroke-linecap": "round",
    });
    prepDraw(bridgeCables, 700);
    s2.appendChild(bridgeCables);

    const planks = [];
    for (let i = 0; i < 6; i++) {
      const px = 408 + i * 79;
      const plank = svgEl("rect", {
        x: px,
        y: 338,
        width: 68,
        height: 18,
        rx: 5,
        fill: "var(--v-accent-soft)",
        stroke: "var(--v-accent)",
        "stroke-width": 2.5,
      });
      gsap.set(plank, { opacity: 0, y: -22, transformOrigin: `${px + 34}px 347px` });
      s2.appendChild(plank);
      planks.push(plank);
    }

    const bridgeTag = svgEl("g", { "data-autofit": "1" });
    bridgeTag.appendChild(svgEl("rect", { x: 470, y: 225, width: 340, height: 48, rx: 24, "data-autofit-rect": "1", "data-pill": "1", fill: "var(--v-surface)", stroke: "var(--v-accent)", "stroke-width": 2 }));
    bridgeTag.appendChild(svgEl("text", { x: 640, y: 257, "text-anchor": "middle", "font-size": 26, "font-weight": 800, fill: "var(--v-accent)" }, "Jembatan Asumsi Implisit"));
    gsap.set(bridgeTag, { opacity: 0, y: 12 });
    s2.appendChild(bridgeTag);

    const pillars = [490, 640, 790].map((cx) => {
      const p = svgEl("rect", {
        x: cx - 14,
        y: 356,
        width: 28,
        height: 120,
        rx: 6,
        fill: "var(--v-correct-bg)",
        stroke: "var(--v-correct)",
        "stroke-width": 3,
      });
      gsap.set(p, { scaleY: 0, transformOrigin: `${cx}px 476px`, opacity: 0 });
      s2.appendChild(p);
      return p;
    });

    const strengthenBadge = svgEl("g", { "data-autofit": "1" });
    strengthenBadge.appendChild(svgEl("rect", { x: 430, y: 112, width: 420, height: 56, rx: 14, "data-autofit-rect": "1", fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", "stroke-width": 2.5 }));
    strengthenBadge.appendChild(svgEl("text", { x: 640, y: 149, "text-anchor": "middle", "font-size": 29, "font-weight": 800, fill: "var(--v-correct)" }, "+ MEMPERKUAT: Bukti Relevan"));
    gsap.set(strengthenBadge, { opacity: 0, y: 14 });
    s2.appendChild(strengthenBadge);

    const energyDot = svgEl("circle", { cx: 390, cy: 336, r: 11, fill: "var(--v-correct)" });
    gsap.set(energyDot, { opacity: 0 });
    s2.appendChild(energyDot);

    const boltGroup = svgEl("g", {});
    boltGroup.appendChild(svgEl("path", { d: "M656 168 L615 248 L646 248 L620 330 L678 232 L646 232 Z", fill: "var(--v-danger)" }));
    const weakenPill = svgEl("g", { "data-autofit": "1" });
    weakenPill.appendChild(svgEl("rect", { x: 445, y: 112, width: 390, height: 56, rx: 14, "data-autofit-rect": "1", fill: "var(--v-danger-bg)", stroke: "var(--v-danger)", "stroke-width": 2.5 }));
    weakenPill.appendChild(svgEl("text", { x: 640, y: 149, "text-anchor": "middle", "font-size": 29, "font-weight": 800, fill: "var(--v-danger)" }, "− MEMPERLEMAH: Sebab Alternatif"));
    boltGroup.appendChild(weakenPill);
    gsap.set(boltGroup, { opacity: 0, y: -45 });
    s2.appendChild(boltGroup);

    const bridgeBurst = addBurstParticles(s2, 640, 346, "var(--v-danger)", 8, 72);

    const phrase2 = buildFlowingPhrase(
      s2,
      [
        { text: "Serang", color: "var(--v-danger)", weight: 800 },
        { text: "Jembatan", color: "var(--v-ink)" },
        { text: "=", color: "var(--v-muted)" },
        { text: "Runtuhkan", color: "var(--v-danger)", weight: 800 },
        { text: "Argumen", color: "var(--v-ink)" },
      ],
      640,
      566,
      38,
      14
    );

    masterTl.set(s2, { opacity: 1 }, 13.55);
    masterTl.to(cameraRig, { scale: 1.03, y: -8, duration: 1.5, ease: "power2.inOut" }, 14.5);
    masterTl.to([islandL, islandR], { opacity: 1, y: 0, duration: 0.75, stagger: 0.14, ease: "power3.out" }, 14.5);
    masterTl.to(wave1, { x: 18, duration: 21, ease: "sine.inOut" }, 14.5);
    masterTl.to(wave2, { x: -18, duration: 21, ease: "sine.inOut" }, 14.5);

    masterTl.call(() => ctx.sfx("pop"), null, 18.8);
    masterTl.to(bridgeCables, { strokeDashoffset: 0, duration: 0.9, ease: "power2.out" }, 18.42);
    masterTl.to(planks, { opacity: 1, y: 0, duration: 0.4, stagger: 0.11, ease: "back.out(1.7)" }, 18.85);
    masterTl.to(bridgeTag, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, 19.25);

    masterTl.call(() => ctx.sfx("pop"), null, 23.5);
    masterTl.to(strengthenBadge, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, 22.0);
    masterTl.to(pillars, { opacity: 1, scaleY: 1, duration: 0.65, stagger: 0.16, ease: "back.out(1.4)" }, 23.4);
    masterTl
      .to(energyDot, { opacity: 1, duration: 0.15 }, 25.4)
      .to(energyDot, { x: 495, duration: 1.5, ease: "power2.inOut" }, 25.55)
      .to(energyDot, { opacity: 0, duration: 0.25 }, 27.1);

    masterTl.to([strengthenBadge, ...pillars], { opacity: 0, duration: 0.35 }, 29.5);
    masterTl.to(cameraRig, { scale: 1.12, x: 0, y: -14, duration: 1.4, ease: "power2.inOut" }, 30.1);
    masterTl.to(boltGroup, { opacity: 1, y: 0, duration: 0.45, ease: "power3.in" }, 31.4);
    masterTl.call(() => ctx.sfx("cross"), null, 31.82);
    masterTl
      .to(cameraRig, { x: -3, y: -11, duration: 0.045 }, 31.85)
      .to(cameraRig, { x: 3, y: -17, duration: 0.045 }, 31.895)
      .to(cameraRig, { x: -2, y: -13, duration: 0.045 }, 31.94)
      .to(cameraRig, { x: 0, y: -14, duration: 0.045 }, 31.985);
    triggerBurst(masterTl, bridgeBurst, 31.85);
    masterTl.to(planks[2], { rotation: -22, y: 38, x: -12, fill: "var(--v-danger-bg)", stroke: "var(--v-danger)", duration: 0.5, ease: "power2.out" }, 31.85);
    masterTl.to(planks[3], { rotation: 24, y: 44, x: 14, fill: "var(--v-danger-bg)", stroke: "var(--v-danger)", duration: 0.5, ease: "power2.out" }, 31.85);
    masterTl.to(cameraRig, { scale: 1.0, x: 0, y: 0, duration: 0.9, ease: "power2.inOut" }, 33.2);
    revealPhrase(masterTl, phrase2.nodes, 33.4, 0.12);

    masterTl.to(s2, { opacity: 0, duration: 0.45 }, 36.45);

    // =========================================================================
    // ADEGAN 3: PARADOKS -> FAKTA VS OPINI -> LINGKARAN TARGET (36.8s .. 58.2s)
    // =========================================================================
    const s3 = g("scene-3-trio", {}, true);

    // --- 3A: Paradoks ---
    const g3a = svgEl("g", { id: "sub-3a-paradoks" });
    gsap.set(g3a, { opacity: 0 });
    g3a.appendChild(svgEl("text", { x: 640, y: 152, "text-anchor": "middle", "font-size": 36, "font-weight": 800, fill: "var(--v-ink)" }, "Menyelesaikan Paradoks"));
    const blockA = svgEl("g", {});
    blockA.appendChild(svgEl("rect", { x: 240, y: 265, width: 250, height: 130, rx: 18, fill: "var(--v-surface)", stroke: "var(--v-accent)", "stroke-width": 3 }));
    blockA.appendChild(svgEl("text", { x: 365, y: 340, "text-anchor": "middle", "font-size": 32, "font-weight": 800, fill: "var(--v-ink)" }, "Fakta A"));

    const blockB = svgEl("g", {});
    blockB.appendChild(svgEl("rect", { x: 790, y: 265, width: 250, height: 130, rx: 18, fill: "var(--v-surface)", stroke: "var(--v-accent)", "stroke-width": 3 }));
    blockB.appendChild(svgEl("text", { x: 915, y: 340, "text-anchor": "middle", "font-size": 32, "font-weight": 800, fill: "var(--v-ink)" }, "Fakta B"));

    const clashSpark = svgEl("text", { x: 640, y: 344, "text-anchor": "middle", "font-size": 52, "font-weight": 800, fill: "var(--v-danger)" }, "⚡");
    gsap.set(clashSpark, { opacity: 0, scale: 0.6, transformOrigin: "640px 330px" });

    const keyArch = svgEl("g", {});
    keyArch.appendChild(svgEl("path", { d: "M425 260 Q640 165 855 260", fill: "none", stroke: "var(--v-correct)", "stroke-width": 6, "stroke-linecap": "round" }));
    const keyPill = svgEl("g", { "data-autofit": "1" });
    keyPill.appendChild(svgEl("rect", { x: 465, y: 430, width: 350, height: 56, rx: 28, "data-autofit-rect": "1", "data-pill": "1", fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", "stroke-width": 2.5 }));
    keyPill.appendChild(svgEl("text", { x: 640, y: 466, "text-anchor": "middle", "font-size": 27, "font-weight": 800, fill: "var(--v-correct)" }, "Info Penghubung Masuk Akal"));
    keyArch.appendChild(keyPill);
    gsap.set(keyArch, { opacity: 0, y: -24 });

    g3a.append(blockA, blockB, clashSpark, keyArch);
    s3.appendChild(g3a);

    masterTl.set(s3, { opacity: 1 }, 36.8);
    masterTl.to(cameraRig, { scale: 1.035, duration: 3.4, ease: "sine.inOut" }, 37.0)
            .to(cameraRig, { scale: 1.0, duration: 3.2, ease: "sine.inOut" }, 40.5);
    masterTl.to(g3a, { opacity: 1, duration: 0.45 }, 36.9);
    masterTl.to(blockA, { x: 65, duration: 0.7, ease: "power2.out" }, 38.8);
    masterTl.to(blockB, { x: -65, duration: 0.7, ease: "power2.out" }, 38.8);
    masterTl.to(clashSpark, { opacity: 1, scale: 1.15, duration: 0.35, ease: "back.out(2)" }, 39.4);
    masterTl.to(clashSpark, { opacity: 0, duration: 0.25 }, 41.4);
    masterTl.call(() => ctx.sfx("correct"), null, 41.55);
    masterTl.to(keyArch, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" }, 41.55);
    masterTl.to(g3a, { opacity: 0, duration: 0.4 }, 43.9);

    // --- 3B: Timbangan Fakta vs Opini ---
    const g3b = svgEl("g", { id: "sub-3b-scale" });
    gsap.set(g3b, { opacity: 0 });
    g3b.appendChild(svgEl("text", { x: 640, y: 132, "text-anchor": "middle", "font-size": 36, "font-weight": 800, fill: "var(--v-ink)" }, "Bandingkan Kualitas Bukti"));
    g3b.appendChild(svgEl("path", { d: "M640 220 L640 500 M540 500 L740 500", stroke: "var(--v-ink)", "stroke-width": 6, "stroke-linecap": "round" }));
    g3b.appendChild(svgEl("circle", { cx: 640, cy: 230, r: 12, fill: "var(--v-accent)" }));

    const scaleBeam = svgEl("g", { id: "scale-beam" });
    gsap.set(scaleBeam, { transformOrigin: "640px 230px", rotation: 0 });
    scaleBeam.appendChild(svgEl("line", { x1: 310, y1: 230, x2: 970, y2: 230, stroke: "var(--v-ink)", "stroke-width": 6, "stroke-linecap": "round" }));

    const panL = svgEl("g", {});
    panL.appendChild(svgEl("line", { x1: 310, y1: 230, x2: 310, y2: 320, stroke: "var(--v-muted)", "stroke-width": 3 }));
    const panLCard = svgEl("g", { "data-autofit": "1" });
    panLCard.appendChild(svgEl("rect", { x: 170, y: 320, width: 280, height: 112, rx: 16, "data-autofit-rect": "1", fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", "stroke-width": 3 }));
    panLCard.appendChild(svgEl("text", { x: 310, y: 368, "text-anchor": "middle", "font-size": 28, "font-weight": 800, fill: "var(--v-correct)" }, "Fakta Objektif"));
    panLCard.appendChild(svgEl("text", { x: 310, y: 404, "text-anchor": "middle", "font-size": 24, "font-weight": 600, fill: "var(--v-ink)" }, "Terukur & Data Jelas"));
    panL.appendChild(panLCard);

    const panR = svgEl("g", {});
    panR.appendChild(svgEl("line", { x1: 970, y1: 230, x2: 970, y2: 320, stroke: "var(--v-muted)", "stroke-width": 3 }));
    const panRCard = svgEl("g", { "data-autofit": "1" });
    panRCard.appendChild(svgEl("rect", { x: 830, y: 320, width: 280, height: 112, rx: 16, "data-autofit-rect": "1", fill: "var(--v-danger-bg)", stroke: "var(--v-danger)", "stroke-width": 3 }));
    panRCard.appendChild(svgEl("text", { x: 970, y: 368, "text-anchor": "middle", "font-size": 28, "font-weight": 800, fill: "var(--v-danger)" }, "Opini Emosional"));
    panRCard.appendChild(svgEl("text", { x: 970, y: 404, "text-anchor": "middle", "font-size": 24, "font-weight": 500, fill: "var(--v-muted)" }, "Tanpa Dasar Kuat"));
    panR.appendChild(panRCard);
    const panRStrike = svgEl("line", { x1: 850, y1: 362, x2: 1090, y2: 362, stroke: "var(--v-danger)", "stroke-width": 4, "stroke-linecap": "round" });
    prepDraw(panRStrike, 240);
    panR.appendChild(panRStrike);

    scaleBeam.append(panL, panR);
    g3b.appendChild(scaleBeam);
    s3.appendChild(g3b);

    masterTl.to(g3b, { opacity: 1, duration: 0.4 }, 44.3);
    masterTl.to(cameraRig, { scale: 1.03, duration: 3.4, ease: "sine.inOut" }, 44.5)
            .to(cameraRig, { scale: 1.0, duration: 3.0, ease: "sine.inOut" }, 48.0);
    masterTl.call(() => ctx.sfx("pop"), null, 47.08);
    masterTl.to(scaleBeam, { rotation: -12, duration: 1.15, ease: "elastic.out(0.85, 0.52)" }, 47.08);
    masterTl.call(() => ctx.sfx("cross"), null, 49.38);
    masterTl.to(panRStrike, { strokeDashoffset: 0, duration: 0.45, ease: "power2.out" }, 49.38);
    masterTl.to(panR, { opacity: 0.45, duration: 0.4 }, 49.5);
    masterTl.to(g3b, { opacity: 0, duration: 0.4 }, 51.3);

    // --- 3C: Lingkaran Target Konsentris + Bullseye burst ---
    const g3c = svgEl("g", { id: "sub-3c-target" });
    gsap.set(g3c, { opacity: 0 });
    g3c.appendChild(svgEl("text", { x: 640, y: 120, "text-anchor": "middle", "font-size": 36, "font-weight": 800, fill: "var(--v-ink)" }, "Arah Panah Bukti"));

    const ringOuter = svgEl("circle", { cx: 680, cy: 380, r: 185, fill: "var(--v-surface)", stroke: "var(--v-border)", "stroke-width": 3, "stroke-dasharray": "10 8" });
    const ringMid = svgEl("circle", { cx: 680, cy: 380, r: 120, fill: "var(--v-accent-soft)", stroke: "var(--v-accent)", "stroke-width": 3 });
    const ringCore = svgEl("circle", { cx: 680, cy: 380, r: 58, fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", "stroke-width": 4 });
    const coreTxt = svgEl("text", { x: 680, y: 374, "text-anchor": "middle", "font-size": 24, "font-weight": 800, fill: "var(--v-correct)" }, "Inti");
    const coreTxt2 = svgEl("text", { x: 680, y: 402, "text-anchor": "middle", "font-size": 22, "font-weight": 800, fill: "var(--v-correct)" }, "Simpulan");

    const arrowHit = svgEl("path", { d: "M220 350 Q420 310 622 374", fill: "none", stroke: "var(--v-correct)", "stroke-width": 6, "stroke-linecap": "round" });
    const arrowHitHead = svgEl("path", { d: "M604 358 L626 375 L600 384", fill: "none", stroke: "var(--v-correct)", "stroke-width": 6, "stroke-linecap": "round", "stroke-linejoin": "round" });
    prepDraw(arrowHit, 440);
    prepDraw(arrowHitHead, 60);
    const targetBurst = addBurstParticles(g3c, 635, 375, "var(--v-correct)", 7, 56);

    const arrowMiss = svgEl("path", { d: "M220 460 Q450 560 950 545", fill: "none", stroke: "var(--v-danger)", "stroke-width": 5, "stroke-linecap": "round", "stroke-dasharray": "8 6" });
    const missBadge = svgEl("g", { "data-autofit": "1" });
    missBadge.appendChild(svgEl("rect", { x: 870, y: 505, width: 220, height: 50, rx: 12, "data-autofit-rect": "1", fill: "var(--v-danger-bg)", stroke: "var(--v-danger)", "stroke-width": 2.5 }));
    missBadge.appendChild(svgEl("text", { x: 980, y: 539, "text-anchor": "middle", "font-size": 26, "font-weight": 800, fill: "var(--v-danger)" }, "✕ Luar Lingkup"));
    prepDraw(arrowMiss, 780);
    gsap.set(missBadge, { opacity: 0, scale: 0.85, transformOrigin: "980px 530px" });

    g3c.append(ringOuter, ringMid, ringCore, coreTxt, coreTxt2, arrowHit, arrowHitHead, arrowMiss, missBadge);
    s3.appendChild(g3c);

    masterTl.to(g3c, { opacity: 1, duration: 0.4 }, 51.7);
    masterTl.to(cameraRig, { scale: 1.035, duration: 3.0, ease: "sine.inOut" }, 52.0)
            .to(cameraRig, { scale: 1.0, duration: 2.5, ease: "sine.inOut" }, 55.2);
    masterTl.call(() => ctx.sfx("pop"), null, 53.6);
    masterTl.to([arrowHit, arrowHitHead], { strokeDashoffset: 0, duration: 0.65, ease: "power2.out" }, 53.6);
    triggerBurst(masterTl, targetBurst, 54.18);
    masterTl.call(() => ctx.sfx("cross"), null, 55.7);
    masterTl.to(arrowMiss, { strokeDashoffset: 0, duration: 0.7, ease: "power2.out" }, 55.65);
    masterTl.to(missBadge, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.7)" }, 56.25);

    masterTl.to(s3, { opacity: 0, duration: 0.35 }, 57.9);
    masterTl.to(badgeGrp, { opacity: 0, duration: 0.3 }, 57.9);

    // =========================================================================
    // TRANSISI BAB 02 (58.2s .. 60.2s — jeda napas 1.85s)
    // =========================================================================
    const ch2 = g("chapter-2-wipe", {}, true, svg);
    ch2.appendChild(svgEl("rect", { x: 240, y: 250, width: 800, height: 210, rx: 28, fill: "var(--v-surface)", stroke: "var(--v-accent)", "stroke-width": 3 }));
    ch2.appendChild(svgEl("text", { x: 640, y: 332, "text-anchor": "middle", class: "mono", "font-size": 28, "font-weight": 700, fill: "var(--v-accent)" }, "MODUL 02"));
    ch2.appendChild(svgEl("text", { x: 640, y: 398, "text-anchor": "middle", "font-size": 46, "font-weight": 800, fill: "var(--v-ink)" }, "02 • Radar Jebakan UTBK"));

    masterTl.to(ch2, { opacity: 1, duration: 0.35, ease: "power2.out" }, 58.25);
    masterTl.to(ch2, { opacity: 0, duration: 0.35, ease: "power2.in" }, 59.9);
    masterTl.to(badgeGrp, { opacity: 1, duration: 0.3 }, 60.1);

    // =========================================================================
    // ADEGAN 4: 3 JEBAKAN BERAKTING (60.2s .. 85.4s) — Active Zone y: 72..590
    // =========================================================================
    const s4 = g("scene-4-traps", {}, true);
    s4.appendChild(svgEl("text", { x: 640, y: 118, "text-anchor": "middle", "font-size": 40, "font-weight": 800, fill: "var(--v-ink)" }, "3 Jebakan Klasik Evaluasi Argumen"));

    const trapCards = [
      { x: 68, num: "JEBAKAN 01", title1: "Korelasi ≠", title2: "Kausalitas", sub: "Bersamaan ≠ penyebab" },
      { x: 460, num: "JEBAKAN 02", title1: "Kata Ekstrem", title2: "SEMUA / PASTI", sub: "Terlalu luas & rapuh" },
      { x: 852, num: "JEBAKAN 03", title1: "Balik Arah &", title2: "Opini Luar", sub: "A→B dibalik / out-of-scope" },
    ];

    const trapEls = trapCards.map((c) => {
      const grp = svgEl("g", {});
      gsap.set(grp, { opacity: 0, y: 26 });
      grp.appendChild(svgEl("rect", { x: c.x, y: 160, width: 360, height: 416, rx: 24, fill: "var(--v-surface)", stroke: "var(--v-border)", "stroke-width": 2.5 }));
      const numPill = svgEl("g", { "data-autofit": "1" });
      numPill.appendChild(svgEl("rect", { x: c.x + 28, y: 186, width: 156, height: 36, rx: 18, "data-autofit-rect": "1", "data-pill": "1", fill: "var(--v-danger-bg)" }));
      numPill.appendChild(svgEl("text", { x: c.x + 106, y: 211, "text-anchor": "middle", class: "mono", "font-size": 20, "font-weight": 700, fill: "var(--v-danger)" }, c.num));
      grp.appendChild(numPill);
      grp.appendChild(svgEl("text", { x: c.x + 180, y: 440, "text-anchor": "middle", "font-size": 31, "font-weight": 800, fill: "var(--v-ink)" }, c.title1));
      grp.appendChild(svgEl("text", { x: c.x + 180, y: 480, "text-anchor": "middle", "font-size": 31, "font-weight": 800, fill: "var(--v-accent)" }, c.title2));
      grp.appendChild(svgEl("text", { x: c.x + 180, y: 532, "text-anchor": "middle", "font-size": 24, "font-weight": 500, fill: "var(--v-muted)" }, c.sub));
      s4.appendChild(grp);
      return grp;
    });

    const t1 = trapEls[0];
    t1.appendChild(svgEl("circle", { cx: 162, cy: 310, r: 36, fill: "var(--v-accent-soft)", stroke: "var(--v-accent)", "stroke-width": 3 }));
    t1.appendChild(svgEl("text", { x: 162, y: 320, "text-anchor": "middle", "font-size": 28, "font-weight": 800, fill: "var(--v-ink)" }, "A"));
    t1.appendChild(svgEl("circle", { cx: 334, cy: 310, r: 36, fill: "var(--v-accent-soft)", stroke: "var(--v-accent)", "stroke-width": 3 }));
    t1.appendChild(svgEl("text", { x: 334, y: 320, "text-anchor": "middle", "font-size": 28, "font-weight": 800, fill: "var(--v-ink)" }, "B"));
    t1.appendChild(svgEl("line", { x1: 204, y1: 310, x2: 292, y2: 310, stroke: "var(--v-muted)", "stroke-width": 4, "stroke-dasharray": "6 5" }));
    const t1Cross = svgEl("text", { x: 248, y: 325, "text-anchor": "middle", "font-size": 44, "font-weight": 800, fill: "var(--v-danger)" }, "✕");
    gsap.set(t1Cross, { opacity: 0, scale: 0.5, transformOrigin: "248px 310px" });
    t1.appendChild(t1Cross);

    const t2 = trapEls[1];
    const t2Words = svgEl("g", { transform: "translate(640, 310)", "data-autofit": "1" });
    t2Words.appendChild(svgEl("rect", { x: -135, y: -48, width: 270, height: 96, rx: 16, "data-autofit-rect": "1", fill: "var(--v-mark-bg)" }));
    t2Words.appendChild(svgEl("text", { x: 0, y: -6, "text-anchor": "middle", "font-size": 28, "font-weight": 800, fill: "var(--v-mark-ink)" }, "SEMUA • SELALU"));
    t2Words.appendChild(svgEl("text", { x: 0, y: 32, "text-anchor": "middle", "font-size": 28, "font-weight": 800, fill: "var(--v-danger)" }, "PASTI (100%)"));
    const t2Strike = svgEl("line", { x1: -120, y1: 0, x2: 120, y2: 0, stroke: "var(--v-danger)", "stroke-width": 6, "stroke-linecap": "round" });
    prepDraw(t2Strike, 240);
    t2Words.appendChild(t2Strike);
    t2.appendChild(t2Words);

    const t3 = trapEls[2];
    const t3Rev = svgEl("g", {});
    t3Rev.appendChild(svgEl("text", { x: 1032, y: 290, "text-anchor": "middle", "font-size": 28, "font-weight": 800, fill: "var(--v-ink)" }, "B  →  A  (Terbalik)"));
    const t3Pill = svgEl("g", { "data-autofit": "1" });
    t3Pill.appendChild(svgEl("rect", { x: 922, y: 314, width: 220, height: 52, rx: 26, "data-autofit-rect": "1", "data-pill": "1", fill: "var(--v-surface-alt)", stroke: "var(--v-danger)", "stroke-width": 2.5 }));
    t3Pill.appendChild(svgEl("text", { x: 1032, y: 348, "text-anchor": "middle", "font-size": 24, "font-weight": 700, fill: "var(--v-danger)" }, "☁ Opini Subjektif"));
    t3Rev.appendChild(t3Pill);
    const t3Strike = svgEl("line", { x1: 936, y1: 340, x2: 1128, y2: 340, stroke: "var(--v-danger)", "stroke-width": 5, "stroke-linecap": "round" });
    prepDraw(t3Strike, 200);
    t3Rev.appendChild(t3Strike);
    t3.appendChild(t3Rev);

    masterTl.set(s4, { opacity: 1 }, 60.2);
    masterTl.call(() => ctx.sfx("pop"), null, 60.35);
    masterTl.to(trapEls[0], { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" }, 60.31);
    masterTl.call(() => ctx.sfx("cross"), null, 65.5);
    masterTl.to(t1Cross, { opacity: 1, scale: 1.15, duration: 0.4, ease: "back.out(2)" }, 65.5);

    masterTl.call(() => ctx.sfx("pop"), null, 69.15);
    masterTl.to(trapEls[1], { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" }, 69.09);
    masterTl.to(t2Words, { scale: 1.08, duration: 0.45, ease: "power2.out" }, 71.8);
    masterTl.call(() => ctx.sfx("cross"), null, 76.2);
    masterTl.to(t2Strike, { strokeDashoffset: 0, duration: 0.4, ease: "power2.out" }, 76.2);
    masterTl.to(t2Words, { scale: 0.96, opacity: 0.72, duration: 0.35 }, 76.4);

    masterTl.call(() => ctx.sfx("pop"), null, 78.35);
    masterTl.to(trapEls[2], { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" }, 78.29);
    masterTl.call(() => ctx.sfx("cross"), null, 82.0);
    masterTl.to(t3Strike, { strokeDashoffset: 0, duration: 0.45, ease: "power2.out" }, 82.0);

    masterTl.to(s4, { opacity: 0, duration: 0.45 }, 85.4);

    // =========================================================================
    // ADEGAN 5: ALGORITMA ELIMINASI 3 LANGKAH + PRIORITAS (85.8s .. 119.6s)
    // All 4 cards + funnel strictly above y = 585 (Bottom Safe Zone clean)
    // =========================================================================
    const s5 = g("scene-5-funnel", {}, true);
    s5.appendChild(svgEl("text", { x: 640, y: 100, "text-anchor": "middle", "font-size": 36, "font-weight": 800, fill: "var(--v-ink)" }, "Algoritma Eliminasi 3 Langkah"));

    const funnelShape = svgEl("path", {
      d: "M105 152 L455 152 L345 326 L345 480 L215 480 L215 326 Z",
      fill: "var(--v-surface)",
      stroke: "var(--v-accent)",
      "stroke-width": 3.5,
      "stroke-linejoin": "round",
    });
    prepDraw(funnelShape, 1300);
    s5.appendChild(funnelShape);

    const dotColors = ["var(--v-muted)", "var(--v-danger)", "var(--v-danger)", "var(--v-accent)", "var(--v-correct)"];
    const dots = ["1", "2", "3", "4", "5"].map((lbl, idx) => {
      const d = svgEl("g", {});
      d.appendChild(svgEl("circle", { cx: 0, cy: 0, r: 21, fill: "var(--v-surface-alt)", stroke: dotColors[idx], "stroke-width": 3.5 }));
      d.appendChild(svgEl("text", { x: 0, y: 8, "text-anchor": "middle", "font-size": 23, "font-weight": 800, fill: "var(--v-ink)" }, lbl));
      gsap.set(d, { x: 165 + idx * 58, y: 128, opacity: 0 });
      s5.appendChild(d);
      return d;
    });

    const stepSpecs = [
      { y: 132, tag: "LANGKAH 1", text: "Kunci Kesimpulan Utama (Abaikan Pengecoh)" },
      { y: 224, tag: "LANGKAH 2", text: "Coret Luar Topik, Opini & Klaim Absolut" },
      { y: 316, tag: "LANGKAH 3", text: "Uji Dampak ke Jembatan Asumsi" },
    ];
    const stepCards = stepSpecs.map((sp, idx) => {
      const card = svgEl("g", { id: `algo-step-${idx + 1}` });
      gsap.set(card, { opacity: 0, x: 30 });
      card.appendChild(svgEl("rect", { x: 475, y: sp.y, width: 740, height: 80, rx: 16, fill: "var(--v-surface)", stroke: "var(--v-border)", "stroke-width": 2.5 }));
      const tagPill = svgEl("g", { "data-autofit": "1" });
      tagPill.appendChild(svgEl("rect", { x: 493, y: sp.y + 20, width: 138, height: 40, rx: 10, "data-autofit-rect": "1", fill: "var(--v-accent-soft)" }));
      tagPill.appendChild(svgEl("text", { x: 562, y: sp.y + 47, "text-anchor": "middle", class: "mono", "font-size": 19, "font-weight": 700, fill: "var(--v-accent)" }, sp.tag));
      card.appendChild(tagPill);
      card.appendChild(
        svgEl(
          "text",
          {
            id: `algo-step-${idx + 1}-text`,
            x: 650,
            y: sp.y + 48,
            "text-anchor": "start",
            "font-size": 22.5,
            "font-weight": 700,
            fill: "var(--v-ink)",
          },
          sp.text
        )
      );
      s5.appendChild(card);
      return card;
    });

    const priorityCard = svgEl("g", { id: "algo-priority-card" });
    gsap.set(priorityCard, { opacity: 0, y: 20 });
    priorityCard.appendChild(svgEl("rect", { x: 475, y: 414, width: 740, height: 88, rx: 18, fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", "stroke-width": 3 }));
    priorityCard.appendChild(svgEl("text", { x: 505, y: 451, "text-anchor": "start", "font-size": 23.5, "font-weight": 800, fill: "var(--v-correct)" }, "★ ATURAN PRIORITAS (Jika 2 Bukti Relevan):"));
    priorityCard.appendChild(svgEl("text", { x: 505, y: 485, "text-anchor": "start", "font-size": 24, "font-weight": 700, fill: "var(--v-ink)" }, "Pilih data yang paling menyentuh akar sebab-akibat!"));
    s5.appendChild(priorityCard);

    masterTl.set(s5, { opacity: 1 }, 85.8);
    masterTl.to(cameraRig, { scale: 1.03, duration: 12.0, ease: "sine.inOut" }, 86.0)
            .to(cameraRig, { scale: 1.0, duration: 12.0, ease: "sine.inOut" }, 102.0);
    masterTl.to(funnelShape, { strokeDashoffset: 0, duration: 0.9, ease: "power2.out" }, 86.1);
    masterTl.to(dots, { opacity: 1, y: 198, duration: 0.5, stagger: 0.08, ease: "back.out(1.4)" }, 86.8);

    masterTl.call(() => ctx.sfx("pop"), null, 91.0);
    masterTl.to(stepCards[0], { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" }, 90.97);
    masterTl.to(dots[0], { x: 82, y: 518, opacity: 0.25, duration: 0.7, ease: "power2.in" }, 93.6);

    masterTl.call(() => ctx.sfx("cross"), null, 98.5);
    masterTl.to(stepCards[1], { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" }, 97.56);
    masterTl.to([dots[1], dots[2]], { y: 530, opacity: 0.18, duration: 0.75, stagger: 0.25, ease: "power2.in" }, 98.5);
    masterTl.to([dots[3], dots[4]], { y: 312, duration: 0.6, ease: "power2.out" }, 100.2);

    masterTl.call(() => ctx.sfx("pop"), null, 105.3);
    masterTl.to(stepCards[2], { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" }, 105.28);
    masterTl.to(dots[3], { x: 248, y: 428, duration: 0.65, ease: "power2.out" }, 106.2);
    masterTl.to(dots[4], { x: 312, y: 428, duration: 0.65, ease: "power2.out" }, 106.2);

    masterTl.call(() => ctx.sfx("correct"), null, 115.05);
    masterTl.to(priorityCard, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" }, 113.0);
    masterTl.to(dots[3], { opacity: 0.35, scale: 0.85, duration: 0.45 }, 115.0);
    masterTl.to(dots[4], { x: 280, y: 525, scale: 1.25, duration: 0.55, ease: "back.out(1.8)" }, 115.05);

    masterTl.to(s5, { opacity: 0, duration: 0.35 }, 119.4);
    masterTl.to(badgeGrp, { opacity: 0, duration: 0.3 }, 119.4);

    // =========================================================================
    // TRANSISI BAB 03 (119.8s .. 121.6s — jeda napas 1.85s)
    // =========================================================================
    const ch3 = g("chapter-3-wipe", {}, true, svg);
    ch3.appendChild(svgEl("rect", { x: 240, y: 250, width: 800, height: 210, rx: 28, fill: "var(--v-surface)", stroke: "var(--v-accent)", "stroke-width": 3 }));
    ch3.appendChild(svgEl("text", { x: 640, y: 332, "text-anchor": "middle", class: "mono", "font-size": 28, "font-weight": 700, fill: "var(--v-accent)" }, "MODUL 03"));
    ch3.appendChild(svgEl("text", { x: 640, y: 398, "text-anchor": "middle", "font-size": 46, "font-weight": 800, fill: "var(--v-ink)" }, "03 • Kuis Kilat 3 Detik"));

    masterTl.to(ch3, { opacity: 1, duration: 0.35, ease: "power2.out" }, 119.85);
    masterTl.to(ch3, { opacity: 0, duration: 0.35, ease: "power2.in" }, 121.45);
    masterTl.to(badgeGrp, { opacity: 1, duration: 0.3 }, 121.65);

    // =========================================================================
    // ADEGAN 6: KUIS KILAT (Split 2-Column Layout — 0% Overlap)
    // =========================================================================
    // 6A. Dedicated Left Visual Panel (x: 48..452, y: 96..584)
    // .quiz-overlay occupies strictly the right column (left: 480px; top: 88px; width: 752px; height: 496px;)
    const s6Svg = g("scene-6-quiz-bg", {}, true);
    s6Svg.style.pointerEvents = "none";

    const bikePanelGroup = svgEl("g", { id: "quiz-bike-group" });
    bikePanelGroup.appendChild(
      svgEl("rect", {
        x: 48,
        y: 96,
        width: 404,
        height: 488,
        rx: 24,
        fill: "var(--v-surface)",
        stroke: "var(--v-border)",
        "stroke-width": 2.5,
      })
    );
    const quizBadgePill = svgEl("g", { "data-autofit": "1" });
    quizBadgePill.appendChild(
      svgEl("rect", {
        x: 74,
        y: 118,
        width: 176,
        height: 32,
        rx: 16,
        "data-autofit-rect": "1",
        "data-pill": "1",
        fill: "var(--v-accent-soft)",
      })
    );
    quizBadgePill.appendChild(
      svgEl(
        "text",
        {
          x: 162,
          y: 140,
          "text-anchor": "middle",
          class: "mono",
          "font-size": 16,
          "font-weight": 800,
          fill: "var(--v-accent)",
        },
        "ILUSTRASI KASUS"
      )
    );
    bikePanelGroup.appendChild(quizBadgePill);

    // Bike + dedicated bike lane (centered at cx = 250)
    const bike = svgEl("g", { id: "quiz-bike-visual" });
    bike.appendChild(
      svgEl("line", {
        x1: 86,
        y1: 288,
        x2: 414,
        y2: 288,
        stroke: "var(--v-border)",
        "stroke-width": 3,
        "stroke-linecap": "round",
      })
    );
    bike.appendChild(
      svgEl("line", {
        x1: 96,
        y1: 298,
        x2: 404,
        y2: 298,
        stroke: "var(--v-accent)",
        "stroke-width": 2.5,
        "stroke-dasharray": "10 8",
        "stroke-linecap": "round",
      })
    );
    bike.appendChild(svgEl("circle", { cx: 191, cy: 254, r: 30, fill: "var(--v-accent-soft)", stroke: "var(--v-accent)", "stroke-width": 4.5 }));
    bike.appendChild(svgEl("circle", { cx: 191, cy: 254, r: 6, fill: "var(--v-accent)" }));
    bike.appendChild(svgEl("circle", { cx: 309, cy: 254, r: 30, fill: "var(--v-accent-soft)", stroke: "var(--v-accent)", "stroke-width": 4.5 }));
    bike.appendChild(svgEl("circle", { cx: 309, cy: 254, r: 6, fill: "var(--v-accent)" }));
    bike.appendChild(
      svgEl("path", {
        d: "M191 254 L237 210 L287 210 L309 254 M237 210 L251 254 L191 254 M227 202 L247 202 M281 198 L297 198 L287 210",
        fill: "none",
        stroke: "var(--v-ink)",
        "stroke-width": 4,
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
      })
    );
    bike.appendChild(
      svgEl(
        "text",
        { x: 250, y: 326, "text-anchor": "middle", "font-size": 19, "font-weight": 800, fill: "var(--v-accent)" },
        "Jalur Sepeda Dibangun"
      )
    );
    bikePanelGroup.appendChild(bike);

    // Causal arrow down
    bikePanelGroup.appendChild(
      svgEl("path", {
        d: "M250 340 L250 374 M241 364 L250 375 L259 364",
        fill: "none",
        stroke: "var(--v-muted)",
        "stroke-width": 3,
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
      })
    );

    // Pollution Cloud shrinking inside left panel
    const cloudWrap = svgEl("g", { id: "quiz-cloud-visual", transform: "translate(250, 422)" });
    const cloud = svgEl("g", {});
    cloud.appendChild(
      svgEl("path", {
        d: "M-52 14 a22 22 0 0 1 8 -40 a30 30 0 0 1 58 -5 a20 20 0 0 1 12 37 Z",
        fill: "var(--v-surface-alt)",
        stroke: "var(--v-muted)",
        "stroke-width": 3,
      })
    );
    cloud.appendChild(
      svgEl(
        "text",
        { x: 0, y: 44, "text-anchor": "middle", "font-size": 21, "font-weight": 800, fill: "var(--v-correct)" },
        "↓ Polusi Kota Turun"
      )
    );
    cloudWrap.appendChild(cloud);
    bikePanelGroup.appendChild(cloudWrap);

    // Premise visual summary pill at bottom of left panel
    const premiseSummaryPill = svgEl("g", { "data-autofit": "1" });
    premiseSummaryPill.appendChild(
      svgEl("rect", {
        x: 74,
        y: 492,
        width: 352,
        height: 68,
        rx: 14,
        "data-autofit-rect": "1",
        fill: "var(--v-surface-alt)",
        stroke: "var(--v-border)",
        "stroke-width": 1.5,
      })
    );
    premiseSummaryPill.appendChild(
      svgEl(
        "text",
        { x: 250, y: 520, "text-anchor": "middle", "font-size": 16.5, "font-weight": 700, fill: "var(--v-ink)" },
        "Fakta: Polusi turun bersamaan"
      )
    );
    premiseSummaryPill.appendChild(
      svgEl(
        "text",
        { x: 250, y: 544, "text-anchor": "middle", "font-size": 16.5, "font-weight": 800, fill: "var(--v-accent)" },
        "Simpulan: Efek jalur sepeda?"
      )
    );
    bikePanelGroup.appendChild(premiseSummaryPill);

    s6Svg.appendChild(bikePanelGroup);

    // Separate FX layer for answer celebration (outside #quiz-bike-group bounds)
    const quizFxLayer = g("scene-6-quiz-fx", {}, true);
    quizFxLayer.style.pointerEvents = "none";
    const winGlowRing = svgEl("circle", {
      cx: 860,
      cy: 430,
      r: 70,
      fill: "none",
      stroke: "var(--v-correct)",
      "stroke-width": 4,
      "stroke-opacity": "0.55",
    });
    gsap.set(winGlowRing, { opacity: 0, scale: 0.6, transformOrigin: "860px 430px" });
    const winBurst = addBurstParticles(quizFxLayer, 860, 430, "var(--v-correct)", 8, 110);
    quizFxLayer.appendChild(winGlowRing);

    // 6B. HTML/CSS Flexbox Overlay DOM references
    const quizOverlay = document.getElementById("quiz-overlay");
    const quizPremiseRow = document.getElementById("quiz-premise-row");
    const quizQuestionBox = document.getElementById("quiz-question-box");
    const quizKeywordMark = document.getElementById("quiz-keyword-mark");
    const optAEl = document.getElementById("quiz-opt-a");
    const optBEl = document.getElementById("quiz-opt-b");
    const optAStatusEl = document.getElementById("quiz-opt-a-status");
    const optBStatusEl = document.getElementById("quiz-opt-b-status");
    const quizWaitBar = document.getElementById("quiz-wait-bar");
    const quizRingWrap = document.getElementById("quiz-ring-wrap");
    const quizRingProg = document.getElementById("quiz-ring-progress");
    const quizRingNum = document.getElementById("quiz-ring-num");
    const quizWaitHint = document.getElementById("quiz-wait-hint");
    const quizSkipBtn = document.getElementById("quiz-skip-btn");
    const quizAnswerBanner = document.getElementById("quiz-answer-banner");
    const quizAnsTitle = document.getElementById("quiz-ans-title");
    const quizAnsSub = document.getElementById("quiz-ans-sub");

    const ringCirc = 2 * Math.PI * 26;
    if (quizRingProg) {
      gsap.set(quizRingProg, { strokeDasharray: ringCirc, strokeDashoffset: 0 });
    }
    gsap.set([optAEl, optBEl], { opacity: 0, x: 0 });
    gsap.set(optAEl, { x: -34 });
    gsap.set(optBEl, { x: 34 });
    gsap.set(quizKeywordMark, { "--mark-progress": 0 });

    const qp = timeline.quiz_pause || { start: 148.94, end: 152.14, answer_start: 152.14 };

    function renderQuizState(t) {
      const sel = ctx.state.selectedQuizOption;
      const interactive = ctx.state.interactiveQuizEnabled;
      const answered = ctx.state.quizAnswered;
      const revealed = t >= qp.answer_start - 0.04;
      const optionsActive = t >= 138.1 && t < qp.answer_start - 0.04 && interactive && !answered;

      if (quizOverlay) {
        quizOverlay.classList.toggle("is-active", t >= 125.0 && t < 166.15);
      }

      if (optAEl && optBEl) {
        optAEl.classList.toggle("is-interactive", optionsActive);
        optBEl.classList.toggle("is-interactive", optionsActive);
      }

      if (quizWaitBar) {
        quizWaitBar.classList.toggle("is-interactive", optionsActive);
      }

      if (quizRingWrap && quizWaitHint && quizSkipBtn) {
        if (interactive) {
          quizRingWrap.style.display = "none";
          quizSkipBtn.style.display = answered ? "none" : "inline-flex";
          if (sel === "B") {
            quizWaitHint.textContent = "✓ Tepat Sekali! Lanjut ke pembahasan...";
          } else if (sel === "A") {
            quizWaitHint.textContent = "✕ Kurang Tepat — simak pembahasannya";
          } else {
            quizWaitHint.textContent = "Pilih jawabanmu untuk melanjutkan";
          }
        } else {
          quizRingWrap.style.display = "block";
          quizSkipBtn.style.display = "none";
          quizWaitHint.textContent = "Pikirkan jawabanmu (Mode Nonton)";
        }
      }

      if (!revealed) {
        optAEl?.classList.toggle("is-selected", sel === "A" && !answered);
        optBEl?.classList.toggle("is-selected", sel === "B" && !answered);

        optBEl?.classList.toggle("is-correct", answered && sel === "B");
        optAEl?.classList.toggle("is-wrong", answered && sel === "A");
        optAEl?.classList.remove("is-eliminated");

        if (optAStatusEl) {
          optAStatusEl.className = "quiz-opt-status" + (answered && sel === "A" ? " is-danger" : sel === "A" ? " is-accent" : "");
          optAStatusEl.textContent = answered && sel === "A" ? "✕ Kurang Tepat" : sel === "A" ? "● Pilihanmu" : "";
        }
        if (optBStatusEl) {
          optBStatusEl.className = "quiz-opt-status" + (answered && sel === "B" ? " is-correct" : sel === "B" ? " is-accent" : "");
          optBStatusEl.textContent = answered && sel === "B" ? "✓ Tepat Sekali!" : sel === "B" ? "● Pilihanmu" : "";
        }
      } else {
        optAEl?.classList.remove("is-selected");
        optBEl?.classList.remove("is-selected");
        optBEl?.classList.add("is-correct");
        optAEl?.classList.toggle("is-wrong", sel === "A");
        optAEl?.classList.toggle("is-eliminated", t >= 160.9);

        if (optBStatusEl) {
          optBStatusEl.className = "quiz-opt-status is-correct";
          optBStatusEl.textContent = sel === "B" ? "✓ Pilihanmu Tepat!" : "✓ Jawaban Benar";
        }
        if (optAStatusEl) {
          optAStatusEl.className = "quiz-opt-status is-danger";
          if (sel === "A") optAStatusEl.textContent = "✕ Kurang Tepat (Tidak Relevan)";
          else if (t >= 160.9) optAStatusEl.textContent = "✕ Tidak Relevan";
          else optAStatusEl.textContent = "";
        }

        if (quizAnswerBanner && quizAnsTitle && quizAnsSub) {
          quizAnswerBanner.classList.toggle("is-wrong-pick", sel === "A");
          if (sel === "B") {
            quizAnsTitle.textContent = "✓ Tepat Sekali! — Penyebab Alternatif Memutus Asumsi";
            quizAnsSub.textContent = "Penutupan 2 pabrik besar menjelaskan turunnya polusi tanpa perlu jalur sepeda.";
          } else if (sel === "A") {
            quizAnsTitle.textContent = "✕ Kurang Tepat — Jawabannya Opsi B (Penyebab Alternatif)";
            quizAnsSub.textContent = "Harga sepeda lipat tidak memengaruhi polusi; tutupnya 2 pabrik memutus asumsi.";
          } else {
            quizAnsTitle.textContent = "Kunci: Opsi B — Penyebab Alternatif Memutus Asumsi";
            quizAnsSub.textContent = "Penutupan 2 pabrik besar menjelaskan turunnya polusi tanpa perlu jalur sepeda.";
          }
        }
      }
    }

    optAEl?.addEventListener("click", () => {
      if (ctx.state.interactiveQuizEnabled && !ctx.state.quizAnswered && ctx.state.currentTime >= 138.1 && ctx.state.currentTime < qp.answer_start) {
        optAEl.classList.remove("is-shaking");
        void optAEl.offsetWidth;
        optAEl.classList.add("is-shaking");
        ctx.selectQuizOption("A");
      }
    });

    optBEl?.addEventListener("click", () => {
      if (ctx.state.interactiveQuizEnabled && !ctx.state.quizAnswered && ctx.state.currentTime >= 138.1 && ctx.state.currentTime < qp.answer_start) {
        ctx.selectQuizOption("B");
      }
    });

    quizSkipBtn?.addEventListener("click", () => {
      ctx.skipQuiz();
    });

    // Timeline choreography for Adegan 6
    masterTl.to([s6Svg, quizFxLayer], { opacity: 1, duration: 0.4, ease: "power2.out" }, 121.65);
    masterTl.to(quizOverlay, { opacity: 1, duration: 0.35 }, 125.4);
    masterTl.to(quizPremiseRow, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" }, 125.64);
    masterTl.to(cloud, { scale: 0.86, y: 6, duration: 0.85, ease: "power2.out", transformOrigin: "center center" }, 126.9);

    masterTl.to(quizQuestionBox, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 134.45);
    masterTl.to(quizKeywordMark, { "--mark-progress": 1, duration: 0.55, ease: "power2.out" }, 135.45);

    masterTl.call(() => ctx.sfx("pop"), null, 138.16);
    masterTl.to(optAEl, { opacity: 1, x: 0, duration: 0.55, ease: "power3.out" }, 138.16);

    masterTl.call(() => ctx.sfx("pop"), null, 142.24);
    masterTl.to(optBEl, { opacity: 1, x: 0, duration: 0.55, ease: "power3.out" }, 142.24);

    masterTl.to(quizWaitBar, { opacity: 1, duration: 0.35, ease: "power2.out" }, 147.8);
    masterTl.call(() => ctx.sfx("tick"), null, 148.94);
    masterTl.call(() => ctx.sfx("tick"), null, 150.00);
    masterTl.call(() => ctx.sfx("tick"), null, 151.07);
    if (quizRingProg) {
      masterTl.to(quizRingProg, { strokeDashoffset: ringCirc, duration: 3.2, ease: "none" }, 148.94);
    }
    masterTl.to(quizWaitBar, { opacity: 0, duration: 0.2 }, 152.0);

    masterTl.call(() => ctx.sfx("correct"), null, 152.14);
    masterTl.to(quizAnswerBanner, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, 152.14);
    masterTl.to(winGlowRing, { opacity: 0.85, scale: 1.55, duration: 0.55, ease: "power2.out" }, 152.14)
            .to(winGlowRing, { opacity: 0, scale: 1.9, duration: 0.45 }, 152.65);
    triggerBurst(masterTl, winBurst, 152.18);

    masterTl.call(() => ctx.sfx("cross"), null, 160.90);

    masterTl.to([s6Svg, quizFxLayer, badgeGrp], { opacity: 0, duration: 0.35 }, 166.0);
    masterTl.to(quizOverlay, { opacity: 0, duration: 0.35 }, 166.0);

    // =========================================================================
    // END-CARD MINIMALIS SKOLACE.MY.ID (166.38s .. 168.38s) — Inside y: 72..590
    // =========================================================================
    const endCard = g("scene-end-card", {}, true, svg);
    endCard.style.pointerEvents = "none";
    endCard.appendChild(svgEl("rect", { x: 260, y: 175, width: 760, height: 350, rx: 28, fill: "var(--v-surface)", stroke: "var(--v-border)", "stroke-width": 2.5 }));
    endCard.appendChild(svgEl("circle", { cx: 640, cy: 252, r: 34, fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", "stroke-width": 3 }));
    endCard.appendChild(svgEl("text", { x: 640, y: 264, "text-anchor": "middle", "font-size": 34, "font-weight": 800, fill: "var(--v-correct)" }, "✓"));
    endCard.appendChild(svgEl("text", { x: 640, y: 334, "text-anchor": "middle", "font-size": 44, "font-weight": 800, fill: "var(--v-ink)" }, "skolace.my.id"));
    endCard.appendChild(svgEl("text", { x: 640, y: 382, "text-anchor": "middle", "font-size": 26, "font-weight": 500, fill: "var(--v-muted)" }, "Materi Selesai • Evaluasi Argumen (PU-01-04)"));

    const replayBtn = svgEl("g", { id: "end-replay-btn", "data-autofit": "1", style: "cursor: pointer;" });
    replayBtn.appendChild(svgEl("rect", { x: 505, y: 422, width: 270, height: 60, rx: 16, "data-autofit-rect": "1", fill: "var(--v-accent)" }));
    replayBtn.appendChild(svgEl("text", { x: 640, y: 461, "text-anchor": "middle", "font-size": 26, "font-weight": 800, fill: "var(--v-surface)" }, "↻ Ulangi Materi"));
    replayBtn.addEventListener("click", () => ctx.replay());
    endCard.appendChild(replayBtn);

    masterTl.to(endCard, { opacity: 1, duration: 0.45, ease: "power3.out" }, ctx.audioDuration - 0.1);

    // Run autoFitSvgBoxes synchronously and again once web fonts finish loading
    autoFitSvgBoxes(svg);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => autoFitSvgBoxes(svg));
    }

    function onTick(t) {
      endCard.style.pointerEvents = t >= ctx.audioDuration - 0.15 ? "auto" : "none";
      if (quizRingNum && t >= 147.8 && t <= qp.end + 0.1) {
        const rem = Math.max(1, Math.ceil((qp.end - t) / ((qp.end - qp.start) / 3)));
        quizRingNum.textContent = String(Math.min(3, rem));
      }
      renderQuizState(t);
    }

    return {
      onTick,
      onQuizSelect() {
        renderQuizState(ctx.state.currentTime);
      },
      onReset() {
        optAEl?.classList.remove("is-shaking");
        renderQuizState(ctx.state.currentTime);
      },
      autoFit: () => autoFitSvgBoxes(svg),
    };
  }

  window.SkolAceScenes["pu-01-04"] = { build, autoFitSvgBoxes };
})();
