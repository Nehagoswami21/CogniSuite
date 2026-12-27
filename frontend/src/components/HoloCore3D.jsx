import React, { useEffect, useRef } from 'react';

const HoloCore3D = ({ loading = false, theme = 'dark' }) => {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const loadingRef = useRef(loading);
  const themeRef = useRef(theme);

  useEffect(() => {
    loadingRef.current = loading;
  }, [loading]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 280;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx.scale(dpr, dpr);

    // Build unit icosahedron vertices and triangular faces
    const t = (1 + Math.sqrt(5)) / 2;
    const rawVerts = [
      [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
      [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
      [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
    ];
    const verts = rawVerts.map(([x, y, z]) => {
      const len = Math.hypot(x, y, z);
      return [x / len, y / len, z / len];
    });

    const faces = [
      [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
      [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
      [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
      [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
    ];

    const edgeSet = new Set();
    const edges = [];
    faces.forEach(([a, b, c]) => {
      [[a, b], [b, c], [c, a]].forEach(([u, v]) => {
        const key = u < v ? `${u}-${v}` : `${v}-${u}`;
        if (!edgeSet.has(key)) {
          edgeSet.add(key);
          edges.push([u, v]);
        }
      });
    });

    const particles = Array.from({ length: 42 }, (_, i) => ({
      radius: 1.32 + (i % 5) * 0.14,
      theta: (i / 42) * Math.PI * 2,
      phi: ((i * 7) % 13) / 13 * Math.PI - Math.PI / 2,
      speed: 0.008 + (i % 4) * 0.004,
      size: 1.2 + (i % 3) * 0.7,
    }));

    const handleMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      mouseRef.current.targetX = Math.max(-1.2, Math.min(1.2, nx));
      mouseRef.current.targetY = Math.max(-1.2, Math.min(1.2, ny));
    };

    window.addEventListener('mousemove', handleMove, { passive: true });

    let angleY = 0;
    let angleX = 0.35;
    let speedMult = 1;
    let time = 0;

    const project = ([x, y, z], ax, ay, scale, floatY) => {
      const cosY = Math.cos(ay);
      const sinY = Math.sin(ay);
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      const cosX = Math.cos(ax);
      const sinX = Math.sin(ax);
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;

      const fov = 3.6;
      const perspective = fov / (fov + z2);
      return {
        x: size / 2 + x1 * scale * perspective,
        y: size / 2 + floatY + y2 * scale * perspective,
        z: z2,
        p: perspective,
      };
    };

    const render = () => {
      time += 0.016;
      const isLoading = loadingRef.current;
      const activeTheme = document.documentElement.dataset.theme || 'dark';
      const isDark = activeTheme !== 'frost' && activeTheme !== 'sakura';
      const isSakura = activeTheme === 'sakura';

      const targetMult = isLoading ? 4.2 : 1;
      speedMult += (targetMult - speedMult) * 0.06;
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.06;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.06;

      angleY += 0.008 * speedMult;
      const curAx = angleX + mouseRef.current.y * 0.38;
      const curAy = angleY + mouseRef.current.x * 0.48;
      const floatY = Math.sin(time * 2.1) * 5;
      const pulse = isLoading ? 0.55 + 0.45 * Math.sin(time * 8) : 0.35 + 0.15 * Math.sin(time * 2.2);

      ctx.clearRect(0, 0, size, size);

      if (isSakura) {
        const cx = size / 2;
        const cy = size / 2 + floatY;
        const sakuraGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, isLoading ? 120 : 102);
        sakuraGlow.addColorStop(0, `rgba(251, 207, 232, ${0.32 * pulse + 0.12})`);
        sakuraGlow.addColorStop(0.5, `rgba(244, 114, 182, ${0.18 * pulse + 0.06})`);
        sakuraGlow.addColorStop(1, 'rgba(42, 27, 56, 0)');
        ctx.fillStyle = sakuraGlow;
        ctx.beginPath();
        ctx.arc(cx, cy, 120, 0, Math.PI * 2);
        ctx.fill();

        // Swirling golden-rose stardust vortex rings
        [
          { tiltX: 1.24, tiltY: time * 0.35 * speedMult * 0.5, r: 96, color: 'rgba(253, 230, 138, 0.35)' },
          { tiltX: 1.12, tiltY: -time * 0.25 * speedMult * 0.5, r: 112, color: 'rgba(249, 168, 212, 0.28)' },
        ].forEach((ring) => {
          ctx.beginPath();
          for (let i = 0; i <= 64; i++) {
            const a = (i / 64) * Math.PI * 2;
            const pt = project(
              [Math.cos(a), 0, Math.sin(a)],
              ring.tiltX + mouseRef.current.y * 0.24,
              ring.tiltY + mouseRef.current.x * 0.24,
              ring.r,
              floatY
            );
            if (i === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          }
          ctx.strokeStyle = ring.color;
          ctx.lineWidth = 1;
          ctx.stroke();
        });

        // 3D orbiting & tumbling sakura petals + golden sparkles
        particles.forEach((pt, idx) => {
          const theta = pt.theta + time * pt.speed * 58 * speedMult * 0.14;
          const x = pt.radius * Math.cos(pt.phi * 0.55) * Math.cos(theta);
          const y = pt.radius * Math.sin(pt.phi * 0.55) * 0.7;
          const z = pt.radius * Math.cos(pt.phi * 0.55) * Math.sin(theta);
          const projected = project([x, y, z], 0.35 + mouseRef.current.y * 0.3, curAy * 0.45, 72, floatY);
          const alpha = Math.max(0.28, Math.min(0.95, 0.7 - projected.z * 0.25));

          if (idx % 3 === 0) {
            // Golden stardust particle
            ctx.beginPath();
            ctx.arc(projected.x, projected.y, pt.size * 0.95 * projected.p, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(254, 240, 138, ${alpha})`;
            ctx.fill();
          } else {
            // Tumbling sakura petal
            ctx.save();
            ctx.translate(projected.x, projected.y);
            ctx.rotate(theta * 1.4 + idx);
            const pw = (4.8 + (idx % 3)) * projected.p;
            const ph = pw * 0.58;
            ctx.beginPath();
            ctx.moveTo(-pw, 0);
            ctx.quadraticCurveTo(0, -ph * 1.4, pw, 0);
            ctx.quadraticCurveTo(0, ph * 1.4, -pw, 0);
            ctx.fillStyle = idx % 2 === 0
              ? `rgba(251, 207, 232, ${alpha})`
              : `rgba(244, 114, 182, ${alpha * 0.92})`;
            ctx.fill();
            ctx.restore();
          }
        });

        rafId = requestAnimationFrame(render);
        return;
      }

      // Volumetric core halo + caustic floor reflection in Frost mode
      const cx = size / 2;
      const cy = size / 2 + floatY;
      if (!isDark) {
        ctx.save();
        ctx.translate(cx, size / 2 + 88);
        ctx.scale(1, 0.24);
        const caustic = ctx.createRadialGradient(0, 0, 4, 0, 0, 90);
        caustic.addColorStop(0, `rgba(125, 211, 252, ${0.5 + 0.2 * pulse})`);
        caustic.addColorStop(0.55, `rgba(56, 189, 248, ${0.22 + 0.1 * pulse})`);
        caustic.addColorStop(1, 'rgba(2, 132, 199, 0)');
        ctx.fillStyle = caustic;
        ctx.beginPath();
        ctx.arc(0, 0, 90, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, isLoading ? 112 : 94);
      if (isDark) {
        glow.addColorStop(0, `rgba(129, 140, 248, ${0.42 * pulse + 0.12})`);
        glow.addColorStop(0.5, `rgba(56, 189, 248, ${0.18 * pulse + 0.04})`);
        glow.addColorStop(1, 'rgba(15, 23, 42, 0)');
      } else {
        glow.addColorStop(0, `rgba(255, 255, 255, ${0.45 * pulse + 0.2})`);
        glow.addColorStop(0.45, `rgba(56, 189, 248, ${0.35 * pulse + 0.12})`);
        glow.addColorStop(0.8, `rgba(2, 132, 199, ${0.14 * pulse + 0.04})`);
        glow.addColorStop(1, 'rgba(2, 132, 199, 0)');
      }
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, 114, 0, Math.PI * 2);
      ctx.fill();

      // Orbiting 3D stardust rings
      [
        {
          tiltX: 1.18,
          tiltY: time * 0.4,
          r: 96,
          color: isDark ? 'rgba(138, 180, 248, 0.28)' : 'rgba(255, 255, 255, 0.55)',
        },
        {
          tiltX: -0.95,
          tiltY: -time * 0.32,
          r: 110,
          color: isDark ? 'rgba(167, 139, 250, 0.22)' : 'rgba(125, 211, 252, 0.55)',
        },
      ].forEach((ring, rIdx) => {
        ctx.beginPath();
        for (let i = 0; i <= 64; i++) {
          const a = (i / 64) * Math.PI * 2;
          const pt = project(
            [Math.cos(a), 0, Math.sin(a)],
            ring.tiltX + mouseRef.current.y * 0.25,
            ring.tiltY + mouseRef.current.x * 0.25,
            ring.r,
            floatY
          );
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = isDark ? 1 : 1.1;
        ctx.stroke();

        // Stardust dots along ring in Frost mode
        if (!isDark && rIdx === 0) {
          for (let d = 0; d < 28; d++) {
            const a = (d / 28) * Math.PI * 2 + time * 0.25;
            const dp = project(
              [Math.cos(a), 0, Math.sin(a)],
              ring.tiltX + mouseRef.current.y * 0.25,
              ring.tiltY + mouseRef.current.x * 0.25,
              ring.r + ((d % 3) - 1) * 3,
              floatY
            );
            ctx.beginPath();
            ctx.arc(dp.x, dp.y, (d % 2 === 0 ? 1.4 : 0.9) * dp.p, 0, Math.PI * 2);
            ctx.fillStyle = d % 3 === 0 ? 'rgba(255,255,255,0.85)' : 'rgba(186,230,253,0.7)';
            ctx.fill();
          }
        }
      });

      const scale = 68;
      const projVerts = verts.map((v) => project(v, curAx, curAy, scale, floatY));
      const innerProj = !isDark ? verts.map((v) => project(v, curAx + 0.4, curAy - 0.3, scale * 0.56, floatY)) : null;

      // Depth-sorted translucent crystal faces
      const sortedFaces = faces
        .map((f) => {
          const avgZ = (projVerts[f[0]].z + projVerts[f[1]].z + projVerts[f[2]].z) / 3;
          return { f, avgZ };
        })
        .sort((a, b) => b.avgZ - a.avgZ);

      sortedFaces.forEach(({ f, avgZ }, idx) => {
        const p0 = projVerts[f[0]];
        const p1 = projVerts[f[1]];
        const p2 = projVerts[f[2]];
        const depthAlpha = Math.max(0.04, Math.min(0.28, (1 - avgZ) * 0.12));
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.closePath();
        if (isDark) {
          ctx.fillStyle = `rgba(129, 140, 248, ${depthAlpha + (isLoading ? 0.08 : 0)})`;
        } else {
          // Prismatic Swarovski crystal facets (cyan, cobalt, ice-white specular, subtle prism violet glint)
          const sheen = Math.sin(time * 2.4 + idx * 0.9);
          if (avgZ < -0.25 && sheen > 0.6) {
            ctx.fillStyle = `rgba(255, 255, 255, ${0.48 + 0.3 * sheen})`;
          } else if (idx % 5 === 0) {
            ctx.fillStyle = `rgba(232, 121, 249, ${0.14 + (isLoading ? 0.08 : 0.04)})`;
          } else if (idx % 2 === 0) {
            ctx.fillStyle = `rgba(125, 211, 252, ${0.26 + (isLoading ? 0.12 : 0.12)})`;
          } else {
            ctx.fillStyle = `rgba(2, 132, 199, ${0.34 + (isLoading ? 0.12 : 0.14)})`;
          }
        }
        ctx.fill();
      });

      // Inner crystal facet lattice in Frost mode for diamond depth
      if (!isDark && innerProj) {
        edges.forEach(([u, v]) => {
          const pu = innerProj[u];
          const pv = innerProj[v];
          ctx.beginPath();
          ctx.moveTo(pu.x, pu.y);
          ctx.lineTo(pv.x, pv.y);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
          ctx.lineWidth = 0.7;
          ctx.stroke();
        });
      }

      // Crisp glowing white-cyan wireframe edges in Frost mode
      edges.forEach(([u, v]) => {
        const pu = projVerts[u];
        const pv = projVerts[v];
        const avgZ = (pu.z + pv.z) / 2;
        const alpha = Math.max(0.24, Math.min(0.95, 0.62 - avgZ * 0.34));
        ctx.beginPath();
        ctx.moveTo(pu.x, pu.y);
        ctx.lineTo(pv.x, pv.y);
        ctx.strokeStyle = isDark
          ? `rgba(165, 180, 252, ${alpha})`
          : avgZ < 0
            ? `rgba(255, 255, 255, ${Math.min(0.98, alpha + 0.24)})`
            : `rgba(125, 211, 252, ${alpha})`;
        ctx.lineWidth = avgZ < 0 ? 1.55 : 0.9;
        ctx.stroke();
      });

      // Vertices + 4-point starlight sparkle glints on 3 vertices in Frost mode
      projVerts.forEach((pv, vIdx) => {
        const alpha = Math.max(0.3, Math.min(1, 0.78 - pv.z * 0.32));
        ctx.beginPath();
        ctx.arc(pv.x, pv.y, pv.z < 0 ? 2.4 : 1.5, 0, Math.PI * 2);
        ctx.fillStyle = isDark
          ? `rgba(199, 210, 254, ${alpha})`
          : `rgba(255, 255, 255, ${alpha})`;
        ctx.fill();

        if (!isDark && (vIdx === 1 || vIdx === 5 || vIdx === 9) && pv.z < 0.15) {
          const glint = 0.5 + 0.5 * Math.abs(Math.sin(time * 2.8 + vIdx * 1.7));
          const r = 8 * glint;
          ctx.save();
          ctx.translate(pv.x, pv.y);
          ctx.strokeStyle = `rgba(255, 255, 255, ${0.9 * glint})`;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(-r, 0); ctx.lineTo(r, 0);
          ctx.moveTo(0, -r); ctx.lineTo(0, r);
          ctx.stroke();
          ctx.restore();
        }
      });

      // Orbiting data particles
      particles.forEach((pt, idx) => {
        const theta = pt.theta + time * pt.speed * 60 * speedMult * 0.12;
        const x = pt.radius * Math.cos(pt.phi) * Math.cos(theta);
        const y = pt.radius * Math.sin(pt.phi);
        const z = pt.radius * Math.cos(pt.phi) * Math.sin(theta);
        const projected = project([x, y, z], curAx * 0.5, curAy * 0.4, scale, floatY);
        const alpha = Math.max(0.2, Math.min(0.92, 0.62 - projected.z * 0.25));
        ctx.beginPath();
        ctx.arc(projected.x, projected.y, pt.size * projected.p, 0, Math.PI * 2);
        if (isDark) {
          ctx.fillStyle = idx % 3 === 0 ? `rgba(56, 189, 248, ${alpha})` : `rgba(196, 181, 253, ${alpha})`;
        } else {
          ctx.fillStyle =
            idx % 2 === 0
              ? `rgba(255, 255, 255, ${alpha})`
              : `rgba(125, 211, 252, ${alpha})`;
        }
        ctx.fill();
      });

      rafId = requestAnimationFrame(render);
    };

    render();
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMove);
    };
  }, []);

  return (
    <div className="relative flex items-center justify-center select-none pointer-events-none">
      <canvas ref={canvasRef} className="block" />
    </div>
  );
};

export default HoloCore3D;
