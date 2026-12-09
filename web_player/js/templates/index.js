/**
 * SkolAce Data-Driven Motion Lesson Templates (12 Baku + 3 Struktural)
 * Hybrid SVG + HTML Flexbox inside 1280x720 Virtual Stage (.sp-active-zone: x=40..1240, y=72..585)
 *
 * Rules:
 *  - ZERO hardcoded hex colors — every color consumes var(--v-*) design tokens.
 *  - HTML Flexbox handles all multi-line text, cards, steps, tables, quotes, KaTeX, and quiz options.
 *  - SVG handles vector illustrations, arrows, bridges, funnels, scales, targets, and charts.
 *  - autoFitSvgBoxes() & fitOverflowingContainers() guarantee 0% clipped text.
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

  function htmlEl(tag, attrs = {}, children = null) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined) continue;
      if (k === "class") node.className = String(v);
      else if (k === "html") node.innerHTML = String(v);
      else node.setAttribute(k, String(v));
    }
    if (typeof children === "string") {
      node.textContent = children;
    } else if (Array.isArray(children)) {
      children.forEach((c) => {
        if (c) node.appendChild(c);
      });
    } else if (children instanceof Node) {
      node.appendChild(children);
    }
    return node;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatRichText(str) {
    const safe = escapeHtml(str);
    return safe
      .replace(/\*([^*\n]+)\*/g, "<em>$1</em>")
      .replace(/`([^`\n]+)`/g, "<code>$1</code>");
  }

  function renderKatex(container, latex, displayMode = true) {
    if (!container) return;
    const tex = String(latex || "").trim();
    container.classList.add("sp-katex");
    if (window.katex && typeof window.katex.render === "function") {
      try {
        window.katex.render(tex, container, {
          displayMode: Boolean(displayMode),
          throwOnError: false,
          strict: false,
        });
        return;
      } catch {
        // Fallback below
      }
    }
    container.textContent = tex;
    container.classList.add("sp-katex-fallback");
  }

  function prepDraw(el, length) {
    let len = length;
    if (!len) {
      try {
        len = typeof el.getTotalLength === "function" ? Math.ceil(el.getTotalLength()) : 300;
      } catch {
        len = 300;
      }
    }
    gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
    return len;
  }

  function addBurstParticles(parent, cx, cy, colorVar, count = 8, radius = 64) {
    const wrap = svgEl("g", { transform: `translate(${cx}, ${cy})` });
    const parts = [];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + 0.2;
      const dx = Math.cos(angle) * radius;
      const dy = Math.sin(angle) * radius;
      const shard = svgEl("circle", {
        cx: 0,
        cy: 0,
        r: i % 2 === 0 ? 5.5 : 4,
        fill: colorVar,
      });
      gsap.set(shard, { autoAlpha: 0, scale: 0.4, transformOrigin: "0px 0px" });
      wrap.appendChild(shard);
      parts.push({ shard, dx, dy });
    }
    parent.appendChild(wrap);
    return parts;
  }

  function triggerBurst(tl, parts, atTime) {
    parts.forEach(({ shard, dx, dy }, idx) => {
      tl.to(shard, { autoAlpha: 1, scale: 1.15, duration: 0.12, ease: "power2.out" }, atTime + idx * 0.01);
      tl.to(
        shard,
        { x: dx, y: dy, autoAlpha: 0, scale: 0.2, duration: 0.48, ease: "power3.out" },
        atTime + 0.06 + idx * 0.01
      );
    });
  }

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

  /**
   * Auto-Shrink Safety Net:
   * Inspects HTML containers inside .sp-active-zone and .quiz-overlay;
   * if scrollHeight > clientHeight, scales font down progressively (0.92 -> 0.85 -> 0.78 -> 0.72)
   * so 0% text is ever clipped.
   */
  function fitOverflowingContainers(rootEl) {
    if (!rootEl) return;
    const candidates = rootEl.querySelectorAll(
      '[data-autofit-text="1"], .sp-card, .sp-quote-box, .sp-formula-card, .sp-trap-card, .sp-step-card, .sp-table-wrap, .quiz-premise-row, .quiz-question-box, .quiz-option-card, .quiz-answer-banner'
    );
    const scales = [0.92, 0.85, 0.78, 0.72];

    candidates.forEach((box) => {
      if (!box || box.clientHeight === 0) return;

      const textTargets = box.querySelectorAll(
        "p, span, div, td, th, .sp-card-title, .sp-card-body, .sp-quote-text, .sp-trap-title, .sp-trap-desc, .sp-trap-fix, .sp-step-text, .quiz-premise-fact, .quiz-premise-conc, .quiz-opt-text, .quiz-ans-title, .quiz-ans-sub"
      );

      // Capture or reset base font sizes cleanly
      const allNodes = [box, ...textTargets];
      allNodes.forEach((n) => {
        if (!n.dataset.baseFs) {
          const cs = window.getComputedStyle(n);
          const px = parseFloat(cs.fontSize);
          if (Number.isFinite(px) && px > 0) n.dataset.baseFs = String(px);
        } else {
          n.style.fontSize = `${n.dataset.baseFs}px`;
        }
      });

      const isOverflow = () => box.scrollHeight > box.clientHeight + 2 || box.scrollWidth > box.clientWidth + 2;
      if (!isOverflow()) return;

      for (const sc of scales) {
        allNodes.forEach((n) => {
          const base = parseFloat(n.dataset.baseFs || "0");
          if (base > 0) n.style.fontSize = `${(base * sc).toFixed(1)}px`;
        });
        if (!isOverflow()) break;
      }
    });
  }

  function toneColor(tone) {
    if (tone === "correct") return "var(--v-correct)";
    if (tone === "danger") return "var(--v-danger)";
    if (tone === "muted") return "var(--v-muted)";
    return "var(--v-accent)";
  }

  function toneClass(tone) {
    if (tone === "correct") return "is-tone-correct";
    if (tone === "danger") return "is-tone-danger";
    if (tone === "muted") return "is-tone-muted";
    return "is-tone-accent";
  }

  function appendHeading(hLayer, title, badgeText) {
    const head = htmlEl("div", { class: "sp-scene-head" });
    if (badgeText) {
      head.appendChild(htmlEl("span", { class: "sp-head-pill" }, badgeText));
    }
    head.appendChild(htmlEl("h2", { class: "sp-scene-title", html: formatRichText(title || "") }));
    gsap.set(head, { opacity: 0, y: 10 });
    hLayer.appendChild(head);
    return head;
  }

  function makeMiniIconSvg(kind, tone = "accent") {
    const col = toneColor(tone);
    const svg = svgEl("svg", { viewBox: "0 0 48 48", class: "sp-mini-svg", "aria-hidden": "true" });
    if (kind === "cafe" || kind === "spark") {
      svg.appendChild(svgEl("rect", { x: 8, y: 14, width: 32, height: 24, rx: 6, fill: "var(--v-surface-alt)", stroke: col, "stroke-width": 2.5 }));
      svg.appendChild(svgEl("path", { d: "M16 26 L22 20 L28 24 L34 17", fill: "none", stroke: "var(--v-correct)", "stroke-width": 2.5, "stroke-linecap": "round" }));
    } else if (kind === "warn" || kind === "trap") {
      svg.appendChild(svgEl("polygon", { points: "24,6 44,40 4,40", fill: "var(--v-danger-bg)", stroke: "var(--v-danger)", "stroke-width": 2.5, "stroke-linejoin": "round" }));
      svg.appendChild(svgEl("line", { x1: 24, y1: 18, x2: 24, y2: 29, stroke: "var(--v-danger)", "stroke-width": 3, "stroke-linecap": "round" }));
      svg.appendChild(svgEl("circle", { cx: 24, cy: 34.5, r: 2, fill: "var(--v-danger)" }));
    } else if (kind === "flip") {
      svg.appendChild(svgEl("circle", { cx: 14, cy: 24, r: 8, fill: "var(--v-accent-soft)", stroke: col, "stroke-width": 2.5 }));
      svg.appendChild(svgEl("circle", { cx: 34, cy: 24, r: 8, fill: "var(--v-danger-bg)", stroke: "var(--v-danger)", "stroke-width": 2.5 }));
      svg.appendChild(svgEl("path", { d: "M21 20 L27 20 M25 17 L28 20 L25 23", fill: "none", stroke: "var(--v-ink)", "stroke-width": 2, "stroke-linecap": "round" }));
    } else if (kind === "scope") {
      svg.appendChild(svgEl("circle", { cx: 24, cy: 24, r: 17, fill: "var(--v-mark-bg)", stroke: col, "stroke-width": 2.5 }));
      svg.appendChild(svgEl("line", { x1: 12, y1: 12, x2: 36, y2: 36, stroke: "var(--v-danger)", "stroke-width": 3.5, "stroke-linecap": "round" }));
    } else {
      svg.appendChild(svgEl("circle", { cx: 24, cy: 24, r: 16, fill: "var(--v-accent-soft)", stroke: col, "stroke-width": 2.5 }));
      svg.appendChild(svgEl("path", { d: "M17 24 L22 29 L31 19", fill: "none", stroke: col, "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round" }));
    }
    return svg;
  }

  // =========================================================================
  // 1. story_flow: 3-Node Visual Chain + Twist + HTML Bottom Narrative Cards
  // =========================================================================
  function renderStoryFlow(scene, sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;
    const dur = Math.max(2.5, scene.end - scene.start);

    const head = appendHeading(hLayer, d.title || "Ilustrasi Kasus", d.badge || "KONSEP INTI");
    tl.to(head, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, t0 + 0.1);

    const nodes = (d.nodes || []).slice(0, 3);
    const xs = nodes.length === 2 ? [360, 920] : [220, 640, 1060];
    const cy = 248;

    const svgNodes = [];
    const svgArrows = [];

    nodes.forEach((n, idx) => {
      const cx = xs[idx];
      const g = svgEl("g", {});
      const tone = n.tone || (idx === nodes.length - 1 ? "correct" : "accent");
      const strokeCol = toneColor(tone);
      const fillCol = tone === "correct" ? "var(--v-correct-bg)" : tone === "danger" ? "var(--v-danger-bg)" : "var(--v-surface)";

      g.appendChild(svgEl("rect", {
        x: cx - 125,
        y: cy - 68,
        width: 250,
        height: 136,
        rx: 20,
        fill: fillCol,
        stroke: strokeCol,
        "stroke-width": 3,
      }));
      // Vector icon motif at top
      g.appendChild(svgEl("circle", { cx, cy: cy - 26, r: 22, fill: "var(--v-surface-alt)", stroke: strokeCol, "stroke-width": 2.5 }));
      g.appendChild(svgEl("text", { x: cx, y: cy - 18, "text-anchor": "middle", "font-size": 20, "font-weight": 800, fill: strokeCol }, n.icon || String(idx + 1)));
      g.appendChild(svgEl("text", { x: cx, y: cy + 20, "text-anchor": "middle", "font-size": 21, "font-weight": 800, fill: "var(--v-ink)" }, n.label || ""));
      if (n.sub) {
        g.appendChild(svgEl("text", { x: cx, y: cy + 48, "text-anchor": "middle", "font-size": 16, "font-weight": 600, fill: "var(--v-muted)" }, n.sub));
      }
      gsap.set(g, { opacity: 0, y: 18, scale: 0.94, transformOrigin: `${cx}px ${cy}px` });
      sGroup.appendChild(g);
      svgNodes.push(g);

      if (idx < nodes.length - 1) {
        const x1 = cx + 134;
        const x2 = xs[idx + 1] - 134;
        const path = svgEl("path", {
          d: `M${x1} ${cy} L${x2 - 8} ${cy}`,
          fill: "none",
          stroke: "var(--v-accent)",
          "stroke-width": 4,
          "stroke-linecap": "round",
        });
        const tip = svgEl("path", {
          d: `M${x2 - 16} ${cy - 10} L${x2} ${cy} L${x2 - 16} ${cy + 10}`,
          fill: "none",
          stroke: "var(--v-accent)",
          "stroke-width": 4,
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
        });
        prepDraw(path, 260);
        prepDraw(tip, 60);
        sGroup.append(path, tip);
        svgArrows.push({ path, tip });
      }
    });

    // Twist badge popping between/above nodes
    let twistGrp = null;
    if (d.twist && d.twist.label) {
      twistGrp = svgEl("g", { "data-autofit": "1" });
      twistGrp.appendChild(svgEl("rect", {
        x: 470,
        y: 342,
        width: 340,
        height: 44,
        rx: 22,
        "data-autofit-rect": "1",
        "data-pill": "1",
        fill: "var(--v-danger-bg)",
        stroke: "var(--v-danger)",
        "stroke-width": 2.5,
      }));
      twistGrp.appendChild(svgEl("text", {
        x: 640,
        y: 371,
        "text-anchor": "middle",
        "font-size": 21,
        "font-weight": 800,
        fill: "var(--v-danger)",
      }, d.twist.label));
      gsap.set(twistGrp, { opacity: 0, y: -14, scale: 0.9, transformOrigin: "640px 364px" });
      sGroup.appendChild(twistGrp);
    }

    // Bottom HTML Flex cards (y: 405..575 inside stage -> top: 333px inside .sp-active-zone)
    const bottomRow = htmlEl("div", { class: "sp-story-bottom" });
    const cards = (d.cards || []).slice(0, 3);
    if (cards.length > 0) {
      cards.forEach((c) => {
        const card = htmlEl("div", { class: `sp-card ${toneClass(c.tone)}`, "data-autofit-text": "1" }, [
          c.tag ? htmlEl("span", { class: "sp-card-tag" }, c.tag) : null,
          htmlEl("div", { class: "sp-card-body", html: formatRichText(c.text || "") }),
        ]);
        gsap.set(card, { opacity: 0, y: 14 });
        bottomRow.appendChild(card);
      });
    } else if (d.takeaway) {
      const card = htmlEl("div", { class: "sp-card sp-takeaway-card is-tone-accent", "data-autofit-text": "1" }, [
        htmlEl("span", { class: "sp-card-tag" }, "INTI KONSEP"),
        htmlEl("div", { class: "sp-card-body sp-takeaway-text", html: formatRichText(d.takeaway) }),
      ]);
      gsap.set(card, { opacity: 0, y: 14 });
      bottomRow.appendChild(card);
    }
    hLayer.appendChild(bottomRow);

    // Choreography timings
    const stepT = Math.min(2.2, dur * 0.22);
    svgNodes.forEach((node, idx) => {
      const at = t0 + 0.25 + idx * stepT;
      tl.call(() => ctx.sfx("pop"), null, at);
      tl.to(node, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(1.4)" }, at);
      if (svgArrows[idx]) {
        tl.to([svgArrows[idx].path, svgArrows[idx].tip], { strokeDashoffset: 0, duration: 0.55, ease: "power2.out" }, at + 0.35);
      }
    });

    const twistAt = t0 + Math.min(dur * 0.62, 0.4 + nodes.length * stepT);
    if (twistGrp) {
      tl.call(() => ctx.sfx("cross"), null, twistAt);
      tl.to(twistGrp, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(1.6)" }, twistAt);
    }

    const bottomCards = Array.from(bottomRow.children);
    bottomCards.forEach((c, idx) => {
      tl.to(c, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, twistAt + 0.15 + idx * 0.15);
    });
  }

  // =========================================================================
  // 2. bridge_diagram: 2 Islands + Suspension Bridge + Pillars + Lightning Bolt
  // =========================================================================
  function renderBridgeDiagram(scene, sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;
    const dur = Math.max(4.0, scene.end - scene.start);

    const head = appendHeading(hLayer, d.title || "Jembatan Asumsi Argumen", d.badge || "STRUKTUR ARGUMEN");
    tl.to(head, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, t0 + 0.08);

    const wave1 = svgEl("path", {
      d: "M100 460 Q200 444 300 460 T500 460 T700 460 T900 460 T1100 460",
      fill: "none",
      stroke: "var(--v-accent)",
      "stroke-opacity": "0.35",
      "stroke-width": 3.5,
      "stroke-linecap": "round",
    });
    const wave2 = svgEl("path", {
      d: "M140 482 Q240 466 340 482 T540 482 T740 482 T940 482 T1140 482",
      fill: "none",
      stroke: "var(--v-accent-glow)",
      "stroke-opacity": "0.25",
      "stroke-width": 2.5,
      "stroke-linecap": "round",
    });
    sGroup.append(wave1, wave2);

    const islandL = svgEl("g", {});
    islandL.appendChild(svgEl("path", { d: "M90 440 C100 345 180 322 285 322 C360 322 390 360 398 440 Z", fill: "var(--v-surface)", stroke: "var(--v-ink)", "stroke-width": 3.5 }));
    islandL.appendChild(svgEl("text", { x: 245, y: 392, "text-anchor": "middle", "font-size": 25, "font-weight": 800, fill: "var(--v-ink)" }, d.left_island || "Fakta Awal"));
    islandL.appendChild(svgEl("text", { x: 245, y: 420, "text-anchor": "middle", "font-size": 19, "font-weight": 500, fill: "var(--v-muted)" }, d.left_sub || "(Pulau 1)"));

    const islandR = svgEl("g", {});
    islandR.appendChild(svgEl("path", { d: "M882 440 C890 360 920 322 995 322 C1100 322 1180 345 1190 440 Z", fill: "var(--v-surface)", stroke: "var(--v-ink)", "stroke-width": 3.5 }));
    islandR.appendChild(svgEl("text", { x: 1035, y: 392, "text-anchor": "middle", "font-size": 25, "font-weight": 800, fill: "var(--v-ink)" }, d.right_island || "Kesimpulan"));
    islandR.appendChild(svgEl("text", { x: 1035, y: 420, "text-anchor": "middle", "font-size": 19, "font-weight": 500, fill: "var(--v-muted)" }, d.right_sub || "(Pulau 2)"));
    gsap.set([islandL, islandR], { y: 28, opacity: 0 });
    sGroup.append(islandL, islandR);

    const bridgeCables = svgEl("path", {
      d: "M385 322 Q640 242 895 322 M385 322 L385 344 M895 322 L895 344",
      fill: "none",
      stroke: "var(--v-accent)",
      "stroke-width": 4,
      "stroke-linecap": "round",
    });
    prepDraw(bridgeCables, 700);
    sGroup.appendChild(bridgeCables);

    const planks = [];
    for (let i = 0; i < 6; i++) {
      const px = 408 + i * 79;
      const plank = svgEl("rect", {
        x: px,
        y: 330,
        width: 68,
        height: 17,
        rx: 5,
        fill: "var(--v-accent-soft)",
        stroke: "var(--v-accent)",
        "stroke-width": 2.5,
      });
      gsap.set(plank, { opacity: 0, y: -20, transformOrigin: `${px + 34}px 338px` });
      sGroup.appendChild(plank);
      planks.push(plank);
    }

    const bridgeTag = svgEl("g", { "data-autofit": "1" });
    bridgeTag.appendChild(svgEl("rect", { x: 470, y: 222, width: 340, height: 42, rx: 21, "data-autofit-rect": "1", "data-pill": "1", fill: "var(--v-surface)", stroke: "var(--v-accent)", "stroke-width": 2 }));
    bridgeTag.appendChild(svgEl("text", { x: 640, y: 250, "text-anchor": "middle", "font-size": 22, "font-weight": 800, fill: "var(--v-accent)" }, d.bridge_label || "Jembatan Asumsi Implisit"));
    gsap.set(bridgeTag, { opacity: 0, y: 12 });
    sGroup.appendChild(bridgeTag);

    const pillars = [490, 640, 790].map((cx) => {
      const p = svgEl("rect", {
        x: cx - 14,
        y: 347,
        width: 28,
        height: 108,
        rx: 6,
        fill: "var(--v-correct-bg)",
        stroke: "var(--v-correct)",
        "stroke-width": 3,
      });
      gsap.set(p, { scaleY: 0, transformOrigin: `${cx}px 455px`, opacity: 0 });
      sGroup.appendChild(p);
      return p;
    });

    const strengthenBadge = svgEl("g", { "data-autofit": "1" });
    strengthenBadge.appendChild(svgEl("rect", { x: 430, y: 138, width: 420, height: 48, rx: 14, "data-autofit-rect": "1", fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", "stroke-width": 2.5 }));
    strengthenBadge.appendChild(svgEl("text", { x: 640, y: 170, "text-anchor": "middle", "font-size": 23, "font-weight": 800, fill: "var(--v-correct)" }, d.strengthen_label || "+ MEMPERKUAT: Bukti Relevan"));
    gsap.set(strengthenBadge, { opacity: 0, y: 12 });
    sGroup.appendChild(strengthenBadge);

    const boltGroup = svgEl("g", {});
    boltGroup.appendChild(svgEl("path", { d: "M656 186 L615 256 L646 256 L620 326 L678 242 L646 242 Z", fill: "var(--v-danger)" }));
    const weakenPill = svgEl("g", { "data-autofit": "1" });
    weakenPill.appendChild(svgEl("rect", { x: 445, y: 138, width: 390, height: 48, rx: 14, "data-autofit-rect": "1", fill: "var(--v-danger-bg)", stroke: "var(--v-danger)", "stroke-width": 2.5 }));
    weakenPill.appendChild(svgEl("text", { x: 640, y: 170, "text-anchor": "middle", "font-size": 23, "font-weight": 800, fill: "var(--v-danger)" }, d.weaken_label || "− MEMPERLEMAH: Sebab Alternatif"));
    boltGroup.appendChild(weakenPill);
    gsap.set(boltGroup, { opacity: 0, y: -32 });
    sGroup.appendChild(boltGroup);

    const bridgeBurst = addBurstParticles(sGroup, 640, 338, "var(--v-danger)", 8, 66);

    const takeawayCard = htmlEl("div", { class: "sp-bridge-takeaway", "data-autofit-text": "1" }, [
      htmlEl("span", { class: "sp-card-tag is-danger-tag" }, "PRINSIP KUNCI"),
      htmlEl("span", { class: "sp-takeaway-inline", html: formatRichText(d.takeaway || "Serang jembatan asumsi = Runtuhkan argumen") }),
    ]);
    gsap.set(takeawayCard, { opacity: 0, y: 12 });
    hLayer.appendChild(takeawayCard);

    tl.to([islandL, islandR], { opacity: 1, y: 0, duration: 0.7, stagger: 0.14, ease: "power3.out" }, t0 + 0.25);
    tl.to(wave1, { x: 16, duration: dur * 0.9, ease: "sine.inOut" }, t0 + 0.3);
    tl.to(wave2, { x: -16, duration: dur * 0.9, ease: "sine.inOut" }, t0 + 0.3);

    const cableAt = t0 + dur * 0.18;
    tl.call(() => ctx.sfx("pop"), null, cableAt + 0.25);
    tl.to(bridgeCables, { strokeDashoffset: 0, duration: 0.85, ease: "power2.out" }, cableAt);
    tl.to(planks, { opacity: 1, y: 0, duration: 0.38, stagger: 0.09, ease: "back.out(1.7)" }, cableAt + 0.25);
    tl.to(bridgeTag, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, cableAt + 0.55);

    const strAt = t0 + dur * 0.38;
    tl.call(() => ctx.sfx("pop"), null, strAt + 0.3);
    tl.to(strengthenBadge, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, strAt);
    tl.to(pillars, { opacity: 1, scaleY: 1, duration: 0.6, stagger: 0.14, ease: "back.out(1.4)" }, strAt + 0.25);

    const weakAt = t0 + dur * 0.68;
    tl.to([strengthenBadge, ...pillars], { opacity: 0, duration: 0.3 }, weakAt - 0.35);
    tl.to(boltGroup, { opacity: 1, y: 0, duration: 0.4, ease: "power3.in" }, weakAt);
    tl.call(() => ctx.sfx("cross"), null, weakAt + 0.38);
    triggerBurst(tl, bridgeBurst, weakAt + 0.4);
    tl.to(planks[2], { rotation: -22, y: 34, x: -12, fill: "var(--v-danger-bg)", stroke: "var(--v-danger)", duration: 0.45, ease: "power2.out" }, weakAt + 0.4);
    tl.to(planks[3], { rotation: 24, y: 40, x: 14, fill: "var(--v-danger-bg)", stroke: "var(--v-danger)", duration: 0.45, ease: "power2.out" }, weakAt + 0.4);
    tl.to(takeawayCard, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, weakAt + 0.55);
  }

  // =========================================================================
  // 3. scale_line: 5-Point Scale with Smooth Animated Pointer
  // =========================================================================
  function renderScaleLine(scene, sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;
    const dur = Math.max(2.5, scene.end - scene.start);

    const head = appendHeading(hLayer, d.title || "Skala Kepastian Pernyataan", d.badge || "EVALUASI SKALA");
    tl.to(head, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, t0 + 0.08);

    const points = (d.points && d.points.length === 5)
      ? d.points
      : ["Pasti Salah", "Mungkin Salah", "Tak Relevan", "Mungkin Benar", "Pasti Benar"];
    const axisY = 252;
    const startX = 160;
    const endX = 1120;
    const stepX = (endX - startX) / 4;

    const axisLine = svgEl("line", {
      x1: startX,
      y1: axisY,
      x2: endX,
      y2: axisY,
      stroke: "var(--v-border)",
      "stroke-width": 6,
      "stroke-linecap": "round",
    });
    prepDraw(axisLine, endX - startX);
    sGroup.appendChild(axisLine);

    const activeIdx = Math.max(0, Math.min(4, Number(d.active_index ?? 4)));
    const ptColors = ["var(--v-danger)", "var(--v-danger)", "var(--v-muted)", "var(--v-accent)", "var(--v-correct)"];

    const dotEls = points.map((lbl, i) => {
      const cx = startX + i * stepX;
      const g = svgEl("g", {});
      const isTarget = i === activeIdx;
      g.appendChild(svgEl("circle", {
        cx,
        cy: axisY,
        r: isTarget ? 18 : 13,
        fill: isTarget ? ptColors[i] : "var(--v-surface)",
        stroke: ptColors[i],
        "stroke-width": 3.5,
      }));
      const pill = svgEl("g", { "data-autofit": "1" });
      pill.appendChild(svgEl("rect", {
        x: cx - 74,
        y: axisY + 26,
        width: 148,
        height: 36,
        rx: 18,
        "data-autofit-rect": "1",
        "data-pill": "1",
        fill: isTarget ? "var(--v-accent-soft)" : "var(--v-surface)",
        stroke: isTarget ? ptColors[i] : "var(--v-border)",
        "stroke-width": 2,
      }));
      pill.appendChild(svgEl("text", {
        x: cx,
        y: axisY + 50,
        "text-anchor": "middle",
        "font-size": 16,
        "font-weight": isTarget ? 800 : 700,
        fill: isTarget ? ptColors[i] : "var(--v-ink)",
      }, lbl));
      g.appendChild(pill);
      gsap.set(g, { opacity: 0, y: 10 });
      sGroup.appendChild(g);
      return g;
    });

    const pointer = svgEl("g", {});
    const ptrPill = svgEl("g", { "data-autofit": "1" });
    ptrPill.appendChild(svgEl("rect", {
      x: -85,
      y: -76,
      width: 170,
      height: 38,
      rx: 19,
      "data-autofit-rect": "1",
      "data-pill": "1",
      fill: "var(--v-accent)",
    }));
    ptrPill.appendChild(svgEl("text", {
      x: 0,
      y: -51,
      "text-anchor": "middle",
      "font-size": 17,
      "font-weight": 800,
      fill: "var(--v-surface)",
    }, d.pointer_label || "Target Bukti"));
    pointer.appendChild(ptrPill);
    pointer.appendChild(svgEl("polygon", { points: "0,-24 -10,-38 10,-38", fill: "var(--v-accent)" }));
    gsap.set(pointer, { x: startX + 2 * stepX, y: axisY, opacity: 0 });
    sGroup.appendChild(pointer);

    // Bottom HTML Flex cards
    const row = htmlEl("div", { class: "sp-bottom-cards-row" });
    (d.cards || []).slice(0, 3).forEach((c) => {
      const card = htmlEl("div", { class: `sp-card ${toneClass(c.tone)}`, "data-autofit-text": "1" }, [
        c.label ? htmlEl("span", { class: "sp-card-tag" }, c.label) : null,
        htmlEl("div", { class: "sp-card-body", html: formatRichText(c.text || "") }),
      ]);
      gsap.set(card, { opacity: 0, y: 14 });
      row.appendChild(card);
    });
    hLayer.appendChild(row);

    tl.to(axisLine, { strokeDashoffset: 0, duration: 0.7, ease: "power2.out" }, t0 + 0.15);
    tl.to(dotEls, { opacity: 1, y: 0, duration: 0.4, stagger: 0.08, ease: "power3.out" }, t0 + 0.35);
    tl.to(pointer, { opacity: 1, duration: 0.3 }, t0 + 0.85);
    tl.call(() => ctx.sfx("pop"), null, t0 + 1.0);
    tl.to(pointer, { x: startX + activeIdx * stepX, duration: Math.min(1.1, dur * 0.3), ease: "power3.inOut" }, t0 + 0.95);
    tl.to(Array.from(row.children), { opacity: 1, y: 0, duration: 0.45, stagger: 0.14, ease: "power3.out" }, t0 + 1.15);
  }

  // =========================================================================
  // 4. venn_logic: Venn Overlap OR P -> Q Implication + Right HTML Flex Cards
  // =========================================================================
  function renderVennLogic(scene, sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;
    const head = appendHeading(hLayer, d.title || "Logika Himpunan & Implikasi", d.badge || "LOGIKA");
    tl.to(head, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, t0 + 0.08);

    const mode = d.mode || "venn";
    if (mode === "implication") {
      const boxP = svgEl("g", {});
      boxP.appendChild(svgEl("rect", { x: 95, y: 220, width: 190, height: 100, rx: 18, fill: "var(--v-surface)", stroke: "var(--v-accent)", "stroke-width": 3 }));
      boxP.appendChild(svgEl("text", { x: 190, y: 278, "text-anchor": "middle", "font-size": 26, "font-weight": 800, fill: "var(--v-ink)" }, d.premise_p || "Premis P"));
      const boxQ = svgEl("g", {});
      boxQ.appendChild(svgEl("rect", { x: 405, y: 220, width: 190, height: 100, rx: 18, fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", "stroke-width": 3 }));
      boxQ.appendChild(svgEl("text", { x: 500, y: 278, "text-anchor": "middle", "font-size": 26, "font-weight": 800, fill: "var(--v-correct)" }, d.conclusion_q || "Akibat Q"));

      const arr = svgEl("path", { d: "M295 270 L395 270", fill: "none", stroke: "var(--v-accent)", "stroke-width": 5, "stroke-linecap": "round" });
      const tip = svgEl("path", { d: "M380 258 L397 270 L380 282", fill: "none", stroke: "var(--v-accent)", "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" });
      prepDraw(arr, 110);
      prepDraw(tip, 50);

      const contraPill = svgEl("g", { "data-autofit": "1" });
      contraPill.appendChild(svgEl("rect", { x: 145, y: 382, width: 400, height: 52, rx: 26, "data-autofit-rect": "1", "data-pill": "1", fill: "var(--v-accent-soft)", stroke: "var(--v-accent)", "stroke-width": 2 }));
      contraPill.appendChild(svgEl("text", { x: 345, y: 416, "text-anchor": "middle", "font-size": 22, "font-weight": 800, fill: "var(--v-accent)" }, d.overlap_label || "Kontraposisi: ~Q → ~P"));

      gsap.set([boxP, boxQ, contraPill], { opacity: 0, y: 14 });
      sGroup.append(boxP, boxQ, arr, tip, contraPill);

      tl.to(boxP, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, t0 + 0.25);
      tl.to([arr, tip], { strokeDashoffset: 0, duration: 0.5, ease: "power2.out" }, t0 + 0.55);
      tl.to(boxQ, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, t0 + 0.8);
      tl.to(contraPill, { opacity: 1, y: 0, duration: 0.45, ease: "back.out(1.4)" }, t0 + 1.2);
    } else {
      const cL = svgEl("circle", { cx: 270, cy: 335, r: 132, fill: "var(--v-accent-soft)", "fill-opacity": "0.75", stroke: "var(--v-accent)", "stroke-width": 3.5 });
      const cR = svgEl("circle", { cx: 420, cy: 335, r: 132, fill: "var(--v-correct-bg)", "fill-opacity": "0.75", stroke: "var(--v-correct)", "stroke-width": 3.5 });
      const lblL = svgEl("text", { x: 215, y: 342, "text-anchor": "middle", "font-size": 22, "font-weight": 800, fill: "var(--v-accent)" }, d.left_label || "Himpunan A");
      const lblR = svgEl("text", { x: 475, y: 342, "text-anchor": "middle", "font-size": 22, "font-weight": 800, fill: "var(--v-correct)" }, d.right_label || "Himpunan B");
      const midPill = svgEl("g", { "data-autofit": "1" });
      midPill.appendChild(svgEl("rect", { x: 265, y: 486, width: 160, height: 42, rx: 21, "data-autofit-rect": "1", "data-pill": "1", fill: "var(--v-surface)", stroke: "var(--v-accent)", "stroke-width": 2 }));
      midPill.appendChild(svgEl("text", { x: 345, y: 514, "text-anchor": "middle", "font-size": 19, "font-weight": 800, fill: "var(--v-ink)" }, d.overlap_label || "Irisan A ∩ B"));

      gsap.set([cL, cR, lblL, lblR, midPill], { opacity: 0, scale: 0.85, transformOrigin: "345px 335px" });
      sGroup.append(cL, cR, lblL, lblR, midPill);

      tl.to([cL, lblL], { opacity: 1, scale: 1, duration: 0.55, ease: "back.out(1.4)" }, t0 + 0.25);
      tl.to([cR, lblR], { opacity: 1, scale: 1, duration: 0.55, ease: "back.out(1.4)" }, t0 + 0.6);
      tl.call(() => ctx.sfx("pop"), null, t0 + 1.0);
      tl.to(midPill, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(1.5)" }, t0 + 1.0);
    }

    const rightCol = htmlEl("div", { class: "sp-right-col" });
    (d.cards || []).slice(0, 3).forEach((c) => {
      const card = htmlEl("div", { class: `sp-card ${toneClass(c.tone)}`, "data-autofit-text": "1" }, [
        c.tag ? htmlEl("span", { class: "sp-card-tag" }, c.tag) : null,
        htmlEl("div", { class: "sp-card-body", html: formatRichText(c.text || "") }),
      ]);
      gsap.set(card, { opacity: 0, x: 20 });
      rightCol.appendChild(card);
    });
    hLayer.appendChild(rightCol);
    tl.to(Array.from(rightCol.children), { opacity: 1, x: 0, duration: 0.45, stagger: 0.16, ease: "power3.out" }, t0 + 0.5);
  }

  // =========================================================================
  // 5. balance_scale: Dynamic Tilting Balance Scale + Strike + Takeaway
  // =========================================================================
  function renderBalanceScale(scene, sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;
    const dur = Math.max(2.5, scene.end - scene.start);

    const head = appendHeading(hLayer, d.title || "Bandingkan Kualitas Bukti", d.badge || "NERACA BUKTI");
    tl.to(head, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, t0 + 0.08);

    sGroup.appendChild(svgEl("path", { d: "M640 218 L640 470 M540 470 L740 470", stroke: "var(--v-ink)", "stroke-width": 6, "stroke-linecap": "round" }));
    sGroup.appendChild(svgEl("circle", { cx: 640, cy: 226, r: 12, fill: "var(--v-accent)" }));

    const beam = svgEl("g", {});
    gsap.set(beam, { transformOrigin: "640px 226px", rotation: 0 });
    beam.appendChild(svgEl("line", { x1: 310, y1: 226, x2: 970, y2: 226, stroke: "var(--v-ink)", "stroke-width": 6, "stroke-linecap": "round" }));

    const panL = svgEl("g", {});
    panL.appendChild(svgEl("line", { x1: 310, y1: 226, x2: 310, y2: 306, stroke: "var(--v-muted)", "stroke-width": 3 }));
    const panLCard = svgEl("g", { "data-autofit": "1" });
    panLCard.appendChild(svgEl("rect", { x: 170, y: 306, width: 280, height: 102, rx: 16, "data-autofit-rect": "1", fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", "stroke-width": 3 }));
    panLCard.appendChild(svgEl("text", { x: 310, y: 348, "text-anchor": "middle", "font-size": 25, "font-weight": 800, fill: "var(--v-correct)" }, d.left_title || "Fakta Objektif"));
    panLCard.appendChild(svgEl("text", { x: 310, y: 382, "text-anchor": "middle", "font-size": 20, "font-weight": 600, fill: "var(--v-ink)" }, d.left_sub || "Terukur & Data Jelas"));
    panL.appendChild(panLCard);

    const panR = svgEl("g", {});
    panR.appendChild(svgEl("line", { x1: 970, y1: 226, x2: 970, y2: 306, stroke: "var(--v-muted)", "stroke-width": 3 }));
    const panRCard = svgEl("g", { "data-autofit": "1" });
    panRCard.appendChild(svgEl("rect", { x: 830, y: 306, width: 280, height: 102, rx: 16, "data-autofit-rect": "1", fill: "var(--v-danger-bg)", stroke: "var(--v-danger)", "stroke-width": 3 }));
    panRCard.appendChild(svgEl("text", { x: 970, y: 348, "text-anchor": "middle", "font-size": 25, "font-weight": 800, fill: "var(--v-danger)" }, d.right_title || "Opini Emosional"));
    panRCard.appendChild(svgEl("text", { x: 970, y: 382, "text-anchor": "middle", "font-size": 20, "font-weight": 500, fill: "var(--v-muted)" }, d.right_sub || "Tanpa Dasar Kuat"));
    panR.appendChild(panRCard);

    const strike = svgEl("line", { x1: 850, y1: 348, x2: 1090, y2: 348, stroke: "var(--v-danger)", "stroke-width": 4, "stroke-linecap": "round" });
    prepDraw(strike, 240);
    if (d.strike_side !== "none") panR.appendChild(strike);

    beam.append(panL, panR);
    sGroup.appendChild(beam);

    const takeawayCard = htmlEl("div", { class: "sp-bridge-takeaway", "data-autofit-text": "1" }, [
      htmlEl("span", { class: "sp-card-tag is-correct-tag" }, "BOBOT BUKTI"),
      htmlEl("span", { class: "sp-takeaway-inline", html: formatRichText(d.takeaway || "Fakta terukur selalu mengalahkan opini emosional.") }),
    ]);
    gsap.set(takeawayCard, { opacity: 0, y: 12 });
    hLayer.appendChild(takeawayCard);

    const tiltAt = t0 + Math.min(1.6, dur * 0.35);
    tl.call(() => ctx.sfx("pop"), null, tiltAt);
    tl.to(beam, { rotation: Number(d.tilt_deg ?? -12), duration: 1.05, ease: "elastic.out(0.85, 0.52)" }, tiltAt);
    if (d.strike_side !== "none") {
      const strikeAt = tiltAt + Math.min(1.5, dur * 0.25);
      tl.call(() => ctx.sfx("cross"), null, strikeAt);
      tl.to(strike, { strokeDashoffset: 0, duration: 0.45, ease: "power2.out" }, strikeAt);
      tl.to(panR, { opacity: 0.48, duration: 0.35 }, strikeAt + 0.15);
    }
    tl.to(takeawayCard, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, t0 + Math.min(2.2, dur * 0.5));
  }

  // =========================================================================
  // 6. target_scope: Concentric Rings + Hit Arrow + Out-of-Scope Arrow
  // =========================================================================
  function renderTargetScope(scene, sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;
    const dur = Math.max(2.5, scene.end - scene.start);

    const head = appendHeading(hLayer, d.title || "Arah Panah Bukti & Lingkup", d.badge || "RELEVANSI");
    tl.to(head, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, t0 + 0.08);

    const cx = 675;
    const cy = 324;
    const ringOuter = svgEl("circle", { cx, cy, r: 158, fill: "var(--v-surface)", stroke: "var(--v-border)", "stroke-width": 3, "stroke-dasharray": "10 8" });
    const ringMid = svgEl("circle", { cx, cy, r: 104, fill: "var(--v-accent-soft)", stroke: "var(--v-accent)", "stroke-width": 3 });
    const ringCore = svgEl("circle", { cx, cy, r: 52, fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", "stroke-width": 4 });
    const coreTxt1 = svgEl("text", { x: cx, y: cy - 4, "text-anchor": "middle", "font-size": 20, "font-weight": 800, fill: "var(--v-correct)" }, d.core_label || "Inti");
    const coreTxt2 = svgEl("text", { x: cx, y: cy + 20, "text-anchor": "middle", "font-size": 18, "font-weight": 800, fill: "var(--v-correct)" }, d.mid_label || "Simpulan");

    const arrowHit = svgEl("path", { d: `M210 300 Q410 264 ${cx - 56} 318`, fill: "none", stroke: "var(--v-correct)", "stroke-width": 5.5, "stroke-linecap": "round" });
    const arrowHitHead = svgEl("path", { d: `M${cx - 72} 303 L${cx - 52} 319 L${cx - 76} 328`, fill: "none", stroke: "var(--v-correct)", "stroke-width": 5.5, "stroke-linecap": "round", "stroke-linejoin": "round" });
    prepDraw(arrowHit, 440);
    prepDraw(arrowHitHead, 60);
    const burst = addBurstParticles(sGroup, cx - 44, 319, "var(--v-correct)", 7, 50);

    const arrowMiss = svgEl("path", { d: "M210 400 Q450 485 950 462", fill: "none", stroke: "var(--v-danger)", "stroke-width": 4.5, "stroke-linecap": "round", "stroke-dasharray": "8 6" });
    prepDraw(arrowMiss, 760);

    const missBadgeWrap = svgEl("g", { transform: "translate(980, 446)" });
    const missBadge = svgEl("g", { "data-autofit": "1" });
    missBadge.appendChild(svgEl("rect", { x: -110, y: -22, width: 220, height: 44, rx: 12, "data-autofit-rect": "1", fill: "var(--v-danger-bg)", stroke: "var(--v-danger)", "stroke-width": 2.5 }));
    missBadge.appendChild(svgEl("text", { x: 0, y: 8, "text-anchor": "middle", "font-size": 22, "font-weight": 800, fill: "var(--v-danger)" }, d.miss_label || "✕ Luar Lingkup"));
    gsap.set(missBadge, { autoAlpha: 0, scale: 0.85, transformOrigin: "0px 0px" });
    missBadgeWrap.appendChild(missBadge);

    sGroup.append(ringOuter, ringMid, ringCore, coreTxt1, coreTxt2, arrowHit, arrowHitHead, arrowMiss, missBadgeWrap);

    const takeawayCard = htmlEl("div", { class: "sp-bridge-takeaway", "data-autofit-text": "1" }, [
      htmlEl("span", { class: "sp-card-tag is-correct-tag" }, d.hit_label || "TEPAT SASARAN"),
      htmlEl("span", { class: "sp-takeaway-inline", html: formatRichText(d.takeaway || "Bukti wajib langsung menuju inti kesimpulan.") }),
    ]);
    gsap.set(takeawayCard, { opacity: 0, y: 12 });
    hLayer.appendChild(takeawayCard);

    const hitAt = t0 + Math.min(1.4, dur * 0.28);
    tl.call(() => ctx.sfx("pop"), null, hitAt);
    tl.to([arrowHit, arrowHitHead], { strokeDashoffset: 0, duration: 0.6, ease: "power2.out" }, hitAt);
    triggerBurst(tl, burst, hitAt + 0.55);

    const missAt = hitAt + Math.min(1.6, dur * 0.3);
    tl.call(() => ctx.sfx("cross"), null, missAt);
    tl.to(arrowMiss, { strokeDashoffset: 0, duration: 0.65, ease: "power2.out" }, missAt);
    tl.to(missBadge, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "back.out(1.7)" }, missAt + 0.5);
    tl.to(takeawayCard, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, missAt + 0.65);
  }

  // =========================================================================
  // 7. formula_katex: Staged KaTeX Formula Stage (max 3 rows) + Variables Card
  // =========================================================================
  function renderFormulaKatex(scene, _sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;
    const dur = Math.max(3.0, scene.end - scene.start);

    const head = appendHeading(hLayer, d.title || "Rumus Kunci", d.badge || "KONSEP RUMUS");
    tl.to(head, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, t0 + 0.08);

    const grid = htmlEl("div", { class: "sp-formula-grid" });
    const leftCol = htmlEl("div", { class: "sp-formula-col" });
    const rightCol = htmlEl("div", { class: "sp-vars-col" });

    const formulaCards = (d.formulas || []).slice(0, 3).map((f) => {
      const mathBox = htmlEl("div", { class: "sp-formula-math" });
      renderKatex(mathBox, f.latex || "", true);
      const card = htmlEl("div", { class: "sp-formula-card", "data-autofit-text": "1" }, [
        htmlEl("div", { class: "sp-formula-top" }, [
          htmlEl("span", { class: "sp-card-tag" }, f.label || "RUMUS"),
          f.note ? htmlEl("span", { class: "sp-formula-note", html: formatRichText(f.note) }) : null,
        ]),
        mathBox,
      ]);
      gsap.set(card, { opacity: 0, y: 16 });
      leftCol.appendChild(card);
      return card;
    });

    const varsBox = htmlEl("div", { class: "sp-card sp-vars-panel is-tone-accent", "data-autofit-text": "1" }, [
      htmlEl("span", { class: "sp-card-tag" }, d.vars_title || "ARTI SIMBOL & ATURAN"),
    ]);
    const varsList = htmlEl("div", { class: "sp-vars-list" });
    (d.variables || []).slice(0, 4).forEach((v) => {
      const symEl = htmlEl("span", { class: "sp-var-sym" });
      renderKatex(symEl, v.sym || "", false);
      const row = htmlEl("div", { class: "sp-var-row" }, [
        symEl,
        htmlEl("span", { class: "sp-var-desc", html: formatRichText(v.desc || "") }),
      ]);
      varsList.appendChild(row);
    });
    varsBox.appendChild(varsList);
    if (d.insight) {
      varsBox.appendChild(htmlEl("div", { class: "sp-formula-insight", html: formatRichText(d.insight) }));
    }
    gsap.set(varsBox, { opacity: 0, x: 20 });
    rightCol.appendChild(varsBox);

    grid.append(leftCol, rightCol);
    hLayer.appendChild(grid);

    const step = Math.min(2.4, (dur * 0.55) / Math.max(1, formulaCards.length));
    formulaCards.forEach((c, idx) => {
      const at = t0 + 0.35 + idx * step;
      tl.call(() => ctx.sfx("pop"), null, at);
      tl.to(c, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, at);
    });
    tl.to(varsBox, { opacity: 1, x: 0, duration: 0.55, ease: "power3.out" }, t0 + 0.7);
  }

  // =========================================================================
  // 8. graph_table: Left Animated SVG Chart + Right Clean HTML Data Table
  // =========================================================================
  function renderGraphTable(scene, sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;
    const dur = Math.max(3.0, scene.end - scene.start);

    const head = appendHeading(hLayer, d.title || "Grafik & Analisis Data", d.badge || "VISUAL DATA");
    tl.to(head, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, t0 + 0.08);

    // Left SVG Chart Panel (x: 56..596, y: 142..556)
    sGroup.appendChild(svgEl("rect", {
      x: 56,
      y: 142,
      width: 540,
      height: 414,
      rx: 20,
      fill: "var(--v-surface)",
      stroke: "var(--v-border)",
      "stroke-width": 2,
    }));
    if (d.chart_title) {
      sGroup.appendChild(svgEl("text", { x: 326, y: 178, "text-anchor": "middle", "font-size": 19, "font-weight": 800, fill: "var(--v-ink)" }, d.chart_title));
    }

    const chartType = d.chart_type || "parabola";
    if (chartType === "bar") {
      const bars = (d.bars || []).slice(0, 5);
      const baseLineY = 492;
      const axis = svgEl("path", { d: "M118 210 L118 492 L548 492", fill: "none", stroke: "var(--v-muted)", "stroke-width": 3, "stroke-linecap": "round" });
      prepDraw(axis, 720);
      sGroup.appendChild(axis);
      tl.to(axis, { strokeDashoffset: 0, duration: 0.65, ease: "power2.out" }, t0 + 0.25);

      const maxVal = Math.max(1, ...bars.map((b) => Number(b.value) || 0));
      const bw = Math.min(64, Math.floor(360 / Math.max(1, bars.length)));
      const gap = Math.floor((390 - bw * bars.length) / Math.max(1, bars.length + 1));

      bars.forEach((b, idx) => {
        const bx = 136 + gap + idx * (bw + gap);
        const h = Math.max(24, Math.round((Number(b.value) / maxVal) * 235));
        const rect = svgEl("rect", {
          x: bx,
          y: baseLineY - h,
          width: bw,
          height: h,
          rx: 8,
          fill: b.highlight ? "var(--v-correct)" : "var(--v-accent)",
        });
        gsap.set(rect, { scaleY: 0, transformOrigin: `${bx + bw / 2}px ${baseLineY}px` });
        const lbl = svgEl("text", { x: bx + bw / 2, y: 518, "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: "var(--v-muted)" }, b.label || "");
        const val = svgEl("text", { x: bx + bw / 2, y: baseLineY - h - 10, "text-anchor": "middle", "font-size": 16, "font-weight": 800, fill: "var(--v-ink)" }, String(b.display || b.value || ""));
        gsap.set([lbl, val], { opacity: 0 });
        sGroup.append(rect, lbl, val);

        const at = t0 + 0.55 + idx * 0.16;
        tl.to(rect, { scaleY: 1, duration: 0.55, ease: "back.out(1.2)" }, at);
        tl.to([lbl, val], { opacity: 1, duration: 0.3 }, at + 0.25);
      });
    } else {
      // Parabola / Coordinate Plot
      const axes = svgEl("path", { d: "M110 350 L548 350 M326 204 L326 520", fill: "none", stroke: "var(--v-muted)", "stroke-width": 2.5, "stroke-linecap": "round" });
      prepDraw(axes, 760);
      sGroup.appendChild(axes);
      sGroup.appendChild(svgEl("text", { x: 556, y: 356, "font-size": 16, "font-weight": 800, fill: "var(--v-muted)" }, "x"));
      sGroup.appendChild(svgEl("text", { x: 336, y: 214, "font-size": 16, "font-weight": 800, fill: "var(--v-muted)" }, "y"));

      const curve = d.curve || {};
      const up = (curve.a_sign || "+") === "+";
      const dPath = up
        ? "M176 230 Q326 510 476 230"
        : "M176 470 Q326 210 476 470";
      const curvePath = svgEl("path", {
        d: dPath,
        fill: "none",
        stroke: curve.tone === "danger" ? "var(--v-danger)" : "var(--v-accent)",
        "stroke-width": 5,
        "stroke-linecap": "round",
      });
      prepDraw(curvePath, 620);
      sGroup.appendChild(curvePath);

      const vertex = svgEl("circle", { cx: 326, cy: up ? 370 : 340, r: 8, fill: "var(--v-correct)", stroke: "var(--v-surface)", "stroke-width": 2.5 });
      gsap.set(vertex, { opacity: 0, scale: 0.5, transformOrigin: `326px ${up ? 370 : 340}px` });
      sGroup.appendChild(vertex);

      const curvePill = svgEl("g", { "data-autofit": "1" });
      curvePill.appendChild(svgEl("rect", { x: 206, y: 492, width: 240, height: 38, rx: 19, "data-autofit-rect": "1", "data-pill": "1", fill: "var(--v-accent-soft)", stroke: "var(--v-accent)", "stroke-width": 2 }));
      curvePill.appendChild(svgEl("text", { x: 326, y: 517, "text-anchor": "middle", "font-size": 17, "font-weight": 800, fill: "var(--v-accent)" }, curve.label || "Kurva & Diskriminan"));
      gsap.set(curvePill, { opacity: 0, y: 10 });
      sGroup.appendChild(curvePill);

      tl.to(axes, { strokeDashoffset: 0, duration: 0.65, ease: "power2.out" }, t0 + 0.25);
      tl.call(() => ctx.sfx("pop"), null, t0 + 0.75);
      tl.to(curvePath, { strokeDashoffset: 0, duration: 0.9, ease: "power2.out" }, t0 + 0.75);
      tl.to(vertex, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.6)" }, t0 + 1.25);
      tl.to(curvePill, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, t0 + 1.45);
    }

    // Right HTML Table + Key Points
    const rightCol = htmlEl("div", { class: "sp-graph-right" });
    if (Array.isArray(d.table_headers) && Array.isArray(d.table_rows)) {
      const tableWrap = htmlEl("div", { class: "sp-table-wrap", "data-autofit-text": "1" });
      const table = htmlEl("table", { class: "sp-data-table" });
      const thead = htmlEl("thead");
      const trH = htmlEl("tr");
      d.table_headers.forEach((h) => trH.appendChild(htmlEl("th", { html: formatRichText(h) })));
      thead.appendChild(trH);
      table.appendChild(thead);

      const tbody = htmlEl("tbody");
      d.table_rows.slice(0, 5).forEach((rowVals) => {
        const tr = htmlEl("tr");
        rowVals.forEach((cell) => tr.appendChild(htmlEl("td", { html: formatRichText(cell) })));
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      tableWrap.appendChild(table);
      gsap.set(tableWrap, { opacity: 0, y: 14 });
      rightCol.appendChild(tableWrap);
    }

    (d.key_points || []).slice(0, 2).forEach((kp) => {
      const card = htmlEl("div", { class: `sp-card ${toneClass(kp.tone || "correct")}`, "data-autofit-text": "1" }, [
        kp.tag ? htmlEl("span", { class: "sp-card-tag" }, kp.tag) : null,
        htmlEl("div", { class: "sp-card-body", html: formatRichText(kp.text || "") }),
      ]);
      gsap.set(card, { opacity: 0, y: 14 });
      rightCol.appendChild(card);
    });

    hLayer.appendChild(rightCol);
    tl.to(Array.from(rightCol.children), { opacity: 1, y: 0, duration: 0.48, stagger: Math.min(0.45, dur * 0.12), ease: "power3.out" }, t0 + 0.55);
  }

  // =========================================================================
  // 9. sentence_compare: Side-by-Side Wrong (❌) vs Right (✅) HTML Flex Cards
  // =========================================================================
  function renderSentenceCompare(scene, _sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;
    const dur = Math.max(2.5, scene.end - scene.start);

    const head = appendHeading(hLayer, d.title || "Perbandingan Penulisan", d.badge || d.rule_tag || "KAIDAH BAHASA");
    tl.to(head, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, t0 + 0.08);

    const grid = htmlEl("div", { class: "sp-compare-grid" });

    const wrongBadgeSvg = svgEl("svg", { viewBox: "0 0 28 28", class: "sp-badge-icon", "aria-hidden": "true" });
    wrongBadgeSvg.appendChild(svgEl("circle", { cx: 14, cy: 14, r: 12, fill: "var(--v-danger-bg)", stroke: "var(--v-danger)", "stroke-width": 2 }));
    wrongBadgeSvg.appendChild(svgEl("path", { d: "M9 9 L19 19 M19 9 L9 19", stroke: "var(--v-danger)", "stroke-width": 2.5, "stroke-linecap": "round" }));

    const wrongStrike = htmlEl("div", { class: "sp-compare-strike-bar" });
    const wrongCard = htmlEl("div", { class: "sp-card sp-compare-card is-tone-danger", "data-autofit-text": "1" }, [
      htmlEl("div", { class: "sp-compare-head" }, [
        wrongBadgeSvg,
        htmlEl("span", { class: "sp-card-tag is-danger-tag" }, d.wrong_label || "SALAH ❌"),
      ]),
      htmlEl("div", { class: "sp-compare-sentence-wrap" }, [
        htmlEl("div", { class: "sp-compare-sentence", html: formatRichText(d.wrong_sentence || "") }),
        wrongStrike,
      ]),
      htmlEl("div", { class: "sp-compare-reason", html: formatRichText(d.wrong_reason || "") }),
    ]);

    const rightBadgeSvg = svgEl("svg", { viewBox: "0 0 28 28", class: "sp-badge-icon", "aria-hidden": "true" });
    rightBadgeSvg.appendChild(svgEl("circle", { cx: 14, cy: 14, r: 12, fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", "stroke-width": 2 }));
    rightBadgeSvg.appendChild(svgEl("path", { d: "M8 14 L12.5 18.5 L20 10", fill: "none", stroke: "var(--v-correct)", "stroke-width": 2.5, "stroke-linecap": "round", "stroke-linejoin": "round" }));

    const rightCard = htmlEl("div", { class: "sp-card sp-compare-card is-tone-correct", "data-autofit-text": "1" }, [
      htmlEl("div", { class: "sp-compare-head" }, [
        rightBadgeSvg,
        htmlEl("span", { class: "sp-card-tag is-correct-tag" }, d.right_label || "BENAR ✅"),
      ]),
      htmlEl("div", { class: "sp-compare-sentence is-right", html: formatRichText(d.right_sentence || "") }),
      htmlEl("div", { class: "sp-compare-reason is-right", html: formatRichText(d.right_reason || "") }),
    ]);

    gsap.set([wrongCard, rightCard], { opacity: 0, y: 18 });
    gsap.set(wrongStrike, { scaleX: 0, transformOrigin: "left center" });
    grid.append(wrongCard, rightCard);
    hLayer.appendChild(grid);

    if (d.rule_note) {
      const foot = htmlEl("div", { class: "sp-compare-foot", "data-autofit-text": "1" }, [
        htmlEl("span", { class: "sp-card-tag" }, "ATURAN"),
        htmlEl("span", { class: "sp-takeaway-inline", html: formatRichText(d.rule_note) }),
      ]);
      gsap.set(foot, { opacity: 0, y: 12 });
      hLayer.appendChild(foot);
      tl.to(foot, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, t0 + Math.min(2.4, dur * 0.55));
    }

    tl.call(() => ctx.sfx("cross"), null, t0 + 0.35);
    tl.to(wrongCard, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, t0 + 0.3);
    tl.to(wrongStrike, { scaleX: 1, duration: 0.55, ease: "power2.out" }, t0 + 0.85);
    const rightAt = t0 + Math.min(1.6, dur * 0.35);
    tl.call(() => ctx.sfx("correct"), null, rightAt);
    tl.to(rightCard, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, rightAt);
  }

  // =========================================================================
  // 10. text_highlight: Short Passage Quote + Yellow Highlighter Sweep + Key Points
  // =========================================================================
  function renderTextHighlight(scene, _sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;
    const dur = Math.max(3.0, scene.end - scene.start);

    const head = appendHeading(hLayer, d.title || "Analisis Kutipan Bacaan", d.badge || "LITERASI");
    tl.to(head, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, t0 + 0.08);

    const grid = htmlEl("div", { class: "sp-text-grid" });

    const passage = String(d.passage || "");
    const phrase = String(d.highlight_phrase || "").trim();
    let quoteHtml = formatRichText(passage);
    if (phrase && passage.includes(phrase)) {
      const idx = passage.indexOf(phrase);
      const before = formatRichText(passage.slice(0, idx));
      const mid = formatRichText(phrase);
      const after = formatRichText(passage.slice(idx + phrase.length));
      quoteHtml = `${before}<span class="sp-mark-sweep">${mid}</span>${after}`;
    }

    const scanSvg = svgEl("svg", { viewBox: "0 0 24 24", class: "sp-scan-icon", "aria-hidden": "true" });
    scanSvg.appendChild(svgEl("circle", { cx: 11, cy: 11, r: 7, fill: "none", stroke: "var(--v-accent)", "stroke-width": 2.2 }));
    scanSvg.appendChild(svgEl("line", { x1: 16.5, y1: 16.5, x2: 21, y2: 21, stroke: "var(--v-accent)", "stroke-width": 2.5, "stroke-linecap": "round" }));

    const quoteBox = htmlEl("div", { class: "sp-quote-box", "data-autofit-text": "1" }, [
      htmlEl("div", { class: "sp-quote-header" }, [
        scanSvg,
        htmlEl("span", { class: "sp-card-tag" }, d.source_tag || "KUTIPAN TEKS"),
      ]),
      htmlEl("blockquote", { class: "sp-quote-text", html: quoteHtml }),
    ]);
    gsap.set(quoteBox, { opacity: 0, y: 16 });

    const rightCol = htmlEl("div", { class: "sp-text-points" });
    (d.points || []).slice(0, 3).forEach((p) => {
      const card = htmlEl("div", { class: `sp-card ${toneClass(p.tone)}`, "data-autofit-text": "1" }, [
        p.tag ? htmlEl("span", { class: "sp-card-tag" }, p.tag) : null,
        htmlEl("div", { class: "sp-card-body", html: formatRichText(p.text || "") }),
      ]);
      gsap.set(card, { opacity: 0, x: 18 });
      rightCol.appendChild(card);
    });

    grid.append(quoteBox, rightCol);
    hLayer.appendChild(grid);

    tl.call(() => ctx.sfx("pop"), null, t0 + 0.3);
    tl.to(quoteBox, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, t0 + 0.25);

    const markSpan = quoteBox.querySelector(".sp-mark-sweep");
    if (markSpan) {
      gsap.set(markSpan, { "--mark-progress": 0 });
      tl.to(markSpan, { "--mark-progress": 1, duration: 0.75, ease: "power2.out" }, t0 + Math.min(1.5, dur * 0.28));
    }

    tl.to(Array.from(rightCol.children), { opacity: 1, x: 0, duration: 0.45, stagger: Math.min(0.8, dur * 0.16), ease: "power3.out" }, t0 + 0.9);
  }

  // =========================================================================
  // 11. trap_radar: 2-3 HTML Flex Trap Cards + Mini Vector Icon + Red Strike
  // =========================================================================
  function renderTrapRadar(scene, _sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;
    const dur = Math.max(3.5, scene.end - scene.start);

    const head = appendHeading(hLayer, d.title || "Radar Jebakan UTBK", d.badge || "MODUL 02 • JEBAKAN");
    tl.to(head, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, t0 + 0.08);

    const grid = htmlEl("div", { class: "sp-trap-grid" });
    const traps = (d.traps || []).slice(0, 4);
    const icons = ["flip", "scope", "warn", "trap"];

    const cardRefs = traps.map((tr, idx) => {
      const iconSvg = makeMiniIconSvg(tr.icon || icons[idx % icons.length], "danger");
      const strikeBar = htmlEl("div", { class: "sp-trap-strike-line" });
      gsap.set(strikeBar, { scaleX: 0, transformOrigin: "left center" });

      const card = htmlEl("div", { class: "sp-card sp-trap-card", "data-autofit-text": "1" }, [
        htmlEl("div", { class: "sp-trap-top" }, [
          htmlEl("span", { class: "sp-card-tag is-danger-tag" }, tr.num || `JEBAKAN 0${idx + 1}`),
          iconSvg,
        ]),
        htmlEl("div", { class: "sp-trap-title", html: formatRichText(tr.title || "") }),
        tr.badge
          ? htmlEl("div", { class: "sp-trap-badge-wrap" }, [
              htmlEl("span", { class: "sp-trap-badge", html: formatRichText(tr.badge) }),
              strikeBar,
            ])
          : strikeBar,
        htmlEl("div", { class: "sp-trap-desc", html: formatRichText(tr.desc || "") }),
        tr.fix
          ? htmlEl("div", { class: "sp-trap-fix", html: formatRichText(tr.fix) })
          : null,
      ]);
      gsap.set(card, { opacity: 0, y: 20 });
      grid.appendChild(card);
      return { card, strikeBar };
    });

    hLayer.appendChild(grid);

    const step = Math.min(6.5, (dur * 0.72) / Math.max(1, cardRefs.length));
    cardRefs.forEach(({ card, strikeBar }, idx) => {
      const at = t0 + 0.25 + idx * step;
      tl.call(() => ctx.sfx("pop"), null, at);
      tl.to(card, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, at);
      tl.call(() => ctx.sfx("cross"), null, at + Math.min(2.2, step * 0.45));
      tl.to(strikeBar, { scaleX: 1, duration: 0.42, ease: "power2.out" }, at + Math.min(2.2, step * 0.45));
    });
  }

  // =========================================================================
  // 12. step_funnel: Left SVG Funnel (x: 75..445) + Right HTML Flex Steps (x: 475..1224)
  // =========================================================================
  function renderStepFunnel(scene, sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;
    const dur = Math.max(4.0, scene.end - scene.start);

    const head = appendHeading(hLayer, d.title || "Algoritma Eliminasi 3 Langkah", d.badge || "ALGORITMA");
    tl.to(head, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, t0 + 0.08);

    // Left SVG Funnel strictly within x: 75..445, y: 155..560
    const funnelShape = svgEl("path", {
      d: "M105 182 L425 182 L322 346 L322 486 L208 486 L208 346 Z",
      fill: "var(--v-surface)",
      stroke: "var(--v-accent)",
      "stroke-width": 3.5,
      "stroke-linejoin": "round",
    });
    prepDraw(funnelShape, 1250);
    sGroup.appendChild(funnelShape);

    const dotColors = ["var(--v-muted)", "var(--v-danger)", "var(--v-danger)", "var(--v-accent)", "var(--v-correct)"];
    const dotLabels = d.dots || ["1", "2", "3", "4", "5"];
    const dots = dotLabels.slice(0, 5).map((lbl, idx) => {
      const dg = svgEl("g", {});
      dg.appendChild(svgEl("circle", { cx: 0, cy: 0, r: 19, fill: "var(--v-surface-alt)", stroke: dotColors[idx], "stroke-width": 3.5 }));
      dg.appendChild(svgEl("text", { x: 0, y: 7, "text-anchor": "middle", "font-size": 20, "font-weight": 800, fill: "var(--v-ink)" }, lbl));
      gsap.set(dg, { x: 155 + idx * 55, y: 148, opacity: 0 });
      sGroup.appendChild(dg);
      return dg;
    });

    // Right HTML Flex column (strictly x: 475..1224, y: 136..575 -> zero overlap with funnel!)
    const rightCol = htmlEl("div", { class: "sp-funnel-cards" });
    const stepCards = (d.steps || []).slice(0, 3).map((sp, idx) => {
      const card = htmlEl("div", { class: "sp-card sp-step-card", "data-autofit-text": "1" }, [
        htmlEl("span", { class: "sp-card-tag" }, sp.tag || `LANGKAH ${idx + 1}`),
        htmlEl("div", { class: "sp-step-text", html: formatRichText(sp.text || "") }),
      ]);
      gsap.set(card, { opacity: 0, x: 24 });
      rightCol.appendChild(card);
      return card;
    });

    let prioCard = null;
    if (d.priority && d.priority.text) {
      prioCard = htmlEl("div", { class: "sp-card sp-step-card sp-priority-card is-tone-correct", "data-autofit-text": "1" }, [
        htmlEl("span", { class: "sp-card-tag is-correct-tag" }, d.priority.title || "★ ATURAN PRIORITAS"),
        htmlEl("div", { class: "sp-step-text", html: formatRichText(d.priority.text) }),
      ]);
      gsap.set(prioCard, { opacity: 0, y: 16 });
      rightCol.appendChild(prioCard);
    }
    hLayer.appendChild(rightCol);

    tl.to(funnelShape, { strokeDashoffset: 0, duration: 0.85, ease: "power2.out" }, t0 + 0.25);
    tl.to(dots, { opacity: 1, y: 222, duration: 0.45, stagger: 0.08, ease: "back.out(1.4)" }, t0 + 0.75);

    const stepDur = dur * 0.22;
    if (stepCards[0]) {
      const at0 = t0 + dur * 0.14;
      tl.call(() => ctx.sfx("pop"), null, at0);
      tl.to(stepCards[0], { opacity: 1, x: 0, duration: 0.48, ease: "power3.out" }, at0);
      tl.to(dots[0], { x: 96, y: 522, opacity: 0.24, duration: 0.65, ease: "power2.in" }, at0 + 0.5);
    }
    if (stepCards[1]) {
      const at1 = t0 + dur * 0.14 + stepDur;
      tl.call(() => ctx.sfx("cross"), null, at1 + 0.3);
      tl.to(stepCards[1], { opacity: 1, x: 0, duration: 0.48, ease: "power3.out" }, at1);
      tl.to([dots[1], dots[2]], { y: 525, opacity: 0.18, duration: 0.7, stagger: 0.2, ease: "power2.in" }, at1 + 0.3);
      tl.to([dots[3], dots[4]], { y: 332, duration: 0.55, ease: "power2.out" }, at1 + 0.65);
    }
    if (stepCards[2]) {
      const at2 = t0 + dur * 0.14 + stepDur * 2;
      tl.call(() => ctx.sfx("pop"), null, at2);
      tl.to(stepCards[2], { opacity: 1, x: 0, duration: 0.48, ease: "power3.out" }, at2);
      tl.to(dots[3], { x: 236, y: 440, duration: 0.6, ease: "power2.out" }, at2 + 0.3);
      tl.to(dots[4], { x: 294, y: 440, duration: 0.6, ease: "power2.out" }, at2 + 0.3);
    }
    if (prioCard) {
      const at3 = t0 + dur * 0.76;
      tl.call(() => ctx.sfx("correct"), null, at3 + 0.2);
      tl.to(prioCard, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, at3);
      tl.to(dots[3], { opacity: 0.32, scale: 0.85, duration: 0.4 }, at3 + 0.25);
      tl.to(dots[4], { x: 265, y: 528, scale: 1.2, duration: 0.5, ease: "back.out(1.8)" }, at3 + 0.25);
    }
  }

  // =========================================================================
  // 13. chapter_stinger (Structural): 1.85s Breathing Chapter Transition
  // =========================================================================
  function renderChapterStinger(scene, _sGroup, hLayer, tl) {
    const d = scene.data || {};
    const t0 = scene.start;
    const card = htmlEl("div", { class: "sp-chapter-card", "data-autofit-text": "1" }, [
      htmlEl("div", { class: "sp-chapter-modul" }, d.modul_label || "MODUL"),
      htmlEl("div", { class: "sp-chapter-title", html: formatRichText(d.title || "") }),
    ]);
    gsap.set(card, { opacity: 0, scale: 0.94 });
    hLayer.appendChild(card);
    tl.to(card, { opacity: 1, scale: 1, duration: 0.32, ease: "power2.out" }, t0 + 0.05);
  }

  // =========================================================================
  // 14. quiz_split (Structural): Left Panel (x: 48..452) + Right #quiz-overlay (x: 480..1232)
  // =========================================================================
  function renderQuizSplit(scene, sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;
    const qp = ctx.timeline.quiz_pause || d.quiz_pause || { start: t0 + 27, end: t0 + 30.2, answer_start: t0 + 30.2 };
    const tm = d.timings || {};
    const overlayIn = tm.overlay_in ?? t0 + 2.5;
    const premiseIn = tm.premise_in ?? overlayIn + 0.2;
    const questionIn = tm.question_in ?? overlayIn + 9.0;
    const markIn = tm.mark_in ?? questionIn + 0.9;
    const optAIn = tm.opt_a_in ?? questionIn + 3.5;
    const optBIn = tm.opt_b_in ?? optAIn + 3.8;
    const waitIn = tm.wait_in ?? Math.max(optBIn + 1.5, qp.start - 1.15);
    const countdownStart = qp.start;
    const answerStart = qp.answer_start;
    const eliminateAt = tm.eliminate_wrong ?? answerStart + 6.5;
    const correctOpt = String(d.correct || "B").trim().toUpperCase();
    const wrongOpt = correctOpt === "A" ? "B" : "A";

    let cloudRef = null;
    if (d.left_mode === "svg_case" && d.svg_preset === "bike_pollution") {
      // Preserve signature V5 bike + pollution cloud left panel for pu-01-04
      const bikePanel = svgEl("g", { id: "quiz-bike-group" });
      bikePanel.appendChild(svgEl("rect", { x: 48, y: 96, width: 404, height: 488, rx: 24, fill: "var(--v-surface)", stroke: "var(--v-border)", "stroke-width": 2.5 }));
      const pill = svgEl("g", { "data-autofit": "1" });
      pill.appendChild(svgEl("rect", { x: 74, y: 118, width: 176, height: 32, rx: 16, "data-autofit-rect": "1", "data-pill": "1", fill: "var(--v-accent-soft)" }));
      pill.appendChild(svgEl("text", { x: 162, y: 140, "text-anchor": "middle", class: "mono", "font-size": 16, "font-weight": 800, fill: "var(--v-accent)" }, d.left_badge || "ILUSTRASI KASUS"));
      bikePanel.appendChild(pill);

      const bike = svgEl("g", {});
      bike.appendChild(svgEl("line", { x1: 86, y1: 288, x2: 414, y2: 288, stroke: "var(--v-border)", "stroke-width": 3, "stroke-linecap": "round" }));
      bike.appendChild(svgEl("line", { x1: 96, y1: 298, x2: 404, y2: 298, stroke: "var(--v-accent)", "stroke-width": 2.5, "stroke-dasharray": "10 8", "stroke-linecap": "round" }));
      bike.appendChild(svgEl("circle", { cx: 191, cy: 254, r: 30, fill: "var(--v-accent-soft)", stroke: "var(--v-accent)", "stroke-width": 4.5 }));
      bike.appendChild(svgEl("circle", { cx: 191, cy: 254, r: 6, fill: "var(--v-accent)" }));
      bike.appendChild(svgEl("circle", { cx: 309, cy: 254, r: 30, fill: "var(--v-accent-soft)", stroke: "var(--v-accent)", "stroke-width": 4.5 }));
      bike.appendChild(svgEl("circle", { cx: 309, cy: 254, r: 6, fill: "var(--v-accent)" }));
      bike.appendChild(svgEl("path", { d: "M191 254 L237 210 L287 210 L309 254 M237 210 L251 254 L191 254 M227 202 L247 202 M281 198 L297 198 L287 210", fill: "none", stroke: "var(--v-ink)", "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" }));
      bike.appendChild(svgEl("text", { x: 250, y: 326, "text-anchor": "middle", "font-size": 19, "font-weight": 800, fill: "var(--v-accent)" }, "Jalur Sepeda Dibangun"));
      bikePanel.appendChild(bike);
      bikePanel.appendChild(svgEl("path", { d: "M250 340 L250 374 M241 364 L250 375 L259 364", fill: "none", stroke: "var(--v-muted)", "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round" }));

      const cloudWrap = svgEl("g", { transform: "translate(250, 422)" });
      cloudRef = svgEl("g", {});
      cloudRef.appendChild(svgEl("path", { d: "M-52 14 a22 22 0 0 1 8 -40 a30 30 0 0 1 58 -5 a20 20 0 0 1 12 37 Z", fill: "var(--v-surface-alt)", stroke: "var(--v-muted)", "stroke-width": 3 }));
      cloudRef.appendChild(svgEl("text", { x: 0, y: 44, "text-anchor": "middle", "font-size": 21, "font-weight": 800, fill: "var(--v-correct)" }, "↓ Polusi Kota Turun"));
      cloudWrap.appendChild(cloudRef);
      bikePanel.appendChild(cloudWrap);

      const sumPill = svgEl("g", { "data-autofit": "1" });
      sumPill.appendChild(svgEl("rect", { x: 74, y: 492, width: 352, height: 68, rx: 14, "data-autofit-rect": "1", fill: "var(--v-surface-alt)", stroke: "var(--v-border)", "stroke-width": 1.5 }));
      sumPill.appendChild(svgEl("text", { x: 250, y: 520, "text-anchor": "middle", "font-size": 16.5, "font-weight": 700, fill: "var(--v-ink)" }, d.left_footer_1 || "Fakta: Polusi turun bersamaan"));
      sumPill.appendChild(svgEl("text", { x: 250, y: 544, "text-anchor": "middle", "font-size": 16.5, "font-weight": 800, fill: "var(--v-accent)" }, d.left_footer_2 || "Simpulan: Efek jalur sepeda?"));
      bikePanel.appendChild(sumPill);
      sGroup.appendChild(bikePanel);
    } else {
      // Universal HTML Flex Left Panel (strictly x: 48..452, y: 96..584 -> inside .sp-active-zone: left: 8px, top: 24px, width: 404px, height: 488px)
      const leftPanel = htmlEl("div", { class: "sp-quiz-left-panel", "data-autofit-text": "1" });
      leftPanel.appendChild(htmlEl("span", { class: "sp-card-tag" }, d.left_badge || "STIMULUS KASUS"));
      if (d.left_title) {
        leftPanel.appendChild(htmlEl("div", { class: "sp-quiz-left-title", html: formatRichText(d.left_title) }));
      }
      if (d.left_latex) {
        const kBox = htmlEl("div", { class: "sp-quiz-left-katex" });
        renderKatex(kBox, d.left_latex, true);
        leftPanel.appendChild(kBox);
      }
      if (d.left_body) {
        leftPanel.appendChild(htmlEl("div", { class: "sp-quiz-left-body", html: formatRichText(d.left_body) }));
      }
      if (d.left_footer_1 || d.left_footer_2) {
        leftPanel.appendChild(htmlEl("div", { class: "sp-quiz-left-footer" }, [
          d.left_footer_1 ? htmlEl("div", { class: "sp-quiz-left-f1", html: formatRichText(d.left_footer_1) }) : null,
          d.left_footer_2 ? htmlEl("div", { class: "sp-quiz-left-f2", html: formatRichText(d.left_footer_2) }) : null,
        ]));
      }
      gsap.set(leftPanel, { opacity: 0, x: -16 });
      hLayer.appendChild(leftPanel);
      tl.to(leftPanel, { opacity: 1, x: 0, duration: 0.45, ease: "power3.out" }, t0 + 0.15);
    }

    // Celebration FX layer (outside left panel, centered at (860, 430))
    const winGlowWrap = svgEl("g", { transform: "translate(860, 430)" });
    const winGlowRing = svgEl("circle", { cx: 0, cy: 0, r: 64, fill: "none", stroke: "var(--v-correct)", "stroke-width": 4, "stroke-opacity": "0.55" });
    gsap.set(winGlowRing, { autoAlpha: 0, scale: 0.6, transformOrigin: "0px 0px" });
    winGlowWrap.appendChild(winGlowRing);
    const winBurst = addBurstParticles(sGroup, 860, 430, "var(--v-correct)", 8, 100);
    sGroup.appendChild(winGlowWrap);

    // Populate #quiz-overlay DOM dynamically from scene.data
    const quizOverlay = document.getElementById("quiz-overlay");
    const quizPremiseRow = document.getElementById("quiz-premise-row");
    const quizPhaseBadge = quizOverlay?.querySelector(".quiz-phase-badge");
    const quizFactEl = quizOverlay?.querySelector(".quiz-premise-fact");
    const quizConcEl = quizOverlay?.querySelector(".quiz-premise-conc");
    const quizQuestionBox = document.getElementById("quiz-question-box");
    const optAEl = document.getElementById("quiz-opt-a");
    const optBEl = document.getElementById("quiz-opt-b");
    const optATextEl = optAEl?.querySelector(".quiz-opt-text");
    const optBTextEl = optBEl?.querySelector(".quiz-opt-text");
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

    if (quizPhaseBadge) quizPhaseBadge.textContent = d.badge || "KUIS KILAT • MODUL 03";
    if (quizFactEl) quizFactEl.innerHTML = formatRichText(d.premise_fact || "");
    if (quizConcEl) quizConcEl.innerHTML = formatRichText(d.premise_conc || "");
    if (quizQuestionBox) {
      const qRaw = String(d.question || "");
      const kw = String(d.keyword_mark || "").trim();
      if (kw && qRaw.toLowerCase().includes(kw.toLowerCase())) {
        const idx = qRaw.toLowerCase().indexOf(kw.toLowerCase());
        const before = formatRichText(qRaw.slice(0, idx));
        const mid = formatRichText(qRaw.slice(idx, idx + kw.length));
        const after = formatRichText(qRaw.slice(idx + kw.length));
        quizQuestionBox.innerHTML = `${before}<span id="quiz-keyword-mark" class="quiz-keyword-mark">${mid}</span>${after}`;
      } else {
        quizQuestionBox.innerHTML = formatRichText(qRaw);
      }
    }
    const quizKeywordMark = document.getElementById("quiz-keyword-mark");
    if (optATextEl) optATextEl.innerHTML = formatRichText(d.option_a || "");
    if (optBTextEl) optBTextEl.innerHTML = formatRichText(d.option_b || "");

    const ringCirc = 2 * Math.PI * 26;
    if (quizRingProg) gsap.set(quizRingProg, { strokeDasharray: ringCirc, strokeDashoffset: 0 });
    if (quizOverlay) gsap.set(quizOverlay, { opacity: 0 });
    if (quizPremiseRow) gsap.set(quizPremiseRow, { opacity: 0, y: 10 });
    if (quizQuestionBox) gsap.set(quizQuestionBox, { opacity: 0, y: 10 });
    if (optAEl) gsap.set(optAEl, { opacity: 0, x: -34 });
    if (optBEl) gsap.set(optBEl, { opacity: 0, x: 34 });
    if (quizWaitBar) gsap.set(quizWaitBar, { opacity: 0 });
    if (quizAnswerBanner) gsap.set(quizAnswerBanner, { opacity: 0, y: 8 });
    if (quizKeywordMark) gsap.set(quizKeywordMark, { "--mark-progress": 0 });

    // Bind handlers cleanly (overwrite via onclick so no duplicate listeners)
    if (optAEl) {
      optAEl.onclick = () => {
        if (ctx.state.interactiveQuizEnabled && !ctx.state.quizAnswered && ctx.state.currentTime >= optAIn && ctx.state.currentTime < answerStart) {
          if (correctOpt !== "A") {
            optAEl.classList.remove("is-shaking");
            void optAEl.offsetWidth;
            optAEl.classList.add("is-shaking");
          }
          ctx.selectQuizOption("A");
        }
      };
    }
    if (optBEl) {
      optBEl.onclick = () => {
        if (ctx.state.interactiveQuizEnabled && !ctx.state.quizAnswered && ctx.state.currentTime >= optAIn && ctx.state.currentTime < answerStart) {
          if (correctOpt !== "B") {
            optBEl.classList.remove("is-shaking");
            void optBEl.offsetWidth;
            optBEl.classList.add("is-shaking");
          }
          ctx.selectQuizOption("B");
        }
      };
    }
    if (quizSkipBtn) {
      quizSkipBtn.onclick = () => ctx.skipQuiz();
    }

    tl.to(quizOverlay, { opacity: 1, duration: 0.35 }, overlayIn);
    tl.to(quizPremiseRow, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, premiseIn);
    if (cloudRef) {
      tl.to(cloudRef, { scale: 0.86, y: 6, duration: 0.85, ease: "power2.out", transformOrigin: "center center" }, premiseIn + 1.2);
    }
    tl.to(quizQuestionBox, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, questionIn);
    if (quizKeywordMark) {
      tl.to(quizKeywordMark, { "--mark-progress": 1, duration: 0.55, ease: "power2.out" }, markIn);
    }
    tl.call(() => ctx.sfx("pop"), null, optAIn);
    tl.to(optAEl, { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" }, optAIn);
    tl.call(() => ctx.sfx("pop"), null, optBIn);
    tl.to(optBEl, { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" }, optBIn);

    tl.to(quizWaitBar, { opacity: 1, duration: 0.35, ease: "power2.out" }, waitIn);
    tl.call(() => ctx.sfx("tick"), null, countdownStart);
    tl.call(() => ctx.sfx("tick"), null, countdownStart + 1.06);
    tl.call(() => ctx.sfx("tick"), null, countdownStart + 2.13);
    if (quizRingProg) {
      tl.to(quizRingProg, { strokeDashoffset: ringCirc, duration: Math.max(0.5, answerStart - countdownStart), ease: "none" }, countdownStart);
    }
    tl.to(quizWaitBar, { opacity: 0, duration: 0.2 }, Math.max(waitIn + 0.4, answerStart - 0.14));

    tl.call(() => ctx.sfx("correct"), null, answerStart);
    tl.to(quizAnswerBanner, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, answerStart);
    tl.to(winGlowRing, { autoAlpha: 0.85, scale: 1.45, duration: 0.5, ease: "power2.out" }, answerStart)
      .to(winGlowRing, { autoAlpha: 0, scale: 1.7, duration: 0.45 }, answerStart + 0.5);
    triggerBurst(tl, winBurst, answerStart + 0.04);
    tl.call(() => ctx.sfx("cross"), null, eliminateAt);
    tl.to(quizOverlay, { opacity: 0, duration: 0.3 }, scene.end - 0.32);

    return function onQuizTick(t) {
      const sel = ctx.state.selectedQuizOption;
      const interactive = ctx.state.interactiveQuizEnabled;
      const answered = ctx.state.quizAnswered;
      const revealed = t >= answerStart - 0.04;
      const optionsActive = t >= optAIn - 0.05 && t < answerStart - 0.04 && interactive && !answered;

      if (quizOverlay) {
        quizOverlay.classList.toggle("is-active", t >= overlayIn - 0.3 && t < scene.end - 0.15);
      }
      if (optAEl && optBEl) {
        optAEl.classList.toggle("is-interactive", optionsActive);
        optBEl.classList.toggle("is-interactive", optionsActive);
      }
      if (quizWaitBar) {
        quizWaitBar.classList.toggle("is-interactive", optionsActive);
      }
      if (quizRingNum && t >= waitIn && t <= qp.end + 0.1) {
        const rem = Math.max(1, Math.ceil((qp.end - t) / (Math.max(0.3, qp.end - qp.start) / 3)));
        quizRingNum.textContent = String(Math.min(3, rem));
      }
      if (quizRingWrap && quizWaitHint && quizSkipBtn) {
        if (interactive) {
          quizRingWrap.style.display = "none";
          quizSkipBtn.style.display = answered ? "none" : "inline-flex";
          if (sel === correctOpt) quizWaitHint.textContent = "✓ Tepat Sekali! Lanjut ke pembahasan...";
          else if (sel === wrongOpt) quizWaitHint.textContent = "✕ Kurang Tepat — simak pembahasannya";
          else quizWaitHint.textContent = "Pilih jawabanmu untuk melanjutkan";
        } else {
          quizRingWrap.style.display = "block";
          quizSkipBtn.style.display = "none";
          quizWaitHint.textContent = "Pikirkan jawabanmu (Mode Nonton)";
        }
      }

      const correctEl = correctOpt === "A" ? optAEl : optBEl;
      const wrongEl = correctOpt === "A" ? optBEl : optAEl;
      const correctStatus = correctOpt === "A" ? optAStatusEl : optBStatusEl;
      const wrongStatus = correctOpt === "A" ? optBStatusEl : optAStatusEl;

      if (!revealed) {
        optAEl?.classList.toggle("is-selected", sel === "A" && !answered);
        optBEl?.classList.toggle("is-selected", sel === "B" && !answered);
        correctEl?.classList.toggle("is-correct", answered && sel === correctOpt);
        wrongEl?.classList.toggle("is-wrong", answered && sel === wrongOpt);
        optAEl?.classList.remove("is-eliminated");
        optBEl?.classList.remove("is-eliminated");

        if (optAStatusEl) {
          optAStatusEl.className = "quiz-opt-status" + (answered && sel === "A" ? (correctOpt === "A" ? " is-correct" : " is-danger") : sel === "A" ? " is-accent" : "");
          optAStatusEl.textContent = answered && sel === "A" ? (correctOpt === "A" ? "✓ Tepat Sekali!" : "✕ Kurang Tepat") : sel === "A" ? "● Pilihanmu" : "";
        }
        if (optBStatusEl) {
          optBStatusEl.className = "quiz-opt-status" + (answered && sel === "B" ? (correctOpt === "B" ? " is-correct" : " is-danger") : sel === "B" ? " is-accent" : "");
          optBStatusEl.textContent = answered && sel === "B" ? (correctOpt === "B" ? "✓ Tepat Sekali!" : "✕ Kurang Tepat") : sel === "B" ? "● Pilihanmu" : "";
        }
      } else {
        optAEl?.classList.remove("is-selected");
        optBEl?.classList.remove("is-selected");
        correctEl?.classList.add("is-correct");
        correctEl?.classList.remove("is-wrong", "is-eliminated");
        wrongEl?.classList.toggle("is-wrong", sel === wrongOpt);
        wrongEl?.classList.toggle("is-eliminated", t >= eliminateAt);

        if (correctStatus) {
          correctStatus.className = "quiz-opt-status is-correct";
          correctStatus.textContent = sel === correctOpt ? "✓ Pilihanmu Tepat!" : "✓ Jawaban Benar";
        }
        if (wrongStatus) {
          wrongStatus.className = "quiz-opt-status is-danger";
          if (sel === wrongOpt) wrongStatus.textContent = "✕ Kurang Tepat";
          else if (t >= eliminateAt) wrongStatus.textContent = "✕ Eliminasi";
          else wrongStatus.textContent = "";
        }

        if (quizAnswerBanner && quizAnsTitle && quizAnsSub) {
          quizAnswerBanner.classList.toggle("is-wrong-pick", sel === wrongOpt);
          if (sel === correctOpt) {
            quizAnsTitle.textContent = d.anchor_title_correct || `✓ Tepat Sekali! — Opsi ${correctOpt}`;
          } else if (sel === wrongOpt) {
            quizAnsTitle.textContent = d.anchor_title_wrong || `✕ Kurang Tepat — Jawabannya Opsi ${correctOpt}`;
          } else {
            quizAnsTitle.textContent = d.anchor_title_default || `Kunci: Opsi ${correctOpt}`;
          }
          quizAnsSub.innerHTML = formatRichText(d.anchor_sub || "");
        }
      }
    };
  }

  // =========================================================================
  // 15. end_card (Structural): Outro Minimalis skolace.my.id + Replay Button
  // =========================================================================
  function renderEndCard(scene, _sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;

    const checkSvg = svgEl("svg", { viewBox: "0 0 64 64", class: "sp-end-check-svg", "aria-hidden": "true" });
    checkSvg.appendChild(svgEl("circle", { cx: 32, cy: 32, r: 28, fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", "stroke-width": 3.5 }));
    checkSvg.appendChild(svgEl("path", { d: "M20 33 L28 41 L44 24", fill: "none", stroke: "var(--v-correct)", "stroke-width": 4.5, "stroke-linecap": "round", "stroke-linejoin": "round" }));

    const replayBtn = htmlEl("button", { type: "button", id: "end-replay-btn", class: "sp-end-replay-btn" }, d.button_label || "↻ Ulangi Materi");
    replayBtn.addEventListener("click", () => ctx.replay());

    const card = htmlEl("div", { class: "sp-end-card", "data-autofit-text": "1" }, [
      checkSvg,
      htmlEl("div", { class: "sp-end-brand" }, d.title || "skolace.my.id"),
      htmlEl("div", { class: "sp-end-sub", html: formatRichText(d.subtitle || "Materi Selesai") }),
      replayBtn,
    ]);
    gsap.set(card, { opacity: 0, y: 16 });
    hLayer.appendChild(card);

    tl.to(card, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, Math.max(0, t0 - 0.08));

    return function onEndTick(t) {
      replayBtn.style.pointerEvents = t >= t0 - 0.15 ? "auto" : "none";
    };
  }

  window.SkolAceTemplates = {
    svgEl,
    htmlEl,
    renderKatex,
    autoFitSvgBoxes,
    fitOverflowingContainers,
    renderers: {
      story_flow: renderStoryFlow,
      bridge_diagram: renderBridgeDiagram,
      scale_line: renderScaleLine,
      venn_logic: renderVennLogic,
      balance_scale: renderBalanceScale,
      target_scope: renderTargetScope,
      formula_katex: renderFormulaKatex,
      graph_table: renderGraphTable,
      sentence_compare: renderSentenceCompare,
      text_highlight: renderTextHighlight,
      trap_radar: renderTrapRadar,
      step_funnel: renderStepFunnel,
      chapter_stinger: renderChapterStinger,
      quiz_split: renderQuizSplit,
      end_card: renderEndCard,
    },
  };
})();
