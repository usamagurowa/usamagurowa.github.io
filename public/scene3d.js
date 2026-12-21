/**
 * Interactive 3D Canvas Engine + 3D Perspective Tilt Controller
 * Zero external dependencies — runs at 60fps with real 3D rotation matrices,
 * perspective projection, mouse parallax, scroll depth, and card glare.
 */

(function () {
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // =========================================================================
  // 1. REAL-TIME 3D BACKGROUND CANVAS (Geodesic Polyhedron + Gyro Rings + Starfield)
  // =========================================================================
  function init3DScene() {
    const canvas = document.getElementById("scene-3d");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    // Golden-ratio Icosahedron vertices (12 vertices, 30 edges)
    const phi = (1 + Math.sqrt(5)) / 2;
    const rawVerts = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
    ];
    const icoVerts = rawVerts.map(([x, y, z]) => {
      const len = Math.hypot(x, y, z);
      return { x: x / len, y: y / len, z: z / len };
    });

    const icoEdges = [];
    for (let i = 0; i < icoVerts.length; i++) {
      for (let j = i + 1; j < icoVerts.length; j++) {
        const dist = Math.hypot(
          icoVerts[i].x - icoVerts[j].x,
          icoVerts[i].y - icoVerts[j].y,
          icoVerts[i].z - icoVerts[j].z
        );
        if (dist < 1.15) icoEdges.push([i, j]);
      }
    }

    // Two tilted 3D orbital rings
    function buildRing(segments, radius, tiltX, tiltZ) {
      const pts = [];
      for (let i = 0; i < segments; i++) {
        const a = (i / segments) * Math.PI * 2;
        let x = Math.cos(a) * radius;
        let y = Math.sin(a) * radius;
        let z = 0;
        // Tilt X
        const y1 = y * Math.cos(tiltX) - z * Math.sin(tiltX);
        const z1 = y * Math.sin(tiltX) + z * Math.cos(tiltX);
        // Tilt Z
        const x2 = x * Math.cos(tiltZ) - y1 * Math.sin(tiltZ);
        const y2 = x * Math.sin(tiltZ) + y1 * Math.cos(tiltZ);
        pts.push({ x: x2, y: y2, z: z1 });
      }
      return pts;
    }

    const ringA = buildRing(52, 1.48, 1.05, 0.35);
    const ringB = buildRing(48, 1.75, -0.85, -0.5);

    // Floating 3D depth particles
    const particleCount = width < 768 ? 45 : 85;
    const particles = Array.from({ length: particleCount }, () => ({
      x: (Math.random() - 0.5) * 1800,
      y: (Math.random() - 0.5) * 1200,
      z: Math.random() * 900 + 150,
      r: Math.random() * 1.8 + 0.7,
      speed: Math.random() * 0.35 + 0.12,
      hue: Math.random() > 0.5 ? "teal" : "indigo",
    }));

    // Smooth pointer & scroll tracking
    let targetMx = 0;
    let targetMy = 0;
    let mx = 0;
    let my = 0;
    let scrollY = window.scrollY || 0;

    window.addEventListener(
      "pointermove",
      (e) => {
        targetMx = (e.clientX / Math.max(1, width) - 0.5) * 2;
        targetMy = (e.clientY / Math.max(1, height) - 0.5) * 2;
      },
      { passive: true }
    );

    window.addEventListener(
      "scroll",
      () => {
        scrollY = window.scrollY || 0;
      },
      { passive: true }
    );

    function rotate3D(p, rx, ry, rz) {
      // Rotate X
      const cosX = Math.cos(rx), sinX = Math.sin(rx);
      let y = p.y * cosX - p.z * sinX;
      let z = p.y * sinX + p.z * cosX;
      let x = p.x;
      // Rotate Y
      const cosY = Math.cos(ry), sinY = Math.sin(ry);
      const x2 = x * cosY + z * sinY;
      const z2 = -x * sinY + z * cosY;
      // Rotate Z
      const cosZ = Math.cos(rz), sinZ = Math.sin(rz);
      const x3 = x2 * cosZ - y * sinZ;
      const y3 = x2 * sinZ + y * cosZ;
      return { x: x3, y: y3, z: z2 };
    }

    function getPalette() {
      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      return isLight
        ? {
            teal: [13, 148, 136],
            indigo: [79, 70, 229],
            edgeAlpha: 0.22,
            ringAlpha: 0.16,
            particleAlpha: 0.35,
          }
        : {
            teal: [45, 212, 191],
            indigo: [129, 140, 248],
            edgeAlpha: 0.34,
            ringAlpha: 0.22,
            particleAlpha: 0.55,
          };
    }

    let t = 0;
    function render() {
      ctx.clearRect(0, 0, width, height);

      mx += (targetMx - mx) * 0.05;
      my += (targetMy - my) * 0.05;
      if (!prefersReducedMotion) t += 0.0055;

      const pal = getPalette();
      const focal = 680;
      const scrollRatio = Math.min(scrollY / 1400, 1.5);

      // Anchor 3D sculpture behind hero-right on desktop, subtle center-top on mobile
      const cx = (width > 960 ? width * 0.72 : width * 0.5) - mx * 34;
      const cy = Math.max(height * 0.44 - scrollY * 0.12, height * 0.18) - my * 24;
      const scale = Math.min(width, height) * (width > 960 ? 0.25 : 0.22);

      // 1. Draw 3D floating depth particles
      for (const pt of particles) {
        if (!prefersReducedMotion) {
          pt.z -= pt.speed;
          if (pt.z < 90) {
            pt.z = 1020;
            pt.x = (Math.random() - 0.5) * 1800;
            pt.y = (Math.random() - 0.5) * 1200;
          }
        }
        const px = width * 0.5 + (pt.x - mx * 110) * (focal / pt.z);
        const py = height * 0.5 + (pt.y - my * 90 - scrollY * 0.15) * (focal / pt.z);
        if (px < -20 || px > width + 20 || py < -20 || py > height + 20) continue;

        const depthFade = Math.max(0.08, Math.min(1, 1 - pt.z / 1080));
        const rgb = pt.hue === "teal" ? pal.teal : pal.indigo;
        ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${depthFade * pal.particleAlpha})`;
        ctx.beginPath();
        ctx.arc(px, py, Math.max(0.6, pt.r * (focal / pt.z) * 0.65), 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Draw 3D orbital rings
      const rx = t * 0.75 + my * 0.45 + scrollRatio * 0.7;
      const ry = t * 1.1 + mx * 0.55 + scrollRatio * 0.9;
      const rz = t * 0.35;

      function drawRing(points, rgb, speedMult) {
        ctx.beginPath();
        for (let i = 0; i <= points.length; i++) {
          const p = rotate3D(points[i % points.length], rx * speedMult, ry * speedMult, rz);
          const persp = focal / (focal + p.z * scale + 260);
          const sx = cx + p.x * scale * persp;
          const sy = cy + p.y * scale * persp;
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${pal.ringAlpha})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      drawRing(ringA, pal.teal, 0.85);
      drawRing(ringB, pal.indigo, -0.65);

      // 3. Project Icosahedron vertices & draw depth-sorted edges
      const projected = icoVerts.map((v) => {
        const r = rotate3D(v, rx, ry, rz);
        const persp = focal / (focal + r.z * scale + 240);
        return {
          x: cx + r.x * scale * persp,
          y: cy + r.y * scale * persp,
          z: r.z,
          persp,
        };
      });

      const sortedEdges = icoEdges
        .map(([a, b]) => ({
          a: projected[a],
          b: projected[b],
          avgZ: (projected[a].z + projected[b].z) * 0.5,
        }))
        .sort((e1, e2) => e2.avgZ - e1.avgZ);

      for (const edge of sortedEdges) {
        const depth = Math.max(0.22, Math.min(1, (1.2 - edge.avgZ) * 0.55));
        const grad = ctx.createLinearGradient(edge.a.x, edge.a.y, edge.b.x, edge.b.y);
        grad.addColorStop(0, `rgba(${pal.teal[0]}, ${pal.teal[1]}, ${pal.teal[2]}, ${depth * pal.edgeAlpha})`);
        grad.addColorStop(1, `rgba(${pal.indigo[0]}, ${pal.indigo[1]}, ${pal.indigo[2]}, ${depth * pal.edgeAlpha})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.1 + depth * 0.9;
        ctx.beginPath();
        ctx.moveTo(edge.a.x, edge.a.y);
        ctx.lineTo(edge.b.x, edge.b.y);
        ctx.stroke();
      }

      // Glowing 3D vertices
      for (const v of projected) {
        const depth = Math.max(0.25, Math.min(1, (1.25 - v.z) * 0.55));
        ctx.fillStyle = `rgba(${pal.teal[0]}, ${pal.teal[1]}, ${pal.teal[2]}, ${depth * 0.85})`;
        ctx.beginPath();
        ctx.arc(v.x, v.y, 1.8 + depth * 2.1, 0, Math.PI * 2);
        ctx.fill();
      }

      requestAnimationFrame(render);
    }

    requestAnimationFrame(render);
  }

  // =========================================================================
  // 2. INTERACTIVE 3D TILT + CURSOR SPECULAR GLARE FOR CARDS & PORTRAIT
  // =========================================================================
  function attachTilt(el, maxDeg) {
    if (prefersReducedMotion || el.dataset.tiltBound === "1") return;
    el.dataset.tiltBound = "1";
    el.classList.add("tilt-3d");

    el.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rotY = (px - 0.5) * (maxDeg * 2);
      const rotX = (0.5 - py) * (maxDeg * 2);

      el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      el.style.transform = `perspective(1050px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(8px)`;
    });

    el.addEventListener("pointerleave", () => {
      el.style.transform = "";
    });
  }

  window.refresh3DTilt = function () {
    const portrait = document.querySelector(".portrait-frame");
    if (portrait) attachTilt(portrait, 12);

    document.querySelectorAll(".card, .stat-box, .social-card").forEach((el) => {
      attachTilt(el, 7);
    });
  };

  init3DScene();
  window.addEventListener("DOMContentLoaded", () => {
    window.refresh3DTilt();
  });
})();
