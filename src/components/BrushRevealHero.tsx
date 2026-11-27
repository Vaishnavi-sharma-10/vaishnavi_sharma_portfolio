import React, { useRef, useEffect, useState, useCallback } from 'react';
import { ArrowDown, Sparkles, RefreshCw } from 'lucide-react';
import { gsap } from 'gsap';

interface Stamp {
  x: number;
  y: number;
  radius: number;
  angle: number;
  irregularities: number[];
  birth: number;
  maxAge: number;
}

interface BrushRevealHeroProps {
  onOpenResume: () => void;
}

// Proportional cover drawing to eliminate distortion and guarantee center alignment
function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number
) {
  const imgRatio = img.width / img.height;
  const canvasRatio = w / h;
  let sWidth = img.width;
  let sHeight = img.height;
  let sx = 0;
  let sy = 0;

  if (imgRatio > canvasRatio) {
    // Image is wider than canvas: crop sides
    sWidth = img.height * canvasRatio;
    sx = (img.width - sWidth) / 2;
  } else {
    // Image is taller than canvas: crop top/bottom
    sHeight = img.width / canvasRatio;
    sy = (img.height - sHeight) / 2;
  }

  ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, w, h);
}

export const BrushRevealHero: React.FC<BrushRevealHeroProps> = ({ onOpenResume }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroTextRef = useRef<HTMLDivElement>(null);
  const portraitCardRef = useRef<HTMLDivElement>(null);

  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [activeMode, setActiveMode] = useState<'brush' | 'front' | 'mlEngineer'>('brush');

  // Offscreen canvases
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const revealBufferCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Cached image elements
  const frontImgRef = useRef<HTMLImageElement | null>(null);
  const mlEngineerImgRef = useRef<HTMLImageElement | null>(null);

  // Brush state
  const stampsRef = useRef<Stamp[]>([]);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const lastInteractionRef = useRef<number>(Date.now());
  const wanderStepRef = useRef<number>(0);
  const animFrameIdRef = useRef<number>(0);

  // Parallax tilt values
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  // Detect touch
  useEffect(() => {
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    setIsTouchDevice(isTouch);
  }, []);

  // Preload images: original vaishnavi-front.png and transformed vaishnavi-ml-engineer.png
  useEffect(() => {
    let mounted = true;
    const front = new Image();
    const mlEngineer = new Image();

    front.src = '/assets/vaishnavi-front.png';
    mlEngineer.src = '/assets/vaishnavi-ml-engineer.png';

    let loadedCount = 0;
    const checkComplete = () => {
      loadedCount++;
      if (loadedCount === 2 && mounted) {
        frontImgRef.current = front;
        mlEngineerImgRef.current = mlEngineer;
        setImagesLoaded(true);
      }
    };

    front.onload = checkComplete;
    mlEngineer.onload = checkComplete;

    front.onerror = () => {
      console.error('Failed to load front portrait');
      if (mounted) setLoadError('Unable to load original portrait');
    };
    mlEngineer.onerror = () => {
      console.error('Failed to load ML Engineer portrait');
      if (mounted) setLoadError('Unable to load ML Engineer portrait');
    };

    return () => {
      mounted = false;
    };
  }, []);

  // GSAP Entrance Animations
  useEffect(() => {
    if (!imagesLoaded) return;

    const ctx = gsap.context(() => {
      // 1. Text elements entrance
      gsap.fromTo(
        '.hero-animate-item',
        { y: 35, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.1,
          stagger: 0.12,
          ease: 'power3.out',
        }
      );

      // 2. Portrait card entrance with clip-path wipe
      if (portraitCardRef.current) {
        gsap.fromTo(
          portraitCardRef.current,
          {
            scale: 0.94,
            opacity: 0,
            clipPath: 'polygon(0% 15%, 100% 0%, 100% 85%, 0% 100%)',
          },
          {
            scale: 1,
            opacity: 1,
            clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
            duration: 1.4,
            delay: 0.2,
            ease: 'expo.out',
          }
        );
      }

      // 3. Marquee subtle breathing animation
      gsap.fromTo(
        '.hero-marquee-wrapper',
        { opacity: 0 },
        { opacity: 0.22, duration: 1.8, delay: 0.4, ease: 'power2.out' }
      );
    });

    return () => ctx.revert();
  }, [imagesLoaded]);

  // Create an organic multi-point brush stamp
  const createStamp = useCallback((x: number, y: number): Stamp => {
    const pointCount = 14;
    const irregularities: number[] = [];
    for (let i = 0; i < pointCount; i++) {
      irregularities.push(0.82 + Math.random() * 0.36);
    }

    const baseRadius = isTouchDevice ? 50 : 64;
    return {
      x,
      y,
      radius: baseRadius * (0.9 + Math.random() * 0.2),
      angle: Math.random() * Math.PI * 2,
      irregularities,
      birth: performance.now(),
      maxAge: 1100, // 1100ms fade as requested
    };
  }, [isTouchDevice]);

  // Add brush strokes with linear interpolation
  const addBrushStrokes = useCallback(
    (targetX: number, targetY: number) => {
      lastInteractionRef.current = Date.now();
      const stamps = stampsRef.current;

      if (!lastPosRef.current) {
        stamps.push(createStamp(targetX, targetY));
        lastPosRef.current = { x: targetX, y: targetY };
        return;
      }

      const dx = targetX - lastPosRef.current.x;
      const dy = targetY - lastPosRef.current.y;
      const dist = Math.hypot(dx, dy);

      const stepSize = isTouchDevice ? 10 : 7;
      if (dist > stepSize) {
        const steps = Math.min(Math.floor(dist / stepSize), 30);
        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          const interpX = lastPosRef.current.x + dx * t;
          const interpY = lastPosRef.current.y + dy * t;
          stamps.push(createStamp(interpX, interpY));
        }
      } else {
        stamps.push(createStamp(targetX, targetY));
      }

      lastPosRef.current = { x: targetX, y: targetY };

      if (stamps.length > 250) {
        stamps.splice(0, stamps.length - 250);
      }
    },
    [createStamp, isTouchDevice]
  );

  // Pointer movement & 3D tilt calculation
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canvasRef.current || !portraitCardRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Interactive 3D tilt
    const cardRect = portraitCardRef.current.getBoundingClientRect();
    const cardCenterX = cardRect.left + cardRect.width / 2;
    const cardCenterY = cardRect.top + cardRect.height / 2;
    const normX = (e.clientX - cardCenterX) / (cardRect.width / 2);
    const normY = (e.clientY - cardCenterY) / (cardRect.height / 2);

    setTilt({
      rx: Math.max(-8, Math.min(8, -normY * 8)),
      ry: Math.max(-8, Math.min(8, normX * 8)),
    });

    if (activeMode === 'brush' && x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
      addBrushStrokes(x, y);
    }
  };

  const handlePointerLeave = () => {
    lastPosRef.current = null;
    setTilt({ rx: 0, ry: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (activeMode === 'brush' && x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
      lastPosRef.current = null;
      addBrushStrokes(x, y);
    }
  };

  // Main canvas render loop
  useEffect(() => {
    if (!imagesLoaded || !canvasRef.current || !frontImgRef.current || !mlEngineerImgRef.current) {
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!maskCanvasRef.current) {
      maskCanvasRef.current = document.createElement('canvas');
    }
    if (!revealBufferCanvasRef.current) {
      revealBufferCanvasRef.current = document.createElement('canvas');
    }

    const maskCanvas = maskCanvasRef.current;
    const maskCtx = maskCanvas.getContext('2d');
    const revealBufferCanvas = revealBufferCanvasRef.current;
    const revealBufferCtx = revealBufferCanvas.getContext('2d');

    if (!maskCtx || !revealBufferCtx) return;

    let dpr = window.devicePixelRatio || 1;

    const resize = () => {
      dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const displayWidth = Math.round(rect.width);
      const displayHeight = Math.round(rect.height);

      if (canvas.width !== displayWidth * dpr || canvas.height !== displayHeight * dpr) {
        canvas.width = displayWidth * dpr;
        canvas.height = displayHeight * dpr;

        maskCanvas.width = displayWidth * dpr;
        maskCanvas.height = displayHeight * dpr;

        revealBufferCanvas.width = displayWidth * dpr;
        revealBufferCanvas.height = displayHeight * dpr;
      }
    };

    resize();
    window.addEventListener('resize', resize);

    const frontImg = frontImgRef.current;
    const mlEngineerImg = mlEngineerImgRef.current;

    const render = (time: number) => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      if (w <= 0 || h <= 0) {
        animFrameIdRef.current = requestAnimationFrame(render);
        return;
      }

      // Auto-wander after 2.5s of inactivity
      const idleTime = Date.now() - lastInteractionRef.current;
      if (idleTime > 2500 && activeMode === 'brush') {
        wanderStepRef.current += 0.038;
        const centerX = w * 0.52;
        const centerY = h * 0.38;
        const wanderX = centerX + Math.sin(wanderStepRef.current) * (w * 0.22);
        const wanderY = centerY + Math.sin(wanderStepRef.current * 2) * (h * 0.12);
        addBrushStrokes(wanderX, wanderY);
      }

      // Update and filter stamps
      const stamps = stampsRef.current;
      for (let i = stamps.length - 1; i >= 0; i--) {
        if (time - stamps[i].birth >= stamps[i].maxAge) {
          stamps.splice(i, 1);
        }
      }

      // 1. Render Mask Canvas
      maskCtx.save();
      maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
      maskCtx.scale(dpr, dpr);

      if (activeMode === 'mlEngineer') {
        maskCtx.fillStyle = '#FFFFFF';
        maskCtx.fillRect(0, 0, w, h);
      } else if (activeMode === 'brush') {
        for (const stamp of stamps) {
          const age = time - stamp.birth;
          const progress = Math.min(1, Math.max(0, age / stamp.maxAge));
          const scale = 1 - 0.32 * progress;
          const alpha = Math.max(0, 1 - Math.pow(progress, 1.6));
          const r = stamp.radius * scale;

          if (r <= 0 || alpha <= 0) continue;

          maskCtx.save();
          maskCtx.translate(stamp.x, stamp.y);
          maskCtx.rotate(stamp.angle);

          const grad = maskCtx.createRadialGradient(0, 0, r * 0.2, 0, 0, r);
          grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
          grad.addColorStop(0.75, `rgba(255, 255, 255, ${alpha * 0.85})`);
          grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

          maskCtx.fillStyle = grad;
          maskCtx.beginPath();
          const points = stamp.irregularities;
          const count = points.length;

          for (let p = 0; p < count; p++) {
            const theta = (p / count) * Math.PI * 2;
            const jitterR = r * points[p];
            const px = Math.cos(theta) * jitterR;
            const py = Math.sin(theta) * jitterR;
            if (p === 0) maskCtx.moveTo(px, py);
            else maskCtx.lineTo(px, py);
          }
          maskCtx.closePath();
          maskCtx.fill();
          maskCtx.restore();
        }
      }
      maskCtx.restore();

      // 2. Render Reveal Buffer (ML Engineer image with cover alignment)
      revealBufferCtx.clearRect(0, 0, revealBufferCanvas.width, revealBufferCanvas.height);
      drawCoverImage(revealBufferCtx, mlEngineerImg, revealBufferCanvas.width, revealBufferCanvas.height);
      revealBufferCtx.globalCompositeOperation = 'destination-in';
      revealBufferCtx.drawImage(maskCanvas, 0, 0);
      revealBufferCtx.globalCompositeOperation = 'source-over';

      // 3. Render Main Display Canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (activeMode === 'mlEngineer') {
        drawCoverImage(ctx, mlEngineerImg, canvas.width, canvas.height);
      } else if (activeMode === 'front') {
        drawCoverImage(ctx, frontImg, canvas.width, canvas.height);
      } else {
        // Draw original portrait
        drawCoverImage(ctx, frontImg, canvas.width, canvas.height);

        // Cut out mask region so front portrait NEVER bleeds through
        ctx.globalCompositeOperation = 'destination-out';
        ctx.drawImage(maskCanvas, 0, 0);

        // Composite in the revealed ML Engineer portrait
        ctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(revealBufferCanvas, 0, 0);
      }

      animFrameIdRef.current = requestAnimationFrame(render);
    };

    animFrameIdRef.current = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animFrameIdRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [imagesLoaded, activeMode, addBrushStrokes]);

  return (
    <section className="relative min-h-screen w-full bg-[#101010] flex flex-col justify-between overflow-hidden pt-28 pb-12 select-none">
      {/* Subtle cinematic ambient lights */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-[#C5A77D]/7 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute -top-32 left-1/4 w-[500px] h-[500px] bg-purple-900/12 rounded-full blur-[160px] pointer-events-none" />

      {/* Two oversized moving text marquees behind the portrait */}
      <div className="hero-marquee-wrapper absolute inset-0 flex flex-col justify-center pointer-events-none overflow-hidden z-0 space-y-10 select-none">
        {/* ROW ONE: Moves to the left */}
        <div className="animate-marquee-left whitespace-nowrap">
          <span className="text-6xl md:text-8xl lg:text-9xl font-serif font-black tracking-widest text-[#F4F0E9] pr-12">
            COMPUTER SCIENCE · DESIGN · TECHNOLOGY ·&nbsp;
          </span>
          <span className="text-6xl md:text-8xl lg:text-9xl font-serif font-black tracking-widest text-[#F4F0E9] pr-12">
            COMPUTER SCIENCE · DESIGN · TECHNOLOGY ·&nbsp;
          </span>
        </div>

        {/* ROW TWO: Moves to the right */}
        <div className="animate-marquee-right whitespace-nowrap">
          <span className="text-6xl md:text-8xl lg:text-9xl font-serif font-black tracking-widest text-[#C5A77D] pr-12">
            BUILDING IDEAS INTO REALITY · AI · RESEARCH ·&nbsp;
          </span>
          <span className="text-6xl md:text-8xl lg:text-9xl font-serif font-black tracking-widest text-[#C5A77D] pr-12">
            BUILDING IDEAS INTO REALITY · AI · RESEARCH ·&nbsp;
          </span>
        </div>
      </div>

      {/* Central Portrait & Foreground Content Container */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-6 md:px-10 flex-1 flex flex-col lg:flex-row items-center justify-between gap-12 my-auto">
        {/* Left: Confident Editorial Typography */}
        <div ref={heroTextRef} className="w-full lg:w-1/2 flex flex-col items-start text-left z-20">
          <div className="hero-animate-item inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.25em] text-[#C5A77D] mb-4">
            <span>Portfolio</span>
            <span aria-hidden="true">·</span>
            <span>Est. 2024</span>
            <span aria-hidden="true">·</span>
            <span>MITS Gwalior</span>
          </div>

          <h1 className="hero-animate-item text-4xl sm:text-6xl lg:text-7xl font-serif font-bold tracking-tight text-[#F4F0E9] leading-[1.08] mb-6 text-balance">
            VAISHNAVI <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F4F0E9] via-[#C5A77D] to-[#F4F0E9]">
              SHARMA
            </span>
          </h1>

          <p className="hero-animate-item text-lg sm:text-xl font-medium tracking-wide text-[#BFC3C8] mb-4">
            Computer Science &amp; Design Undergraduate
          </p>

          <p className="hero-animate-item text-base text-[#A7A199] max-w-lg leading-relaxed mb-8">
            &ldquo;Exploring the intersection of technology, intelligence and design.&rdquo; Focused on real-time computer vision, human pose estimation, and interactive digital systems.
          </p>

          {/* Action Buttons with magnetic scale feel */}
          <div className="hero-animate-item flex flex-wrap items-center gap-4 mb-8">
            <a
              href="#projects"
              className="px-6 py-3.5 text-xs font-semibold tracking-wider text-[#101010] bg-[#F4F0E9] hover:bg-[#C5A77D] transition-all rounded-md cursor-pointer whitespace-nowrap shadow-lg active:scale-95 hover:shadow-[#C5A77D]/20 hover:-translate-y-0.5 duration-200"
            >
              EXPLORE MY WORK
            </a>
            <button
              onClick={onOpenResume}
              className="px-6 py-3.5 text-xs font-semibold tracking-wider text-[#F4F0E9] border border-white/20 hover:border-[#C5A77D] hover:text-[#C5A77D] transition-all rounded-md cursor-pointer whitespace-nowrap active:scale-95 flex items-center gap-2 hover:-translate-y-0.5 duration-200"
            >
              <span>DOWNLOAD RESUME</span>
              <span className="text-xs">↗</span>
            </button>
          </div>

          {/* Interactive State Mode Switcher */}
          <div className="hero-animate-item flex items-center gap-2 p-1 bg-[#191919] border border-white/10 rounded-lg text-xs font-medium text-[#A7A199]">
            <span className="px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider text-[#777]">View:</span>
            <button
              onClick={() => setActiveMode('brush')}
              className={`px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                activeMode === 'brush'
                  ? 'bg-[#222222] text-[#C5A77D] shadow-sm font-semibold'
                  : 'hover:text-[#F4F0E9]'
              }`}
            >
              Interactive Brush
            </button>
            <button
              onClick={() => setActiveMode('front')}
              className={`px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                activeMode === 'front'
                  ? 'bg-[#222222] text-[#C5A77D] shadow-sm font-semibold'
                  : 'hover:text-[#F4F0E9]'
              }`}
            >
              Original
            </button>
            <button
              onClick={() => setActiveMode('mlEngineer')}
              className={`px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                activeMode === 'mlEngineer'
                  ? 'bg-[#222222] text-[#C5A77D] shadow-sm font-semibold'
                  : 'hover:text-[#F4F0E9]'
              }`}
            >
              ML Engineer
            </button>
          </div>
        </div>

        {/* Right: Signature Canvas Interactive Portrait with 3D Tilt */}
        <div className="w-full lg:w-1/2 flex flex-col items-center justify-center relative perspective-[1000px]">
          <div
            ref={portraitCardRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            onPointerDown={handlePointerDown}
            className="relative w-full max-w-[420px] aspect-[3/4] rounded-2xl overflow-hidden border border-white/15 shadow-2xl shadow-black/80 bg-[#191919] cursor-none touch-none transition-transform duration-200 ease-out hover:border-[#C5A77D]/50"
            style={{
              touchAction: 'none',
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Loading / Error placeholder */}
            {!imagesLoaded && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#191919] p-6 text-center">
                {loadError ? (
                  <div className="text-red-400 text-sm">{loadError}</div>
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-2 border-[#C5A77D] border-t-transparent rounded-full animate-spin" />
                    <span className="text-xs font-mono uppercase tracking-widest text-[#A7A199]">
                      Loading Portrait Assets...
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* High-DPI Canvas for Brush Reveal */}
            <canvas ref={canvasRef} className="w-full h-full object-cover block" />

            {/* Subtle luxury edge vignette */}
            <div className="absolute inset-0 pointer-events-none ring-1 ring-inset ring-white/10 rounded-2xl shadow-[inset_0_0_40px_rgba(0,0,0,0.6)]" />

            {/* Active Reveal Badge Indicator */}
            <div className="absolute top-4 right-4 pointer-events-none z-20">
              <span className="text-[10px] font-mono tracking-widest uppercase px-2.5 py-1 rounded bg-black/70 backdrop-blur-md text-[#C5A77D] border border-white/10">
                {activeMode === 'mlEngineer'
                  ? 'ML Engineer'
                  : activeMode === 'front'
                  ? 'Original Portrait'
                  : 'Interactive Brush Reveal'}
              </span>
            </div>
          </div>

          {/* Interaction Instruction Banner */}
          <div className="mt-5 flex items-center gap-2.5 text-xs font-mono tracking-wider text-[#A7A199] uppercase">
            <span className="inline-block w-2 h-2 rounded-full bg-[#C5A77D] animate-ping" />
            <span>
              {isTouchDevice ? 'DRAG TO TRANSFORM' : 'MOVE YOUR CURSOR TO TRANSFORM'}
            </span>
          </div>
        </div>
      </div>

      {/* Subtle Scroll Down Prompt with animated bounce */}
      <div className="relative z-10 w-full flex justify-center items-center pt-8">
        <a
          href="#about"
          className="group flex flex-col items-center gap-2 text-[#A7A199] hover:text-[#C5A77D] transition-colors"
          aria-label="Scroll to About section"
        >
          <span className="text-[11px] font-mono tracking-widest uppercase">Explore Story</span>
          <ArrowDown className="w-4 h-4 transition-transform group-hover:translate-y-1.5 duration-300" />
        </a>
      </div>
    </section>
  );
};
