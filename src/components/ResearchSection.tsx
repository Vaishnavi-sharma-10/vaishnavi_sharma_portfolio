import React, { useEffect, useRef, useState, useMemo } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface ResearchNode {
  id: string;
  index: string;
  title: string;
  shortTitle: string;
  focus: string;
  methods: string;
  x: number;
  y: number;
  connections: string[];
}

const RESEARCH_NODES: ResearchNode[] = [
  {
    id: 'cv',
    index: '01',
    title: 'COMPUTER VISION',
    shortTitle: 'Computer Vision',
    focus: 'Spatial geometry, visual perception loops, and optical frame interpretation.',
    methods: 'Image transforms, coordinate mapping, feature extraction, landmark tracking.',
    x: 240,
    y: 120,
    connections: ['ai', 'pose', 'har', 'math'],
  },
  {
    id: 'ai',
    index: '02',
    title: 'ARTIFICIAL INTELLIGENCE',
    shortTitle: 'Artificial Intelligence',
    focus: 'Autonomous decision logic, structured heuristics, and intelligent system behavior.',
    methods: 'Pattern reasoning, state modeling, perceptual inference.',
    x: 560,
    y: 95,
    connections: ['cv', 'ml', 'math'],
  },
  {
    id: 'ml',
    index: '03',
    title: 'MACHINE LEARNING',
    shortTitle: 'Machine Learning',
    focus: 'Supervised and unsupervised fundamentals for learning structure from observed data.',
    methods: 'Classification boundaries, clustering, feature representation, generalization.',
    x: 785,
    y: 225,
    connections: ['ai', 'har', 'math'],
  },
  {
    id: 'pose',
    index: '04',
    title: 'HUMAN POSE ESTIMATION',
    shortTitle: 'Human Pose Estimation',
    focus: 'Inferring human skeletal keypoints and joint orientations from monocular visual frames.',
    methods: '3D landmark coordinates, joint angle geometry, alignment analysis.',
    x: 195,
    y: 315,
    connections: ['cv', 'har', 'math'],
  },
  {
    id: 'har',
    index: '05',
    title: 'HUMAN ACTIVITY RECOGNITION',
    shortTitle: 'Activity Recognition',
    focus: 'Distinguishing human physical states such as sitting, standing, walking, and running.',
    methods: 'Posture topology, movement cues, temporal state classification.',
    x: 515,
    y: 350,
    connections: ['cv', 'ml', 'pose'],
  },
  {
    id: 'math',
    index: '06',
    title: 'MATHEMATICAL FOUNDATIONS OF AI',
    shortTitle: 'Math Foundations of AI',
    focus: 'Linear algebra, probability, and statistical reasoning that formalize intelligent systems.',
    methods: 'Vector spaces, matrix transformations, distributions, probabilistic inference.',
    x: 690,
    y: 415,
    connections: ['cv', 'ai', 'ml', 'pose'],
  },
];

export const ResearchSection: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('cv');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const sectionRef = useRef<HTMLElement>(null);
  const constellationRef = useRef<HTMLDivElement>(null);

  const activeId = hoveredId || selectedId;
  const activeNode = useMemo(
    () => RESEARCH_NODES.find((n) => n.id === activeId) || RESEARCH_NODES[0],
    [activeId]
  );

  const edges = useMemo(() => {
    const map = new Map<string, { from: ResearchNode; to: ResearchNode }>();
    for (const node of RESEARCH_NODES) {
      for (const targetId of node.connections) {
        const target = RESEARCH_NODES.find((n) => n.id === targetId);
        if (!target) continue;
        const key = [node.id, target.id].sort().join('--');
        if (!map.has(key)) {
          map.set(key, { from: node, to: target });
        }
      }
    }
    return Array.from(map.entries()).map(([key, val]) => ({ key, ...val }));
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.research-stagger-item',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: constellationRef.current,
            start: 'top 82%',
          },
        }
      );

      gsap.fromTo(
        '.constellation-edge',
        { strokeDashoffset: 400 },
        {
          strokeDashoffset: 0,
          duration: 1.2,
          stagger: 0.06,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: constellationRef.current,
            start: 'top 80%',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="research"
      className="py-32 bg-[#101010] border-t border-white/10 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16 pb-8 border-b border-white/10">
          <div>
            <div className="text-xs font-mono uppercase tracking-[0.25em] text-[#C5A77D] mb-3">
              05 · Interactive Technical Constellation
            </div>
            <h2 className="text-3xl md:text-5xl font-serif font-bold text-[#F4F0E9] tracking-tight">
              RESEARCH INTERESTS.
            </h2>
          </div>
          <p className="text-sm font-mono text-[#A7A199] max-w-sm">
            Interconnected areas of theoretical study and technical curiosity across vision, intelligence, and mathematics.
          </p>
        </div>

        {/* Constellation + Staggered Editorial Selector */}
        <div
          ref={constellationRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
        >
          {/* Left: Interactive SVG Technical Constellation */}
          <div className="lg:col-span-7 rounded-2xl bg-[#141414] border border-white/10 relative overflow-hidden flex flex-col justify-between min-h-[380px] sm:min-h-[460px]">
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between text-[11px] font-mono text-[#A7A199]">
              <span className="text-[#C5A77D] uppercase tracking-widest">
                Domain Constellation
              </span>
              <span>Select a node to trace connections</span>
            </div>

            {/* Desktop & Tablet SVG Constellation */}
            <div className="hidden sm:flex flex-1 items-center justify-center p-4">
              <svg viewBox="0 0 960 490" className="w-full h-full select-none">
                {/* Connecting Constellation Edges */}
                {edges.map(({ key, from, to }) => {
                  const isConnected =
                    from.id === activeNode.id || to.id === activeNode.id;
                  return (
                    <line
                      key={key}
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke={
                        isConnected ? '#C5A77D' : 'rgba(255, 255, 255, 0.12)'
                      }
                      strokeWidth={isConnected ? 1.8 : 1}
                      strokeDasharray={isConnected ? '6 4' : '400'}
                      className="constellation-edge transition-colors duration-300"
                    />
                  );
                })}

                {/* Research Nodes */}
                {RESEARCH_NODES.map((node) => {
                  const isActive = node.id === activeNode.id;
                  const isNeighbor = activeNode.connections.includes(node.id);
                  return (
                    <g
                      key={node.id}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredId(node.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onClick={() => setSelectedId(node.id)}
                      role="button"
                      tabIndex={0}
                      aria-label={node.title}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedId(node.id);
                        }
                      }}
                    >
                      {/* Outer Halo Ring */}
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={isActive ? 24 : 18}
                        fill={
                          isActive
                            ? 'rgba(197, 167, 125, 0.16)'
                            : 'rgba(25, 25, 25, 0.9)'
                        }
                        stroke={
                          isActive
                            ? '#C5A77D'
                            : isNeighbor
                            ? 'rgba(197, 167, 125, 0.6)'
                            : 'rgba(255, 255, 255, 0.2)'
                        }
                        strokeWidth={isActive ? 1.8 : 1}
                        className="transition-all duration-300"
                      />

                      {/* Core Node Dot */}
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={isActive ? 6 : 4.5}
                        fill={
                          isActive
                            ? '#F4F0E9'
                            : isNeighbor
                            ? '#C5A77D'
                            : '#BFC3C8'
                        }
                      />

                      {/* Index + Short Label */}
                      <text
                        x={node.x}
                        y={node.y - 32}
                        textAnchor="middle"
                        fill={isActive ? '#C5A77D' : '#777'}
                        fontSize="11"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {node.index}
                      </text>
                      <text
                        x={node.x}
                        y={node.y + 40}
                        textAnchor="middle"
                        fill={
                          isActive
                            ? '#F4F0E9'
                            : isNeighbor
                            ? '#C5A77D'
                            : '#BFC3C8'
                        }
                        fontSize="13"
                        fontWeight={isActive ? '700' : '500'}
                        fontFamily="Plus Jakarta Sans, sans-serif"
                      >
                        {node.shortTitle}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Mobile Fallback Constellation Chips */}
            <div className="sm:hidden p-5 grid grid-cols-1 gap-2.5">
              {RESEARCH_NODES.map((node) => {
                const isActive = node.id === activeNode.id;
                return (
                  <button
                    key={node.id}
                    onClick={() => setSelectedId(node.id)}
                    className={`p-3.5 rounded-xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                      isActive
                        ? 'bg-[#22201B] border-[#C5A77D] text-[#F4F0E9]'
                        : 'bg-[#191919] border-white/10 text-[#A7A199]'
                    }`}
                  >
                    <span className="text-xs font-serif font-semibold">
                      {node.index} · {node.title}
                    </span>
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isActive ? 'bg-[#C5A77D]' : 'bg-white/20'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Selected Domain Summary Footer */}
            <div className="px-6 py-5 bg-[#191919] border-t border-white/10 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-[#C5A77D] uppercase tracking-wider">
                  ({activeNode.index}) {activeNode.title}
                </span>
                <span className="text-[#777]">
                  {activeNode.connections.length} Linked Domains
                </span>
              </div>
              <p className="text-sm text-[#F4F0E9] leading-relaxed">
                {activeNode.focus}
              </p>
              <p className="text-xs font-mono text-[#A7A199]">
                {activeNode.methods}
              </p>
            </div>
          </div>

          {/* Right: Staggered Editorial Topic Index */}
          <div className="lg:col-span-5 flex flex-col justify-between divide-y divide-white/10 border-y border-white/10">
            {RESEARCH_NODES.map((node) => {
              const isActive = node.id === activeNode.id;
              const isNeighbor = activeNode.connections.includes(node.id);
              return (
                <button
                  key={node.id}
                  onMouseEnter={() => setHoveredId(node.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => setSelectedId(node.id)}
                  className={`research-stagger-item py-5 px-4 text-left transition-all duration-200 flex items-center justify-between gap-4 cursor-pointer ${
                    isActive
                      ? 'bg-[#191919] pl-6'
                      : isNeighbor
                      ? 'bg-[#141414]/60 hover:bg-[#191919]'
                      : 'hover:bg-[#161616]'
                  }`}
                >
                  <div className="flex items-baseline gap-4 min-w-0">
                    <span
                      className={`font-mono text-xs shrink-0 ${
                        isActive ? 'text-[#C5A77D]' : 'text-[#777]'
                      }`}
                    >
                      ({node.index})
                    </span>
                    <span
                      className={`text-base sm:text-lg font-serif font-bold tracking-tight transition-colors ${
                        isActive
                          ? 'text-[#C5A77D]'
                          : isNeighbor
                          ? 'text-[#F4F0E9]'
                          : 'text-[#BFC3C8]'
                      }`}
                    >
                      {node.title}
                    </span>
                  </div>

                  <span
                    className={`w-2 h-2 rounded-full shrink-0 transition-all ${
                      isActive
                        ? 'bg-[#C5A77D] scale-125'
                        : isNeighbor
                        ? 'bg-[#C5A77D]/50'
                        : 'bg-white/10'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
