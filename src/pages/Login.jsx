import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { User } from "@/api/entities";

export default function Login() {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const particlesRef = useRef([]);
  const mouseRef = useRef({ x: -1000, y: -1000 });
  const clicksRef = useRef([]);
  const navigate = useNavigate();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // Initialize particles
    const PARTICLE_COUNT = 180;
    particlesRef.current = Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6,
      radius: Math.random() * 2.5 + 0.5,
      hue: Math.random() * 60 + 200, // blue-purple range
      opacity: Math.random() * 0.7 + 0.3,
      pulse: Math.random() * Math.PI * 2,
    }));

    const handleMouseMove = (e) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };

    const handleClick = (e) => {
      // Spawn burst of particles on click
      const burst = Array.from({ length: 30 }, () => ({
        x: e.clientX,
        y: e.clientY,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8,
        radius: Math.random() * 4 + 1,
        hue: Math.random() * 60 + 280,
        opacity: 1,
        life: 1,
        decay: Math.random() * 0.03 + 0.015,
        pulse: 0,
        burst: true,
      }));
      clicksRef.current.push(...burst);

      // Ripple effect
      clicksRef.current.push({
        type: "ripple",
        x: e.clientX,
        y: e.clientY,
        radius: 0,
        maxRadius: 120,
        opacity: 1,
        hue: 260,
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("click", handleClick);

    let time = 0;
    const draw = () => {
      time += 0.01;
      ctx.fillStyle = "rgba(6, 8, 20, 0.18)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const mouse = mouseRef.current;
      const particles = particlesRef.current;

      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            ctx.beginPath();
            ctx.strokeStyle = `hsla(${(p.hue + q.hue) / 2}, 80%, 65%, ${0.15 * (1 - dist / 100)})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
      }

      // Update and draw particles
      for (const p of particles) {
        // Mouse repulsion/attraction
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) {
          const force = (150 - dist) / 150;
          p.vx -= (dx / dist) * force * 0.08;
          p.vy -= (dy / dist) * force * 0.08;
        }

        p.vx *= 0.99;
        p.vy *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.pulse += 0.02;

        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        const pulseRadius = p.radius + Math.sin(p.pulse) * 0.8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, pulseRadius, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 85%, 70%, ${p.opacity})`;
        ctx.fill();

        // Glow
        const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, pulseRadius * 6);
        glow.addColorStop(0, `hsla(${p.hue}, 90%, 70%, 0.15)`);
        glow.addColorStop(1, "transparent");
        ctx.beginPath();
        ctx.arc(p.x, p.y, pulseRadius * 6, 0, Math.PI * 2);
        ctx.fillStyle = glow;
        ctx.fill();
      }

      // Click effects
      clicksRef.current = clicksRef.current.filter((e) => {
        if (e.type === "ripple") {
          e.radius += 4;
          e.opacity -= 0.025;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
          ctx.strokeStyle = `hsla(${e.hue}, 80%, 70%, ${e.opacity})`;
          ctx.lineWidth = 2;
          ctx.stroke();
          return e.radius < e.maxRadius && e.opacity > 0;
        } else if (e.burst) {
          e.x += e.vx;
          e.y += e.vy;
          e.life -= e.decay;
          e.vx *= 0.96;
          e.vy *= 0.96;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.radius * e.life, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${e.hue}, 90%, 70%, ${e.life})`;
          ctx.fill();
          return e.life > 0;
        }
        return false;
      });

      animRef.current = requestAnimationFrame(draw);
    };

    // Dark initial fill
    ctx.fillStyle = "rgb(6, 8, 20)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    draw();

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("click", handleClick);
    };
  }, []);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#060814]">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Ambient gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-br from-violet-950/30 via-transparent to-blue-950/30 pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-violet-600/10 blur-[120px] pointer-events-none" />

      {/* Login Card */}
      <div className="absolute inset-0 flex items-center justify-center z-10">
        <div className="w-full max-w-md mx-4">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-blue-600 shadow-2xl shadow-violet-500/40 mb-4">
              <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h1 className="text-4xl font-bold text-white tracking-tight">
              Nexus<span className="text-violet-400">AI</span>
            </h1>
            <p className="text-slate-400 mt-2 text-sm">Your intelligent workspace. Powered by you.</p>
          </div>

          {/* Card */}
          <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 shadow-2xl shadow-black/50">
            <User.LoginForm
              onSuccess={() => navigate("/dashboard")}
              className="space-y-4"
            />
          </div>

          <p className="text-center text-slate-600 text-xs mt-6">
            Move your mouse or click anywhere — something happens ✨
          </p>
        </div>
      </div>
    </div>
  );
}
