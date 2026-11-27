import React, { useState, useEffect, useRef, useMemo } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Layers, Cpu, Eye, Code2, Globe, Wrench, Binary } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

type CategoryId =
  | 'all'
  | 'programming'
  | 'computer-vision'
  | 'machine-learning'
  | 'web-development'
  | 'core-foundations'
  | 'tools';

interface SkillNode {
  id: string;
  label: string;
  shortLabel?: string;
  note?: string;
  category: Exclude<CategoryId, 'all'>;
  categoryLabel: string;
  x: number; // 0-1000 SVG coordinate space
  y: number; // 0-620 SVG coordinate space
  summary: string;
  role: string;
  connections: string[];
}

const CATEGORIES: {
  id: CategoryId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'all', label: 'Full Network', icon: Layers },
  { id: 'programming', label: 'Programming', icon: Code2 },
  { id: 'computer-vision', label: 'Computer Vision', icon: Eye },
  { id: 'machine-learning', label: 'Machine Learning', icon: Cpu },
  { id: 'web-development', label: 'Web Development', icon: Globe },
  { id: 'core-foundations', label: 'Core Foundations', icon: Binary },
  { id: 'tools', label: 'Tools', icon: Wrench },
];

const SKILL_NODES: SkillNode[] = [
  // PROGRAMMING (Left-Upper Cluster)
  {
    id: 'python',
    label: 'Python',
    note: 'Intermediate',
    category: 'programming',
    categoryLabel: 'Programming',
    x: 245,
    y: 195,
    summary:
      'Primary language for computer vision experiments, algorithmic prototyping, and scientific data workflows.',
    role: 'Core implementation language for Posture AI and numerical computing.',
    connections: ['opencv', 'mediapipe', 'supervised', 'unsupervised', 'dsa', 'vscode'],
  },
  {
    id: 'cpp',
    label: 'C++',
    category: 'programming',
    categoryLabel: 'Programming',
    x: 130,
    y: 290,
    summary:
      'Used for structured problem solving, performance-conscious logic, and object-oriented programming coursework.',
    role: 'Primary vehicle for Data Structures, Algorithms, and OOP paradigms.',
    connections: ['c-lang', 'dsa', 'oop', 'vscode'],
  },
  {
    id: 'c-lang',
    label: 'C',
    category: 'programming',
    categoryLabel: 'Programming',
    x: 115,
    y: 155,
    summary:
      'Foundational procedural programming, memory pointers, control flow, and low-level computational mechanics.',
    role: 'Builds strong intuition for how software interacts with memory and hardware.',
    connections: ['cpp', 'dsa'],
  },

  // COMPUTER VISION (Center-Top Cluster)
  {
    id: 'opencv',
    label: 'OpenCV',
    category: 'computer-vision',
    categoryLabel: 'Computer Vision',
    x: 455,
    y: 130,
    summary:
      'Real-time camera frame ingestion, color-space conversion, geometric overlays, and visual pipeline handling.',
    role: 'Handles webcam video capture and visual rendering in Posture AI.',
    connections: ['python', 'mediapipe', 'pose-est', 'linear-algebra'],
  },
  {
    id: 'mediapipe',
    label: 'MediaPipe Pose Landmarker',
    shortLabel: 'MediaPipe Pose',
    category: 'computer-vision',
    categoryLabel: 'Computer Vision',
    x: 615,
    y: 165,
    summary:
      'Extracts 3D human body landmarks from visual frames to map skeletal joint positions across space.',
    role: 'Provides the landmark coordinates used for posture and movement analysis.',
    connections: ['python', 'opencv', 'pose-est', 'har'],
  },
  {
    id: 'pose-est',
    label: 'Human Pose Estimation',
    shortLabel: 'Pose Estimation',
    category: 'computer-vision',
    categoryLabel: 'Computer Vision',
    x: 525,
    y: 265,
    summary:
      'Computing joint angles, limb orientation, and torso alignment from detected skeletal keypoints.',
    role: 'Bridges raw landmark coordinates with geometric posture understanding.',
    connections: ['opencv', 'mediapipe', 'har', 'linear-algebra'],
  },
  {
    id: 'har',
    label: 'Human Activity Recognition',
    shortLabel: 'Activity Recognition',
    category: 'computer-vision',
    categoryLabel: 'Computer Vision',
    x: 720,
    y: 265,
    summary:
      'Distinguishing human physical states—Sitting, Standing, Walking, and Running—from posture cues.',
    role: 'Core objective of the Posture AI application.',
    connections: ['mediapipe', 'pose-est', 'supervised'],
  },

  // MACHINE LEARNING (Right-Upper Cluster)
  {
    id: 'supervised',
    label: 'Supervised Learning Fundamentals',
    shortLabel: 'Supervised ML',
    category: 'machine-learning',
    categoryLabel: 'Machine Learning',
    x: 845,
    y: 150,
    summary:
      'Foundational study of labeled training data, classification boundaries, regression, and generalization.',
    role: 'Conceptual basis for categorizing patterns and activity states.',
    connections: ['python', 'har', 'unsupervised', 'prob-stats', 'linear-algebra'],
  },
  {
    id: 'unsupervised',
    label: 'Unsupervised Learning Fundamentals',
    shortLabel: 'Unsupervised ML',
    category: 'machine-learning',
    categoryLabel: 'Machine Learning',
    x: 870,
    y: 300,
    summary:
      'Exploring clustering, structure discovery, and dimensionality reduction on unlabeled feature spaces.',
    role: 'Supports understanding latent structure in high-dimensional data.',
    connections: ['python', 'supervised', 'prob-stats', 'linear-algebra'],
  },

  // CORE FOUNDATIONS (Center-Bottom Cluster)
  {
    id: 'dsa',
    label: 'Data Structures and Algorithms',
    shortLabel: 'DSA',
    category: 'core-foundations',
    categoryLabel: 'Core Foundations',
    x: 270,
    y: 410,
    summary:
      'Arrays, linked structures, trees, graphs, recursion, and asymptotic complexity analysis.',
    role: 'Underpins efficient problem solving and clean algorithmic thinking.',
    connections: ['python', 'cpp', 'c-lang', 'oop', 'github'],
  },
  {
    id: 'oop',
    label: 'Object-Oriented Programming',
    shortLabel: 'OOP',
    category: 'core-foundations',
    categoryLabel: 'Core Foundations',
    x: 165,
    y: 495,
    summary:
      'Encapsulation, inheritance, polymorphism, and modular software architecture.',
    role: 'Structures maintainable codebases across C++ and Python projects.',
    connections: ['cpp', 'dsa', 'javascript'],
  },
  {
    id: 'linear-algebra',
    label: 'Linear Algebra',
    category: 'core-foundations',
    categoryLabel: 'Core Foundations',
    x: 495,
    y: 395,
    summary:
      'Vectors, matrices, dot products, coordinate transforms, and spatial projections.',
    role: 'Essential mathematics behind joint angle geometry, 3D web transforms, and ML.',
    connections: ['opencv', 'pose-est', 'supervised', 'unsupervised', 'prob-stats', 'css'],
  },
  {
    id: 'prob-stats',
    label: 'Probability and Statistics',
    shortLabel: 'Probability & Stats',
    category: 'core-foundations',
    categoryLabel: 'Core Foundations',
    x: 685,
    y: 425,
    summary:
      'Distributions, variance, expectation, and probabilistic reasoning for data-driven models.',
    role: 'Mathematical backbone for evaluating uncertainty and machine learning behavior.',
    connections: ['supervised', 'unsupervised', 'linear-algebra'],
  },

  // WEB DEVELOPMENT (Bottom-Right Cluster)
  {
    id: 'html',
    label: 'HTML',
    category: 'web-development',
    categoryLabel: 'Web Development',
    x: 645,
    y: 540,
    summary:
      'Semantic document architecture, accessible landmarks, and clean structural markup.',
    role: 'Foundation for responsive web interfaces and interactive experiments.',
    connections: ['css', 'javascript'],
  },
  {
    id: 'css',
    label: 'CSS',
    category: 'web-development',
    categoryLabel: 'Web Development',
    x: 780,
    y: 530,
    summary:
      'Responsive grid systems, editorial typography, transitions, and 3D-inspired layout transforms.',
    role: 'Shapes visual hierarchy and spatial presentation across devices.',
    connections: ['html', 'javascript', 'linear-algebra'],
  },
  {
    id: 'javascript',
    label: 'JavaScript',
    category: 'web-development',
    categoryLabel: 'Web Development',
    x: 890,
    y: 445,
    summary:
      'Interactive DOM logic, Canvas rendering loops, pointer tracking, and kinetic motion systems.',
    role: 'Powers interactive web experiences and real-time browser visualizations.',
    connections: ['html', 'css', 'oop', 'vscode'],
  },

  // TOOLS (Bottom-Left Cluster)
  {
    id: 'github',
    label: 'GitHub',
    category: 'tools',
    categoryLabel: 'Tools',
    x: 370,
    y: 535,
    summary:
      'Version control, repository management, commit history hygiene, and collaborative workflows.',
    role: 'Tracks development iterations across coursework and technical builds.',
    connections: ['dsa', 'vscode', 'python'],
  },
  {
    id: 'vscode',
    label: 'Visual Studio Code',
    shortLabel: 'VS Code',
    category: 'tools',
    categoryLabel: 'Tools',
    x: 245,
    y: 545,
    summary:
      'Primary development environment for Python, C/C++, and modern web engineering.',
    role: 'Daily workspace for writing, debugging, and organizing code.',
    connections: ['python', 'cpp', 'javascript', 'github'],
  },
];

export const SkillsSection: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [selectedSkillId, setSelectedSkillId] = useState<string>('mediapipe');
  const [hoveredSkillId, setHoveredSkillId] = useState<string | null>(null);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });

  const sectionRef = useRef<HTMLElement>(null);
  const networkWrapperRef = useRef<HTMLDivElement>(null);

  const activeFocusId = hoveredSkillId || selectedSkillId;

  const activeSkill = useMemo(
    () => SKILL_NODES.find((n) => n.id === selectedSkillId) || SKILL_NODES[0],
    [selectedSkillId]
  );

  const focusNode = useMemo(
    () => SKILL_NODES.find((n) => n.id === activeFocusId) || activeSkill,
    [activeFocusId, activeSkill]
  );

  // Deduplicated edges
  const edges = useMemo(() => {
    const pairs = new Map<string, { from: SkillNode; to: SkillNode }>();
    for (const node of SKILL_NODES) {
      for (const targetId of node.connections) {
        const target = SKILL_NODES.find((n) => n.id === targetId);
        if (!target) continue;
        const key = [node.id, target.id].sort().join('--');
        if (!pairs.has(key)) {
          pairs.set(key, { from: node, to: target });
        }
      }
    }
    return Array.from(pairs.entries()).map(([key, val]) => ({ key, ...val }));
  }, []);

  // GSAP ScrollTrigger reveals
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.skill-network-reveal',
        { y: 35, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: networkWrapperRef.current,
            start: 'top 82%',
          },
        }
      );

      gsap.fromTo(
        '.skill-svg-node',
        { scale: 0.7, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.65,
          stagger: 0.03,
          ease: 'back.out(1.4)',
          transformOrigin: 'center center',
          scrollTrigger: {
            trigger: networkWrapperRef.current,
            start: 'top 78%',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Subtle mouse-responsive parallax on desktop
  const handleNetworkMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 8;
    setMouseOffset({ x: nx, y: ny });
  };

  const handleNetworkMouseLeave = () => {
    setMouseOffset({ x: 0, y: 0 });
    setHoveredSkillId(null);
  };

  const handleCategoryChange = (cat: CategoryId) => {
    setSelectedCategory(cat);
    if (cat !== 'all') {
      const firstInCat = SKILL_NODES.find((n) => n.category === cat);
      if (firstInCat) setSelectedSkillId(firstInCat.id);
    }
  };

  const isNodeInFilter = (node: SkillNode) =>
    selectedCategory === 'all' || node.category === selectedCategory;

  const isConnectedToFocus = (nodeId: string) =>
    nodeId === focusNode.id || focusNode.connections.includes(nodeId);

  const connectedNodes = useMemo(
    () =>
      activeSkill.connections
        .map((id) => SKILL_NODES.find((n) => n.id === id))
        .filter((n): n is SkillNode => Boolean(n)),
    [activeSkill]
  );

  const visibleMobileNodes = useMemo(
    () =>
      selectedCategory === 'all'
        ? SKILL_NODES
        : SKILL_NODES.filter((n) => n.category === selectedCategory),
    [selectedCategory]
  );

  return (
    <section
      ref={sectionRef}
      id="skills"
      className="py-32 bg-[#101010] border-t border-white/10 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 pb-8 border-b border-white/10">
          <div>
            <div className="text-xs font-mono uppercase tracking-[0.25em] text-[#C5A77D] mb-3">
              03 · Interactive Skill Map
            </div>
            <h2 className="text-3xl md:text-5xl font-serif font-bold text-[#F4F0E9] tracking-tight">
              TECHNICAL SKILL NETWORK.
            </h2>
          </div>
          <p className="text-sm font-mono text-[#A7A199] max-w-sm">
            Explore interconnected engineering foundations across programming, computer vision, machine learning, and web systems.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-10 scrollbar-none">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => handleCategoryChange(cat.id)}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-mono uppercase tracking-wider rounded-md whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#C5A77D] text-[#101010] font-semibold shadow-md'
                    : 'bg-[#191919] text-[#A7A199] hover:text-[#F4F0E9] border border-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Main Interactive Network + Inspector Split */}
        <div
          ref={networkWrapperRef}
          className="skill-network-reveal grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
        >
          {/* Left / Center: Interactive Network Canvas (Desktop SVG) + Touch Node Matrix (Mobile) */}
          <div
            onMouseMove={handleNetworkMouseMove}
            onMouseLeave={handleNetworkMouseLeave}
            className="lg:col-span-8 rounded-2xl bg-[#141414] border border-white/10 relative overflow-hidden flex flex-col justify-between min-h-[420px] md:min-h-[540px]"
          >
            {/* Subtle Technical Coordinate Grid Backdrop */}
            <div
              className="absolute inset-0 pointer-events-none opacity-25"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)',
                backgroundSize: '40px 40px',
              }}
            />

            {/* Top Network Bar */}
            <div className="relative z-10 px-6 py-4 border-b border-white/10 flex items-center justify-between text-[11px] font-mono text-[#A7A199]">
              <span className="uppercase tracking-widest text-[#C5A77D]">
                Topology Graph · {SKILL_NODES.length} Nodes
              </span>
              <span className="hidden sm:inline">
                Hover to trace dependencies · Select node to inspect
              </span>
              <span className="sm:hidden">Tap any node to inspect</span>
            </div>

            {/* Desktop Interactive SVG Graph */}
            <div className="hidden md:block relative flex-1 w-full overflow-hidden">
              <svg
                viewBox="0 0 1000 620"
                className="w-full h-full select-none transition-transform duration-300 ease-out"
                style={{
                  transform: `translate3d(${mouseOffset.x}px, ${mouseOffset.y}px, 0)`,
                }}
              >
                {/* Subtle Cluster Rings */}
                <circle
                  cx="540"
                  cy="210"
                  r="195"
                  fill="none"
                  stroke="rgba(197, 167, 125, 0.06)"
                  strokeDasharray="4 6"
                />
                <circle
                  cx="440"
                  cy="430"
                  r="230"
                  fill="none"
                  stroke="rgba(191, 195, 200, 0.05)"
                  strokeDasharray="4 6"
                />

                {/* Connecting Lines */}
                {edges.map(({ key, from, to }) => {
                  const touchesFocus =
                    from.id === focusNode.id || to.id === focusNode.id;
                  const bothInFilter = isNodeInFilter(from) && isNodeInFilter(to);
                  const activeEdge = touchesFocus && (selectedCategory === 'all' || bothInFilter);

                  return (
                    <line
                      key={key}
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke={
                        activeEdge
                          ? '#C5A77D'
                          : bothInFilter
                          ? 'rgba(191, 195, 200, 0.16)'
                          : 'rgba(255, 255, 255, 0.04)'
                      }
                      strokeWidth={activeEdge ? 1.8 : 1}
                      strokeDasharray={activeEdge ? '5 4' : undefined}
                      className={activeEdge ? 'skill-edge-animated' : 'transition-all duration-300'}
                    />
                  );
                })}

                {/* Interactive Skill Nodes */}
                {SKILL_NODES.map((node) => {
                  const isSelected = node.id === selectedSkillId;
                  const isHovered = node.id === hoveredSkillId;
                  const isActive = isSelected || isHovered;
                  const isNeighbor = isConnectedToFocus(node.id);
                  const inFilter = isNodeInFilter(node);

                  const opacity = !inFilter
                    ? 0.18
                    : isActive || isNeighbor
                    ? 1
                    : 0.62;

                  const displayText = node.shortLabel || node.label;
                  const pillWidth = Math.max(96, displayText.length * 8.4 + 34);

                  return (
                    <g
                      key={node.id}
                      className="skill-svg-node cursor-pointer"
                      style={{ opacity, transition: 'opacity 250ms ease' }}
                      onMouseEnter={() => setHoveredSkillId(node.id)}
                      onMouseLeave={() => setHoveredSkillId(null)}
                      onClick={() => setSelectedSkillId(node.id)}
                      role="button"
                      tabIndex={0}
                      aria-label={`Inspect ${node.label}`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedSkillId(node.id);
                        }
                      }}
                    >
                      {/* Outer Selection Halo */}
                      {isActive && (
                        <rect
                          x={node.x - pillWidth / 2 - 4}
                          y={node.y - 22}
                          width={pillWidth + 8}
                          height={44}
                          rx={10}
                          fill="none"
                          stroke="#C5A77D"
                          strokeOpacity="0.45"
                          strokeWidth="1"
                        />
                      )}

                      {/* Node Container */}
                      <rect
                        x={node.x - pillWidth / 2}
                        y={node.y - 18}
                        width={pillWidth}
                        height={36}
                        rx={8}
                        fill={
                          isSelected
                            ? '#C5A77D'
                            : isHovered || (isNeighbor && hoveredSkillId)
                            ? '#26231D'
                            : '#191919'
                        }
                        stroke={
                          isSelected
                            ? '#F4F0E9'
                            : isNeighbor
                            ? '#C5A77D'
                            : 'rgba(255,255,255,0.14)'
                        }
                        strokeWidth={isSelected ? 1.5 : 1}
                      />

                      {/* Node Anchor Dot */}
                      <circle
                        cx={node.x - pillWidth / 2 + 14}
                        cy={node.y}
                        r={3}
                        fill={isSelected ? '#101010' : isNeighbor ? '#C5A77D' : '#BFC3C8'}
                      />

                      {/* Node Label */}
                      <text
                        x={node.x + 6}
                        y={node.y + 4}
                        textAnchor="middle"
                        fill={isSelected ? '#101010' : '#F4F0E9'}
                        fontSize="12"
                        fontWeight={isSelected ? '700' : '500'}
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {displayText}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Mobile Touch Node Matrix */}
            <div className="md:hidden relative z-10 p-5 flex flex-col gap-5">
              <div className="flex flex-wrap gap-2.5">
                {visibleMobileNodes.map((node) => {
                  const isSelected = node.id === selectedSkillId;
                  const isNeighbor = activeSkill.connections.includes(node.id);
                  return (
                    <button
                      key={node.id}
                      onClick={() => setSelectedSkillId(node.id)}
                      className={`px-3.5 py-2.5 rounded-lg text-xs font-mono transition-all cursor-pointer border text-left ${
                        isSelected
                          ? 'bg-[#C5A77D] text-[#101010] border-[#F4F0E9] font-semibold'
                          : isNeighbor
                          ? 'bg-[#222222] text-[#F4F0E9] border-[#C5A77D]/60'
                          : 'bg-[#191919] text-[#A7A199] border-white/10'
                      }`}
                    >
                      <span>{node.label}</span>
                      {node.note && (
                        <span
                          className={`ml-2 text-[10px] ${
                            isSelected ? 'text-[#101010]/80' : 'text-[#C5A77D]'
                          }`}
                        >
                          · {node.note}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Legend Bar */}
            <div className="relative z-10 px-6 py-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono text-[#777]">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5 text-[#BFC3C8]">
                  <span className="w-2 h-2 rounded-full bg-[#C5A77D]" />
                  Active Node / Dependency
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#BFC3C8]/50" />
                  Connected Domain
                </span>
              </div>
              <span className="text-[#A7A199]">
                Focus: <strong className="text-[#F4F0E9]">{focusNode.label}</strong>
              </span>
            </div>
          </div>

          {/* Right: Refined Skill Detail Inspector Panel */}
          <div className="lg:col-span-4 rounded-2xl bg-[#191919] border border-white/10 p-7 md:p-8 flex flex-col justify-between shadow-xl">
            <div key={activeSkill.id} className="space-y-6 animate-in fade-in duration-300">
              <div className="flex items-center justify-between gap-3 pb-5 border-b border-white/10">
                <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#C5A77D]">
                  {activeSkill.categoryLabel}
                </span>
                {activeSkill.note && (
                  <span className="text-[11px] font-mono text-[#F4F0E9] border border-white/15 px-2.5 py-0.5 rounded">
                    {activeSkill.note}
                  </span>
                )}
              </div>

              <div>
                <h3 className="text-2xl md:text-3xl font-serif font-bold text-[#F4F0E9] leading-snug">
                  {activeSkill.label}
                </h3>
                <p className="text-sm text-[#BFC3C8] leading-relaxed mt-3">
                  {activeSkill.summary}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#141414] border border-white/5">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#C5A77D] mb-1.5">
                  Practical Application
                </div>
                <p className="text-xs text-[#A7A199] leading-relaxed">
                  {activeSkill.role}
                </p>
              </div>

              {/* Connected Nodes */}
              <div className="space-y-3 pt-2">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#A7A199]">
                  Connected Technologies ({connectedNodes.length})
                </div>
                <div className="flex flex-wrap gap-2">
                  {connectedNodes.map((neighbor) => (
                    <button
                      key={neighbor.id}
                      onClick={() => {
                        setSelectedCategory('all');
                        setSelectedSkillId(neighbor.id);
                      }}
                      className="group flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#222222] hover:bg-[#2a2721] border border-white/10 hover:border-[#C5A77D]/60 text-xs font-mono text-[#F4F0E9] transition-all cursor-pointer"
                    >
                      <span>{neighbor.shortLabel || neighbor.label}</span>
                      <ArrowUpRight className="w-3 h-3 text-[#C5A77D] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-[#777]">
              <span>Interactive Skill Map</span>
              <span className="text-[#C5A77D]">Click any connected node</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
