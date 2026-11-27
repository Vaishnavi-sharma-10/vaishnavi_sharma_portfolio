import React, { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Camera, Scan, GitBranch, Tag, ArrowRight } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

type LabActivityId = 'sitting' | 'standing' | 'walking' | 'running';

interface PoseFrame {
  head: [number, number];
  neck: [number, number];
  lShoulder: [number, number];
  rShoulder: [number, number];
  lElbow: [number, number];
  rElbow: [number, number];
  lWrist: [number, number];
  rWrist: [number, number];
  lHip: [number, number];
  rHip: [number, number];
  lKnee: [number, number];
  rKnee: [number, number];
  lAnkle: [number, number];
  rAnkle: [number, number];
}

interface LabActivityConfig {
  id: LabActivityId;
  code: string;
  label: string;
  shortDesc: string;
  geometryNote: string;
  pose: PoseFrame;
  dynamicCycle?: boolean;
}

const ACTIVITIES: LabActivityConfig[] = [
  {
    id: 'sitting',
    code: '01',
    label: 'SITTING',
    shortDesc:
      'Seated posture profile characterized by flexed hip and knee joints with a compact vertical torso envelope.',
    geometryNote: 'Hip-knee flexion · Stable shoulder-to-hip alignment',
    pose: {
      head: [150, 58],
      neck: [150, 82],
      lShoulder: [130, 92],
      rShoulder: [170, 92],
      lElbow: [120, 134],
      rElbow: [182, 134],
      lWrist: [138, 162],
      rWrist: [164, 162],
      lHip: [136, 174],
      rHip: [164, 174],
      lKnee: [112, 212],
      rKnee: [188, 212],
      lAnkle: [114, 268],
      rAnkle: [186, 268],
    },
  },
  {
    id: 'standing',
    code: '02',
    label: 'STANDING',
    shortDesc:
      'Upright neutral alignment where head, shoulder, hip, knee, and ankle landmarks stack along a vertical axis.',
    geometryNote: 'Vertical limb extension · Balanced bilateral symmetry',
    pose: {
      head: [150, 40],
      neck: [150, 64],
      lShoulder: [126, 76],
      rShoulder: [174, 76],
      lElbow: [116, 122],
      rElbow: [184, 122],
      lWrist: [114, 164],
      rWrist: [186, 164],
      lHip: [134, 158],
      rHip: [166, 158],
      lKnee: [134, 218],
      rKnee: [166, 218],
      lAnkle: [134, 276],
      rAnkle: [166, 276],
    },
  },
  {
    id: 'walking',
    code: '03',
    label: 'WALKING',
    shortDesc:
      'Alternating lower-limb stride cycle paired with counter-phase arm swing and subtle vertical center-of-mass oscillation.',
    geometryNote: 'Cyclic stride phase · Counter-rotating upper limbs',
    dynamicCycle: true,
    pose: {
      head: [154, 42],
      neck: [152, 66],
      lShoulder: [130, 78],
      rShoulder: [174, 78],
      lElbow: [116, 120],
      rElbow: [188, 118],
      lWrist: [106, 156],
      rWrist: [198, 148],
      lHip: [138, 158],
      rHip: [166, 158],
      lKnee: [122, 214],
      rKnee: [180, 216],
      lAnkle: [108, 272],
      rAnkle: [196, 274],
    },
  },
  {
    id: 'running',
    code: '04',
    label: 'RUNNING',
    shortDesc:
      'Forward-leaning torso vector with high knee drive, acute elbow flexion, and wider temporal stride separation.',
    geometryNote: 'Forward trunk inclination · Accelerated limb cycle',
    dynamicCycle: true,
    pose: {
      head: [164, 46],
      neck: [158, 70],
      lShoulder: [136, 82],
      rShoulder: [178, 82],
      lElbow: [112, 114],
      rElbow: [204, 112],
      lWrist: [128, 138],
      rWrist: [214, 88],
      lHip: [138, 160],
      rHip: [164, 158],
      lKnee: [108, 206],
      rKnee: [198, 196],
      lAnkle: [82, 254],
      rAnkle: [212, 248],
    },
  },
];

const PIPELINE_STEPS = [
  {
    id: 'camera',
    step: '01',
    title: 'CAMERA INPUT',
    detail: 'Video frame capture & RGB conversion via OpenCV',
    icon: Camera,
  },
  {
    id: 'detection',
    step: '02',
    title: 'POSE DETECTION',
    detail: 'Body landmark inference with MediaPipe Pose Landmarker',
    icon: Scan,
  },
  {
    id: 'processing',
    step: '03',
    title: 'LANDMARK PROCESSING',
    detail: 'Relative joint coordinates & posture geometry evaluation',
    icon: GitBranch,
  },
  {
    id: 'label',
    step: '04',
    title: 'ACTIVITY LABEL',
    detail: 'Categorized posture output: Sitting, Standing, Walking, Running',
    icon: Tag,
  },
];

export const ComputerVisionLab: React.FC = () => {
  const [selectedActivity, setSelectedActivity] = useState<LabActivityId>('standing');
  const [activePipelineIndex, setActivePipelineIndex] = useState<number>(0);
  const [cyclePhase, setCyclePhase] = useState<number>(0);

  const sectionRef = useRef<HTMLElement>(null);
  const labContainerRef = useRef<HTMLDivElement>(null);

  const currentActivity =
    ACTIVITIES.find((a) => a.id === selectedActivity) || ACTIVITIES[1];

  // GSAP scroll reveals + pipeline highlight cycle
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.cv-lab-reveal',
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: labContainerRef.current,
            start: 'top 82%',
          },
        }
      );
    }, sectionRef);

    const interval = window.setInterval(() => {
      setActivePipelineIndex((prev) => (prev + 1) % PIPELINE_STEPS.length);
    }, 2200);

    return () => {
      ctx.revert();
      window.clearInterval(interval);
    };
  }, []);

  // Subtle kinematic animation for dynamic activities (walking / running)
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !currentActivity.dynamicCycle) {
      setCyclePhase(0);
      return;
    }

    let rafId: number;
    let start: number | null = null;
    const speed = currentActivity.id === 'running' ? 0.0065 : 0.0038;

    const tick = (ts: number) => {
      if (start === null) start = ts;
      setCyclePhase((ts - start) * speed);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [currentActivity.id, currentActivity.dynamicCycle]);

  // Compute animated pose landmarks
  const animatedPose = (() => {
    const base = currentActivity.pose;
    if (!currentActivity.dynamicCycle) return base;

    const swing = Math.sin(cyclePhase);
    const amp = currentActivity.id === 'running' ? 24 : 14;
    const armAmp = currentActivity.id === 'running' ? 18 : 10;
    const bounce = Math.abs(Math.cos(cyclePhase)) * (currentActivity.id === 'running' ? 5 : 2.5);

    return {
      head: [base.head[0], base.head[1] - bounce] as [number, number],
      neck: [base.neck[0], base.neck[1] - bounce] as [number, number],
      lShoulder: [base.lShoulder[0], base.lShoulder[1] - bounce] as [number, number],
      rShoulder: [base.rShoulder[0], base.rShoulder[1] - bounce] as [number, number],
      lElbow: [base.lElbow[0] - swing * armAmp * 0.6, base.lElbow[1] - bounce] as [number, number],
      rElbow: [base.rElbow[0] + swing * armAmp * 0.6, base.rElbow[1] - bounce] as [number, number],
      lWrist: [base.lWrist[0] - swing * armAmp, base.lWrist[1] - bounce - swing * 6] as [number, number],
      rWrist: [base.rWrist[0] + swing * armAmp, base.rWrist[1] - bounce + swing * 6] as [number, number],
      lHip: [base.lHip[0], base.lHip[1] - bounce * 0.6] as [number, number],
      rHip: [base.rHip[0], base.rHip[1] - bounce * 0.6] as [number, number],
      lKnee: [150 - swing * amp, base.lKnee[1] - Math.max(0, -swing) * 10] as [number, number],
      rKnee: [150 + swing * amp, base.rKnee[1] - Math.max(0, swing) * 10] as [number, number],
      lAnkle: [150 - swing * amp * 1.45, base.lAnkle[1] - Math.max(0, -swing) * 16] as [number, number],
      rAnkle: [150 + swing * amp * 1.45, base.rAnkle[1] - Math.max(0, swing) * 16] as [number, number],
    };
  })();

  const bonePairs: [keyof PoseFrame, keyof PoseFrame, string][] = [
    ['head', 'neck', '#BFC3C8'],
    ['lShoulder', 'rShoulder', '#C5A77D'],
    ['lShoulder', 'lElbow', '#BFC3C8'],
    ['lElbow', 'lWrist', '#BFC3C8'],
    ['rShoulder', 'rElbow', '#BFC3C8'],
    ['rElbow', 'rWrist', '#BFC3C8'],
    ['lShoulder', 'lHip', '#C5A77D'],
    ['rShoulder', 'rHip', '#C5A77D'],
    ['lHip', 'rHip', '#C5A77D'],
    ['lHip', 'lKnee', '#C5A77D'],
    ['lKnee', 'lAnkle', '#C5A77D'],
    ['rHip', 'rKnee', '#C5A77D'],
    ['rKnee', 'rAnkle', '#C5A77D'],
  ];

  return (
    <section
      ref={sectionRef}
      id="vision-lab"
      className="py-32 bg-[#101010] border-t border-white/10 relative overflow-hidden"
    >
      <div ref={labContainerRef} className="max-w-7xl mx-auto px-6 md:px-10">
        {/* Section Header */}
        <div className="cv-lab-reveal flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 pb-8 border-b border-white/10">
          <div>
            <div className="text-xs font-mono uppercase tracking-[0.25em] text-[#C5A77D] mb-3">
              03B · Technical Expertise · Posture AI Direction
            </div>
            <h2 className="text-3xl md:text-5xl font-serif font-bold text-[#F4F0E9] tracking-tight">
              COMPUTER VISION LAB.
            </h2>
          </div>
          <div className="text-xs font-mono text-[#A7A199] md:text-right space-y-1">
            <div className="text-[#F4F0E9]">Python · OpenCV · MediaPipe Pose Landmarker</div>
            <div>Conceptual demonstration of recognized activity states</div>
          </div>
        </div>

        {/* Pipeline Flow Strip */}
        <div className="cv-lab-reveal mb-10 rounded-2xl bg-[#141414] border border-white/10 p-6 md:p-8">
          <div className="flex items-center justify-between gap-4 mb-6">
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#C5A77D]">
              Processing Pipeline Architecture
            </span>
            <span className="text-[11px] font-mono text-[#777] hidden sm:inline">
              Sequential Frame Flow
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative">
            {PIPELINE_STEPS.map((stage, idx) => {
              const Icon = stage.icon;
              const isActive = idx === activePipelineIndex;
              return (
                <button
                  key={stage.id}
                  onClick={() => setActivePipelineIndex(idx)}
                  className={`relative p-5 rounded-xl border text-left transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'bg-[#1F1D18] border-[#C5A77D] shadow-lg'
                      : 'bg-[#191919] border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-mono text-[#C5A77D]">
                      {stage.step}
                    </span>
                    <div className="flex items-center gap-2">
                      <Icon
                        className={`w-4 h-4 transition-colors ${
                          isActive ? 'text-[#C5A77D]' : 'text-[#A7A199]'
                        }`}
                      />
                      {idx < PIPELINE_STEPS.length - 1 && (
                        <ArrowRight className="w-3.5 h-3.5 text-[#777] hidden lg:block" />
                      )}
                    </div>
                  </div>
                  <div className="text-xs font-mono font-semibold tracking-wider text-[#F4F0E9] mb-1.5">
                    {stage.title}
                  </div>
                  <p className="text-xs text-[#A7A199] leading-relaxed">
                    {stage.detail}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Interactive Lab Workspace */}
        <div className="cv-lab-reveal grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Activity Selector & Technical Notes */}
          <div className="lg:col-span-5 rounded-2xl bg-[#191919] border border-white/10 p-6 md:p-8 flex flex-col justify-between">
            <div className="space-y-6">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#C5A77D] mb-2">
                  Activity Selector
                </div>
                <p className="text-xs text-[#A7A199] leading-relaxed">
                  Select an activity category below to inspect its skeletal landmark posture configuration.
                </p>
              </div>

              {/* 4 Interactive Activity Buttons */}
              <div className="space-y-2.5">
                {ACTIVITIES.map((act) => {
                  const selected = act.id === selectedActivity;
                  return (
                    <button
                      key={act.id}
                      onClick={() => setSelectedActivity(act.id)}
                      className={`w-full p-4 rounded-xl border text-left transition-all duration-200 flex items-center justify-between gap-4 cursor-pointer ${
                        selected
                          ? 'bg-[#22201B] border-[#C5A77D] text-[#F4F0E9]'
                          : 'bg-[#141414] border-white/10 text-[#A7A199] hover:border-white/25 hover:text-[#F4F0E9]'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <span
                          className={`font-mono text-xs ${
                            selected ? 'text-[#C5A77D] font-bold' : 'text-[#777]'
                          }`}
                        >
                          {act.code}
                        </span>
                        <span className="font-mono text-sm tracking-wider font-semibold">
                          {act.code} — {act.label}
                        </span>
                      </div>
                      <span
                        className={`w-2 h-2 rounded-full transition-colors ${
                          selected ? 'bg-[#C5A77D]' : 'bg-white/15'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Technical Description of Selected Activity */}
              <div className="p-5 rounded-xl bg-[#141414] border border-white/10 space-y-2.5">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-[#C5A77D] uppercase tracking-wider">
                    Selected State: {currentActivity.label}
                  </span>
                  <span className="text-[#777]">{currentActivity.code} / 04</span>
                </div>
                <p className="text-xs text-[#F4F0E9] leading-relaxed">
                  {currentActivity.shortDesc}
                </p>
                <div className="pt-2 border-t border-white/5 text-[11px] font-mono text-[#BFC3C8]">
                  {currentActivity.geometryNote}
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 text-[11px] font-mono text-[#777] leading-relaxed">
              Portfolio demonstration of Posture AI&apos;s recognized activity classes. No fabricated accuracy figures or synthetic datasets.
            </div>
          </div>

          {/* Right: Dark Coordinate Grid & Pose Skeleton Viewport */}
          <div className="lg:col-span-7 rounded-2xl bg-[#141414] border border-white/10 relative overflow-hidden flex flex-col justify-between min-h-[420px]">
            {/* Technical Coordinate Grid */}
            <div
              className="absolute inset-0 pointer-events-none opacity-30"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
                backgroundSize: '32px 32px',
              }}
            />

            {/* Top HUD Annotation Bar */}
            <div className="relative z-10 px-6 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#A7A199]">
              <div className="flex items-center gap-3">
                <span className="text-[#C5A77D] uppercase tracking-wider">
                  Landmark Viewport
                </span>
                <span aria-hidden="true">·</span>
                <span>MediaPipe Pose Topology</span>
              </div>
              <span className="text-[#F4F0E9] uppercase tracking-wider">
                ACTIVITY: {currentActivity.label}
              </span>
            </div>

            {/* Skeleton SVG Canvas */}
            <div className="relative z-10 flex-1 flex items-center justify-center p-6">
              <svg
                viewBox="0 0 300 310"
                className="w-full max-w-[360px] h-auto select-none"
                role="img"
                aria-label={`Pose skeleton visualization for ${currentActivity.label}`}
              >
                {/* Calibration Crosshairs & Reference Axis */}
                <line
                  x1="150"
                  y1="14"
                  x2="150"
                  y2="296"
                  stroke="rgba(255,255,255,0.08)"
                  strokeDasharray="3 4"
                />
                <line
                  x1="28"
                  y1="282"
                  x2="272"
                  y2="282"
                  stroke="rgba(197, 167, 125, 0.28)"
                  strokeWidth="1"
                />

                {/* Corner Framing Brackets */}
                <path d="M 18 34 L 18 18 L 34 18" fill="none" stroke="#C5A77D" strokeOpacity="0.45" strokeWidth="1.2" />
                <path d="M 266 18 L 282 18 L 282 34" fill="none" stroke="#C5A77D" strokeOpacity="0.45" strokeWidth="1.2" />
                <path d="M 18 276 L 18 292 L 34 292" fill="none" stroke="#C5A77D" strokeOpacity="0.45" strokeWidth="1.2" />
                <path d="M 266 292 L 282 292 L 282 276" fill="none" stroke="#C5A77D" strokeOpacity="0.45" strokeWidth="1.2" />

                {/* Minimal Technical Axis Labels */}
                <text x="24" y="274" fill="#777" fontSize="8" fontFamily="JetBrains Mono, monospace">
                  GROUND PLANE Y=0
                </text>
                <text x="206" y="30" fill="#777" fontSize="8" fontFamily="JetBrains Mono, monospace">
                  AXIS (X, Y)
                </text>

                {/* Landmark Bone Connections */}
                {bonePairs.map(([a, b, color]) => {
                  const p1 = animatedPose[a];
                  const p2 = animatedPose[b];
                  return (
                    <line
                      key={`${a}-${b}`}
                      x1={p1[0]}
                      y1={p1[1]}
                      x2={p2[0]}
                      y2={p2[1]}
                      stroke={color}
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      className={currentActivity.dynamicCycle ? '' : 'transition-all duration-500 ease-out'}
                    />
                  );
                })}

                {/* Head Ring */}
                <circle
                  cx={animatedPose.head[0]}
                  cy={animatedPose.head[1]}
                  r="11"
                  fill="#141414"
                  stroke="#F4F0E9"
                  strokeWidth="1.8"
                  className={currentActivity.dynamicCycle ? '' : 'transition-all duration-500 ease-out'}
                />

                {/* Joint Landmarks */}
                {Object.entries(animatedPose).map(([jointName, [x, y]]) => {
                  const isPrimaryJoint =
                    jointName === 'lHip' ||
                    jointName === 'rHip' ||
                    jointName === 'lKnee' ||
                    jointName === 'rKnee' ||
                    jointName === 'lShoulder' ||
                    jointName === 'rShoulder';

                  return (
                    <g
                      key={jointName}
                      className={currentActivity.dynamicCycle ? '' : 'transition-all duration-500 ease-out'}
                    >
                      {isPrimaryJoint && (
                        <circle
                          cx={x}
                          cy={y}
                          r="7"
                          fill="none"
                          stroke="#C5A77D"
                          strokeOpacity="0.45"
                          strokeWidth="1"
                        />
                      )}
                      <circle
                        cx={x}
                        cy={y}
                        r={jointName === 'head' ? 3 : 3.5}
                        fill={isPrimaryJoint ? '#C5A77D' : '#F4F0E9'}
                      />
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Bottom Telemetry-Free Annotation Strip */}
            <div className="relative z-10 px-6 py-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono text-[#A7A199]">
              <span>
                Input: <strong className="text-[#F4F0E9]">Webcam Frame</strong> → Landmarks → Posture State
              </span>
              <span className="text-[#C5A77D]">
                {currentActivity.code} — {currentActivity.label}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
