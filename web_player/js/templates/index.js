/**
 * SkolAce Data-Driven Motion Lesson Templates (V5+ Living Motion & Multi-Part SVG Props)
 * Hybrid SVG + HTML Flexbox inside 1280x720 Virtual Stage (.sp-active-zone: x=40..1240, y=72..585)
 *
 * Consumes:
 *  - window.SkolAceMotionKit (camera rig, drawPath, marchingDash, ambientFloat, sparkBurst, springSwing, revealMaskText, sweepHighlighter, strikeMultiLine)
 *  - window.SkolAceSvgProps  (28 multi-part acting SVG props using 100% var(--v-*) tokens)
 */

(function () {
  "use strict";

  const MK = () => window.SkolAceMotionKit;
  const SP = () => window.SkolAceSvgProps;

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

  function autoFitSvgBoxes(rootEl) {
    if (!rootEl) return;
    const padX = 14;
    const padY = 8;
    const groups = rootEl.querySelectorAll('[data-autofit="1"]');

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

  function toneClass(tone) {
    if (tone === "correct") return "is-tone-correct";
    if (tone === "danger") return "is-tone-danger";
    if (tone === "muted") return "is-tone-muted";
    return "is-tone-accent";
  }

  function appendHeading(hLayer, title, badgeText, tl, t0) {
    const head = htmlEl("div", { class: "sp-scene-head" });
    if (badgeText) {
      head.appendChild(htmlEl("span", { class: "sp-head-pill" }, badgeText));
    }
    const titleEl = htmlEl("h2", { class: "sp-scene-title", html: formatRichText(title || "") });
    head.appendChild(titleEl);
    hLayer.appendChild(head);
    MK().revealMaskText(tl, head, t0 + 0.05, 0.45);
    return head;
  }

  function renderPropSlot(propName, opts, anim, slotClass = "sp-svg-slot") {
    const slot = htmlEl("div", { class: slotClass });
    const res = SP().renderProp(propName, opts || {}, anim);
    if (res && res.svg) slot.appendChild(res.svg);
    return slot;
  }

  function makeCard(c, extraClass = "") {
    return htmlEl("div", { class: `sp-card ${toneClass(c.tone)} ${extraClass}`.trim(), "data-autofit-text": "1" }, [
      c.tag || c.label ? htmlEl("span", { class: "sp-card-tag" }, c.tag || c.label) : null,
      htmlEl("div", { class: "sp-card-body", html: formatRichText(c.text || "") }),
    ]);
  }

  // =========================================================================
  // 1. story_flow: Supports Hero, Split-Left, Split-Right, Top-Bottom layouts
  // =========================================================================
  function renderStoryFlow(scene, _sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;
    const t1 = scene.end;
    const dur = Math.max(2.5, t1 - t0);
    const mk = MK();

    appendHeading(hLayer, d.title || "Konsep Inti", d.badge || "KONSEP", tl, t0);

    const layout = d.layout || (d.svg_prop === "cafe_neon_scene" ? "hero" : "top_bottom");
    const propName = d.svg_prop || "cafe_neon_scene";
    const propOpts = { ...(d.prop_opts || {}), wide: layout === "hero" || layout === "top_bottom" };
    const anim = { tl, t0, t1, ctx, mk };

    const cardsData = (d.cards || []).slice(0, 3);
    const stripText = d.takeaway || (cardsData[0] ? cardsData[0].text : "");

    if (layout === "hero" || layout === "top_bottom") {
      const stageCol = htmlEl("div", { class: "sp-layout-hero" });
      const svgSlot = renderPropSlot(propName, propOpts, anim, "sp-svg-slot sp-svg-hero-slot");
      stageCol.appendChild(svgSlot);

      if (cardsData.length > 0 && layout === "top_bottom") {
        const row = htmlEl("div", { class: "sp-kinetic-row" });
        cardsData.forEach((c, idx) => {
          const card = makeCard(c);
          row.appendChild(card);
          mk.revealMaskText(tl, card, t0 + 0.5 + idx * 0.25, 0.45);
        });
        stageCol.appendChild(row);
      } else if (stripText) {
        const strip = htmlEl("div", { class: "sp-kinetic-strip", "data-autofit-text": "1" }, [
          htmlEl("span", { class: "sp-card-tag is-danger-tag" }, d.twist?.label || "INTI KONSEP"),
          htmlEl("span", { class: "sp-takeaway-inline", html: formatRichText(stripText) }),
        ]);
        stageCol.appendChild(strip);
        mk.revealMaskText(tl, strip, t0 + Math.min(dur * 0.72, dur - 2.0), 0.5);
      }
      hLayer.appendChild(stageCol);
      return;
    }

    // split_left or split_right
    const split = htmlEl("div", { class: `sp-split-grid ${layout === "split_right" ? "is-reversed" : ""}` });
    const svgSlot = renderPropSlot(propName, { ...propOpts, wide: false }, anim, "sp-svg-slot sp-split-svg");
    const cardsCol = htmlEl("div", { class: "sp-split-cards" });

    const list = cardsData.length > 0
      ? cardsData
      : (d.nodes || []).slice(0, 3).map((n, i) => ({
          tag: `POIN ${i + 1}`,
          text: `${n.label}: ${n.sub || ""}`.trim(),
          tone: n.tone,
        }));

    list.forEach((c, idx) => {
      const card = makeCard(c);
      cardsCol.appendChild(card);
      mk.revealMaskText(tl, card, t0 + 0.4 + idx * Math.min(2.0, dur * 0.22), 0.48);
    });

    if (d.takeaway && cardsData.length === 0) {
      const tk = makeCard({ tag: "KUNCI", text: d.takeaway, tone: "correct" });
      cardsCol.appendChild(tk);
      mk.revealMaskText(tl, tk, t0 + dur * 0.68, 0.48);
    }

    split.append(svgSlot, cardsCol);
    hLayer.appendChild(split);
  }

  // =========================================================================
  // 2. bridge_diagram: Full Hero Cracking Bridge + Bottom Kinetic Strip
  // =========================================================================
  function renderBridgeDiagram(scene, _sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;
    const t1 = scene.end;
    const dur = Math.max(4, t1 - t0);
    const mk = MK();

    appendHeading(hLayer, d.title || "Jembatan Asumsi Argumen", d.badge || "STRUKTUR ARGUMEN", tl, t0);

    const wrap = htmlEl("div", { class: "sp-layout-hero" });
    wrap.appendChild(renderPropSlot(d.svg_prop || "cracking_bridge", d, { tl, t0, t1, ctx, mk }, "sp-svg-slot sp-svg-hero-slot"));

    const strip = htmlEl("div", { class: "sp-kinetic-strip", "data-autofit-text": "1" }, [
      htmlEl("span", { class: "sp-card-tag is-danger-tag" }, "PRINSIP KUNCI"),
      htmlEl("span", { class: "sp-takeaway-inline", html: formatRichText(d.takeaway || "Serang Jembatan = Runtuhkan Argumen") }),
    ]);
    wrap.appendChild(strip);
    hLayer.appendChild(wrap);
    mk.revealMaskText(tl, strip, t0 + dur * 0.72, 0.5);
  }

  // =========================================================================
  // 3. scale_line: 5-Point Scale OR Number Line Hop + Bottom Cards
  // =========================================================================
  function renderScaleLine(scene, _sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;
    const t1 = scene.end;
    const mk = MK();

    appendHeading(hLayer, d.title || "Skala Evaluasi", d.badge || "EVALUASI", tl, t0);

    const split = htmlEl("div", { class: `sp-split-grid ${d.layout === "split_right" ? "is-reversed" : ""}` });
    split.appendChild(
      renderPropSlot(d.svg_prop || "number_line_hop", d.prop_opts || d, { tl, t0, t1, ctx, mk }, "sp-svg-slot sp-split-svg")
    );
    const cardsCol = htmlEl("div", { class: "sp-split-cards" });
    (d.cards || []).slice(0, 3).forEach((c, idx) => {
      const card = makeCard(c);
      cardsCol.appendChild(card);
      mk.revealMaskText(tl, card, t0 + 0.45 + idx * 0.35, 0.45);
    });
    split.appendChild(cardsCol);
    hLayer.appendChild(split);
  }

  // =========================================================================
  // 4. venn_logic: Split Left/Right with paradox_clash or venn_glow + HTML Cards
  // =========================================================================
  function renderVennLogic(scene, _sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;
    const t1 = scene.end;
    const mk = MK();

    appendHeading(hLayer, d.title || "Logika Argumen", d.badge || "LOGIKA", tl, t0);

    const propName = d.svg_prop || (d.mode === "implication" ? "paradox_clash" : "venn_glow");
    const split = htmlEl("div", { class: `sp-split-grid ${d.layout === "split_right" ? "is-reversed" : ""}` });
    split.appendChild(renderPropSlot(propName, d, { tl, t0, t1, ctx, mk }, "sp-svg-slot sp-split-svg"));

    const rightCol = htmlEl("div", { class: "sp-split-cards" });
    (d.cards || []).slice(0, 3).forEach((c, idx) => {
      const card = makeCard(c);
      rightCol.appendChild(card);
      mk.revealMaskText(tl, card, t0 + 0.5 + idx * 0.4, 0.48);
    });
    split.appendChild(rightCol);
    hLayer.appendChild(split);
  }

  // =========================================================================
  // 5. balance_scale: Reversed Split (HTML Cards Left + Tipping Scale SVG Right)
  // =========================================================================
  function renderBalanceScale(scene, _sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;
    const t1 = scene.end;
    const mk = MK();

    appendHeading(hLayer, d.title || "Bandingkan Kualitas Bukti", d.badge || "NERACA BUKTI", tl, t0);

    const layout = d.layout || "split_right";
    const split = htmlEl("div", { class: `sp-split-grid ${layout === "split_right" ? "is-reversed" : ""}` });
    split.appendChild(renderPropSlot(d.svg_prop || "tipping_balance", d, { tl, t0, t1, ctx, mk }, "sp-svg-slot sp-split-svg"));

    const cardsCol = htmlEl("div", { class: "sp-split-cards" });
    const leftCards = d.cards || [
      { tag: "PILIH INI ✓", text: `${d.left_title || "Fakta Objektif"} — ${d.left_sub || "Terukur & data jelas"}`, tone: "correct" },
      { tag: "CORET INI ✕", text: `${d.right_title || "Opini Emosional"} — ${d.right_sub || "Tanpa dasar kuat"}`, tone: "danger" },
      { tag: "BOBOT BUKTI", text: d.takeaway || "Data objektif selalu mengalahkan opini emosional.", tone: "accent" },
    ];
    leftCards.slice(0, 3).forEach((c, idx) => {
      const card = makeCard(c);
      cardsCol.appendChild(card);
      mk.revealMaskText(tl, card, t0 + 0.35 + idx * 0.45, 0.46);
    });
    split.appendChild(cardsCol);
    hLayer.appendChild(split);
  }

  // =========================================================================
  // 6. target_scope: Top Wide Bullseye SVG + Bottom Kinetic Strip
  // =========================================================================
  function renderTargetScope(scene, _sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;
    const t1 = scene.end;
    const dur = Math.max(2.5, t1 - t0);
    const mk = MK();

    appendHeading(hLayer, d.title || "Arah Panah Bukti & Lingkup", d.badge || "RELEVANSI", tl, t0);

    const wrap = htmlEl("div", { class: "sp-layout-hero" });
    wrap.appendChild(renderPropSlot(d.svg_prop || "target_bullseye", d, { tl, t0, t1, ctx, mk }, "sp-svg-slot sp-svg-hero-slot"));

    const strip = htmlEl("div", { class: "sp-kinetic-strip", "data-autofit-text": "1" }, [
      htmlEl("span", { class: "sp-card-tag is-correct-tag" }, d.hit_label || "TEPAT SASARAN"),
      htmlEl("span", { class: "sp-takeaway-inline", html: formatRichText(d.takeaway || "Bukti wajib langsung menuju inti kesimpulan.") }),
    ]);
    wrap.appendChild(strip);
    hLayer.appendChild(wrap);
    mk.revealMaskText(tl, strip, t0 + dur * 0.58, 0.48);
  }

  // =========================================================================
  // 7. formula_katex: KaTeX Step-by-Step + Live Acting Math SVG Prop
  // =========================================================================
  function renderFormulaKatex(scene, _sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;
    const t1 = scene.end;
    const dur = Math.max(3, t1 - t0);
    const mk = MK();

    appendHeading(hLayer, d.title || "Rumus Kunci", d.badge || "KONSEP RUMUS", tl, t0);

    const isRev = d.layout === "split_right";
    const grid = htmlEl("div", { class: `sp-formula-grid ${isRev ? "is-reversed" : ""}` });
    const leftCol = htmlEl("div", { class: "sp-formula-col" });
    const rightCol = htmlEl("div", { class: "sp-vars-col" });

    const formulas = (d.formulas || []).slice(0, 3);
    const step = Math.min(2.6, (dur * 0.6) / Math.max(1, formulas.length));

    formulas.forEach((f, idx) => {
      const mathBox = htmlEl("div", { class: "sp-formula-math" });
      renderKatex(mathBox, f.latex || "", true);
      const card = htmlEl("div", { class: "sp-formula-card", "data-autofit-text": "1" }, [
        htmlEl("div", { class: "sp-formula-top" }, [
          htmlEl("span", { class: "sp-card-tag" }, f.label || "RUMUS"),
          f.note ? htmlEl("span", { class: "sp-formula-note", html: formatRichText(f.note) }) : null,
        ]),
        mathBox,
      ]);
      leftCol.appendChild(card);

      const at = t0 + 0.3 + idx * step;
      tl.call(() => ctx.sfx("pop"), null, at);
      mk.revealMaskText(tl, card, at, 0.48);
      // Focus highlight pulse while active
      tl.to(card, { borderColor: "var(--v-accent)", duration: 0.3 }, at + 0.25);
    });

    // Right side combines live acting SVG prop (top) + concise variables/insight (bottom)
    if (d.svg_prop) {
      rightCol.appendChild(
        renderPropSlot(d.svg_prop, d.prop_opts || {}, { tl, t0, t1, ctx, mk }, "sp-svg-slot sp-vars-svg")
      );
    }

    const varsBox = htmlEl("div", { class: "sp-card sp-vars-panel is-tone-accent", "data-autofit-text": "1" }, [
      htmlEl("span", { class: "sp-card-tag" }, d.vars_title || "ARTI SIMBOL & KONDISI"),
    ]);
    const varsList = htmlEl("div", { class: "sp-vars-list" });
    (d.variables || []).slice(0, 3).forEach((v) => {
      const symEl = htmlEl("span", { class: "sp-var-sym" });
      renderKatex(symEl, v.sym || "", false);
      varsList.appendChild(htmlEl("div", { class: "sp-var-row" }, [
        symEl,
        htmlEl("span", { class: "sp-var-desc", html: formatRichText(v.desc || "") }),
      ]));
    });
    varsBox.appendChild(varsList);
    if (d.insight) {
      varsBox.appendChild(htmlEl("div", { class: "sp-formula-insight", html: formatRichText(d.insight) }));
    }
    rightCol.appendChild(varsBox);
    mk.revealMaskText(tl, varsBox, t0 + 0.65, 0.5);

    grid.append(leftCol, rightCol);
    hLayer.appendChild(grid);
  }

  // =========================================================================
  // 8. graph_table: Acting Math SVG Prop + HTML Data Table & Key Points
  // =========================================================================
  function renderGraphTable(scene, _sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;
    const t1 = scene.end;
    const dur = Math.max(3, t1 - t0);
    const mk = MK();

    appendHeading(hLayer, d.title || "Grafik & Analisis Data", d.badge || "VISUAL DATA", tl, t0);

    const layout = d.layout || "split_left";
    const propName = d.svg_prop || (d.chart_type === "bar" ? "bar_chart_animated" : "coord_plane_curve");
    const propOpts = {
      ...(d.prop_opts || {}),
      ...(d.curve || {}),
      bars: d.bars,
      wide: layout === "top_bottom",
    };

    if (layout === "top_bottom") {
      const wrap = htmlEl("div", { class: "sp-layout-hero" });
      wrap.appendChild(renderPropSlot(propName, propOpts, { tl, t0, t1, ctx, mk }, "sp-svg-slot sp-svg-hero-slot"));
      const row = htmlEl("div", { class: "sp-kinetic-row" });
      (d.key_points || []).slice(0, 3).forEach((kp, idx) => {
        const card = makeCard(kp);
        row.appendChild(card);
        mk.revealMaskText(tl, card, t0 + 0.8 + idx * 0.35, 0.46);
      });
      wrap.appendChild(row);
      hLayer.appendChild(wrap);
      return;
    }

    const split = htmlEl("div", { class: `sp-split-grid ${layout === "split_right" ? "is-reversed" : ""}` });
    split.appendChild(renderPropSlot(propName, propOpts, { tl, t0, t1, ctx, mk }, "sp-svg-slot sp-split-svg"));

    const rightCol = htmlEl("div", { class: "sp-split-cards" });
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
      rightCol.appendChild(tableWrap);
      mk.revealMaskText(tl, tableWrap, t0 + 0.5, 0.5);
    }

    (d.key_points || []).slice(0, 2).forEach((kp, idx) => {
      const card = makeCard({ ...kp, tone: kp.tone || "correct" });
      rightCol.appendChild(card);
      mk.revealMaskText(tl, card, t0 + Math.min(1.8, dur * 0.45) + idx * 0.35, 0.45);
    });

    split.appendChild(rightCol);
    hLayer.appendChild(split);
  }

  // =========================================================================
  // 9. sentence_compare: Interactive Sentence Surgery (SVG Prop + 2-Col Contrast)
  // =========================================================================
  function renderSentenceCompare(scene, _sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;
    const t1 = scene.end;
    const dur = Math.max(2.5, t1 - t0);
    const mk = MK();

    appendHeading(hLayer, d.title || "Perbandingan Penulisan", d.badge || d.rule_tag || "KAIDAH BAHASA", tl, t0);

    const wrap = htmlEl("div", { class: "sp-compare-shell" });
    if (d.svg_prop) {
      wrap.appendChild(
        renderPropSlot(d.svg_prop, d.prop_opts || {}, { tl, t0, t1, ctx, mk }, "sp-svg-slot sp-compare-svg")
      );
    }

    const grid = htmlEl("div", { class: "sp-compare-grid-v2" });

    const wrongStrike = htmlEl("div", { class: "sp-compare-strike-bar" });
    const wrongCard = htmlEl("div", { class: "sp-card sp-compare-card is-tone-danger", "data-autofit-text": "1" }, [
      htmlEl("span", { class: "sp-card-tag is-danger-tag" }, d.wrong_label || "SALAH ❌"),
      htmlEl("div", { class: "sp-compare-sentence", html: formatRichText(d.wrong_sentence || "") }),
      wrongStrike,
      htmlEl("div", { class: "sp-compare-reason", html: formatRichText(d.wrong_reason || "") }),
    ]);

    const rightCard = htmlEl("div", { class: "sp-card sp-compare-card is-tone-correct", "data-autofit-text": "1" }, [
      htmlEl("span", { class: "sp-card-tag is-correct-tag" }, d.right_label || "BENAR ✅"),
      htmlEl("div", { class: "sp-compare-sentence is-right", html: formatRichText(d.right_sentence || "") }),
      htmlEl("div", { class: "sp-compare-reason is-right", html: formatRichText(d.right_reason || "") }),
    ]);

    grid.append(wrongCard, rightCard);
    wrap.appendChild(grid);

    if (d.rule_note) {
      const foot = htmlEl("div", { class: "sp-kinetic-strip", "data-autofit-text": "1" }, [
        htmlEl("span", { class: "sp-card-tag" }, "ATURAN"),
        htmlEl("span", { class: "sp-takeaway-inline", html: formatRichText(d.rule_note) }),
      ]);
      wrap.appendChild(foot);
      mk.revealMaskText(tl, foot, t0 + Math.min(2.6, dur * 0.58), 0.45);
    }

    hLayer.appendChild(wrap);

    tl.call(() => ctx.sfx("cross"), null, t0 + 0.35);
    mk.revealMaskText(tl, wrongCard, t0 + 0.3, 0.48);
    mk.strikeMultiLine(tl, wrongStrike, t0 + 0.9, 0.45);
    const rightAt = t0 + Math.min(1.6, dur * 0.35);
    tl.call(() => ctx.sfx("correct"), null, rightAt);
    mk.revealMaskText(tl, rightCard, rightAt, 0.48);
  }

  // =========================================================================
  // 10. text_highlight: Reading Quote + Highlighter Sweep + Acting SVG Prop
  // =========================================================================
  function renderTextHighlight(scene, _sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;
    const t1 = scene.end;
    const dur = Math.max(3, t1 - t0);
    const mk = MK();

    appendHeading(hLayer, d.title || "Analisis Kutipan Bacaan", d.badge || "LITERASI", tl, t0);

    const grid = htmlEl("div", { class: "sp-text-grid" });

    const passage = String(d.passage || "");
    const phrase = String(d.highlight_phrase || "").trim();
    let quoteHtml = formatRichText(passage);
    if (phrase && passage.includes(phrase)) {
      const idx = passage.indexOf(phrase);
      quoteHtml = `${formatRichText(passage.slice(0, idx))}<span class="sp-mark-sweep">${formatRichText(phrase)}</span>${formatRichText(passage.slice(idx + phrase.length))}`;
    }

    const quoteBox = htmlEl("div", { class: "sp-quote-box", "data-autofit-text": "1" }, [
      htmlEl("span", { class: "sp-card-tag" }, d.source_tag || "KUTIPAN TEKS"),
      htmlEl("blockquote", { class: "sp-quote-text", html: quoteHtml }),
    ]);

    const rightCol = htmlEl("div", { class: "sp-text-points" });
    if (d.svg_prop) {
      rightCol.appendChild(
        renderPropSlot(d.svg_prop, d.prop_opts || {}, { tl, t0, t1, ctx, mk }, "sp-svg-slot sp-text-svg")
      );
    }

    (d.points || []).slice(0, 3).forEach((p, idx) => {
      const card = makeCard(p);
      rightCol.appendChild(card);
      mk.revealMaskText(tl, card, t0 + 0.9 + idx * Math.min(2.4, dur * 0.18), 0.45);
    });

    grid.append(quoteBox, rightCol);
    hLayer.appendChild(grid);

    tl.call(() => ctx.sfx("pop"), null, t0 + 0.3);
    mk.revealMaskText(tl, quoteBox, t0 + 0.25, 0.5);

    const markSpan = quoteBox.querySelector(".sp-mark-sweep");
    if (markSpan) {
      mk.sweepHighlighter(tl, markSpan, t0 + Math.min(1.6, dur * 0.25), 0.85);
    }
  }

  // =========================================================================
  // 11. trap_radar: 3-Column Contrast Cards, Each with Distinct Acting SVG Prop
  // =========================================================================
  function renderTrapRadar(scene, _sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;
    const t1 = scene.end;
    const dur = Math.max(3.5, t1 - t0);
    const mk = MK();

    appendHeading(hLayer, d.title || "Radar Jebakan UTBK", d.badge || "MODUL 02 • JEBAKAN", tl, t0);

    const grid = htmlEl("div", { class: "sp-trap-grid" });
    const traps = (d.traps || []).slice(0, 4);
    const defaultProps = ["chain_cause_effect", "trap_stamp_card", "split_mirror_fix"];
    const step = Math.min(6.5, (dur * 0.72) / Math.max(1, traps.length));

    traps.forEach((tr, idx) => {
      const at = t0 + 0.25 + idx * step;
      const cardEnd = Math.min(t1, at + step + 1.5);
      const propName = (Array.isArray(d.svg_props) && d.svg_props[idx]) || tr.svg_prop || defaultProps[idx % defaultProps.length];
      const svgSlot = renderPropSlot(propName, tr.prop_opts || { word: tr.badge, left_text: tr.badge, label: tr.title }, {
        tl, t0: at, t1: cardEnd, ctx, mk,
      }, "sp-svg-slot sp-trap-svg-slot");

      const strikeBar = htmlEl("div", { class: "sp-trap-strike-line" });
      const card = htmlEl("div", { class: "sp-card sp-trap-card", "data-autofit-text": "1" }, [
        htmlEl("span", { class: "sp-card-tag is-danger-tag" }, tr.num || `JEBAKAN 0${idx + 1}`),
        svgSlot,
        htmlEl("div", { class: "sp-trap-title", html: formatRichText(tr.title || "") }),
        tr.badge
          ? htmlEl("div", { class: "sp-trap-badge-wrap" }, [
              htmlEl("span", { class: "sp-trap-badge", html: formatRichText(tr.badge) }),
              strikeBar,
            ])
          : strikeBar,
        htmlEl("div", { class: "sp-trap-desc", html: formatRichText(tr.desc || "") }),
        tr.fix ? htmlEl("div", { class: "sp-trap-fix", html: formatRichText(tr.fix) }) : null,
      ]);
      grid.appendChild(card);

      tl.call(() => ctx.sfx("pop"), null, at);
      mk.revealMaskText(tl, card, at, 0.48);
      mk.strikeMultiLine(tl, strikeBar, at + Math.min(2.0, step * 0.42), 0.42);
    });

    hLayer.appendChild(grid);
  }

  // =========================================================================
  // 12. step_funnel: Split Acting Funnel / Stairs Prop + Right HTML Step Cards
  // =========================================================================
  function renderStepFunnel(scene, _sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;
    const t1 = scene.end;
    const dur = Math.max(4, t1 - t0);
    const mk = MK();

    appendHeading(hLayer, d.title || "Algoritma Eliminasi 3 Langkah", d.badge || "ALGORITMA", tl, t0);

    const split = htmlEl("div", { class: `sp-split-grid ${d.layout === "split_right" ? "is-reversed" : ""}` });
    const propName = d.svg_prop || "filter_funnel_dots";
    split.appendChild(renderPropSlot(propName, { dots: d.dots, ...(d.prop_opts || {}) }, { tl, t0, t1, ctx, mk }, "sp-svg-slot sp-funnel-svg-slot"));

    const rightCol = htmlEl("div", { class: "sp-funnel-cards-v2" });
    const stepDur = dur * 0.22;
    (d.steps || []).slice(0, 3).forEach((sp, idx) => {
      const card = htmlEl("div", { class: "sp-card sp-step-card", "data-autofit-text": "1" }, [
        htmlEl("span", { class: "sp-card-tag" }, sp.tag || `LANGKAH ${idx + 1}`),
        htmlEl("div", { class: "sp-step-text", html: formatRichText(sp.text || "") }),
      ]);
      rightCol.appendChild(card);
      mk.revealMaskText(tl, card, t0 + dur * 0.14 + idx * stepDur, 0.48);
    });

    if (d.priority && d.priority.text) {
      const prio = htmlEl("div", { class: "sp-card sp-step-card sp-priority-card is-tone-correct", "data-autofit-text": "1" }, [
        htmlEl("span", { class: "sp-card-tag is-correct-tag" }, d.priority.title || "★ ATURAN PRIORITAS"),
        htmlEl("div", { class: "sp-step-text", html: formatRichText(d.priority.text) }),
      ]);
      rightCol.appendChild(prio);
      mk.revealMaskText(tl, prio, t0 + dur * 0.76, 0.5);
    }

    split.appendChild(rightCol);
    hLayer.appendChild(split);
  }

  // =========================================================================
  // 13. chapter_stinger (Structural)
  // =========================================================================
  function renderChapterStinger(scene, _sGroup, hLayer, tl) {
    const d = scene.data || {};
    const t0 = scene.start;
    const mk = MK();

    const lineSvg = MK().svgEl("svg", { viewBox: "0 0 360 16", class: "sp-chapter-line-svg", "aria-hidden": "true" });
    const linePath = MK().svgEl("line", { x1: 20, y1: 8, x2: 340, y2: 8, stroke: "var(--v-accent)", "stroke-width": 4, "stroke-linecap": "round" });
    lineSvg.appendChild(linePath);

    const card = htmlEl("div", { class: "sp-chapter-card", "data-autofit-text": "1" }, [
      htmlEl("div", { class: "sp-chapter-modul" }, d.modul_label || "MODUL"),
      lineSvg,
      htmlEl("div", { class: "sp-chapter-title", html: formatRichText(d.title || "") }),
    ]);
    hLayer.appendChild(card);
    mk.springSwing(tl, card, t0 + 0.04, { scale: 0.92, y: 10 });
    mk.drawPath(tl, linePath, t0 + 0.14, 0.55);
  }

  // =========================================================================
  // 14. quiz_split (Structural): Acting Thematic Left SVG + Interactive Right Quiz
  // =========================================================================
  function renderQuizSplit(scene, sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;
    const t1 = scene.end;
    const mk = MK();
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

    // Left panel: ALWAYS render an acting SVG prop inside .sp-quiz-left-svg-wrap (x: 48..452, y: 96..584)
    const leftWrap = htmlEl("div", { class: "sp-quiz-left-svg-wrap" });
    const propRes = SP().renderProp(
      d.svg_prop || "quiz_context_badge",
      {
        svg_preset: d.svg_preset || d.left_mode,
        left_mode: d.left_mode,
        left_badge: d.left_badge,
        left_footer_1: d.left_footer_1,
        left_footer_2: d.left_footer_2,
      },
      { tl, t0, t1, ctx, mk }
    );
    if (propRes && propRes.svg) leftWrap.appendChild(propRes.svg);
    hLayer.appendChild(leftWrap);
    mk.revealMaskText(tl, leftWrap, t0 + 0.1, 0.45);

    // Celebration FX layer (centered safely at 860, 430)
    const winGlowWrap = mk.svgEl("g", { transform: "translate(860, 430)" });
    const winGlowRing = mk.svgEl("circle", { cx: 0, cy: 0, r: 64, fill: "none", stroke: "var(--v-correct)", "stroke-width": 4, "stroke-opacity": "0.55" });
    gsap.set(winGlowRing, { autoAlpha: 0, scale: 0.6, transformOrigin: "0px 0px" });
    winGlowWrap.appendChild(winGlowRing);
    sGroup.appendChild(winGlowWrap);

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
        quizQuestionBox.innerHTML = `${formatRichText(qRaw.slice(0, idx))}<span id="quiz-keyword-mark" class="quiz-keyword-mark">${formatRichText(qRaw.slice(idx, idx + kw.length))}</span>${formatRichText(qRaw.slice(idx + kw.length))}`;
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
    tl.to(quizQuestionBox, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, questionIn);
    if (quizKeywordMark) {
      mk.sweepHighlighter(tl, quizKeywordMark, markIn, 0.55);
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
    mk.sparkBurst(tl, sGroup, 860, 430, "var(--v-correct)", answerStart + 0.04, 8, 95);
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
          if (sel === correctOpt) quizAnsTitle.textContent = d.anchor_title_correct || `✓ Tepat Sekali! — Kunci Opsi ${correctOpt}`;
          else if (sel === wrongOpt) quizAnsTitle.textContent = d.anchor_title_wrong || `✕ Kurang Tepat — Jawabannya Opsi ${correctOpt}`;
          else quizAnsTitle.textContent = d.anchor_title_default || `Kunci: Opsi ${correctOpt}`;
          quizAnsSub.innerHTML = formatRichText(d.anchor_sub || "");
        }
      }
    };
  }

  // =========================================================================
  // 15. end_card (Structural)
  // =========================================================================
  function renderEndCard(scene, _sGroup, hLayer, tl, ctx) {
    const d = scene.data || {};
    const t0 = scene.start;
    const mk = MK();

    const checkSvg = mk.svgEl("svg", { viewBox: "0 0 64 64", class: "sp-end-check-svg", "aria-hidden": "true" });
    const ring = mk.svgEl("circle", { cx: 32, cy: 32, r: 28, fill: "var(--v-correct-bg)", stroke: "var(--v-correct)", "stroke-width": 3.5 });
    const tick = mk.svgEl("path", { d: "M20 33 L28 41 L44 24", fill: "none", stroke: "var(--v-correct)", "stroke-width": 4.5, "stroke-linecap": "round", "stroke-linejoin": "round" });
    checkSvg.append(ring, tick);

    const replayBtn = htmlEl("button", { type: "button", id: "end-replay-btn", class: "sp-end-replay-btn" }, d.button_label || "↻ Ulangi Materi");
    replayBtn.addEventListener("click", () => ctx.replay());

    const brand = htmlEl("div", { class: "sp-end-brand" }, d.title || "skolace.my.id");
    const sub = htmlEl("div", { class: "sp-end-sub", html: formatRichText(d.subtitle || "Materi Selesai") });
    const card = htmlEl("div", { class: "sp-end-card", "data-autofit-text": "1" }, [
      checkSvg,
      brand,
      sub,
      replayBtn,
    ]);
    hLayer.appendChild(card);

    mk.springSwing(tl, card, Math.max(0, t0 - 0.08), { y: 18, scale: 0.96 });
    mk.drawPath(tl, ring, Math.max(0, t0), 0.45);
    mk.drawPath(tl, tick, Math.max(0, t0 + 0.2), 0.38);

    return function onEndTick(t) {
      replayBtn.style.pointerEvents = t >= t0 - 0.15 ? "auto" : "none";
    };
  }

  window.SkolAceTemplates = {
    svgEl: (tag, attrs, text) => MK().svgEl(tag, attrs, text),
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
