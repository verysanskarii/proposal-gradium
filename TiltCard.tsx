import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";

type TiltCardProps = {
  className?: string;
  children: ReactNode;
};

const MAX_DEG = 8;
const EASE = 0.15;

export function TiltCard({ className = "", children }: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const currentRef = useRef({ rx: 0, ry: 0, scale: 1, sheenOpacity: 0 });
  const targetRef = useRef({ rx: 0, ry: 0, scale: 1, sheenOpacity: 0 });

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (prefersReducedMotion || !canHover) return;

    const render = () => {
      const current = currentRef.current;
      const target = targetRef.current;

      current.rx += (target.rx - current.rx) * EASE;
      current.ry += (target.ry - current.ry) * EASE;
      current.scale += (target.scale - current.scale) * EASE;
      current.sheenOpacity += (target.sheenOpacity - current.sheenOpacity) * EASE;

      const rotateX = -current.ry * MAX_DEG;
      const rotateY = current.rx * MAX_DEG;
      const sheenX = 50 + current.rx * 38;
      const sheenY = 50 + current.ry * 38;

      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${current.scale})`;
      card.style.setProperty("--tilt-sheen-x", `${sheenX}%`);
      card.style.setProperty("--tilt-sheen-y", `${sheenY}%`);
      card.style.setProperty("--tilt-sheen-opacity", String(current.sheenOpacity));

      const keepAnimating =
        Math.abs(target.rx - current.rx) > 0.001 ||
        Math.abs(target.ry - current.ry) > 0.001 ||
        Math.abs(target.scale - current.scale) > 0.001 ||
        Math.abs(target.sheenOpacity - current.sheenOpacity) > 0.001;

      rafRef.current = keepAnimating ? requestAnimationFrame(render) : null;
    };

    const start = () => {
      if (rafRef.current == null) rafRef.current = requestAnimationFrame(render);
    };

    const handleMove = (event: MouseEvent) => {
      const rect = card.getBoundingClientRect();
      const rx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      const ry = ((event.clientY - rect.top) / rect.height - 0.5) * 2;

      targetRef.current = {
        rx: Math.max(-1, Math.min(1, rx)),
        ry: Math.max(-1, Math.min(1, ry)),
        scale: 1.02,
        sheenOpacity: 0.25,
      };
      start();
    };

    const handleLeave = () => {
      targetRef.current = { rx: 0, ry: 0, scale: 1, sheenOpacity: 0 };
      start();
    };

    card.addEventListener("mousemove", handleMove);
    card.addEventListener("mouseenter", handleMove);
    card.addEventListener("mouseleave", handleLeave);

    return () => {
      card.removeEventListener("mousemove", handleMove);
      card.removeEventListener("mouseenter", handleMove);
      card.removeEventListener("mouseleave", handleLeave);
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div
      ref={cardRef}
      className={[
        "relative transform-gpu overflow-hidden transition-shadow duration-300 ease-out motion-reduce:transform-none motion-reduce:transition-none",
        "hover:shadow-2xl",
        "after:pointer-events-none after:absolute after:inset-0 after:opacity-[var(--tilt-sheen-opacity,0)] after:mix-blend-overlay after:transition-opacity after:duration-300",
        "after:bg-[radial-gradient(circle_at_var(--tilt-sheen-x,50%)_var(--tilt-sheen-y,50%),rgba(255,255,255,0.85),transparent_42%)]",
        className,
      ].join(" ")}
      style={
        {
          "--tilt-sheen-x": "50%",
          "--tilt-sheen-y": "50%",
          "--tilt-sheen-opacity": "0",
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}
