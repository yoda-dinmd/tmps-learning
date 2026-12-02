/* ==========================================================================
   TMPS Quiz — Declarative SVG UML Class Diagram Renderer
   Zero external dependencies · Works offline & adapts to Dark/Light theme
   ========================================================================== */

(function () {
  "use strict";

  let instanceCounter = 0;

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function computeNodeLayout(node) {
    const lineH = 17;
    const padX = 10;
    const hasStereo = Boolean(node.stereotype);
    const headerH = hasStereo ? 40 : 28;
    const fields = node.fields || [];
    const methods = node.methods || [];
    const fieldsH = fields.length > 0 ? fields.length * lineH + 12 : 0;
    const methodsH = methods.length > 0 ? methods.length * lineH + 12 : 0;
    const h = headerH + fieldsH + methodsH;
    const w = node.w || 160;
    return {
      ...node,
      w,
      h,
      headerH,
      fieldsH,
      methodsH,
      padX,
      lineH
    };
  }

  function anchorPoint(box, side, offset) {
    const t = typeof offset === "number" ? offset : 0.5;
    switch (side) {
      case "top":
        return [box.x + box.w * t, box.y];
      case "bottom":
        return [box.x + box.w * t, box.y + box.h];
      case "left":
        return [box.x, box.y + box.h * t];
      case "right":
        return [box.x + box.w, box.y + box.h * t];
      default:
        return [box.x + box.w / 2, box.y + box.h / 2];
    }
  }

  function inferSides(a, b) {
    const ax = a.x + a.w / 2;
    const ay = a.y + a.h / 2;
    const bx = b.x + b.w / 2;
    const by = b.y + b.h / 2;
    const dx = bx - ax;
    const dy = by - ay;
    if (Math.abs(dx) > Math.abs(dy)) {
      return dx >= 0 ? ["right", "left"] : ["left", "right"];
    }
    return dy >= 0 ? ["bottom", "top"] : ["top", "bottom"];
  }

  function buildPathPoints(edge, boxes) {
    const fromBox = boxes[edge.from];
    const toBox = boxes[edge.to];
    if (!fromBox || !toBox) return [];

    // Self-loops (e.g. Singleton, Chain of Responsibility)
    if (edge.from === edge.to) {
      const loop = edge.route || "self-right";
      if (loop === "self-top") {
        const x1 = fromBox.x + fromBox.w * 0.3;
        const x2 = fromBox.x + fromBox.w * 0.7;
        const y0 = fromBox.y;
        const yTop = y0 - 28;
        return [
          [x1, y0],
          [x1, yTop],
          [x2, yTop],
          [x2, y0]
        ];
      }
      // default self-right
      const x0 = fromBox.x + fromBox.w;
      const y1 = fromBox.y + fromBox.h * 0.3;
      const y2 = fromBox.y + fromBox.h * 0.72;
      const xOut = x0 + 36;
      return [
        [x0, y1],
        [xOut, y1],
        [xOut, y2],
        [x0, y2]
      ];
    }

    const [autoFrom, autoTo] = inferSides(fromBox, toBox);
    const fromSide = edge.fromSide || autoFrom;
    const toSide = edge.toSide || autoTo;
    const p1 = anchorPoint(fromBox, fromSide, edge.fromOffset);
    const p2 = anchorPoint(toBox, toSide, edge.toOffset);

    if (Array.isArray(edge.waypoints) && edge.waypoints.length > 0) {
      return [p1, ...edge.waypoints, p2];
    }

    if (edge.route === "ortho-v") {
      const midY = typeof edge.mid === "number" ? edge.mid : (p1[1] + p2[1]) / 2;
      return [p1, [p1[0], midY], [p2[0], midY], p2];
    }

    if (edge.route === "ortho-h") {
      const midX = typeof edge.mid === "number" ? edge.mid : (p1[0] + p2[0]) / 2;
      return [p1, [midX, p1[1]], [midX, p2[1]], p2];
    }

    return [p1, p2];
  }

  function midpointOfPolyline(pts) {
    if (pts.length < 2) return [0, 0];
    let total = 0;
    const segs = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
      segs.push({ a: pts[i], b: pts[i + 1], len });
      total += len;
    }
    let target = total / 2;
    for (const seg of segs) {
      if (target <= seg.len || seg === segs[segs.length - 1]) {
        const ratio = seg.len === 0 ? 0 : target / seg.len;
        return [
          seg.a[0] + (seg.b[0] - seg.a[0]) * ratio,
          seg.a[1] + (seg.b[1] - seg.a[1]) * ratio
        ];
      }
      target -= seg.len;
    }
    return pts[0];
  }

  function renderUmlDiagram(spec) {
    instanceCounter += 1;
    const uid = `uml${instanceCounter}`;
    const width = spec.width || 660;
    const height = spec.height || 300;

    const boxes = {};
    const laidOutNodes = spec.nodes.map((n) => {
      const b = computeNodeLayout(n);
      boxes[b.id] = b;
      return b;
    });

    const defs = `
      <defs>
        <marker id="${uid}-tri" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="11" markerHeight="11" orient="auto">
          <path d="M 1 1 L 11 6 L 1 11 Z" class="uml-marker-hollow" />
        </marker>
        <marker id="${uid}-arrow" viewBox="0 0 12 12" refX="10.5" refY="6" markerWidth="10" markerHeight="10" orient="auto">
          <path d="M 2 1.5 L 10.5 6 L 2 10.5" class="uml-marker-open" />
        </marker>
        <marker id="${uid}-hdiamond" viewBox="0 0 14 12" refX="0" refY="6" markerWidth="13" markerHeight="11" orient="auto">
          <path d="M 0.5 6 L 6.5 1.5 L 12.5 6 L 6.5 10.5 Z" class="uml-marker-hollow" />
        </marker>
        <marker id="${uid}-fdiamond" viewBox="0 0 14 12" refX="0" refY="6" markerWidth="13" markerHeight="11" orient="auto">
          <path d="M 0.5 6 L 6.5 1.5 L 12.5 6 L 6.5 10.5 Z" class="uml-marker-filled" />
        </marker>
      </defs>
    `;

    // Render edges first so class boxes always stay crisp on top
    const edgesSvg = (spec.edges || [])
      .map((edge) => {
        const pts = buildPathPoints(edge, boxes);
        if (pts.length < 2) return "";

        const d = pts
          .map((p, i) => `${i === 0 ? "M" : "L"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`)
          .join(" ");

        const type = edge.type || "assoc";
        const isDashed = type === "implement" || type === "depend";
        let mStart = "";
        let mEnd = "";

        if (type === "inherit" || type === "implement") {
          mEnd = `marker-end="url(#${uid}-tri)"`;
        } else if (type === "aggregate") {
          mStart = `marker-start="url(#${uid}-hdiamond)"`;
          mEnd = `marker-end="url(#${uid}-arrow)"`;
        } else if (type === "compose") {
          mStart = `marker-start="url(#${uid}-fdiamond)"`;
          mEnd = `marker-end="url(#${uid}-arrow)"`;
        } else if (type === "assoc" || type === "depend") {
          mEnd = `marker-end="url(#${uid}-arrow)"`;
        }

        let labelSvg = "";
        if (edge.label) {
          const [lx, ly] = edge.labelPos || midpointOfPolyline(pts);
          const approxW = Math.max(36, edge.label.length * 6.5 + 12);
          labelSvg = `
            <rect x="${(lx - approxW / 2).toFixed(1)}" y="${(ly - 10).toFixed(1)}" width="${approxW.toFixed(1)}" height="18" rx="4" class="uml-label-bg" />
            <text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" text-anchor="middle" class="uml-edge-label">${esc(edge.label)}</text>
          `;
        }

        return `
          <path d="${d}" class="uml-edge${isDashed ? " uml-dashed" : ""}" ${mStart} ${mEnd} />
          ${labelSvg}
        `;
      })
      .join("");

    // Render class boxes
    const nodesSvg = laidOutNodes
      .map((b) => {
        const isAbstract = b.italic || (b.stereotype && b.stereotype.toLowerCase().includes("abstract"));
        const isInterface = b.stereotype && b.stereotype.toLowerCase().includes("interface");
        const boxCls = `uml-box${b.accent ? " uml-box-accent" : ""}${isInterface ? " uml-box-iface" : ""}`;

        let content = `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="6" class="${boxCls}" />`;

        // Header text
        const cx = b.x + b.w / 2;
        if (b.stereotype) {
          content += `<text x="${cx}" y="${b.y + 15}" text-anchor="middle" class="uml-stereo">${esc(b.stereotype)}</text>`;
          content += `<text x="${cx}" y="${b.y + 32}" text-anchor="middle" class="uml-title${isAbstract ? " uml-italic" : ""}">${esc(b.name)}</text>`;
        } else {
          content += `<text x="${cx}" y="${b.y + 19}" text-anchor="middle" class="uml-title${isAbstract ? " uml-italic" : ""}">${esc(b.name)}</text>`;
        }

        let curY = b.y + b.headerH;

        if (b.fields && b.fields.length > 0) {
          content += `<line x1="${b.x}" y1="${curY}" x2="${b.x + b.w}" y2="${curY}" class="uml-divider" />`;
          b.fields.forEach((f, i) => {
            content += `<text x="${b.x + b.padX}" y="${curY + 15 + i * b.lineH}" class="uml-member">${esc(f)}</text>`;
          });
          curY += b.fieldsH;
        }

        if (b.methods && b.methods.length > 0) {
          content += `<line x1="${b.x}" y1="${curY}" x2="${b.x + b.w}" y2="${curY}" class="uml-divider" />`;
          b.methods.forEach((m, i) => {
            const isItalicMethod = m.endsWith("*");
            const cleanM = isItalicMethod ? m.slice(0, -1) : m;
            content += `<text x="${b.x + b.padX}" y="${curY + 15 + i * b.lineH}" class="uml-member${isItalicMethod ? " uml-italic" : ""}">${esc(cleanM)}</text>`;
          });
        }

        return `<g class="uml-node">${content}</g>`;
      })
      .join("");

    return `
      <svg class="uml-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="UML Class Diagram">
        ${defs}
        ${edgesSvg}
        ${nodesSvg}
      </svg>
    `;
  }

  window.renderUmlDiagram = renderUmlDiagram;
})();
