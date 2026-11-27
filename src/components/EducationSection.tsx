import React, { useEffect, useRef } from 'react';
import { GraduationCap, Calendar, MapPin, Compass, Eye, Code2, Sparkles, BookOpen } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface JourneyStep {
  index: string;
  phase: string;
  title: string;
  summary: string;
  focus: string;
  icon: React.ComponentType<{ className?: string }>;
}

const JOURNEY_STEPS: JourneyStep[] = [
  {
    index: '01',
    phase: 'Academic Foundation',
    title: 'Computer Science & Design Background',
    summary:
      'Building a cross-disciplinary foundation at MITS Gwalior that pairs core computer science engineering—data structures, algorithms, and systems thinking—with human-centered design principles.',
    focus: 'CS Core · Design Thinking · Mathematical Rigor',
    icon: BookOpen,
  },
  {
    index: '02',
    phase: 'Technical Learning Journey',
    title: 'Systems Programming to Visual Computing',
    summary:
      'Progressing from foundational C and C++ programming and algorithmic problem solving into Python-driven scientific computing with NumPy, Pandas, and Matplotlib alongside modern web architecture.',
    focus: 'Python · C / C++ · Algorithms · Web Standards',
    icon: Code2,
  },
  {
    index: '03',
    phase: 'Domain Specialization',
    title: 'Interest in Artificial Intelligence & Computer Vision',
    summary:
      'Drawn to how machines perceive spatial geometry and human motion—exploring supervised and unsupervised learning fundamentals alongside real-time optical processing pipelines.',
    focus: 'Artificial Intelligence · Computer Vision · Machine Learning',
    icon: Eye,
  },
  {
    index: '04',
    phase: 'Applied Engineering',
    title: 'Posture AI — Real-Time Activity Recognition',
    summary:
      'Translating vision concepts into a working webcam-based system built with Python, OpenCV, and MediaPipe Pose Landmarker to detect body landmarks, analyze posture, and classify sitting, standing, walking, and running.',
    focus: 'OpenCV · MediaPipe Pose Landmarker · Posture Analysis',
    icon: Compass,
  },
  {
    index: '05',
    phase: 'Ongoing Direction',
    title: 'Research & Creative Software Development',
    summary:
      'Continuing to investigate human pose estimation, activity recognition, and the mathematical foundations of AI while crafting expressive, interactive digital experiences on the web.',
    focus: 'Pose Estimation · Creative Development · Research Inquiry',
    icon: Sparkles,
  },
];

export const EducationSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineSpineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Draw timeline vertical line on scroll
      if (timelineSpineRef.current) {
        gsap.fromTo(
          timelineSpineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 70%',
              end: 'bottom 85%',
              scrub: 1.2,
            },
          }
        );
      }

      // 2. Sequential reveal of education & journey cards
      gsap.fromTo(
        '.edu-milestone-card',
        { x: -30, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.16,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.edu-milestone-card',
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
      id="education"
      className="py-32 bg-[#101010] border-t border-white/10 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-20 pb-8 border-b border-white/10">
          <div>
            <div className="text-xs font-mono uppercase tracking-[0.25em] text-[#C5A77D] mb-3">
              04 · Education &amp; Journey
            </div>
            <h2 className="text-3xl md:text-5xl font-serif font-bold text-[#F4F0E9] tracking-tight">
              EDUCATION &amp; JOURNEY.
            </h2>
          </div>
          <p className="text-sm font-mono text-[#A7A199] max-w-sm">
            Academic grounding in Computer Science &amp; Design paired with a focused progression into AI, Computer Vision, and creative engineering.
          </p>
        </div>

        {/* Minimal Education Block */}
        <div className="edu-milestone-card mb-16 p-8 md:p-10 rounded-2xl bg-[#191919] border border-white/10 hover:border-[#C5A77D]/40 transition-all shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="text-xs font-mono text-[#C5A77D] uppercase tracking-wider">
                Education
              </div>
              <h3 className="text-2xl md:text-3xl font-serif font-bold text-[#F4F0E9]">
                B.Tech — Computer Science &amp; Design
              </h3>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#BFC3C8]">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-[#C5A77D] shrink-0" />
                  <span>Madhav Institute of Technology and Science (MITS), Gwalior</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#A7A199] shrink-0" />
                  <span>Gwalior, India</span>
                </div>
              </div>
            </div>

            <div className="shrink-0 flex items-center gap-2.5 px-5 py-3 rounded-lg bg-[#222222] border border-white/5 text-xs font-mono text-[#F4F0E9]">
              <Calendar className="w-4 h-4 text-[#C5A77D] shrink-0" />
              <span>Expected Graduation: 2029</span>
            </div>
          </div>
        </div>

        {/* Animated Vertical Journey Timeline */}
        <div className="relative pl-6 md:pl-10 space-y-8">
          {/* Timeline Spine Line */}
          <div className="absolute top-4 bottom-4 left-0 w-[2px] bg-white/10">
            <div
              ref={timelineSpineRef}
              className="w-full h-full bg-gradient-to-b from-[#C5A77D] via-[#F4F0E9] to-[#C5A77D] origin-top shadow-[0_0_10px_rgba(197,167,125,0.8)]"
            />
          </div>

          {JOURNEY_STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isHighlighted = idx === 3 || idx === 0;
            return (
              <div key={step.index} className="edu-milestone-card relative">
                {/* Timeline node */}
                <div
                  className={`absolute -left-[31px] md:-left-[47px] top-8 w-4 h-4 rounded-full bg-[#101010] border-2 flex items-center justify-center ${
                    isHighlighted ? 'border-[#C5A77D]' : 'border-white/40'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isHighlighted ? 'bg-[#C5A77D]' : 'bg-white/40'
                    }`}
                  />
                </div>

                <div className="p-7 md:p-8 rounded-2xl bg-[#191919] border border-white/10 hover:border-[#C5A77D]/40 transition-all shadow-lg">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-2.5 max-w-3xl">
                      <div className="flex items-center gap-3 text-xs font-mono uppercase tracking-wider text-[#C5A77D]">
                        <span>{step.index}</span>
                        <span aria-hidden="true">·</span>
                        <span>{step.phase}</span>
                      </div>
                      <h4 className="text-xl md:text-2xl font-serif font-semibold text-[#F4F0E9]">
                        {step.title}
                      </h4>
                      <p className="text-sm text-[#A7A199] leading-relaxed">
                        {step.summary}
                      </p>
                    </div>

                    <div className="w-10 h-10 rounded-lg bg-[#222222] border border-white/5 flex items-center justify-center text-[#C5A77D] shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/5 text-[11px] font-mono text-[#BFC3C8]">
                    {step.focus}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
