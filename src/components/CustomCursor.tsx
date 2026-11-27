import React, { useEffect, useState, useRef } from 'react';

export const CustomCursor: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [isTouch, setIsTouch] = useState(false);

  const cursorRef = useRef<HTMLDivElement>(null);
  const followerRef = useRef<HTMLDivElement>(null);

  const posRef = useRef({ x: -100, y: -100 });
  const followerPosRef = useRef({ x: -100, y: -100 });

  useEffect(() => {
    // Don't show custom cursor on touch devices
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
      setIsTouch(true);
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      posRef.current = { x: e.clientX, y: e.clientY };
      if (!visible) setVisible(true);
    };

    const handleMouseLeave = () => setVisible(false);
    const handleMouseEnter = () => setVisible(true);

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const isInteractive =
        target.closest('button') ||
        target.closest('a') ||
        target.closest('input') ||
        target.closest('textarea') ||
        target.closest('canvas') ||
        target.getAttribute('role') === 'button';
      setHovered(Boolean(isInteractive));
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);
    document.addEventListener('mouseover', handleMouseOver, { passive: true });

    // Smooth lerp loop for the outer trailing ring
    let animId: number;
    const lerp = (a: number, b: number, n: number) => a + (b - a) * n;

    const loop = () => {
      followerPosRef.current.x = lerp(followerPosRef.current.x, posRef.current.x, 0.2);
      followerPosRef.current.y = lerp(followerPosRef.current.y, posRef.current.y, 0.2);

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${posRef.current.x}px, ${posRef.current.y}px, 0) translate(-50%, -50%)`;
      }
      if (followerRef.current) {
        followerRef.current.style.transform = `translate3d(${followerPosRef.current.x}px, ${followerPosRef.current.y}px, 0) translate(-50%, -50%)`;
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      document.removeEventListener('mouseover', handleMouseOver);
      cancelAnimationFrame(animId);
    };
  }, [visible]);

  if (isTouch) return null;

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-[9999] transition-opacity duration-300 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Outer fluid trailing ring */}
      <div
        ref={followerRef}
        className={`absolute top-0 left-0 rounded-full border border-[#C5A77D]/60 pointer-events-none transition-[width,height,border-color,background-color] duration-200 ease-out ${
          hovered
            ? 'w-10 h-10 bg-[#C5A77D]/15 border-[#C5A77D]'
            : 'w-7 h-7 bg-transparent border-[#C5A77D]/40'
        }`}
      />

      {/* Central crisp champagne gold dot */}
      <div
        ref={cursorRef}
        className={`absolute top-0 left-0 rounded-full bg-[#C5A77D] pointer-events-none transition-[width,height] duration-150 ${
          hovered ? 'w-1.5 h-1.5' : 'w-2 h-2'
        }`}
      />
    </div>
  );
};
