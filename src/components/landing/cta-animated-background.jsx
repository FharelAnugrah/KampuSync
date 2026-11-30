"use client";
import * as React from "react";

/**
 * Subtle, GPU-friendly digital network & ambient glow backdrop for the landing CTA.
 * Respects `prefers-reduced-motion` and introduces zero layout shift.
 */
export function CtaAnimatedBackground() {
    const containerRef = React.useRef(null);
    const canvasRef = React.useRef(null);
    const pointerRef = React.useRef({ x: -9999, y: -9999, active: false });

    React.useEffect(() => {
        const container = containerRef.current;
        const canvas = canvasRef.current;
        if (!container || !canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
        let reduceMotion = motionQuery.matches;
        let rafId = 0;
        let width = 0;
        let height = 0;
        let dpr = 1;
        let nodes = [];

        function createNodes(w, h) {
            const count = w < 640 ? 14 : w < 1024 ? 22 : 30;
            const seeded = [];
            for (let i = 0; i < count; i++) {
                // Deterministic pseudo-random distribution so initial frame is always balanced
                const seedA = Math.sin((i + 1) * 12.9898) * 43758.5453;
                const seedB = Math.sin((i + 1) * 78.233) * 24634.6345;
                const rx = seedA - Math.floor(seedA);
                const ry = seedB - Math.floor(seedB);
                const angle = ((i * 137.5) % 360) * (Math.PI / 180);
                const speed = 0.16 + ((i % 5) * 0.035);
                seeded.push({
                    x: rx * w,
                    y: ry * h,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    radius: i % 4 === 0 ? 2.4 : 1.5,
                    glow: i % 4 === 0,
                    phase: i * 0.7,
                });
            }
            return seeded;
        }

        function resize() {
            const rect = container.getBoundingClientRect();
            width = Math.max(1, Math.floor(rect.width));
            height = Math.max(1, Math.floor(rect.height));
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            nodes = createNodes(width, height);
        }

        function drawFrame(timeSec) {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, width, height);

            const maxDist = width < 640 ? 120 : 165;
            const maxDistSq = maxDist * maxDist;

            // Update positions continuously (seamless edge wrap)
            if (!reduceMotion) {
                for (let i = 0; i < nodes.length; i++) {
                    const n = nodes[i];
                    n.x += n.vx;
                    n.y += n.vy;
                    if (n.x < -16) n.x = width + 16;
                    if (n.x > width + 16) n.x = -16;
                    if (n.y < -16) n.y = height + 16;
                    if (n.y > height + 16) n.y = -16;
                }
            }

            // Draw network connection lines between nearby nodes
            ctx.lineWidth = 1;
            for (let i = 0; i < nodes.length; i++) {
                const a = nodes[i];
                for (let j = i + 1; j < nodes.length; j++) {
                    const b = nodes[j];
                    const dx = a.x - b.x;
                    const dy = a.y - b.y;
                    const dSq = dx * dx + dy * dy;
                    if (dSq < maxDistSq) {
                        const alpha = (1 - Math.sqrt(dSq) / maxDist) * 0.24;
                        ctx.strokeStyle = `rgba(168, 189, 233, ${alpha.toFixed(3)})`;
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.stroke();
                    }
                }
            }

            // Subtle interactive pointer links when cursor hovers CTA card
            const ptr = pointerRef.current;
            if (ptr.active && !reduceMotion) {
                const ptrRange = 175;
                for (let i = 0; i < nodes.length; i++) {
                    const n = nodes[i];
                    const dx = n.x - ptr.x;
                    const dy = n.y - ptr.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < ptrRange) {
                        const alpha = (1 - dist / ptrRange) * 0.34;
                        ctx.strokeStyle = `rgba(199, 217, 255, ${alpha.toFixed(3)})`;
                        ctx.beginPath();
                        ctx.moveTo(n.x, n.y);
                        ctx.lineTo(ptr.x, ptr.y);
                        ctx.stroke();
                    }
                }
            }

            // Draw glowing nodes & subtle floating particles
            for (let i = 0; i < nodes.length; i++) {
                const n = nodes[i];
                const pulse = reduceMotion ? 0.85 : 0.72 + 0.28 * Math.sin(timeSec * 1.4 + n.phase);
                if (n.glow) {
                    const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.radius * 5.2);
                    grad.addColorStop(0, `rgba(168, 198, 255, ${(0.36 * pulse).toFixed(3)})`);
                    grad.addColorStop(1, "rgba(168, 198, 255, 0)");
                    ctx.fillStyle = grad;
                    ctx.beginPath();
                    ctx.arc(n.x, n.y, n.radius * 5.2, 0, Math.PI * 2);
                    ctx.fill();
                }

                ctx.fillStyle = `rgba(220, 231, 252, ${(0.55 * pulse).toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        function tick(now) {
            drawFrame(now * 0.001);
            if (!reduceMotion) {
                rafId = window.requestAnimationFrame(tick);
            }
        }

        function handleMotionChange(e) {
            reduceMotion = e.matches;
            window.cancelAnimationFrame(rafId);
            if (reduceMotion) {
                drawFrame(0);
            } else {
                rafId = window.requestAnimationFrame(tick);
            }
        }

        function handlePointerMove(e) {
            const rect = container.getBoundingClientRect();
            pointerRef.current = {
                x: e.clientX - rect.left,
                y: e.clientY - rect.top,
                active: true,
            };
        }

        function handlePointerLeave() {
            pointerRef.current.active = false;
        }

        resize();
        if (reduceMotion) {
            drawFrame(0);
        } else {
            rafId = window.requestAnimationFrame(tick);
        }

        const ro = new ResizeObserver(() => {
            resize();
            if (reduceMotion) drawFrame(0);
        });
        ro.observe(container);

        const parentSection = container.parentElement;
        parentSection?.addEventListener("pointermove", handlePointerMove);
        parentSection?.addEventListener("pointerleave", handlePointerLeave);
        motionQuery.addEventListener("change", handleMotionChange);

        return () => {
            window.cancelAnimationFrame(rafId);
            ro.disconnect();
            parentSection?.removeEventListener("pointermove", handlePointerMove);
            parentSection?.removeEventListener("pointerleave", handlePointerLeave);
            motionQuery.removeEventListener("change", handleMotionChange);
        };
    }, []);

    return (
        <div
            ref={containerRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
        >
            {/* Subtle architectural grid lines */}
            <div
                className="absolute inset-0 opacity-[0.07]"
                style={{
                    backgroundImage:
                        "linear-gradient(to right, rgba(255,255,255,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.45) 1px, transparent 1px)",
                    backgroundSize: "48px 48px",
                    maskImage: "radial-gradient(ellipse at center, black 45%, transparent 90%)",
                    WebkitMaskImage: "radial-gradient(ellipse at center, black 45%, transparent 90%)",
                }}
            />

            {/* Slow ambient radial glows */}
            <div
                className="cta-glow-a absolute -left-24 -top-24 h-80 w-80 rounded-full blur-3xl"
                style={{
                    background:
                        "radial-gradient(circle, rgba(96, 145, 240, 0.35) 0%, rgba(2, 34, 112, 0) 70%)",
                }}
            />
            <div
                className="cta-glow-b absolute -bottom-24 -right-24 h-88 w-88 rounded-full blur-3xl"
                style={{
                    background:
                        "radial-gradient(circle, rgba(168, 189, 233, 0.28) 0%, rgba(2, 34, 112, 0) 72%)",
                }}
            />

            {/* Connected network nodes & particles */}
            <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

            {/* Subtle center contrast veil so white CTA typography stays sharp */}
            <div
                className="absolute inset-0"
                style={{
                    background:
                        "radial-gradient(ellipse at center, rgba(1, 19, 66, 0.45) 0%, rgba(1, 19, 66, 0.1) 60%, transparent 100%)",
                }}
            />
        </div>
    );
}
