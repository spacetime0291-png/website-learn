/**
 * SkolAce Multi-Part Acting SVG Props Library (28 Props across PU, PK/PM, PBM/PPU, LBI/LBE)
 * Rules:
 *  - ZERO hardcoded hex colors — every fill/stroke uses var(--v-*).
 *  - Multi-part <g data-part="..."> sub-elements animated individually via SkolAceMotionKit.
 *  - Responsive viewBox so every prop scales cleanly inside Flex slots (0% overlap / 0% clip).
 */

(function () {
  "use strict";

  const MK = () => window.SkolAceMotionKit;
  const el = (tag, attrs, text) => MK().svgEl(tag, attrs, text);

  function makeSvg(viewBox, className = "sp-prop-svg") {
    return el("svg", {
      viewBox,
      preserveAspectRatio: "xMidYMid meet",
      class: className,
      "aria-hidden": "true",
    });
  }

  function pill(cx, cy, w, h, text, opts = {}) {
    const g = el("g", { "data-autofit": "1", "data-part": opts.part || "pill" });
    g.appendChild(
      el("rect", {
        x: cx - w / 2,
        y: cy - h / 2,
        width: w,
        height: h,
        rx: opts.pill === false ? 12 : h / 2,
        "data-autofit-rect": "1",
        ...(opts.pill === false ? {} : { "data-pill": "1" }),
        fill: opts.fill || "var(--v-surface)",
        stroke: opts.stroke || "var(--v-accent)",
        "stroke-width": opts.strokeWidth || 2.5,
      })
    );
    g.appendChild(
      el(
        "text",
        {
          x: cx,
          y: cy + (opts.fontSize ? opts.fontSize * 0.34 : 7),
          "text-anchor": "middle",
          "font-size": opts.fontSize || 20,
          "font-weight": 800,
          class: opts.mono ? "mono" : null,
          fill: opts.ink || "var(--v-ink)",
        },
        text
      )
    );
    return g;
  }

  // =========================================================================
  // KELOMPOK A — LOGIKA & PENALARAN UMUM (PU)
  // =========================================================================

  // 1. cafe_neon_scene (Wide 1120x350)
  function buildCafeNeonScene(opts, anim) {
    const { tl, t0, t1, ctx, mk } = anim;
    const dur = Math.max(4, t1 - t0);
    const svg = makeSvg("0 0 1120 350", "sp-prop-svg sp-prop-wide");
    const rig = el("g", { "data-part": "camera-rig" });
    gsap.set(rig, { transformOrigin: "560px 175px" });
    svg.appendChild(rig);

    const ground = el("line", {
      x1: 120, y1: 318, x2: 1000, y2: 318,
      stroke: "var(--v-border)", "stroke-width": 3.5, "stroke-linecap": "round",
      "data-part": "ground",
    });
    const cafeBody = el("rect", {
      x: 270, y: 120, width: 320, height: 198, rx: 14,
      fill: "var(--v-surface)", stroke: "var(--v-ink)", "stroke-width": 3.5,
    });
    const awning = el("path", {
      d: "M252 120 L608 120 L592 158 Q562 172 532 158 Q502 172 472 158 Q442 172 412 158 Q382 172 352 158 Q322 172 292 158 Q268 170 252 158 Z",
      fill: "var(--v-accent-soft)", stroke: "var(--v-accent)", "stroke-width": 3, "stroke-linejoin": "round",
    });
    const door = el("rect", {
      x: 316, y: 204, width: 72, height: 114, rx: 8,
      fill: "var(--v-surface-alt)", stroke: "var(--v-ink)", "stroke-width": 3,
    });
    const windowRect = el("rect", {
      x: 418, y: 186, width: 138, height: 84, rx: 10,
      fill: "var(--v-surface-alt)", stroke: "var(--v-ink)", "stroke-width": 3,
    });
    const cup = el("path", {
      d: "M472 216 h28 v20 a12 12 0 0 1 -28 0 z M500 220 h8 a6 6 0 0 1 0 12 h-8",
      fill: "none", stroke: "var(--v-muted)", "stroke-width": 3, "stroke-linecap": "round",
    });
    const building = el("g", { "data-part": "cafe-building" });
    building.append(cafeBody, awning, door, windowRect, cup);

    const neon = el("g", { "data-part": "neon-sign", class: "neon-glow" });
    neon.appendChild(el("line", { x1: 350, y1: 90, x2: 350, y2: 120, stroke: "var(--v-ink)", "stroke-width": 3.5 }));
    neon.appendChild(el("line", { x1: 510, y1: 90, x2: 510, y2: 120, stroke: "var(--v-ink)", "stroke-width": 3.5 }));
    neon.appendChild(pill(430, 58, 224, 56, opts.neon_label || "NEON KAFE", {
      pill: false, stroke: "var(--v-accent-glow)", strokeWidth: 3.5, ink: "var(--v-accent)", fontSize: 25,
    }));
    gsap.set(neon, { opacity: 0.14 });

    const visitors = [0, 1, 2, 3, 4].map((i) => {
      const v = el("g", { "data-part": `visitor-${i}` });
      v.appendChild(el("circle", { cx: 0, cy: -13, r: 8, fill: "var(--v-accent)" }));
      v.appendChild(el("path", { d: "M-10 8 C-10 -3 10 -3 10 8 Z", fill: "var(--v-accent)" }));
      gsap.set(v, { x: 110 - i * 28, y: 302, autoAlpha: 0 });
      return v;
    });

    const sales = el("g", { "data-part": "sales-card" });
    sales.appendChild(el("rect", {
      x: 685, y: 118, width: 280, height: 174, rx: 18,
      fill: "var(--v-surface)", stroke: "var(--v-border)", "stroke-width": 2.5,
    }));
    const sCurve = el("path", {
      d: "M722 246 Q780 238 815 196 T912 146",
      fill: "none", stroke: "var(--v-correct)", "stroke-width": 5, "stroke-linecap": "round",
    });
    const sTip = el("path", {
      d: "M896 144 L915 144 L913 162",
      fill: "none", stroke: "var(--v-correct)", "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round",
    });
    sales.append(sCurve, sTip, el("text", {
      x: 825, y: 274, "text-anchor": "middle", "font-size": 24, "font-weight": 800, fill: "var(--v-correct)",
    }, opts.sales_label || "↑ Omzet Naik"));
    gsap.set(sales, { autoAlpha: 0, y: 16 });

    const diskonWrap = el("g", { transform: "translate(510, 212)" });
    const diskon = el("g", { "data-part": "diskon-banner" });
    diskon.appendChild(pill(0, 0, 212, 54, opts.twist_label || "DISKON BESAR?", {
      pill: false, fill: "var(--v-danger-bg)", stroke: "var(--v-danger)", strokeWidth: 3, ink: "var(--v-danger)", fontSize: 23,
    }));
    gsap.set(diskon, { autoAlpha: 0, y: -38, rotation: -6, transformOrigin: "0px 0px" });
    diskonWrap.appendChild(diskon);

    rig.append(ground, building, neon, ...visitors, sales, diskonWrap);

    // Living motion sequence
    [ground, cafeBody, awning, door, windowRect].forEach((node, idx) => {
      mk.drawPath(tl, node, t0 + 0.1 + idx * 0.11, 0.78);
    });

    visitors.forEach((v, idx) => {
      const vt = t0 + 0.9 + idx * 0.14;
      tl.to(v, { autoAlpha: 1, duration: 0.2 }, vt)
        .to(v, { x: 350, autoAlpha: 0, duration: 1.05, ease: "power2.inOut" }, vt + 0.08);
    });

    const c = anim.cues || opts.cues || {};
    const neonAt = c.neon_at ?? (t0 + Math.min(3.3, dur * 0.25));
    tl.call(() => ctx.sfx("pop"), null, neonAt);
    tl.to(neon, { opacity: 1, duration: 0.1 }, neonAt)
      .to(neon, { opacity: 0.25, duration: 0.08 }, neonAt + 0.12)
      .to(neon, { opacity: 1, duration: 0.1 }, neonAt + 0.22)
      .to(neon, { opacity: 0.42, duration: 0.08 }, neonAt + 0.34)
      .to(neon, { opacity: 1, duration: 0.22 }, neonAt + 0.44);

    const salesAt = c.sales_at ?? (t0 + Math.min(5.9, dur * 0.44));
    tl.call(() => ctx.sfx("pop"), null, salesAt);
    tl.to(sales, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power3.out" }, salesAt);
    mk.drawPath(tl, sCurve, salesAt + 0.15, 0.72);
    mk.drawPath(tl, sTip, salesAt + 0.65, 0.32);

    const twistAt = c.twist_at ?? (t0 + Math.min(10.6, dur * 0.78));
    tl.to(neon, { opacity: 0.28, duration: 0.45 }, twistAt - 1.2);
    tl.call(() => ctx.sfx("cross"), null, twistAt);
    mk.springSwing(tl, diskon, twistAt, { y: -38, rotation: -6 });
    mk.sparkBurst(tl, rig, 510, 212, "var(--v-danger)", twistAt + 0.08, 6, 54);
    mk.attachCameraRig(tl, rig, t0, t1, [
      { at: neonAt - 0.3, scale: 1.04, x: 20, y: 12, duration: 1.2 },
      { at: salesAt - 0.2, scale: 1.03, x: -16, y: 4, duration: 1.1 },
      { at: twistAt - 0.3, scale: 1.0, x: 0, y: 0, duration: 0.8 },
    ]);

    return { svg };
  }

  // 2. cracking_bridge (Wide 1120x350)
  function buildCrackingBridge(opts, anim) {
    const { tl, t0, t1, ctx, mk } = anim;
    const dur = Math.max(5, t1 - t0);
    const svg = makeSvg("0 0 1120 350", "sp-prop-svg sp-prop-wide");
    const rig = el("g", { "data-part": "camera-rig" });
    gsap.set(rig, { transformOrigin: "560px 175px" });
    svg.appendChild(rig);

    const wave1 = el("path", {
      d: "M70 306 Q170 290 270 306 T470 306 T670 306 T870 306 T1050 306",
      fill: "none", stroke: "var(--v-accent)", "stroke-opacity": "0.38", "stroke-width": 3.5, "stroke-linecap": "round",
      "data-part": "waves",
    });
    const wave2 = el("path", {
      d: "M90 326 Q190 310 290 326 T490 326 T690 326 T890 326 T1070 326",
      fill: "none", stroke: "var(--v-accent-glow)", "stroke-opacity": "0.28", "stroke-width": 2.5, "stroke-linecap": "round",
    });

    const islL = el("g", { "data-part": "island-left" });
    islL.appendChild(el("path", {
      d: "M55 292 C68 210 140 190 245 190 C315 190 342 222 350 292 Z",
      fill: "var(--v-surface)", stroke: "var(--v-ink)", "stroke-width": 3.5,
    }));
    islL.appendChild(el("text", { x: 205, y: 248, "text-anchor": "middle", "font-size": 24, "font-weight": 800, fill: "var(--v-ink)" }, opts.left_island || "Fakta Awal"));
    islL.appendChild(el("text", { x: 205, y: 274, "text-anchor": "middle", "font-size": 18, "font-weight": 600, fill: "var(--v-muted)" }, opts.left_sub || "(Pulau 1)"));

    const islR = el("g", { "data-part": "island-right" });
    islR.appendChild(el("path", {
      d: "M770 292 C778 222 805 190 875 190 C980 190 1052 210 1065 292 Z",
      fill: "var(--v-surface)", stroke: "var(--v-ink)", "stroke-width": 3.5,
    }));
    islR.appendChild(el("text", { x: 915, y: 248, "text-anchor": "middle", "font-size": 24, "font-weight": 800, fill: "var(--v-ink)" }, opts.right_island || "Kesimpulan"));
    islR.appendChild(el("text", { x: 915, y: 274, "text-anchor": "middle", "font-size": 18, "font-weight": 600, fill: "var(--v-muted)" }, opts.right_sub || "(Pulau 2)"));
    gsap.set([islL, islR], { autoAlpha: 0, y: 26 });

    const cables = el("path", {
      d: "M336 190 Q560 116 784 190 M336 190 L336 212 M784 190 L784 212",
      fill: "none", stroke: "var(--v-accent)", "stroke-width": 3.8, "stroke-linecap": "round",
      "data-part": "bridge-cables",
    });

    const planks = [];
    for (let i = 0; i < 6; i++) {
      const px = 356 + i * 70;
      const p = el("rect", {
        x: px, y: 198, width: 60, height: 16, rx: 5,
        fill: "var(--v-accent-soft)", stroke: "var(--v-accent)", "stroke-width": 2.5,
        "data-part": `plank-${i}`,
      });
      gsap.set(p, { autoAlpha: 0, y: -18, transformOrigin: `${px + 30}px 206px` });
      planks.push(p);
    }

    const bridgeTag = pill(560, 114, 300, 40, opts.bridge_label || "Jembatan Asumsi Implisit", {
      part: "bridge-tag", stroke: "var(--v-accent)", ink: "var(--v-accent)", fontSize: 20,
    });
    gsap.set(bridgeTag, { autoAlpha: 0, y: 10 });

    const pillars = [428, 560, 692].map((cx, i) => {
      const p = el("rect", {
        x: cx - 13, y: 214, width: 26, height: 92, rx: 6,
        fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", "stroke-width": 3,
        "data-part": `pillar-${i}`,
      });
      gsap.set(p, { autoAlpha: 0, scaleY: 0, transformOrigin: `${cx}px 306px` });
      return p;
    });

    const strBadge = pill(560, 44, 370, 44, opts.strengthen_label || "+ MEMPERKUAT: Bukti Relevan", {
      part: "strengthen-badge", pill: false, fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", ink: "var(--v-correct)", fontSize: 21,
    });
    gsap.set(strBadge, { autoAlpha: 0, y: 10 });

    const energyDot = el("circle", { cx: 342, cy: 205, r: 10, fill: "var(--v-correct)", "data-part": "energy-dot" });
    gsap.set(energyDot, { autoAlpha: 0 });

    const bolt = el("g", { "data-part": "weaken-bolt" });
    bolt.appendChild(el("path", { d: "M575 74 L536 142 L565 142 L540 202 L595 126 L566 126 Z", fill: "var(--v-danger)" }));
    const weakBadge = pill(560, 44, 360, 44, opts.weaken_label || "− MEMPERLEMAH: Sebab Lain", {
      pill: false, fill: "var(--v-danger-bg)", stroke: "var(--v-danger)", ink: "var(--v-danger)", fontSize: 21,
    });
    bolt.appendChild(weakBadge);
    gsap.set(bolt, { autoAlpha: 0, y: -32 });

    rig.append(wave1, wave2, islL, islR, cables, ...planks, bridgeTag, ...pillars, strBadge, energyDot, bolt);

    // Choreography synced to dur
    tl.to([islL, islR], { autoAlpha: 1, y: 0, duration: 0.65, stagger: 0.14, ease: "power3.out" }, t0 + 0.2);
    mk.marchingDash(tl, wave1, t0 + 0.2, t1 - 0.2, "24 14", 24);
    mk.marchingDash(tl, wave2, t0 + 0.2, t1 - 0.2, "18 14", -20);

    const c = anim.cues || opts.cues || {};
    const cableAt = c.bridge_at ?? (t0 + dur * 0.18);
    tl.call(() => ctx.sfx("pop"), null, cableAt + 0.2);
    mk.drawPath(tl, cables, cableAt, 0.8);
    tl.to(planks, { autoAlpha: 1, y: 0, duration: 0.36, stagger: 0.08, ease: "back.out(1.6)" }, cableAt + 0.25);
    tl.to(bridgeTag, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power3.out" }, cableAt + 0.55);

    const strAt = c.pillars_at ?? (t0 + dur * 0.38);
    tl.call(() => ctx.sfx("pop"), null, strAt + 0.2);
    tl.to(strBadge, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power3.out" }, strAt);
    tl.to(pillars, { autoAlpha: 1, scaleY: 1, duration: 0.6, stagger: 0.14, ease: "back.out(1.4)" }, strAt + 0.25);
    tl.to(energyDot, { autoAlpha: 1, duration: 0.15 }, strAt + 0.9)
      .to(energyDot, { x: 430, duration: 1.25, ease: "power2.inOut" }, strAt + 1.05)
      .to(energyDot, { autoAlpha: 0, duration: 0.2 }, strAt + 2.35);

    const weakAt = c.crack_at ?? (t0 + dur * 0.68);
    tl.to([strBadge, ...pillars], { autoAlpha: 0, duration: 0.3 }, weakAt - 0.3);
    tl.to(bolt, { autoAlpha: 1, y: 0, duration: 0.4, ease: "power3.in" }, weakAt);
    tl.call(() => ctx.sfx("cross"), null, weakAt + 0.36);
    mk.shakeCamera(tl, rig, weakAt + 0.38, 4, 0.2);
    mk.sparkBurst(tl, rig, 560, 206, "var(--v-danger)", weakAt + 0.38, 8, 62);
    tl.to(planks[2], { rotation: -22, y: 32, x: -10, fill: "var(--v-danger-bg)", stroke: "var(--v-danger)", duration: 0.45, ease: "power2.out" }, weakAt + 0.38);
    tl.to(planks[3], { rotation: 24, y: 38, x: 12, fill: "var(--v-danger-bg)", stroke: "var(--v-danger)", duration: 0.45, ease: "power2.out" }, weakAt + 0.38);
    mk.attachCameraRig(tl, rig, t0, t1, [
      { at: strAt, scale: 1.03, y: -4, duration: 1.2 },
      { at: weakAt - 0.4, scale: 1.06, y: -8, duration: 0.9 },
    ]);

    return { svg };
  }

  // 3. paradox_clash (520x360)
  function buildParadoxClash(opts, anim) {
    const { tl, t0, t1, ctx, mk } = anim;
    const dur = Math.max(2.5, t1 - t0);
    const svg = makeSvg("0 0 520 360");
    const rig = el("g", { "data-part": "camera-rig" });
    svg.appendChild(rig);

    const blkA = el("g", { "data-part": "block-a" });
    blkA.appendChild(el("rect", { x: 26, y: 120, width: 170, height: 104, rx: 18, fill: "var(--v-surface)", stroke: "var(--v-accent)", "stroke-width": 3 }));
    blkA.appendChild(el("text", { x: 111, y: 180, "text-anchor": "middle", "font-size": 24, "font-weight": 800, fill: "var(--v-ink)" }, opts.premise_p || "Fakta A"));

    const blkB = el("g", { "data-part": "block-b" });
    blkB.appendChild(el("rect", { x: 324, y: 120, width: 170, height: 104, rx: 18, fill: "var(--v-surface)", stroke: "var(--v-accent)", "stroke-width": 3 }));
    blkB.appendChild(el("text", { x: 409, y: 180, "text-anchor": "middle", "font-size": 24, "font-weight": 800, fill: "var(--v-ink)" }, opts.conclusion_q || "Fakta B"));

    const spark = el("text", { x: 260, y: 186, "text-anchor": "middle", "font-size": 44, "font-weight": 800, fill: "var(--v-danger)", "data-part": "clash" }, "⚡");
    gsap.set(spark, { autoAlpha: 0, scale: 0.5, transformOrigin: "260px 172px" });

    const arch = el("g", { "data-part": "bridge-arch" });
    const archPath = el("path", { d: "M138 116 Q260 36 382 116", fill: "none", stroke: "var(--v-correct)", "stroke-width": 5, "stroke-linecap": "round" });
    arch.appendChild(archPath);
    arch.appendChild(pill(260, 286, 330, 48, opts.overlap_label || "Info Penghubung Masuk Akal", {
      fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", ink: "var(--v-correct)", fontSize: 20,
    }));
    gsap.set(arch, { autoAlpha: 0, y: -18 });

    rig.append(blkA, blkB, spark, arch);

    tl.to(blkA, { x: 24, duration: 0.6, ease: "power2.out" }, t0 + 0.3)
      .to(blkB, { x: -24, duration: 0.6, ease: "power2.out" }, t0 + 0.3);
    const clashAt = t0 + 0.85;
    tl.call(() => ctx.sfx("cross"), null, clashAt);
    tl.to(spark, { autoAlpha: 1, scale: 1.18, duration: 0.3, ease: "back.out(2)" }, clashAt);
    mk.sparkBurst(tl, rig, 260, 172, "var(--v-danger)", clashAt, 6, 46);
    mk.shakeCamera(tl, rig, clashAt, 3, 0.16);

    const resolveAt = t0 + dur * 0.52;
    tl.to(spark, { autoAlpha: 0, duration: 0.2 }, resolveAt - 0.1);
    tl.call(() => ctx.sfx("correct"), null, resolveAt);
    tl.to(arch, { autoAlpha: 1, y: 0, duration: 0.55, ease: "back.out(1.4)" }, resolveAt);
    mk.drawPath(tl, archPath, resolveAt, 0.65);
    mk.ambientFloat(tl, arch, resolveAt + 0.65, t1 - 0.2, 3);

    return { svg };
  }

  // 4. tipping_balance (520x360)
  function buildTippingBalance(opts, anim) {
    const { tl, t0, t1, ctx, mk } = anim;
    const dur = Math.max(2.5, t1 - t0);
    const svg = makeSvg("0 0 520 360");
    const rig = el("g", { "data-part": "camera-rig" });
    svg.appendChild(rig);

    const base = el("path", { d: "M260 88 L260 320 M176 320 L344 320", stroke: "var(--v-ink)", "stroke-width": 5.5, "stroke-linecap": "round" });
    const pivot = el("circle", { cx: 260, cy: 96, r: 10, fill: "var(--v-accent)" });
    const beam = el("g", { "data-part": "scale-beam" });
    gsap.set(beam, { transformOrigin: "260px 96px", rotation: 0 });
    beam.appendChild(el("line", { x1: 96, y1: 96, x2: 424, y2: 96, stroke: "var(--v-ink)", "stroke-width": 5.5, "stroke-linecap": "round" }));

    const panL = el("g", { "data-part": "pan-left" });
    panL.appendChild(el("line", { x1: 96, y1: 96, x2: 96, y2: 162, stroke: "var(--v-muted)", "stroke-width": 2.8 }));
    panL.appendChild(pill(96, 206, 174, 84, opts.left_title || "Fakta Objektif", {
      pill: false, fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", ink: "var(--v-correct)", fontSize: 19,
    }));

    const panR = el("g", { "data-part": "pan-right" });
    panR.appendChild(el("line", { x1: 424, y1: 96, x2: 424, y2: 162, stroke: "var(--v-muted)", "stroke-width": 2.8 }));
    panR.appendChild(pill(424, 206, 174, 84, opts.right_title || "Opini Emosional", {
      pill: false, fill: "var(--v-danger-bg)", stroke: "var(--v-danger)", ink: "var(--v-danger)", fontSize: 19,
    }));
    const strike = el("line", { x1: 350, y1: 206, x2: 498, y2: 206, stroke: "var(--v-danger)", "stroke-width": 4.5, "stroke-linecap": "round" });
    mk.prepDraw(strike, 150);
    panR.appendChild(strike);

    beam.append(panL, panR);
    rig.append(base, pivot, beam);

    const c = anim.cues || opts.cues || {};
    mk.drawPath(tl, base, t0 + 0.1, 0.55);
    const tiltAt = c.tilt_at ?? (t0 + dur * 0.3);
    tl.call(() => ctx.sfx("pop"), null, tiltAt);
    tl.to(beam, { rotation: Number(opts.tilt_deg ?? -13), duration: 1.1, ease: "elastic.out(0.85, 0.52)" }, tiltAt);
    const strAt = c.strike_at ?? (tiltAt + dur * 0.32);
    tl.call(() => ctx.sfx("cross"), null, strAt);
    mk.drawPath(tl, strike, strAt, 0.42);
    tl.to(panR, { opacity: 0.45, duration: 0.35 }, strAt + 0.15);

    return { svg };
  }

  // 5. target_bullseye (Wide 1120x350)
  function buildTargetBullseye(opts, anim) {
    const { tl, t0, t1, ctx, mk } = anim;
    const dur = Math.max(2.5, t1 - t0);
    const svg = makeSvg("0 0 1120 350", "sp-prop-svg sp-prop-wide");
    const rig = el("g", { "data-part": "camera-rig" });
    svg.appendChild(rig);

    const cx = 610;
    const cy = 174;
    const r3 = el("circle", { cx, cy, r: 146, fill: "var(--v-surface)", stroke: "var(--v-border)", "stroke-width": 3, "stroke-dasharray": "10 8" });
    gsap.set(r3, { autoAlpha: 0, scale: 0.9, transformOrigin: `${cx}px ${cy}px` });
    const r2 = el("circle", { cx, cy, r: 96, fill: "var(--v-accent-soft)", stroke: "var(--v-accent)", "stroke-width": 3 });
    const r1 = el("circle", { cx, cy, r: 48, fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", "stroke-width": 4 });
    const t1Txt = el("text", { x: cx, y: cy - 4, "text-anchor": "middle", "font-size": 19, "font-weight": 800, fill: "var(--v-correct)" }, opts.core_label || "Inti");
    const t2Txt = el("text", { x: cx, y: cy + 19, "text-anchor": "middle", "font-size": 17, "font-weight": 800, fill: "var(--v-correct)" }, opts.mid_label || "Simpulan");

    const hitPath = el("path", { d: `M160 154 Q360 118 ${cx - 52} 168`, fill: "none", stroke: "var(--v-correct)", "stroke-width": 5.5, "stroke-linecap": "round" });
    const hitTip = el("path", { d: `M${cx - 68} 154 L${cx - 48} 169 L${cx - 72} 178`, fill: "none", stroke: "var(--v-correct)", "stroke-width": 5.5, "stroke-linecap": "round", "stroke-linejoin": "round" });
    const missPath = el("path", { d: "M160 246 Q410 326 840 292", fill: "none", stroke: "var(--v-danger)", "stroke-width": 4.5, "stroke-linecap": "round", "stroke-dasharray": "8 6" });
    gsap.set(missPath, { autoAlpha: 0 });
    const missWrap = el("g", { transform: "translate(945, 286)", "data-part": "miss-badge" });
    const missBadge = pill(0, 0, 210, 42, opts.miss_label || "✕ Luar Lingkup", {
      pill: false, fill: "var(--v-danger-bg)", stroke: "var(--v-danger)", ink: "var(--v-danger)", fontSize: 20,
    });
    gsap.set(missBadge, { autoAlpha: 0, scale: 0.8, transformOrigin: "0px 0px" });
    missWrap.appendChild(missBadge);

    rig.append(r3, r2, r1, t1Txt, t2Txt, hitPath, hitTip, missPath, missWrap);
    tl.to(r3, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "power2.out" }, t0 + 0.1);
    mk.drawPath(tl, r2, t0 + 0.25, 0.5);
    mk.drawPath(tl, r1, t0 + 0.4, 0.45);

    const c = anim.cues || opts.cues || {};
    const hitAt = c.hit_at ?? (t0 + dur * 0.22);
    tl.call(() => ctx.sfx("pop"), null, hitAt);
    mk.drawPath(tl, hitPath, hitAt, 0.55);
    mk.drawPath(tl, hitTip, hitAt + 0.4, 0.25);
    mk.sparkBurst(tl, rig, cx - 42, 168, "var(--v-correct)", hitAt + 0.52, 7, 48);

    const missAt = c.miss_at ?? (t0 + dur * 0.42);
    tl.call(() => ctx.sfx("cross"), null, missAt);
    tl.to(missPath, { autoAlpha: 1, duration: 0.45, ease: "power2.out" }, missAt);
    mk.springSwing(tl, missBadge, missAt + 0.18, { scale: 0.75 });
    mk.sparkBurst(tl, rig, 840, 292, "var(--v-danger)", missAt + 0.25, 6, 36);
    mk.ambientFloat(tl, r1, t0 + 0.9, t1 - 0.2, 2);

    return { svg };
  }

  // 6. venn_glow (520x360)
  function buildVennGlow(opts, anim) {
    const { tl, t0, t1, ctx, mk } = anim;
    const svg = makeSvg("0 0 520 360");
    const rig = el("g", { "data-part": "camera-rig" });
    svg.appendChild(rig);

    const cL = el("circle", { cx: 192, cy: 170, r: 112, fill: "var(--v-accent-soft)", "fill-opacity": "0.7", stroke: "var(--v-accent)", "stroke-width": 3.5 });
    const cR = el("circle", { cx: 328, cy: 170, r: 112, fill: "var(--v-correct-bg)", "fill-opacity": "0.7", stroke: "var(--v-correct)", "stroke-width": 3.5 });
    const lblL = el("text", { x: 140, y: 176, "text-anchor": "middle", "font-size": 21, "font-weight": 800, fill: "var(--v-accent)" }, opts.left_label || "Himpunan A");
    const lblR = el("text", { x: 380, y: 176, "text-anchor": "middle", "font-size": 21, "font-weight": 800, fill: "var(--v-correct)" }, opts.right_label || "Himpunan B");
    const overlapHalo = el("ellipse", { cx: 260, cy: 170, rx: 44, ry: 88, fill: "var(--v-mark-bg)", "fill-opacity": "0.55", stroke: "var(--v-accent)", "stroke-width": 2, "stroke-dasharray": "6 4" });
    gsap.set(overlapHalo, { autoAlpha: 0, scale: 0.7, transformOrigin: "260px 170px" });
    const midPill = pill(260, 316, 220, 40, opts.overlap_label || "Irisan A ∩ B", {
      stroke: "var(--v-accent)", ink: "var(--v-ink)", fontSize: 19,
    });
    gsap.set(midPill, { autoAlpha: 0, y: 10 });

    const sampleDot = el("circle", { cx: 110, cy: 90, r: 9, fill: "var(--v-accent)" });
    gsap.set(sampleDot, { autoAlpha: 0 });

    rig.append(cL, cR, overlapHalo, lblL, lblR, midPill, sampleDot);
    mk.drawPath(tl, cL, t0 + 0.15, 0.7);
    mk.drawPath(tl, cR, t0 + 0.45, 0.7);
    tl.to([lblL, lblR], { autoAlpha: 1, duration: 0.35 }, t0 + 0.7);
    tl.call(() => ctx.sfx("pop"), null, t0 + 1.0);
    tl.to(overlapHalo, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "back.out(1.4)" }, t0 + 1.0);
    mk.pulseHalo(tl, overlapHalo, t0 + 1.5, 2);
    tl.to(sampleDot, { autoAlpha: 1, duration: 0.2 }, t0 + 1.2)
      .to(sampleDot, { cx: 260, cy: 170, duration: 0.8, ease: "power2.inOut" }, t0 + 1.35);
    tl.to(midPill, { autoAlpha: 1, y: 0, duration: 0.45 }, t0 + 1.4);
    mk.ambientFloat(tl, overlapHalo, t0 + 1.6, t1 - 0.2, 2);

    return { svg };
  }

  // 7. filter_funnel_dots (520x360)
  function buildFilterFunnelDots(opts, anim) {
    const { tl, t0, t1, ctx, mk } = anim;
    const dur = Math.max(4, t1 - t0);
    const svg = makeSvg("0 0 520 360");
    const rig = el("g", { "data-part": "camera-rig" });
    svg.appendChild(rig);

    const funnel = el("path", {
      d: "M105 74 L415 74 L316 218 L316 320 L204 320 L204 218 Z",
      fill: "var(--v-surface)", stroke: "var(--v-accent)", "stroke-width": 3.5, "stroke-linejoin": "round",
    });
    const dotColors = ["var(--v-muted)", "var(--v-danger)", "var(--v-danger)", "var(--v-accent)", "var(--v-correct)"];
    const dotLabels = (opts.dots || ["1", "2", "3", "4", "5"]).slice(0, 5);
    const dots = dotLabels.map((lbl, idx) => {
      const dg = el("g", { "data-part": `dot-${idx}` });
      dg.appendChild(el("circle", { cx: 0, cy: 0, r: 18, fill: "var(--v-surface-alt)", stroke: dotColors[idx], "stroke-width": 3.2 }));
      dg.appendChild(el("text", { x: 0, y: 6, "text-anchor": "middle", "font-size": 19, "font-weight": 800, fill: "var(--v-ink)" }, lbl));
      gsap.set(dg, { x: 152 + idx * 54, y: 40, autoAlpha: 0 });
      return dg;
    });

    rig.append(funnel, ...dots);
    mk.drawPath(tl, funnel, t0 + 0.15, 0.85);
    tl.to(dots, { autoAlpha: 1, y: 108, duration: 0.45, stagger: 0.08, ease: "back.out(1.4)" }, t0 + 0.65);

    const c = anim.cues || opts.cues || {};
    const sStep = dur * 0.22;
    const a0 = c.step1_at ?? (t0 + dur * 0.14);
    tl.call(() => ctx.sfx("pop"), null, a0);
    tl.to(dots[0], { x: 96, y: 334, autoAlpha: 0.24, duration: 0.65, ease: "power2.in" }, a0 + 0.25);

    const a1 = c.step2_at ?? (a0 + sStep);
    tl.call(() => ctx.sfx("cross"), null, a1 + 0.2);
    tl.to([dots[1], dots[2]], { y: 334, autoAlpha: 0.2, duration: 0.65, stagger: 0.18, ease: "power2.in" }, a1 + 0.25);
    tl.to([dots[3], dots[4]], { y: 196, duration: 0.55, ease: "power2.out" }, a1 + 0.5);

    const a2 = c.step3_at ?? (a1 + sStep);
    tl.call(() => ctx.sfx("pop"), null, a2);
    tl.to(dots[3], { x: 234, y: 274, duration: 0.55, ease: "power2.out" }, a2 + 0.2);
    tl.to(dots[4], { x: 288, y: 274, duration: 0.55, ease: "power2.out" }, a2 + 0.2);

    const a3 = c.prio_at ?? (t0 + dur * 0.76);
    tl.call(() => ctx.sfx("correct"), null, a3 + 0.15);
    tl.to(dots[3], { opacity: 0.3, scale: 0.85, duration: 0.4 }, a3 + 0.2);
    tl.to(dots[4], { x: 260, y: 332, scale: 1.18, duration: 0.5, ease: "back.out(1.8)" }, a3 + 0.2);
    mk.sparkBurst(tl, rig, 260, 332, "var(--v-correct)", a3 + 0.55, 6, 40);

    return { svg };
  }

  // 8. bike_pollution_scene (404x488 for Quiz Left Panel)
  function buildBikePollutionScene(opts, anim) {
    const { tl, t0, t1, mk } = anim;
    const svg = makeSvg("0 0 404 488");
    svg.appendChild(el("rect", {
      x: 4, y: 4, width: 396, height: 480, rx: 22,
      fill: "var(--v-surface)", stroke: "var(--v-border)", "stroke-width": 2.5,
    }));
    svg.appendChild(pill(122, 38, 176, 32, opts.left_badge || "ILUSTRASI KASUS", {
      fill: "var(--v-accent-soft)", stroke: "none", ink: "var(--v-accent)", fontSize: 15, mono: true,
    }));

    const lane = el("line", { x1: 38, y1: 192, x2: 366, y2: 192, stroke: "var(--v-border)", "stroke-width": 3, "stroke-linecap": "round" });
    const dashLane = el("line", { x1: 48, y1: 202, x2: 356, y2: 202, stroke: "var(--v-accent)", "stroke-width": 2.5, "stroke-linecap": "round" });

    const bike = el("g", { "data-part": "bike" });
    const w1 = el("circle", { cx: 143, cy: 158, r: 30, fill: "var(--v-accent-soft)", stroke: "var(--v-accent)", "stroke-width": 4.5 });
    const w2 = el("circle", { cx: 261, cy: 158, r: 30, fill: "var(--v-accent-soft)", stroke: "var(--v-accent)", "stroke-width": 4.5 });
    const frame = el("path", {
      d: "M143 158 L189 114 L239 114 L261 158 M189 114 L203 158 L143 158 M179 106 L199 106 M233 102 L249 102 L239 114",
      fill: "none", stroke: "var(--v-ink)", "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round",
    });
    bike.append(w1, el("circle", { cx: 143, cy: 158, r: 6, fill: "var(--v-accent)" }), w2, el("circle", { cx: 261, cy: 158, r: 6, fill: "var(--v-accent)" }), frame);

    const bikeLbl = el("text", { x: 202, y: 230, "text-anchor": "middle", "font-size": 19, "font-weight": 800, fill: "var(--v-accent)" }, "Jalur Sepeda Dibangun");
    const downArr = el("path", { d: "M202 244 L202 278 M193 268 L202 279 L211 268", fill: "none", stroke: "var(--v-muted)", "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round" });

    const cloudWrap = el("g", { transform: "translate(202, 326)" });
    const cloud = el("g", { "data-part": "pollution-cloud" });
    cloud.appendChild(el("path", { d: "M-52 14 a22 22 0 0 1 8 -40 a30 30 0 0 1 58 -5 a20 20 0 0 1 12 37 Z", fill: "var(--v-surface-alt)", stroke: "var(--v-muted)", "stroke-width": 3 }));
    cloud.appendChild(el("text", { x: 0, y: 44, "text-anchor": "middle", "font-size": 21, "font-weight": 800, fill: "var(--v-correct)" }, "↓ Polusi Kota Turun"));
    cloudWrap.appendChild(cloud);

    const footBox = el("g", { "data-autofit": "1" });
    footBox.appendChild(el("rect", { x: 26, y: 396, width: 352, height: 68, rx: 14, "data-autofit-rect": "1", fill: "var(--v-surface-alt)", stroke: "var(--v-border)", "stroke-width": 1.5 }));
    footBox.appendChild(el("text", { x: 202, y: 424, "text-anchor": "middle", "font-size": 16.5, "font-weight": 700, fill: "var(--v-ink)" }, opts.left_footer_1 || "Fakta: Polusi turun bersamaan"));
    footBox.appendChild(el("text", { x: 202, y: 448, "text-anchor": "middle", "font-size": 16.5, "font-weight": 800, fill: "var(--v-accent)" }, opts.left_footer_2 || "Simpulan: Efek jalur sepeda?"));

    svg.append(lane, dashLane, bike, bikeLbl, downArr, cloudWrap, footBox);

    const c = anim.cues || opts.cues || {};
    mk.drawPath(tl, frame, t0 + 0.2, 0.75);
    mk.marchingDash(tl, dashLane, t0 + 0.3, t1 - 0.3, "10 8", 28);
    mk.ambientFloat(tl, bike, t0 + 0.6, t1 - 0.5, 3);
    const dropAt = c.premise_at ? Math.max(t0 + 1.2, c.premise_at + 1.6) : (t0 + 3.8);
    tl.to(cloud, { scale: 0.84, y: 6, duration: 1.0, ease: "power2.out", transformOrigin: "0px 0px" }, dropAt);
    if (c.answer_at) {
      mk.pulseHalo(tl, footBox, c.answer_at + 0.2, 2);
    }

    return { svg };
  }

  // =========================================================================
  // KELOMPOK B — KUANTITATIF & PENALARAN MATEMATIKA (PK / PM)
  // =========================================================================

  // 9. coord_plane_curve (520x360)
  function buildCoordPlaneCurve(opts, anim) {
    const { tl, t0, t1, ctx, mk } = anim;
    const dur = Math.max(3, t1 - t0);
    const svg = makeSvg("0 0 520 360");
    const rig = el("g", { "data-part": "camera-rig" });
    svg.appendChild(rig);

    rig.appendChild(el("rect", { x: 18, y: 14, width: 484, height: 332, rx: 20, fill: "var(--v-surface)", stroke: "var(--v-border)", "stroke-width": 2 }));

    // Subtle coordinate grid
    for (let gx = 90; gx <= 430; gx += 68) {
      rig.appendChild(el("line", { x1: gx, y1: 42, x2: gx, y2: 294, stroke: "var(--v-border)", "stroke-width": 1, "stroke-dasharray": "4 4" }));
    }
    for (let gy = 70; gy <= 270; gy += 50) {
      rig.appendChild(el("line", { x1: 56, y1: gy, x2: 464, y2: gy, stroke: "var(--v-border)", "stroke-width": 1, "stroke-dasharray": "4 4" }));
    }

    const axes = el("path", { d: "M56 196 L464 196 M260 40 L260 296", fill: "none", stroke: "var(--v-muted)", "stroke-width": 2.8, "stroke-linecap": "round" });
    const neg = opts.a_sign === "-";
    const dCurve = neg
      ? (opts.definit ? "M110 292 Q260 156 410 292" : "M110 282 Q260 64 410 282")
      : (opts.definit ? "M110 56 Q260 218 410 56" : "M110 66 Q260 300 410 66");

    const curve = el("path", {
      d: dCurve,
      fill: "none",
      stroke: neg ? "var(--v-danger)" : "var(--v-accent)",
      "stroke-width": 5,
      "stroke-linecap": "round",
    });

    const vy = neg ? (opts.definit ? 224 : 173) : (opts.definit ? 137 : 183);
    const projV = el("line", { x1: 260, y1: vy, x2: 260, y2: 196, stroke: "var(--v-correct)", "stroke-width": 2.5, "stroke-dasharray": "5 4" });
    const tracer = el("circle", { cx: 260, cy: vy, r: 9, fill: "var(--v-correct)", stroke: "var(--v-surface)", "stroke-width": 2.5 });
    gsap.set(tracer, { autoAlpha: 0, scale: 0.4, transformOrigin: "260px " + vy + "px" });

    const labelPill = pill(260, 318, 320, 38, opts.label || "Parabola f(x) = ax² + bx + c", {
      fill: "var(--v-accent-soft)", stroke: "var(--v-accent)", ink: "var(--v-accent)", fontSize: 17,
    });
    gsap.set(labelPill, { autoAlpha: 0, y: 10 });

    rig.append(axes, el("text", { x: 472, y: 201, "font-size": 16, "font-weight": 800, fill: "var(--v-muted)" }, "x"), el("text", { x: 270, y: 48, "font-size": 16, "font-weight": 800, fill: "var(--v-muted)" }, "y"), curve, projV, tracer, labelPill);

    const c = anim.cues || opts.cues || {};
    const curveAt = c.curve_at ?? (t0 + 0.65);
    const dotAt = c.dot_at ?? (curveAt + 0.65);
    mk.drawPath(tl, axes, t0 + 0.15, 0.6);
    tl.call(() => ctx.sfx("pop"), null, curveAt);
    mk.drawPath(tl, curve, curveAt, 0.95);
    mk.drawPath(tl, projV, dotAt, 0.45);
    tl.to(tracer, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "back.out(1.7)" }, dotAt + 0.05);
    mk.pulseHalo(tl, tracer, dotAt + 0.5, Math.min(3, Math.floor(dur / 2)));
    tl.to(labelPill, { autoAlpha: 1, y: 0, duration: 0.45 }, dotAt + 0.1);
    mk.sparkBurst(tl, rig, 260, vy, "var(--v-correct)", dotAt + 0.15, 6, 40);

    return { svg };
  }

  // 10. bar_chart_animated (Wide 1120x320 or 520x360)
  function buildBarChartAnimated(opts, anim) {
    const { tl, t0, t1, ctx, mk } = anim;
    const isWide = opts.wide !== false;
    const svg = makeSvg(isWide ? "0 0 1120 300" : "0 0 520 360", isWide ? "sp-prop-svg sp-prop-wide" : "sp-prop-svg");
    const rig = el("g", { "data-part": "camera-rig" });
    svg.appendChild(rig);

    const w = isWide ? 1120 : 520;
    const h = isWide ? 300 : 360;
    rig.appendChild(el("rect", { x: 40, y: 12, width: w - 80, height: h - 24, rx: 20, fill: "var(--v-surface)", stroke: "var(--v-border)", "stroke-width": 2 }));

    const baseY = h - 60;
    const leftX = 110;
    const rightX = w - 90;
    const axis = el("path", { d: `M${leftX} 44 L${leftX} ${baseY} L${rightX} ${baseY}`, fill: "none", stroke: "var(--v-muted)", "stroke-width": 3, "stroke-linecap": "round" });
    rig.appendChild(axis);
    mk.drawPath(tl, axis, t0 + 0.15, 0.6);

    const bars = (opts.bars || [
      { label: "D > 0 (2 Titik)", value: 2, highlight: true },
      { label: "D = 0 (1 Titik)", value: 1 },
      { label: "D < 0 (Definit)", value: 0.25, tone: "danger" },
    ]).slice(0, 5);
    const maxV = Math.max(1, ...bars.map((b) => Number(b.value) || 0));
    const span = rightX - leftX - 40;
    const bw = Math.min(92, Math.floor(span / (bars.length * 1.7)));
    const gap = Math.floor((span - bw * bars.length) / (bars.length + 1));

    const c = anim.cues || opts.cues || {};
    const barAts = Array.isArray(c.bar_ats) ? c.bar_ats : [];
    bars.forEach((b, idx) => {
      const bx = leftX + 20 + gap + idx * (bw + gap);
      const bh = Math.max(22, Math.round((Number(b.value) / maxV) * (baseY - 90)));
      const col = b.tone === "danger" ? "var(--v-danger)" : b.highlight ? "var(--v-correct)" : "var(--v-accent)";
      const rect = el("rect", { x: bx, y: baseY - bh, width: bw, height: bh, rx: 10, fill: col });
      gsap.set(rect, { scaleY: 0, transformOrigin: `${bx + bw / 2}px ${baseY}px` });
      const lbl = el("text", { x: bx + bw / 2, y: baseY + 26, "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: "var(--v-ink)" }, b.label || "");
      const val = el("text", { x: bx + bw / 2, y: baseY - bh - 10, "text-anchor": "middle", "font-size": 18, "font-weight": 800, fill: col }, String(b.display ?? b.value ?? ""));
      gsap.set([lbl, val], { autoAlpha: 0 });
      rig.append(rect, lbl, val);

      const at = barAts[idx] ?? (t0 + 0.55 + idx * 0.45);
      tl.call(() => ctx.sfx("pop"), null, at);
      tl.to(rect, { scaleY: 1, duration: 0.55, ease: "back.out(1.35)" }, at);
      tl.to([lbl, val], { autoAlpha: 1, duration: 0.3 }, at + 0.25);
    });

    // Horizontal threshold line sweeping across
    const targetY = baseY - Math.round((baseY - 90) * 0.52);
    const targetLine = el("line", { x1: leftX, y1: targetY, x2: rightX, y2: targetY, stroke: "var(--v-accent)", "stroke-width": 2.5 });
    rig.appendChild(targetLine);
    mk.drawPath(tl, targetLine, t0 + 1.2, 0.7);
    mk.marchingDash(tl, targetLine, t0 + 1.9, t1 - 0.2, "8 6", 24);

    return { svg };
  }

  // 11. geometry_measure (520x360)
  function buildGeometryMeasure(opts, anim) {
    const { tl, t0, t1, ctx, mk } = anim;
    const svg = makeSvg("0 0 520 360");
    const rig = el("g", { "data-part": "camera-rig" });
    svg.appendChild(rig);

    const tri = el("polygon", { points: "100,286 420,286 300,82", fill: "var(--v-accent-soft)", stroke: "var(--v-accent)", "stroke-width": 3.5, "stroke-linejoin": "round" });
    const alt = el("line", { x1: 300, y1: 82, x2: 300, y2: 286, stroke: "var(--v-correct)", "stroke-width": 3, "stroke-dasharray": "7 5" });
    const sq = el("path", { d: "M300 264 L322 264 L322 286", fill: "none", stroke: "var(--v-correct)", "stroke-width": 2.5 });
    const arc = el("path", { d: "M148 286 A48 48 0 0 0 138 250", fill: "none", stroke: "var(--v-danger)", "stroke-width": 3 });
    const lblA = pill(260, 318, 120, 34, opts.base_label || "Alas (a)", { fill: "var(--v-surface)", stroke: "var(--v-accent)", ink: "var(--v-ink)", fontSize: 16 });
    const lblH = pill(364, 184, 110, 34, opts.height_label || "Tinggi (t)", { fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", ink: "var(--v-correct)", fontSize: 16 });
    gsap.set([lblA, lblH], { autoAlpha: 0, scale: 0.85, transformOrigin: "center" });

    rig.append(tri, alt, sq, arc, lblA, lblH);
    mk.drawPath(tl, tri, t0 + 0.15, 0.85);
    mk.drawPath(tl, alt, t0 + 0.8, 0.5);
    mk.drawPath(tl, sq, t0 + 1.1, 0.25);
    mk.drawPath(tl, arc, t0 + 1.25, 0.35);
    tl.call(() => ctx.sfx("pop"), null, t0 + 1.35);
    tl.to([lblA, lblH], { autoAlpha: 1, scale: 1, duration: 0.45, stagger: 0.15, ease: "back.out(1.5)" }, t0 + 1.35);
    mk.ambientFloat(tl, rig, t0 + 1.6, t1 - 0.2, 2);

    return { svg };
  }

  // 12. equation_machine (520x360)
  function buildEquationMachine(opts, anim) {
    const { tl, t0, t1, ctx, mk } = anim;
    const dur = Math.max(2.5, t1 - t0);
    const svg = makeSvg("0 0 520 360");
    const rig = el("g", { "data-part": "camera-rig" });
    svg.appendChild(rig);

    const inp = pill(90, 175, 138, 64, opts.input_label || "ax²+bx+c", {
      pill: false, fill: "var(--v-surface)", stroke: "var(--v-accent)", ink: "var(--v-ink)", fontSize: 19, mono: true,
    });
    const out = pill(430, 175, 138, 64, opts.output_label || "-b/a & c/a", {
      pill: false, fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", ink: "var(--v-correct)", fontSize: 19, mono: true,
    });
    gsap.set([inp, out], { autoAlpha: 0, scale: 0.9, transformOrigin: "center" });

    const arrIn = el("line", { x1: 162, y1: 175, x2: 204, y2: 175, stroke: "var(--v-accent)", "stroke-width": 4, "stroke-linecap": "round" });
    const arrOut = el("line", { x1: 316, y1: 175, x2: 358, y2: 175, stroke: "var(--v-correct)", "stroke-width": 4, "stroke-linecap": "round" });

    const box = el("rect", { x: 206, y: 112, width: 108, height: 126, rx: 20, fill: "var(--v-accent-soft)", stroke: "var(--v-accent)", "stroke-width": 3 });
    const gear = el("g", { transform: "translate(260, 175)", "data-part": "gear" });
    const gearCore = el("g", { "data-spin": "1" });
    gearCore.appendChild(el("circle", { cx: 0, cy: 0, r: 30, fill: "var(--v-surface)", stroke: "var(--v-accent)", "stroke-width": 4.5, "stroke-dasharray": "10 6" }));
    gearCore.appendChild(el("line", { x1: -22, y1: 0, x2: 22, y2: 0, stroke: "var(--v-accent)", "stroke-width": 3, "stroke-linecap": "round" }));
    gearCore.appendChild(el("line", { x1: 0, y1: -22, x2: 0, y2: 22, stroke: "var(--v-accent)", "stroke-width": 3, "stroke-linecap": "round" }));
    gearCore.appendChild(el("circle", { cx: 0, cy: 0, r: 10, fill: "var(--v-accent)" }));
    gear.appendChild(gearCore);

    const caption = pill(260, 294, 290, 40, opts.caption || "Rasio Koefisien (Anti-Faktor)", {
      fill: "var(--v-surface)", stroke: "var(--v-border)", ink: "var(--v-accent)", fontSize: 18,
    });
    gsap.set(caption, { autoAlpha: 0, y: 10 });

    rig.append(box, gear, arrIn, arrOut, inp, out, caption);

    tl.to(inp, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "back.out(1.4)" }, t0 + 0.15);
    mk.drawPath(tl, box, t0 + 0.35, 0.55);
    mk.marchingDash(tl, arrIn, t0 + 0.55, t1 - 0.2, "7 5", 32);
    tl.to(gearCore, { rotation: 360 * Math.max(1, Math.round(dur / 3.2)), duration: Math.max(1.5, dur - 0.8), ease: "none", svgOrigin: "0 0" }, t0 + 0.55);
    mk.marchingDash(tl, arrOut, t0 + 1.0, t1 - 0.2, "7 5", 32);
    tl.call(() => ctx.sfx("correct"), null, t0 + 1.2);
    tl.to(out, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "back.out(1.6)" }, t0 + 1.2);
    mk.sparkBurst(tl, rig, 430, 175, "var(--v-correct)", t0 + 1.35, 6, 44);
    tl.to(caption, { autoAlpha: 1, y: 0, duration: 0.4 }, t0 + 1.45);

    return { svg };
  }

  // 13. number_line_hop (520x250)
  function buildNumberLineHop(opts, anim) {
    const { tl, t0, t1, ctx, mk } = anim;
    const svg = makeSvg("0 0 520 250");
    const rig = el("g", { "data-part": "camera-rig" });
    svg.appendChild(rig);

    const line = el("line", { x1: 42, y1: 168, x2: 478, y2: 168, stroke: "var(--v-ink)", "stroke-width": 4, "stroke-linecap": "round" });
    const ticks = [104, 260, 416].map((tx, idx) => {
      const g = el("g", {});
      g.appendChild(el("line", { x1: tx, y1: 156, x2: tx, y2: 180, stroke: "var(--v-ink)", "stroke-width": 3 }));
      const lbl = (opts.ticks || ["x₁", "xp = -b/2a", "x₂"])[idx];
      g.appendChild(el("text", { x: tx, y: 212, "text-anchor": "middle", "font-size": 21, "font-weight": 800, fill: idx === 1 ? "var(--v-correct)" : "var(--v-accent)" }, lbl));
      return g;
    });
    const hop1 = el("path", { d: "M104 154 Q182 74 260 154", fill: "none", stroke: "var(--v-accent)", "stroke-width": 4, "stroke-linecap": "round" });
    const hop2 = el("path", { d: "M260 154 Q338 74 416 154", fill: "none", stroke: "var(--v-correct)", "stroke-width": 4, "stroke-linecap": "round" });
    const dotMid = el("circle", { cx: 260, cy: 168, r: 10, fill: "var(--v-correct)", stroke: "var(--v-surface)", "stroke-width": 2.5 });
    gsap.set(dotMid, { autoAlpha: 0, scale: 0.4, transformOrigin: "260px 168px" });

    const sumPill = pill(260, 44, 310, 42, opts.label || "xp tepat di tengah x₁ & x₂", {
      fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", ink: "var(--v-correct)", fontSize: 19,
    });
    gsap.set(sumPill, { autoAlpha: 0, y: 10 });

    const c = anim.cues || opts.cues || {};
    const h1At = c.hop1_at ?? (t0 + 0.55);
    const h2At = c.hop2_at ?? (h1At + 0.7);
    const pillAt = c.pill_at ?? (h2At + 0.25);
    rig.append(line, ...ticks, hop1, hop2, dotMid, sumPill);
    mk.drawPath(tl, line, t0 + 0.15, 0.55);
    mk.drawPath(tl, hop1, h1At, 0.6);
    tl.call(() => ctx.sfx("pop"), null, h1At + 0.5);
    tl.to(dotMid, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "back.out(1.7)" }, h1At + 0.5);
    mk.drawPath(tl, hop2, h2At, 0.6);
    tl.to(sumPill, { autoAlpha: 1, y: 0, duration: 0.45 }, pillAt);
    mk.pulseHalo(tl, dotMid, pillAt + 0.4, 2);

    return { svg };
  }

  // 14. ratio_beaker_scale (520x360)
  function buildRatioBeakerScale(opts, anim) {
    const { tl, t0, ctx, mk } = anim;
    const svg = makeSvg("0 0 520 360");
    const rig = el("g", { "data-part": "camera-rig" });
    svg.appendChild(rig);

    const beaker = el("rect", { x: 160, y: 66, width: 200, height: 226, rx: 18, fill: "var(--v-surface)", stroke: "var(--v-ink)", "stroke-width": 3.5 });
    const liquid = el("rect", { x: 168, y: 148, width: 184, height: 136, rx: 12, fill: "var(--v-accent-soft)", stroke: "var(--v-accent)", "stroke-width": 2.5 });
    gsap.set(liquid, { scaleY: 0, transformOrigin: "260px 284px" });
    const levelLbl = el("text", { x: 260, y: 222, "text-anchor": "middle", "font-size": 28, "font-weight": 800, fill: "var(--v-accent)" }, opts.ratio_label || "40%");
    gsap.set(levelLbl, { autoAlpha: 0 });

    rig.append(beaker, liquid, levelLbl);
    mk.drawPath(tl, beaker, t0 + 0.15, 0.6);
    tl.call(() => ctx.sfx("pop"), null, t0 + 0.7);
    tl.to(liquid, { scaleY: 1, duration: 0.85, ease: "power3.out" }, t0 + 0.7);
    tl.to(levelLbl, { autoAlpha: 1, duration: 0.4 }, t0 + 1.15);

    return { svg };
  }

  // 15. data_table_scanner (520x250)
  function buildDataTableScanner(opts, anim) {
    const { tl, t0, t1, ctx, mk } = anim;
    const dur = Math.max(2.5, t1 - t0);
    const svg = makeSvg("0 0 520 250");
    const rig = el("g", { "data-part": "camera-rig" });
    svg.appendChild(rig);

    const frame = el("rect", { x: 24, y: 18, width: 472, height: 214, rx: 18, fill: "var(--v-surface)", stroke: "var(--v-border)", "stroke-width": 3 });
    const scanBar = el("rect", { x: 38, y: 38, width: 444, height: 48, rx: 10, fill: "var(--v-mark-bg)", "fill-opacity": "0.65", stroke: "var(--v-accent)", "stroke-width": 2.5 });
    gsap.set(scanBar, { autoAlpha: 0, y: 0 });

    const rows = opts.rows || [
      "a > 0, D > 0  →  2 titik potong",
      "a > 0, D = 0  →  Menyinggung",
      "a > 0, D < 0  →  Definit Positif",
    ];
    rig.append(frame, scanBar);
    rows.slice(0, 3).forEach((txt, i) => {
      rig.appendChild(el("text", { x: 56, y: 70 + i * 58, "font-size": 21, "font-weight": 800, fill: "var(--v-ink)" }, txt));
    });

    mk.drawPath(tl, frame, t0 + 0.15, 0.55);
    tl.to(scanBar, { autoAlpha: 1, duration: 0.25 }, t0 + 0.6);
    tl.to(scanBar, { y: 58, duration: 0.65, ease: "power2.inOut" }, t0 + 0.9)
      .to(scanBar, { y: 116, duration: 0.65, ease: "power2.inOut" }, t0 + Math.min(1.9, dur * 0.45));
    tl.call(() => ctx.sfx("correct"), null, t0 + Math.min(2.6, dur * 0.55));
    mk.sparkBurst(tl, rig, 430, 178, "var(--v-correct)", t0 + Math.min(2.6, dur * 0.55), 6, 36);

    return { svg };
  }

  // =========================================================================
  // KELOMPOK C — KEBAHASAAN (PBM / PPU)
  // =========================================================================

  // 16. red_pen_proofread (Wide 920x150 when used above compare, or 520x360)
  function buildRedPenProofread(opts, anim) {
    const { tl, t0, t1, ctx, mk } = anim;
    const isStrip = Boolean(opts.strip);
    if (isStrip) {
      const svg = makeSvg("0 0 920 140", "sp-prop-svg sp-prop-wide");
      const rig = el("g", { "data-part": "camera-rig" });
      svg.appendChild(rig);

      const sheet = el("rect", { x: 40, y: 12, width: 840, height: 116, rx: 18, fill: "var(--v-surface)", stroke: "var(--v-border)", "stroke-width": 2.5 });
      const badWord = pill(250, 70, 220, 52, opts.wrong_word || "jeruk Bali", {
        pill: false, fill: "var(--v-danger-bg)", stroke: "var(--v-danger)", ink: "var(--v-danger)", fontSize: 24,
      });
      const strike = el("line", { x1: 146, y1: 70, x2: 354, y2: 70, stroke: "var(--v-danger)", "stroke-width": 5, "stroke-linecap": "round" });
      const arrow = el("path", { d: "M396 70 L520 70 M504 58 L522 70 L504 82", fill: "none", stroke: "var(--v-accent)", "stroke-width": 4.5, "stroke-linecap": "round", "stroke-linejoin": "round" });
      const pen = el("path", { d: "M348 10 L380 42 L368 54 L336 22 Z M336 22 L324 40 L344 30 Z", fill: "var(--v-danger)" });
      gsap.set(pen, { autoAlpha: 0, x: 24, y: -10 });
      const goodWord = pill(670, 70, 230, 52, opts.right_word || "✓ jeruk bali", {
        pill: false, fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", ink: "var(--v-correct)", fontSize: 24,
      });
      gsap.set(goodWord, { autoAlpha: 0, scale: 0.88, transformOrigin: "670px 70px" });

      const c = anim.cues || opts.cues || {};
      const strikeAt = c.strike_at ?? (t0 + 0.85);
      const fixAt = c.right_at ?? c.fix_at ?? (strikeAt + 0.55);
      rig.append(sheet, badWord, strike, arrow, pen, goodWord);
      mk.drawPath(tl, sheet, t0 + 0.1, 0.45);
      tl.to(pen, { autoAlpha: 1, x: 14, y: 18, duration: 0.45, ease: "power2.out" }, Math.max(t0 + 0.2, strikeAt - 0.45));
      tl.call(() => ctx.sfx("cross"), null, strikeAt);
      mk.drawPath(tl, strike, strikeAt, 0.4);
      mk.marchingDash(tl, arrow, strikeAt + 0.15, t1 - 0.2, "8 6", 30);
      tl.call(() => ctx.sfx("correct"), null, fixAt);
      mk.springSwing(tl, goodWord, fixAt, { scale: 0.82 });
      mk.sparkBurst(tl, rig, 670, 70, "var(--v-correct)", fixAt + 0.1, 6, 42);
      return { svg };
    }

    const svg = makeSvg("0 0 520 360");
    const rig = el("g", { "data-part": "camera-rig" });
    svg.appendChild(rig);

    const sheet = el("rect", { x: 46, y: 46, width: 428, height: 268, rx: 20, fill: "var(--v-surface)", stroke: "var(--v-border)", "stroke-width": 3 });
    const l1 = el("line", { x1: 86, y1: 112, x2: 340, y2: 112, stroke: "var(--v-muted)", "stroke-width": 8, "stroke-linecap": "round" });
    const l2 = el("line", { x1: 86, y1: 162, x2: 420, y2: 162, stroke: "var(--v-border)", "stroke-width": 8, "stroke-linecap": "round" });

    const badWord = pill(210, 214, 196, 44, opts.wrong_word || "jeruk Bali", {
      pill: false, fill: "var(--v-danger-bg)", stroke: "var(--v-danger)", ink: "var(--v-danger)", fontSize: 22,
    });
    const strike = el("line", { x1: 120, y1: 214, x2: 300, y2: 214, stroke: "var(--v-danger)", "stroke-width": 4.5, "stroke-linecap": "round" });
    const pen = el("path", { d: "M356 84 L414 142 L396 160 L338 102 Z M338 102 L322 128 L350 114 Z", fill: "var(--v-danger)" });
    gsap.set(pen, { autoAlpha: 0, x: 40, y: -30 });

    const goodWord = pill(334, 274, 210, 44, opts.right_word || "✓ jeruk bali", {
      pill: false, fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", ink: "var(--v-correct)", fontSize: 21,
    });
    gsap.set(goodWord, { autoAlpha: 0, scale: 0.85, transformOrigin: "334px 274px" });

    rig.append(sheet, l1, l2, badWord, strike, pen, goodWord);
    mk.drawPath(tl, sheet, t0 + 0.1, 0.55);
    tl.to(pen, { autoAlpha: 1, x: -70, y: 92, duration: 0.55, ease: "power2.out" }, t0 + 0.55);
    tl.call(() => ctx.sfx("cross"), null, t0 + 1.0);
    mk.drawPath(tl, strike, t0 + 1.0, 0.42);
    tl.call(() => ctx.sfx("correct"), null, t0 + 1.55);
    mk.springSwing(tl, goodWord, t0 + 1.55, { scale: 0.78 });
    mk.sparkBurst(tl, rig, 334, 274, "var(--v-correct)", t0 + 1.65, 6, 40);
    mk.ambientFloat(tl, goodWord, t0 + 2.2, t1 - 0.2, 2);

    return { svg };
  }

  // 17. word_magnet_blocks (520x360)
  function buildWordMagnetBlocks(opts, anim) {
    const { tl, t0, t1, ctx, mk } = anim;
    const svg = makeSvg("0 0 520 360");
    const rig = el("g", { "data-part": "camera-rig" });
    svg.appendChild(rig);

    const b1 = pill(135, 118, 178, 56, opts.block_a || "Presiden", { pill: false, fill: "var(--v-accent-soft)", stroke: "var(--v-accent)", ink: "var(--v-accent)", fontSize: 22 });
    const b2 = pill(365, 118, 178, 56, opts.block_b || "Prabowo", { pill: false, fill: "var(--v-surface)", stroke: "var(--v-accent)", ink: "var(--v-ink)", fontSize: 22 });
    const b3 = pill(135, 240, 178, 56, opts.block_c || "seorang", { pill: false, fill: "var(--v-surface)", stroke: "var(--v-muted)", ink: "var(--v-muted)", fontSize: 21 });
    const b4 = pill(365, 240, 178, 56, opts.block_d || "presiden", { pill: false, fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", ink: "var(--v-correct)", fontSize: 22 });

    const linkTop = el("path", { d: "M228 118 L272 118", fill: "none", stroke: "var(--v-accent)", "stroke-width": 4, "stroke-linecap": "round" });
    const lockTag = pill(260, 180, 250, 38, opts.rule_badge || "+ Nama = P Kapital", { fill: "var(--v-surface)", stroke: "var(--v-accent)", ink: "var(--v-accent)", fontSize: 18 });
    gsap.set([b1, b2, b3, b4, lockTag], { autoAlpha: 0, y: 14 });

    const c = anim.cues || opts.cues || {};
    const topAt = c.top_at ?? (t0 + 0.2);
    const botAt = c.bottom_at ?? (topAt + 1.3);
    rig.append(b1, b2, b3, b4, linkTop, lockTag);
    tl.to([b1, b2], { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.16, ease: "back.out(1.4)" }, topAt);
    mk.drawPath(tl, linkTop, topAt + 0.45, 0.35);
    tl.to([b1, b2], { x: (i) => (i === 0 ? 14 : -14), duration: 0.45, ease: "power2.inOut" }, topAt + 0.7);
    tl.call(() => ctx.sfx("pop"), null, topAt + 0.8);
    tl.to(lockTag, { autoAlpha: 1, y: 0, duration: 0.4 }, topAt + 0.95);
    tl.to([b3, b4], { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.16, ease: "back.out(1.4)" }, botAt);
    mk.ambientFloat(tl, lockTag, topAt + 1.5, t1 - 0.2, 2);

    return { svg };
  }

  // 18. magnifying_scan (520x320)
  function buildMagnifyingScan(opts, anim) {
    const { tl, t0, t1, ctx, mk } = anim;
    const dur = Math.max(2.5, t1 - t0);
    const svg = makeSvg("0 0 520 320");
    const rig = el("g", { "data-part": "camera-rig" });
    svg.appendChild(rig);

    const card = el("rect", { x: 24, y: 44, width: 472, height: 222, rx: 22, fill: "var(--v-surface)", stroke: "var(--v-border)", "stroke-width": 3 });
    const wA = pill(146, 122, 196, 48, opts.left_word || "Gunung Semeru", { pill: false, fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", ink: "var(--v-correct)", fontSize: 19 });
    const wB = pill(374, 122, 184, 48, opts.right_word || "jeruk bali", { pill: false, fill: "var(--v-accent-soft)", stroke: "var(--v-accent)", ink: "var(--v-accent)", fontSize: 19 });
    const subTag = pill(260, 212, 336, 40, opts.sub_label || "Cek Nama Diri vs Nama Jenis", { fill: "var(--v-surface-alt)", stroke: "var(--v-border)", ink: "var(--v-ink)", fontSize: 18 });

    const lens = el("g", { "data-part": "magnifier" });
    const lensInner = el("g", {});
    lensInner.appendChild(el("circle", { cx: 0, cy: 0, r: 42, fill: "var(--v-mark-bg)", "fill-opacity": "0.35", stroke: "var(--v-accent)", "stroke-width": 5 }));
    lensInner.appendChild(el("line", { x1: 30, y1: 30, x2: 58, y2: 58, stroke: "var(--v-accent)", "stroke-width": 7, "stroke-linecap": "round" }));
    lens.appendChild(lensInner);
    gsap.set(lens, { x: 146, y: 122 });

    rig.append(card, wA, wB, subTag, lens);
    mk.drawPath(tl, card, t0 + 0.1, 0.55);
    tl.call(() => ctx.sfx("pop"), null, t0 + 0.6);
    tl.to(lens, { x: 374, y: 122, duration: Math.min(2.0, dur * 0.4), ease: "power2.inOut" }, t0 + 0.65)
      .to(lens, { x: 260, y: 122, duration: Math.min(1.4, dur * 0.25), ease: "power2.inOut" }, t0 + Math.min(3.0, dur * 0.62));
    mk.ambientFloat(tl, lensInner, t0 + 0.4, t1 - 0.3, 3);

    return { svg };
  }

  // 19. split_mirror_fix (520x250)
  function buildSplitMirrorFix(opts, anim) {
    const { tl, t0, ctx, mk } = anim;
    const svg = makeSvg("0 0 520 250");
    const rig = el("g", { "data-part": "camera-rig" });
    svg.appendChild(rig);

    const cardL = pill(118, 125, 198, 134, opts.left_short || "B → A (Salah)", {
      pill: false, fill: "var(--v-danger-bg)", stroke: "var(--v-danger)", ink: "var(--v-danger)", fontSize: 23,
    });
    const cardR = pill(402, 125, 198, 134, opts.right_short || "A → B (Benar)", {
      pill: false, fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", ink: "var(--v-correct)", fontSize: 23,
    });
    const midArr = el("path", { d: "M228 125 L296 125 M282 113 L298 125 L282 137", fill: "none", stroke: "var(--v-accent)", "stroke-width": 4.5, "stroke-linecap": "round", "stroke-linejoin": "round" });
    const strikeL = el("line", { x1: 34, y1: 125, x2: 202, y2: 125, stroke: "var(--v-danger)", "stroke-width": 5, "stroke-linecap": "round" });

    gsap.set([cardL, cardR], { autoAlpha: 0, y: 12 });
    rig.append(cardL, cardR, midArr, strikeL);
    tl.to(cardL, { autoAlpha: 1, y: 0, duration: 0.4 }, t0 + 0.15);
    mk.drawPath(tl, strikeL, t0 + 0.55, 0.38);
    mk.marchingDash(tl, midArr, t0 + 0.8, t0 + 3.0, "8 6", 28);
    tl.call(() => ctx.sfx("correct"), null, t0 + 1.0);
    tl.to(cardR, { autoAlpha: 1, y: 0, duration: 0.45, ease: "back.out(1.4)" }, t0 + 1.0);

    return { svg };
  }

  // 20. punctuation_gates (Wide 1120x280)
  function buildPunctuationGates(opts, anim) {
    const { tl, t0, t1, ctx, mk } = anim;
    const svg = makeSvg("0 0 1120 270", "sp-prop-svg sp-prop-wide");
    const rig = el("g", { "data-part": "camera-rig" });
    svg.appendChild(rig);

    const items = opts.items || ["Judul Buku", "Media Cetak", "Istilah Asing"];
    const xs = [210, 560, 910];
    items.slice(0, 3).forEach((lbl, i) => {
      const box = pill(xs[i], 136, 260, 96, lbl, {
        pill: false, fill: "var(--v-surface)", stroke: i === 2 ? "var(--v-correct)" : "var(--v-accent)", ink: "var(--v-ink)", fontSize: 24,
      });
      gsap.set(box, { autoAlpha: 0, y: 18 });
      rig.appendChild(box);
      tl.call(() => ctx.sfx("pop"), null, t0 + 0.25 + i * 0.28);
      tl.to(box, { autoAlpha: 1, y: 0, duration: 0.45, ease: "back.out(1.4)" }, t0 + 0.25 + i * 0.28);
      mk.ambientFloat(tl, box, t0 + 0.9 + i * 0.2, t1 - 0.2, 3);
      if (i < 2) {
        const gate = el("line", { x1: xs[i] + 175, y1: 68, x2: xs[i] + 175, y2: 204, stroke: "var(--v-accent)", "stroke-width": 4, "stroke-dasharray": "8 6" });
        rig.appendChild(gate);
        mk.drawPath(tl, gate, t0 + 0.4 + i * 0.28, 0.4);
      }
    });

    return { svg };
  }

  // 21. trap_stamp_card (520x240)
  function buildTrapStampCard(opts, anim) {
    const { tl, t0, ctx, mk } = anim;
    const svg = makeSvg("0 0 520 240");
    const rig = el("g", { "data-part": "camera-rig" });
    svg.appendChild(rig);

    const card = pill(260, 68, 370, 72, opts.word_short || "KLAIM EKSTREM", {
      pill: false, fill: "var(--v-mark-bg)", stroke: "var(--v-accent)", ink: "var(--v-mark-ink)", fontSize: 26,
    });
    const stamp = el("g", { "data-part": "stamp" });
    stamp.appendChild(pill(0, 0, 276, 66, opts.stamp || "✕ JEBAKAN", {
      pill: false, fill: "var(--v-danger-bg)", stroke: "var(--v-danger)", strokeWidth: 4, ink: "var(--v-danger)", fontSize: 28,
    }));
    gsap.set(stamp, { x: 260, y: 168, rotation: -6, autoAlpha: 0, scale: 1.45, transformOrigin: "0px 0px" });

    rig.append(card, stamp);
    tl.call(() => ctx.sfx("cross"), null, t0 + 0.65);
    tl.to(stamp, { autoAlpha: 1, scale: 1, duration: 0.32, ease: "power3.in" }, t0 + 0.65);
    mk.shakeCamera(tl, rig, t0 + 0.95, 3.5, 0.16);
    mk.sparkBurst(tl, rig, 260, 168, "var(--v-danger)", t0 + 0.95, 7, 50);

    return { svg };
  }

  // =========================================================================
  // KELOMPOK D — LITERASI BACAAN (LBI / LBE) & UNIVERSAL
  // =========================================================================

  // 22. open_book_glow (520x360)
  function buildOpenBookGlow(opts, anim) {
    const { tl, t0, t1, ctx, mk } = anim;
    const svg = makeSvg("0 0 520 360");
    const rig = el("g", { "data-part": "camera-rig" });
    svg.appendChild(rig);

    const pageL = el("path", { d: "M60 76 Q160 60 260 88 L260 296 Q160 268 60 284 Z", fill: "var(--v-surface)", stroke: "var(--v-ink)", "stroke-width": 3.5, "stroke-linejoin": "round" });
    const pageR = el("path", { d: "M460 76 Q360 60 260 88 L260 296 Q360 268 460 284 Z", fill: "var(--v-surface)", stroke: "var(--v-ink)", "stroke-width": 3.5, "stroke-linejoin": "round" });
    const beam = el("rect", { x: 280, y: 146, width: 152, height: 26, rx: 6, fill: "var(--v-mark-bg)", stroke: "var(--v-accent)", "stroke-width": 2 });
    gsap.set(beam, { scaleX: 0, transformOrigin: "280px 159px" });

    const lines = [118, 152, 186, 220].map((ly) =>
      el("line", { x1: 88, y1: ly, x2: 232, y2: ly + 6, stroke: "var(--v-muted)", "stroke-width": 5, "stroke-linecap": "round" })
    );
    const rLines = [118, 159, 200].map((ly) =>
      el("line", { x1: 284, y1: ly, x2: 432, y2: ly - 4, stroke: "var(--v-ink)", "stroke-width": 5, "stroke-linecap": "round" })
    );
    const badge = pill(260, 326, 280, 38, opts.label || "Strategi 2 Tahap", {
      fill: "var(--v-accent-soft)", stroke: "var(--v-accent)", ink: "var(--v-accent)", fontSize: 18,
    });
    gsap.set(badge, { autoAlpha: 0, y: 10 });

    rig.append(pageL, pageR, beam, ...lines, ...rLines, badge);
    mk.drawPath(tl, pageL, t0 + 0.1, 0.65);
    mk.drawPath(tl, pageR, t0 + 0.25, 0.65);
    tl.call(() => ctx.sfx("pop"), null, t0 + 0.9);
    tl.to(beam, { scaleX: 1, duration: 0.7, ease: "power2.out" }, t0 + 0.9);
    tl.to(badge, { autoAlpha: 1, y: 0, duration: 0.45 }, t0 + 1.25);
    mk.ambientFloat(tl, rig, t0 + 1.3, t1 - 0.2, 3);

    return { svg };
  }

  // 23. highlighter_sweep_doc (520x250)
  function buildHighlighterSweepDoc(opts, anim) {
    const { tl, t0, t1, ctx, mk } = anim;
    const svg = makeSvg("0 0 520 250");
    const rig = el("g", { "data-part": "camera-rig" });
    svg.appendChild(rig);

    const doc = el("rect", { x: 24, y: 20, width: 278, height: 210, rx: 18, fill: "var(--v-surface)", stroke: "var(--v-border)", "stroke-width": 3 });
    const hl = el("rect", { x: 48, y: 108, width: 228, height: 32, rx: 6, fill: "var(--v-mark-bg)" });
    gsap.set(hl, { scaleX: 0, transformOrigin: "48px 124px" });
    const conn = el("path", { d: "M294 124 Q330 124 356 124", fill: "none", stroke: "var(--v-accent)", "stroke-width": 4, "stroke-linecap": "round" });
    const outPill = pill(428, 124, 144, 68, opts.output || "Inti Teks", {
      pill: false, fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", ink: "var(--v-correct)", fontSize: 20,
    });
    gsap.set(outPill, { autoAlpha: 0, scale: 0.85, transformOrigin: "428px 124px" });

    rig.append(doc, hl, conn, outPill);
    [68, 124, 168, 202].forEach((ly) => {
      rig.appendChild(el("line", { x1: 52, y1: ly, x2: 272, y2: ly, stroke: ly === 124 ? "var(--v-ink)" : "var(--v-muted)", "stroke-width": 6, "stroke-linecap": "round" }));
    });

    const c = anim.cues || opts.cues || {};
    const sweepAt = c.sweep_at ?? (t0 + 0.6);
    const linkAt = c.link_at ?? (sweepAt + 0.55);
    mk.drawPath(tl, doc, t0 + 0.1, 0.55);
    tl.to(hl, { scaleX: 1, duration: 0.75, ease: "power2.out" }, sweepAt);
    mk.marchingDash(tl, conn, linkAt, t1 - 0.2, "7 5", 28);
    tl.call(() => ctx.sfx("pop"), null, linkAt + 0.15);
    tl.to(outPill, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "back.out(1.5)" }, linkAt + 0.15);

    return { svg };
  }

  // 24. evidence_web (Wide 1120x280 or 520x360)
  function buildEvidenceWeb(opts, anim) {
    const { tl, t0, t1, ctx, mk } = anim;
    const isWide = opts.wide !== false;
    const svg = makeSvg(isWide ? "0 0 1120 270" : "0 0 520 360", isWide ? "sp-prop-svg sp-prop-wide" : "sp-prop-svg");
    const rig = el("g", { "data-part": "camera-rig" });
    svg.appendChild(rig);

    const cx = isWide ? 820 : 380;
    const cy = isWide ? 136 : 180;
    const nodes = isWide
      ? [
          { x: 220, y: 60, lbl: opts.n1 || "Kalimat Sebelum" },
          { x: 220, y: 136, lbl: opts.n2 || "Titik Informasi" },
          { x: 220, y: 212, lbl: opts.n3 || "Kalimat Sesudah" },
        ]
      : [
          { x: 110, y: 80, lbl: opts.n1 || "P-1" },
          { x: 110, y: 180, lbl: opts.n2 || "P" },
          { x: 110, y: 280, lbl: opts.n3 || "P+1" },
        ];

    const hub = pill(cx, cy, isWide ? 290 : 190, 74, opts.hub || "Verifikasi Konteks", {
      pill: false, fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", ink: "var(--v-correct)", fontSize: 22,
    });
    gsap.set(hub, { autoAlpha: 0, scale: 0.88, transformOrigin: `${cx}px ${cy}px` });

    nodes.forEach((n, i) => {
      const link = el("path", { d: `M${n.x + 100} ${n.y} Q${(n.x + cx) / 2} ${n.y} ${cx - (isWide ? 145 : 95)} ${cy}`, fill: "none", stroke: "var(--v-accent)", "stroke-width": 3.5 });
      const np = pill(n.x, n.y, isWide ? 220 : 150, 48, n.lbl, {
        pill: false, fill: "var(--v-surface)", stroke: "var(--v-accent)", ink: "var(--v-ink)", fontSize: 19,
      });
      gsap.set(np, { autoAlpha: 0, x: -18 });
      rig.append(link, np);
      tl.to(np, { autoAlpha: 1, x: 0, duration: 0.42 }, t0 + 0.2 + i * 0.22);
      mk.drawPath(tl, link, t0 + 0.45 + i * 0.22, 0.5);
      mk.marchingDash(tl, link, t0 + 1.0 + i * 0.2, t1 - 0.2, "8 6", 30);
    });

    rig.appendChild(hub);
    tl.call(() => ctx.sfx("correct"), null, t0 + 1.15);
    tl.to(hub, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "back.out(1.5)" }, t0 + 1.15);
    mk.pulseHalo(tl, hub, t0 + 1.7, 2);

    return { svg };
  }

  // 25. compass_context (520x360)
  function buildCompassContext(opts, anim) {
    const { tl, t0, t1, ctx, mk } = anim;
    const svg = makeSvg("0 0 520 360");
    const rig = el("g", { "data-part": "camera-rig" });
    svg.appendChild(rig);

    const outer = el("circle", { cx: 260, cy: 170, r: 120, fill: "var(--v-surface)", stroke: "var(--v-accent)", "stroke-width": 4 });
    const inner = el("circle", { cx: 260, cy: 170, r: 90, fill: "var(--v-accent-soft)", stroke: "var(--v-border)", "stroke-width": 2, "stroke-dasharray": "6 6" });
    const needleWrap = el("g", { transform: "translate(260, 170)" });
    const needle = el("g", { "data-part": "needle" });
    needle.appendChild(el("polygon", { points: "0,-76 14,0 0,14 -14,0", fill: "var(--v-correct)" }));
    needle.appendChild(el("polygon", { points: "0,76 14,0 0,-14 -14,0", fill: "var(--v-muted)", opacity: "0.4" }));
    needle.appendChild(el("circle", { cx: 0, cy: 0, r: 9, fill: "var(--v-surface)", stroke: "var(--v-ink)", "stroke-width": 3 }));
    gsap.set(needle, { rotation: -125, transformOrigin: "0px 0px" });
    needleWrap.appendChild(needle);

    const badge = pill(260, 322, 260, 38, opts.label || "Kunci Jangkar Visual", {
      fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", ink: "var(--v-correct)", fontSize: 18,
    });
    gsap.set(badge, { autoAlpha: 0, y: 10 });

    rig.append(outer, inner, needleWrap, badge);
    mk.drawPath(tl, outer, t0 + 0.15, 0.65);
    tl.call(() => ctx.sfx("pop"), null, t0 + 0.7);
    tl.to(needle, { rotation: 25, duration: 1.0, ease: "elastic.out(1, 0.45)" }, t0 + 0.7);
    tl.to(badge, { autoAlpha: 1, y: 0, duration: 0.4 }, t0 + 1.1);
    mk.ambientFloat(tl, outer, t0 + 1.3, t1 - 0.2, 2);

    return { svg };
  }

  // 26. chain_cause_effect (520x240)
  function buildChainCauseEffect(opts, anim) {
    const { tl, t0, ctx, mk } = anim;
    const svg = makeSvg("0 0 520 240");
    const rig = el("g", { "data-part": "camera-rig" });
    svg.appendChild(rig);

    const l1 = el("rect", { x: 40, y: 56, width: 146, height: 72, rx: 36, fill: "var(--v-accent-soft)", stroke: "var(--v-accent)", "stroke-width": 5 });
    const l2 = el("rect", { x: 187, y: 56, width: 146, height: 72, rx: 36, fill: "var(--v-surface)", stroke: "var(--v-danger)", "stroke-width": 5 });
    const l3 = el("rect", { x: 334, y: 56, width: 146, height: 72, rx: 36, fill: "var(--v-accent-soft)", stroke: "var(--v-accent)", "stroke-width": 5 });
    const crack = el("path", { d: "M260 30 L248 82 L274 94 L256 150", fill: "none", stroke: "var(--v-danger)", "stroke-width": 5, "stroke-linecap": "round" });
    const lbl = pill(260, 198, 290, 44, opts.label || "Korelasi ≠ Kausalitas", {
      fill: "var(--v-danger-bg)", stroke: "var(--v-danger)", ink: "var(--v-danger)", fontSize: 20,
    });
    gsap.set(lbl, { autoAlpha: 0, y: 10 });

    rig.append(l1, l2, l3, crack, lbl);
    mk.drawPath(tl, l1, t0 + 0.1, 0.45);
    mk.drawPath(tl, l2, t0 + 0.3, 0.45);
    mk.drawPath(tl, l3, t0 + 0.5, 0.45);
    tl.call(() => ctx.sfx("cross"), null, t0 + 0.9);
    mk.drawPath(tl, crack, t0 + 0.9, 0.35);
    tl.to(l1, { x: -14, rotation: -6, duration: 0.4, transformOrigin: "113px 92px" }, t0 + 1.05);
    tl.to(l3, { x: 14, rotation: 6, duration: 0.4, transformOrigin: "407px 92px" }, t0 + 1.05);
    mk.sparkBurst(tl, rig, 260, 92, "var(--v-danger)", t0 + 1.05, 6, 46);
    tl.to(lbl, { autoAlpha: 1, y: 0, duration: 0.4 }, t0 + 1.25);

    return { svg };
  }

  // 27. step_stairs_climb (520x360)
  function buildStepStairsClimb(opts, anim) {
    const { tl, t0, t1, ctx, mk } = anim;
    const dur = Math.max(3, t1 - t0);
    const svg = makeSvg("0 0 520 360");
    const rig = el("g", { "data-part": "camera-rig" });
    svg.appendChild(rig);

    const steps = [
      { x: 56, y: 244, h: 66, lbl: "1" },
      { x: 190, y: 184, h: 126, lbl: "2" },
      { x: 324, y: 124, h: 186, lbl: "3" },
    ];
    steps.forEach((s, i) => {
      const r = el("rect", { x: s.x, y: s.y, width: 132, height: s.h, rx: 14, fill: i === 2 ? "var(--v-correct-bg)" : "var(--v-accent-soft)", stroke: i === 2 ? "var(--v-correct)" : "var(--v-accent)", "stroke-width": 3 });
      gsap.set(r, { scaleY: 0, transformOrigin: `${s.x + 66}px 310px` });
      const t = el("text", { x: s.x + 66, y: s.y + 38, "text-anchor": "middle", "font-size": 26, "font-weight": 800, fill: i === 2 ? "var(--v-correct)" : "var(--v-accent)" }, s.lbl);
      gsap.set(t, { autoAlpha: 0 });
      rig.append(r, t);
      tl.to(r, { scaleY: 1, duration: 0.5, ease: "back.out(1.3)" }, t0 + 0.2 + i * 0.25);
      tl.to(t, { autoAlpha: 1, duration: 0.3 }, t0 + 0.45 + i * 0.25);
    });

    const ball = el("circle", { cx: 122, cy: 222, r: 16, fill: "var(--v-accent)", stroke: "var(--v-surface)", "stroke-width": 3 });
    gsap.set(ball, { autoAlpha: 0 });
    rig.appendChild(ball);

    const c = anim.cues || opts.cues || {};
    const hopT = dur * 0.24;
    const h1 = c.step1_at ?? (t0 + 0.6);
    const h2 = c.step2_at ?? (t0 + 0.8 + hopT);
    const h3 = c.step3_at ?? (t0 + 0.8 + hopT * 2);
    tl.to(ball, { autoAlpha: 1, duration: 0.25 }, h1);
    tl.call(() => ctx.sfx("pop"), null, h2);
    tl.to(ball, { cx: 256, cy: 162, duration: 0.55, ease: "back.out(1.5)" }, h2);
    tl.call(() => ctx.sfx("correct"), null, h3);
    tl.to(ball, { cx: 390, cy: 102, fill: "var(--v-correct)", duration: 0.55, ease: "back.out(1.6)" }, h3);
    mk.sparkBurst(tl, rig, 390, 102, "var(--v-correct)", h3 + 0.4, 6, 42);
    mk.ambientFloat(tl, ball, h3 + 0.7, t1 - 0.2, 4);

    return { svg };
  }

  // 28. quiz_context_badge (404x488 Left Panel for PK / PBM / LBI / etc.)
  function buildQuizContextBadge(opts, anim) {
    const mode = opts.svg_preset || opts.left_mode || "katex";
    if (mode === "bike_pollution") return buildBikePollutionScene(opts, anim);

    const { tl, t0, t1, mk } = anim;
    const c = anim.cues || opts.cues || {};
    const svg = makeSvg("0 0 404 488");
    svg.appendChild(el("rect", {
      x: 4, y: 4, width: 396, height: 480, rx: 22,
      fill: "var(--v-surface)", stroke: "var(--v-border)", "stroke-width": 2.5,
    }));
    svg.appendChild(pill(122, 38, 176, 32, opts.left_badge || "STIMULUS KASUS", {
      fill: "var(--v-accent-soft)", stroke: "none", ink: "var(--v-accent)", fontSize: 15, mono: true,
    }));

    if (mode === "parabola_negatif" || mode === "katex") {
      // Animated downward floating parabola (definit negatif) inside top half
      const axes = el("path", { d: "M52 152 L352 152 M202 88 L202 320", fill: "none", stroke: "var(--v-muted)", "stroke-width": 2.5, "stroke-linecap": "round" });
      const curve = el("path", { d: "M88 310 Q202 158 316 310", fill: "none", stroke: "var(--v-danger)", "stroke-width": 5, "stroke-linecap": "round" });
      const vDot = el("circle", { cx: 202, cy: 234, r: 8, fill: "var(--v-correct)", stroke: "var(--v-surface)", "stroke-width": 2.5 });
      const eqTag = pill(202, 108, 260, 40, "f(x) = -2x² + 4x - 5", {
        pill: false, fill: "var(--v-surface-alt)", stroke: "var(--v-accent)", ink: "var(--v-ink)", fontSize: 19, mono: true,
      });
      const defTag = pill(202, 348, 250, 36, "a < 0 & D < 0 (Melayang)", {
        fill: "var(--v-danger-bg)", stroke: "var(--v-danger)", ink: "var(--v-danger)", fontSize: 16,
      });
      gsap.set([vDot, defTag], { autoAlpha: 0 });
      svg.append(axes, curve, vDot, eqTag, defTag);
      mk.drawPath(tl, axes, t0 + 0.2, 0.55);
      mk.drawPath(tl, curve, c.premise_at ?? (t0 + 0.65), 0.85);
      tl.to(vDot, { autoAlpha: 1, duration: 0.4 }, c.question_at ?? (t0 + 1.3));
      tl.to(defTag, { autoAlpha: 1, duration: 0.45 }, c.answer_at ?? (t0 + 1.5));
      mk.ambientFloat(tl, curve, t0 + 1.6, t1 - 0.3, 3);
    } else if (mode === "eyd_magnifier") {
      const sheet = el("rect", { x: 48, y: 92, width: 308, height: 226, rx: 18, fill: "var(--v-surface-alt)", stroke: "var(--v-border)", "stroke-width": 2.5 });
      const p1 = pill(202, 146, 210, 42, "jeruk bali", { pill: false, fill: "var(--v-surface)", stroke: "var(--v-accent)", ink: "var(--v-ink)", fontSize: 21 });
      const p2 = pill(202, 212, 236, 42, "*Laskar Pelangi*", { pill: false, fill: "var(--v-surface)", stroke: "var(--v-correct)", ink: "var(--v-correct)", fontSize: 20 });
      const lens = el("g", {});
      const lensInner = el("g", {});
      lensInner.appendChild(el("circle", { cx: 0, cy: 0, r: 38, fill: "var(--v-mark-bg)", "fill-opacity": "0.35", stroke: "var(--v-accent)", "stroke-width": 4.5 }));
      lensInner.appendChild(el("line", { x1: 27, y1: 27, x2: 52, y2: 52, stroke: "var(--v-accent)", "stroke-width": 6, "stroke-linecap": "round" }));
      lens.appendChild(lensInner);
      gsap.set(lens, { x: 140, y: 170 });
      svg.append(sheet, p1, p2, lens);
      mk.drawPath(tl, sheet, t0 + 0.2, 0.55);
      tl.to(lens, { x: 256, y: 214, duration: 1.4, ease: "power2.inOut" }, c.question_at ?? (t0 + 0.8));
      mk.ambientFloat(tl, lensInner, t0 + 2.2, t1 - 0.3, 3);
    } else {
      // reading_scanner
      const doc = el("rect", { x: 44, y: 90, width: 316, height: 248, rx: 18, fill: "var(--v-surface-alt)", stroke: "var(--v-border)", "stroke-width": 2.5 });
      const hl = el("rect", { x: 68, y: 186, width: 268, height: 34, rx: 8, fill: "var(--v-mark-bg)" });
      gsap.set(hl, { scaleX: 0, transformOrigin: "68px 203px" });
      svg.append(doc, hl);
      [134, 174, 203, 246, 286].forEach((ly) => {
        svg.appendChild(el("line", { x1: 74, y1: ly, x2: 326, y2: ly, stroke: ly === 203 ? "var(--v-ink)" : "var(--v-muted)", "stroke-width": 6, "stroke-linecap": "round" }));
      });
      const stat = pill(202, 203, 224, 34, "Naik 40% • Tarif Turun", { fill: "var(--v-surface)", stroke: "var(--v-accent)", ink: "var(--v-accent)", fontSize: 16 });
      gsap.set(stat, { autoAlpha: 0 });
      svg.appendChild(stat);
      mk.drawPath(tl, doc, t0 + 0.2, 0.55);
      const swAt = c.premise_at ? c.premise_at + 1.2 : (t0 + 0.8);
      tl.to(hl, { scaleX: 1, duration: 0.75, ease: "power2.out" }, swAt);
      tl.to(stat, { autoAlpha: 1, duration: 0.4 }, swAt + 0.55);
      mk.ambientFloat(tl, stat, swAt + 0.95, t1 - 0.3, 2);
    }

    const footBox = el("g", { "data-autofit": "1" });
    footBox.appendChild(el("rect", { x: 26, y: 396, width: 352, height: 68, rx: 14, "data-autofit-rect": "1", fill: "var(--v-surface-alt)", stroke: "var(--v-border)", "stroke-width": 1.5 }));
    footBox.appendChild(el("text", { x: 202, y: 424, "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: "var(--v-ink)" }, opts.left_footer_1 || ""));
    footBox.appendChild(el("text", { x: 202, y: 448, "text-anchor": "middle", "font-size": 16, "font-weight": 800, fill: "var(--v-accent)" }, opts.left_footer_2 || ""));
    svg.appendChild(footBox);

    return { svg };
  }

  const builders = {
    cafe_neon_scene: buildCafeNeonScene,
    cracking_bridge: buildCrackingBridge,
    paradox_clash: buildParadoxClash,
    tipping_balance: buildTippingBalance,
    target_bullseye: buildTargetBullseye,
    venn_glow: buildVennGlow,
    filter_funnel_dots: buildFilterFunnelDots,
    bike_pollution_scene: buildBikePollutionScene,
    coord_plane_curve: buildCoordPlaneCurve,
    bar_chart_animated: buildBarChartAnimated,
    geometry_measure: buildGeometryMeasure,
    equation_machine: buildEquationMachine,
    number_line_hop: buildNumberLineHop,
    ratio_beaker_scale: buildRatioBeakerScale,
    data_table_scanner: buildDataTableScanner,
    red_pen_proofread: buildRedPenProofread,
    word_magnet_blocks: buildWordMagnetBlocks,
    magnifying_scan: buildMagnifyingScan,
    split_mirror_fix: buildSplitMirrorFix,
    punctuation_gates: buildPunctuationGates,
    trap_stamp_card: buildTrapStampCard,
    open_book_glow: buildOpenBookGlow,
    highlighter_sweep_doc: buildHighlighterSweepDoc,
    evidence_web: buildEvidenceWeb,
    compass_context: buildCompassContext,
    chain_cause_effect: buildChainCauseEffect,
    step_stairs_climb: buildStepStairsClimb,
    quiz_context_badge: buildQuizContextBadge,
  };

  function renderProp(propName, opts, anim) {
    const fn = builders[propName];
    if (typeof fn !== "function") {
      return buildOpenBookGlow(opts || {}, anim);
    }
    return fn(opts || {}, anim);
  }

  window.SkolAceSvgProps = {
    builders,
    renderProp,
    listNames: () => Object.keys(builders),
  };
})();
