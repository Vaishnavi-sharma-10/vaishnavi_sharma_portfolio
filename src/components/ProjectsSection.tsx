import React, { useState, useRef, useEffect } from 'react';
import { Activity, Play, Code2, ExternalLink, Github, Layers, Eye, Compass, Cpu, ChevronRight } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

type ActivityType = 'sitting' | 'standing' | 'walking' | 'running';

// Accurate MediaPipe landmarks for simulation
const POSE_PRESETS: Record<
  ActivityType,
  {
    name: string;
    description: string;
    angles: { hip: number; knee: number; trunk: number };
    velocity: string;
    confidence: string;
    landmarks: {
      nose: [number, number];
      leftShoulder: [number, number];
      rightShoulder: [number, number];
      leftElbow: [number, number];
      rightElbow: [number, number];
      leftWrist: [number, number];
      rightWrist: [number, number];
      leftHip: [number, number];
      rightHip: [number, number];
      leftKnee: [number, number];
      rightKnee: [number, number];
      leftAnkle: [number, number];
      rightAnkle: [number, number];
    };
  }
> = {
  sitting: {
    name: 'Sitting',
    description: 'Acute hip and knee flexion with stable trunk alignment and zero lower limb velocity.',
    angles: { hip: 88, knee: 92, trunk: 8 },
    velocity: '0.04 m/s (Static)',
    confidence: '98.4%',
    landmarks: {
      nose: [50, 20],
      leftShoulder: [44, 30],
      rightShoulder: [56, 30],
      leftElbow: [40, 44],
      rightElbow: [60, 44],
      leftWrist: [45, 54],
      rightWrist: [58, 54],
      leftHip: [46, 58],
      rightHip: [54, 58],
      leftKnee: [38, 72],
      rightKnee: [62, 72],
      leftAnkle: [38, 90],
      rightAnkle: [62, 90],
    },
  },
  standing: {
    name: 'Standing',
    description: 'Full vertical extension across hip, knee, and ankle vectors with balanced center of mass.',
    angles: { hip: 176, knee: 178, trunk: 2 },
    velocity: '0.08 m/s (Nominal)',
    confidence: '99.1%',
    landmarks: {
      nose: [50, 14],
      leftShoulder: [44, 25],
      rightShoulder: [56, 25],
      leftElbow: [42, 38],
      rightElbow: [58, 38],
      leftWrist: [42, 50],
      rightWrist: [58, 50],
      leftHip: [46, 52],
      rightHip: [54, 52],
      leftKnee: [46, 72],
      rightKnee: [54, 72],
      leftAnkle: [46, 92],
      rightAnkle: [54, 92],
    },
  },
  walking: {
    name: 'Walking',
    description: 'Cyclic asymmetric stride with alternating leg swing and counterbalancing arm pendulum.',
    angles: { hip: 142, knee: 135, trunk: 12 },
    velocity: '1.24 m/s (Moderate)',
    confidence: '97.2%',
    landmarks: {
      nose: [52, 16],
      leftShoulder: [46, 27],
      rightShoulder: [58, 26],
      leftElbow: [42, 38],
      rightElbow: [62, 36],
      leftWrist: [38, 48],
      rightWrist: [66, 44],
      leftHip: [48, 53],
      rightHip: [55, 52],
      leftKnee: [42, 70],
      rightKnee: [60, 72],
      leftAnkle: [36, 88],
      rightAnkle: [66, 90],
    },
  },
  running: {
    name: 'Running',
    description: 'High forward trunk inclination, aggressive knee drive, and pronounced aerial phase.',
    angles: { hip: 115, knee: 98, trunk: 22 },
    velocity: '3.65 m/s (Dynamic)',
    confidence: '96.5%',
    landmarks: {
      nose: [56, 18],
      leftShoulder: [48, 29],
      rightShoulder: [62, 28],
      leftElbow: [40, 36],
      rightElbow: [68, 38],
      leftWrist: [36, 46],
      rightWrist: [72, 48],
      leftHip: [50, 54],
      rightHip: [58, 52],
      leftKnee: [38, 68],
      rightKnee: [70, 66],
      leftAnkle: [32, 82],
      rightAnkle: [76, 84],
    },
  },
};

export const ProjectsSection: React.FC = () => {
  const [activeActivity, setActiveActivity] = useState<ActivityType>('standing');
  const [activeProjectTab, setActiveProjectTab] = useState<'all' | 'posture' | '3d'>('all');

  const sectionRef = useRef<HTMLElement>(null);
  const postureCardRef = useRef<HTMLDivElement>(null);
  const web3DCardRef = useRef<HTMLDivElement>(null);

  // 3D Canvas Playground state
  const canvas3DRef = useRef<HTMLCanvasElement>(null);
  const [rotX, setRotX] = useState(25);
  const [rotY, setRotY] = useState(45);
  const [wireframeOnly, setWireframeOnly] = useState(false);
  const isDraggingRef = useRef(false);
  const lastMousePosRef = useRef({ x: 0, y: 0 });

  // GSAP ScrollTrigger Animations for Project Showcase
  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Posture AI Card entrance
      if (postureCardRef.current) {
        gsap.fromTo(
          postureCardRef.current,
          { y: 60, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: postureCardRef.current,
              start: 'top 80%',
            },
          }
        );
      }

      // 2. Interactive 3D Card entrance
      if (web3DCardRef.current) {
        gsap.fromTo(
          web3DCardRef.current,
          { y: 60, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: web3DCardRef.current,
              start: 'top 80%',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // 3D Canvas Interactive Loop
  useEffect(() => {
    const canvas = canvas3DRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let autoAngle = 0;

    const render = () => {
      if (!isDraggingRef.current) {
        autoAngle += 0.009;
      }

      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      if (canvas.width !== rect.width * dpr || canvas.height !== rect.height * dpr) {
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
      }

      ctx.save();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.scale(dpr, dpr);

      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const size = Math.min(rect.width, rect.height) * 0.28;

      const rawVertices = [
        [-1, -1, -1],
        [1, -1, -1],
        [1, 1, -1],
        [-1, 1, -1],
        [-1, -1, 1],
        [1, -1, 1],
        [1, 1, 1],
        [-1, 1, 1],
      ];

      const edges = [
        [0, 1], [1, 2], [2, 3], [3, 0],
        [4, 5], [5, 6], [6, 7], [7, 4],
        [0, 4], [1, 5], [2, 6], [3, 7],
      ];

      const currentRotY = (rotY * Math.PI) / 180 + autoAngle;
      const currentRotX = (rotX * Math.PI) / 180;

      const cosY = Math.cos(currentRotY);
      const sinY = Math.sin(currentRotY);
      const cosX = Math.cos(currentRotX);
      const sinX = Math.sin(currentRotX);

      const projected = rawVertices.map(([x, y, z]) => {
        const x1 = x * cosY + z * sinY;
        const z1 = -x * sinY + z * cosY;

        const y2 = y * cosX - z1 * sinX;
        const z2 = y * sinX + z1 * cosX;

        const fov = 3.2;
        const pz = z2 + 4.0;
        const px = cx + (x1 / pz) * size * fov;
        const py = cy + (y2 / pz) * size * fov;

        return { x: px, y: py, z: z2 };
      });

      // Spatial grid lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      for (let g = -4; g <= 4; g++) {
        ctx.beginPath();
        ctx.moveTo(cx + g * 30, cy - 120);
        ctx.lineTo(cx + g * 30, cy + 120);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(cx - 120, cy + g * 30);
        ctx.lineTo(cx + 120, cy + g * 30);
        ctx.stroke();
      }

      // Draw Edges
      edges.forEach(([i, j]) => {
        const p1 = projected[i];
        const p2 = projected[j];
        const avgZ = (p1.z + p2.z) / 2;
        const alpha = Math.max(0.2, Math.min(0.9, (avgZ + 1.8) / 3));

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = `rgba(197, 167, 125, ${alpha})`;
        ctx.lineWidth = wireframeOnly ? 1.5 : 2;
        ctx.stroke();
      });

      // Draw Vertex Nodes
      projected.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#F4F0E9';
        ctx.fill();
        ctx.strokeStyle = '#C5A77D';
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => cancelAnimationFrame(animId);
  }, [rotX, rotY, wireframeOnly]);

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDraggingRef.current = true;
    lastMousePosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastMousePosRef.current.x;
    const dy = e.clientY - lastMousePosRef.current.y;
    setRotY((prev) => prev + dx * 0.8);
    setRotX((prev) => Math.max(-80, Math.min(80, prev - dy * 0.8)));
    lastMousePosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleCanvasPointerUp = () => {
    isDraggingRef.current = false;
  };

  const currentPreset = POSE_PRESETS[activeActivity];

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="py-32 bg-[#101010] border-t border-white/10 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16 pb-8 border-b border-white/10">
          <div>
            <div className="text-xs font-mono uppercase tracking-[0.25em] text-[#C5A77D] mb-3">
              02 · Featured Engineering
            </div>
            <h2 className="text-3xl md:text-5xl font-serif font-bold text-[#F4F0E9] tracking-tight">
              PROJECT SHOWCASE.
            </h2>
          </div>
          <p className="text-sm font-mono text-[#A7A199] max-w-sm">
            Core technical implementations in Computer Vision, human pose estimation, and interactive web architecture.
          </p>
        </div>

        {/* Project Selector Controls */}
        <div className="flex items-center gap-2 mb-12">
          <button
            onClick={() => setActiveProjectTab('all')}
            className={`px-4 py-2 text-xs font-mono uppercase tracking-wider rounded-md transition-all cursor-pointer ${
              activeProjectTab === 'all'
                ? 'bg-[#C5A77D] text-[#101010] font-semibold'
                : 'bg-[#191919] text-[#A7A199] hover:text-[#F4F0E9] border border-white/5'
            }`}
          >
            All Works (2)
          </button>
          <button
            onClick={() => setActiveProjectTab('posture')}
            className={`px-4 py-2 text-xs font-mono uppercase tracking-wider rounded-md transition-all cursor-pointer ${
              activeProjectTab === 'posture'
                ? 'bg-[#C5A77D] text-[#101010] font-semibold'
                : 'bg-[#191919] text-[#A7A199] hover:text-[#F4F0E9] border border-white/5'
            }`}
          >
            01. Posture AI
          </button>
          <button
            onClick={() => setActiveProjectTab('3d')}
            className={`px-4 py-2 text-xs font-mono uppercase tracking-wider rounded-md transition-all cursor-pointer ${
              activeProjectTab === '3d'
                ? 'bg-[#C5A77D] text-[#101010] font-semibold'
                : 'bg-[#191919] text-[#A7A199] hover:text-[#F4F0E9] border border-white/5'
            }`}
          >
            02. 3D Web Experiences
          </button>
        </div>

        {/* ========================================================
            PROJECT 01: POSTURE AI
           ======================================================== */}
        {(activeProjectTab === 'all' || activeProjectTab === 'posture') && (
          <div
            ref={postureCardRef}
            className="mb-20 rounded-2xl bg-[#191919] border border-white/10 overflow-hidden shadow-2xl transition-all duration-300 hover:border-[#C5A77D]/30"
          >
            <div className="p-8 md:p-10 border-b border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono text-[#C5A77D] uppercase tracking-wider mb-2">
                  <span>Project 01</span>
                  <span aria-hidden="true">·</span>
                  <span>Computer Vision System</span>
                  <span aria-hidden="true">·</span>
                  <span>Real-Time Ingestion</span>
                </div>
                <h3 className="text-3xl md:text-4xl font-serif font-bold text-[#F4F0E9]">
                  POSTURE AI
                </h3>
                <p className="text-sm font-medium text-[#BFC3C8] mt-1">
                  Real-Time Human Activity Recognition via Landmark Topology
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="https://github.com/Vaishnavi-sharma-10"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 px-4 py-2 text-xs font-mono font-medium rounded-md bg-[#222222] text-[#F4F0E9] border border-white/10 hover:border-[#C5A77D] hover:text-[#C5A77D] transition-colors"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span>GitHub Repository</span>
                  <ExternalLink className="w-3 h-3 text-[#A7A199]" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
              {/* Left Column: Interactive Landmark Simulator */}
              <div className="lg:col-span-7 p-6 md:p-10 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-4 mb-6">
                    <div className="text-xs font-mono uppercase tracking-wider text-[#A7A199]">
                      Activity Recognition Simulator
                    </div>
                    <div className="flex items-center gap-1 p-1 bg-[#101010] border border-white/10 rounded-lg">
                      {(['sitting', 'standing', 'walking', 'running'] as ActivityType[]).map((act) => (
                        <button
                          key={act}
                          onClick={() => setActiveActivity(act)}
                          className={`px-3 py-1 text-xs font-mono uppercase tracking-wider rounded-md transition-all cursor-pointer ${
                            activeActivity === act
                              ? 'bg-[#C5A77D] text-[#101010] font-semibold shadow-sm'
                              : 'text-[#A7A199] hover:text-[#F4F0E9]'
                          }`}
                        >
                          {act}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* SVG Skeleton Simulation Canvas */}
                  <div className="relative w-full aspect-[4/3] rounded-xl bg-[#101010] border border-white/10 overflow-hidden flex items-center justify-center p-4">
                    <div className="absolute top-4 left-4 font-mono text-[11px] text-[#A7A199] space-y-1">
                      <div>MODE: <span className="text-[#F4F0E9] uppercase">{currentPreset.name}</span></div>
                      <div>STATUS: <span className="text-emerald-400">DETECTED (33/33 NODES)</span></div>
                      <div>CONFIDENCE: <span className="text-[#C5A77D]">{currentPreset.confidence}</span></div>
                    </div>

                    <div className="absolute top-4 right-4 font-mono text-[11px] text-[#A7A199] text-right space-y-1">
                      <div>HIP ANGLE: <span className="text-[#F4F0E9]">{currentPreset.angles.hip}°</span></div>
                      <div>KNEE ANGLE: <span className="text-[#F4F0E9]">{currentPreset.angles.knee}°</span></div>
                      <div>TRUNK TILT: <span className="text-[#F4F0E9]">{currentPreset.angles.trunk}°</span></div>
                    </div>

                    <svg
                      className="w-full h-full max-w-[320px] max-h-[340px] transition-all duration-500 ease-out"
                      viewBox="0 0 100 100"
                    >
                      <line x1="10" y1="92" x2="90" y2="92" stroke="#2a2a2a" strokeWidth="0.8" strokeDasharray="2 2" />

                      {/* Torso Connections */}
                      <line
                        x1={currentPreset.landmarks.leftShoulder[0]}
                        y1={currentPreset.landmarks.leftShoulder[1]}
                        x2={currentPreset.landmarks.rightShoulder[0]}
                        y2={currentPreset.landmarks.rightShoulder[1]}
                        stroke="#C5A77D"
                        strokeWidth="1.8"
                      />
                      <line
                        x1={currentPreset.landmarks.leftShoulder[0]}
                        y1={currentPreset.landmarks.leftShoulder[1]}
                        x2={currentPreset.landmarks.leftHip[0]}
                        y2={currentPreset.landmarks.leftHip[1]}
                        stroke="#C5A77D"
                        strokeWidth="1.8"
                      />
                      <line
                        x1={currentPreset.landmarks.rightShoulder[0]}
                        y1={currentPreset.landmarks.rightShoulder[1]}
                        x2={currentPreset.landmarks.rightHip[0]}
                        y2={currentPreset.landmarks.rightHip[1]}
                        stroke="#C5A77D"
                        strokeWidth="1.8"
                      />
                      <line
                        x1={currentPreset.landmarks.leftHip[0]}
                        y1={currentPreset.landmarks.leftHip[1]}
                        x2={currentPreset.landmarks.rightHip[0]}
                        y2={currentPreset.landmarks.rightHip[1]}
                        stroke="#C5A77D"
                        strokeWidth="1.8"
                      />

                      {/* Left Arm */}
                      <line
                        x1={currentPreset.landmarks.leftShoulder[0]}
                        y1={currentPreset.landmarks.leftShoulder[1]}
                        x2={currentPreset.landmarks.leftElbow[0]}
                        y2={currentPreset.landmarks.leftElbow[1]}
                        stroke="#BFC3C8"
                        strokeWidth="1.5"
                      />
                      <line
                        x1={currentPreset.landmarks.leftElbow[0]}
                        y1={currentPreset.landmarks.leftElbow[1]}
                        x2={currentPreset.landmarks.leftWrist[0]}
                        y2={currentPreset.landmarks.leftWrist[1]}
                        stroke="#BFC3C8"
                        strokeWidth="1.5"
                      />

                      {/* Right Arm */}
                      <line
                        x1={currentPreset.landmarks.rightShoulder[0]}
                        y1={currentPreset.landmarks.rightShoulder[1]}
                        x2={currentPreset.landmarks.rightElbow[0]}
                        y2={currentPreset.landmarks.rightElbow[1]}
                        stroke="#BFC3C8"
                        strokeWidth="1.5"
                      />
                      <line
                        x1={currentPreset.landmarks.rightElbow[0]}
                        y1={currentPreset.landmarks.rightElbow[1]}
                        x2={currentPreset.landmarks.rightWrist[0]}
                        y2={currentPreset.landmarks.rightWrist[1]}
                        stroke="#BFC3C8"
                        strokeWidth="1.5"
                      />

                      {/* Left Leg */}
                      <line
                        x1={currentPreset.landmarks.leftHip[0]}
                        y1={currentPreset.landmarks.leftHip[1]}
                        x2={currentPreset.landmarks.leftKnee[0]}
                        y2={currentPreset.landmarks.leftKnee[1]}
                        stroke="#C5A77D"
                        strokeWidth="2"
                      />
                      <line
                        x1={currentPreset.landmarks.leftKnee[0]}
                        y1={currentPreset.landmarks.leftKnee[1]}
                        x2={currentPreset.landmarks.leftAnkle[0]}
                        y2={currentPreset.landmarks.leftAnkle[1]}
                        stroke="#C5A77D"
                        strokeWidth="2"
                      />

                      {/* Right Leg */}
                      <line
                        x1={currentPreset.landmarks.rightHip[0]}
                        y1={currentPreset.landmarks.rightHip[1]}
                        x2={currentPreset.landmarks.rightKnee[0]}
                        y2={currentPreset.landmarks.rightKnee[1]}
                        stroke="#C5A77D"
                        strokeWidth="2"
                      />
                      <line
                        x1={currentPreset.landmarks.rightKnee[0]}
                        y1={currentPreset.landmarks.rightKnee[1]}
                        x2={currentPreset.landmarks.rightAnkle[0]}
                        y2={currentPreset.landmarks.rightAnkle[1]}
                        stroke="#C5A77D"
                        strokeWidth="2"
                      />

                      {/* Landmark Nodes */}
                      {Object.entries(currentPreset.landmarks).map(([key, [x, y]]) => (
                        <g key={key}>
                          <circle cx={x} cy={y} r="2.6" fill="#F4F0E9" />
                          <circle cx={x} cy={y} r="4.2" fill="none" stroke="#C5A77D" strokeWidth="0.8" opacity="0.8" />
                        </g>
                      ))}
                    </svg>

                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] font-mono text-[#A7A199] bg-[#191919]/90 backdrop-blur-sm px-3 py-1.5 rounded border border-white/10">
                      <span className="truncate">{currentPreset.description}</span>
                      <span className="text-[#C5A77D] ml-2 shrink-0">{currentPreset.velocity}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { id: 'sitting', label: 'Sitting', desc: 'Hip/Knee ~90°' },
                    { id: 'standing', label: 'Standing', desc: 'Vertical Extension' },
                    { id: 'walking', label: 'Walking', desc: 'Cyclic Gait' },
                    { id: 'running', label: 'Running', desc: 'Dynamic Stride' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setActiveActivity(item.id as ActivityType)}
                      className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                        activeActivity === item.id
                          ? 'bg-[#222222] border-[#C5A77D] text-[#F4F0E9] shadow-md'
                          : 'bg-[#141414] border-white/5 text-[#A7A199] hover:border-white/20'
                      }`}
                    >
                      <div className="text-xs font-semibold text-[#F4F0E9]">{item.label}</div>
                      <div className="text-[11px] font-mono text-[#A7A199] mt-0.5">{item.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Right Column: Technical Details */}
              <div className="lg:col-span-5 p-6 md:p-10 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-mono uppercase tracking-wider text-[#C5A77D] mb-4">
                    Technical Specifications
                  </div>

                  <div className="space-y-6">
                    <div>
                      <h4 className="text-base font-semibold text-[#F4F0E9] mb-2">
                        System Overview
                      </h4>
                      <p className="text-xs text-[#A7A199] leading-relaxed">
                        A working computer vision-based system designed to recognize human activities using body landmarks. Utilizes frame-by-frame visual ingestion, landmark topology extraction, and biomechanical posture heuristics to distinguish static and dynamic activities in real-time.
                      </p>
                    </div>

                    <div>
                      <h4 className="text-base font-semibold text-[#F4F0E9] mb-3">
                        Features to Showcase
                      </h4>
                      <ul className="space-y-2.5 text-xs text-[#A7A199]">
                        <li className="flex items-start gap-2.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C5A77D] mt-1.5 shrink-0" />
                          <div>
                            <strong className="text-[#F4F0E9] font-medium">Webcam-Based Visual Processing:</strong> Streaming optical feed ingested and normalized via OpenCV video capture loop.
                          </div>
                        </li>
                        <li className="flex items-start gap-2.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C5A77D] mt-1.5 shrink-0" />
                          <div>
                            <strong className="text-[#F4F0E9] font-medium">Human Body Landmark Detection:</strong> 33 3D spatial points tracked across key skeletal joints using MediaPipe Pose Landmarker.
                          </div>
                        </li>
                        <li className="flex items-start gap-2.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C5A77D] mt-1.5 shrink-0" />
                          <div>
                            <strong className="text-[#F4F0E9] font-medium">Activity Recognition:</strong> Real-time heuristic classification mapping geometric joint angles to four core states: Sitting, Standing, Walking, and Running.
                          </div>
                        </li>
                        <li className="flex items-start gap-2.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C5A77D] mt-1.5 shrink-0" />
                          <div>
                            <strong className="text-[#F4F0E9] font-medium">Posture Analysis:</strong> Continuous evaluation of spinal deviation, center-of-gravity displacement, and limb alignment.
                          </div>
                        </li>
                      </ul>
                    </div>

                    <div className="pt-4 border-t border-white/10">
                      <div className="text-[11px] font-mono uppercase tracking-wider text-[#A7A199] mb-2">
                        Technology Stack
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#F4F0E9]">
                        <span>Python</span>
                        <span aria-hidden="true" className="text-[#C5A77D]">·</span>
                        <span>OpenCV</span>
                        <span aria-hidden="true" className="text-[#C5A77D]">·</span>
                        <span>MediaPipe Pose Landmarker</span>
                        <span aria-hidden="true" className="text-[#C5A77D]">·</span>
                        <span>NumPy</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 p-4 rounded-lg bg-[#141414] border border-white/5">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#C5A77D] mb-1">
                    Pipeline Invariant
                  </div>
                  <p className="text-xs text-[#A7A199] leading-relaxed">
                    Operates locally without requiring heavy remote cloud infrastructure, ensuring low latency and privacy-preserving inference on standard consumer webcams.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            PROJECT 02: INTERACTIVE 3D WEB EXPERIENCES
           ======================================================== */}
        {(activeProjectTab === 'all' || activeProjectTab === '3d') && (
          <div
            ref={web3DCardRef}
            className="rounded-2xl bg-[#191919] border border-white/10 overflow-hidden shadow-2xl transition-all duration-300 hover:border-[#C5A77D]/30"
          >
            <div className="p-8 md:p-10 border-b border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono text-[#C5A77D] uppercase tracking-wider mb-2">
                  <span>Project 02</span>
                  <span aria-hidden="true">·</span>
                  <span>Creative Engineering</span>
                  <span aria-hidden="true">·</span>
                  <span>Spatial Interaction</span>
                </div>
                <h3 className="text-3xl md:text-4xl font-serif font-bold text-[#F4F0E9]">
                  INTERACTIVE 3D WEB EXPERIENCES
                </h3>
                <p className="text-sm font-medium text-[#BFC3C8] mt-1">
                  Spatial Canvas Rendering, Mathematical Projection &amp; Kinetic Motion
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-[#A7A199]">
                  HTML · CSS · JavaScript
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
              {/* Left: Interactive 3D Canvas */}
              <div className="lg:col-span-7 p-6 md:p-10 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <span className="text-xs font-mono uppercase tracking-wider text-[#A7A199]">
                      Live 3D Perspective Matrix (Drag to Rotate)
                    </span>
                    <button
                      onClick={() => setWireframeOnly(!wireframeOnly)}
                      className="px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider rounded bg-[#222222] border border-white/10 text-[#C5A77D] hover:border-[#C5A77D] transition-colors cursor-pointer"
                    >
                      {wireframeOnly ? 'Mode: Wireframe' : 'Mode: Shaded Nodes'}
                    </button>
                  </div>

                  <div className="relative w-full aspect-[4/3] rounded-xl bg-[#101010] border border-white/10 overflow-hidden cursor-grab active:cursor-grabbing">
                    <canvas
                      ref={canvas3DRef}
                      onPointerDown={handleCanvasPointerDown}
                      onPointerMove={handleCanvasPointerMove}
                      onPointerUp={handleCanvasPointerUp}
                      onPointerLeave={handleCanvasPointerUp}
                      className="w-full h-full block"
                    />
                    <div className="absolute bottom-3 left-4 text-[10px] font-mono text-[#777] uppercase tracking-wider pointer-events-none">
                      RotX: {Math.round(rotX)}° · RotY: {Math.round(rotY)}° · Projection: Orthographic/Perspective
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between text-xs font-mono text-[#A7A199]">
                  <span>DRAG IN ANY DIRECTION TO MANIPULATE GEOMETRY</span>
                  <span className="text-[#C5A77D]">60 FPS ENGINE</span>
                </div>
              </div>

              {/* Right: Technical Explanation */}
              <div className="lg:col-span-5 p-6 md:p-10 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-mono uppercase tracking-wider text-[#C5A77D] mb-4">
                    Creative Exploration
                  </div>

                  <div className="space-y-6">
                    <div>
                      <h4 className="text-base font-semibold text-[#F4F0E9] mb-2">
                        Description &amp; Goals
                      </h4>
                      <p className="text-xs text-[#A7A199] leading-relaxed">
                        Experimental web experiences exploring 3D-inspired layouts, interactive elements, motion and modern visual presentation. Focuses on lightweight, hardware-accelerated graphics rendered natively in modern browsers without heavy commercial engines.
                      </p>
                    </div>

                    <div>
                      <h4 className="text-base font-semibold text-[#F4F0E9] mb-3">
                        Core Explorations
                      </h4>
                      <ul className="space-y-2.5 text-xs text-[#A7A199]">
                        <li className="flex items-start gap-2.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C5A77D] mt-1.5 shrink-0" />
                          <div>
                            <strong className="text-[#F4F0E9] font-medium">Kinetic Projection:</strong> Transforming 3D world coordinates $(X, Y, Z)$ to 2D screen space via matrix trigonometric transformations and focal depth scaling.
                          </div>
                        </li>
                        <li className="flex items-start gap-2.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C5A77D] mt-1.5 shrink-0" />
                          <div>
                            <strong className="text-[#F4F0E9] font-medium">Fluid Pointer Coupling:</strong> Real-time inertia dampening, multi-axis rotation, and touch event synchronization.
                          </div>
                        </li>
                        <li className="flex items-start gap-2.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C5A77D] mt-1.5 shrink-0" />
                          <div>
                            <strong className="text-[#F4F0E9] font-medium">Editorial Visual Packaging:</strong> Combining mathematical layouts with luxury dark aesthetics, crisp typography, and restrained interaction palettes.
                          </div>
                        </li>
                      </ul>
                    </div>

                    <div className="pt-4 border-t border-white/10">
                      <div className="text-[11px] font-mono uppercase tracking-wider text-[#A7A199] mb-2">
                        Technologies
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#F4F0E9]">
                        <span>HTML5</span>
                        <span aria-hidden="true" className="text-[#C5A77D]">·</span>
                        <span>CSS3 Modern Transforms</span>
                        <span aria-hidden="true" className="text-[#C5A77D]">·</span>
                        <span>JavaScript ES6+</span>
                        <span aria-hidden="true" className="text-[#C5A77D]">·</span>
                        <span>HTML Canvas API</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 p-4 rounded-lg bg-[#141414] border border-white/5">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#C5A77D] mb-1">
                    Design Philosophy
                  </div>
                  <p className="text-xs text-[#A7A199] leading-relaxed">
                    90% minimalism, 10% extraordinary visual interaction. Interfaces should feel quiet and editorial until touched, revealing depth through purposeful motion.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
