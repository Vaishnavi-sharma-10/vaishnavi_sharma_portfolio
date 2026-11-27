import React, { useEffect, useRef } from 'react';
import { Sparkles, Eye, Code, Brain } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const AboutSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const portraitContainerRef = useRef<HTMLDivElement>(null);
  const portraitImgRef = useRef<HTMLImageElement>(null);
  const bgTextRef = useRef<HTMLDivElement>(null);
  const textContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Background typography parallax drift
      if (bgTextRef.current) {
        gsap.fromTo(
          bgTextRef.current,
          { x: 80 },
          {
            x: -80,
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.5,
            },
          }
        );
      }

      // 2. Portrait parallax effect
      if (portraitImgRef.current && portraitContainerRef.current) {
        gsap.fromTo(
          portraitImgRef.current,
          { yPercent: -8, scale: 1.06 },
          {
            yPercent: 8,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: portraitContainerRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }

      // 3. Editorial text reveal
      gsap.fromTo(
        '.about-reveal-text',
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: textContentRef.current,
            start: 'top 80%',
          },
        }
      );

      // 4. Staggered pillar cards reveal
      gsap.fromTo(
        '.about-pillar-card',
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.12,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.about-pillar-card',
            start: 'top 85%',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="py-32 bg-[#101010] border-t border-white/10 relative overflow-hidden"
    >
      {/* Parallax Background Typography */}
      <div
        ref={bgTextRef}
        className="absolute top-12 left-0 right-0 pointer-events-none opacity-[0.035] whitespace-nowrap select-none overflow-hidden"
      >
        <span className="text-[13rem] font-serif font-black tracking-widest text-[#F4F0E9] uppercase">
          INTELLIGENCE · DESIGN · RIGOR ·
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-10 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-20 pb-8 border-b border-white/10">
          <div>
            <div className="text-xs font-mono uppercase tracking-[0.25em] text-[#C5A77D] mb-3">
              01 · Identity &amp; Philosophy
            </div>
            <h2 className="text-3xl md:text-5xl font-serif font-bold text-[#F4F0E9] tracking-tight">
              A LITTLE ABOUT ME.
            </h2>
          </div>
          <p className="text-sm font-mono text-[#A7A199] max-w-xs">
            B.Tech in Computer Science &amp; Design · MITS Gwalior · Class of 2029
          </p>
        </div>

        {/* Editorial 2-Column Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Portrait & Visual Persona */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div
              ref={portraitContainerRef}
              className="relative rounded-2xl overflow-hidden border border-white/15 bg-[#191919] group shadow-2xl"
            >
              <img
                ref={portraitImgRef}
                src="/assets/vaishnavi-front.png"
                alt="Vaishnavi Sharma — Computer Science & Design"
                className="w-full aspect-[4/5] object-cover object-top"
                loading="lazy"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none" />
              <div className="absolute bottom-6 left-6 right-6 text-left">
                <span className="text-xs font-mono uppercase tracking-widest text-[#C5A77D] block mb-1">
                  Design Technologist
                </span>
                <p className="text-xl font-serif font-semibold text-[#F4F0E9]">
                  Vaishnavi Sharma
                </p>
                <div className="flex items-center gap-2 text-xs text-[#BFC3C8] mt-1 font-mono">
                  <span>MITS Gwalior</span>
                  <span aria-hidden="true">·</span>
                  <span>Computer Science &amp; Design</span>
                </div>
              </div>
            </div>

            {/* Monograph Quote Card */}
            <div className="p-7 rounded-xl bg-[#191919] border border-white/10 text-left hover:border-[#C5A77D]/30 transition-colors">
              <span className="text-4xl font-serif text-[#C5A77D] leading-none block mb-2">&ldquo;</span>
              <p className="text-sm italic text-[#F4F0E9] leading-relaxed">
                I believe the most compelling engineering lives where computational rigor meets aesthetic refinement.
              </p>
              <div className="mt-4 text-[11px] font-mono uppercase tracking-wider text-[#A7A199]">
                Core Working Ethos
              </div>
            </div>
          </div>

          {/* Right Column: Editorial Narrative & Three Pillars */}
          <div ref={textContentRef} className="lg:col-span-7 flex flex-col gap-10 text-left">
            <div className="space-y-6">
              <p className="about-reveal-text text-xl md:text-2xl font-serif text-[#F4F0E9] leading-snug">
                I&apos;m Vaishnavi, a Computer Science &amp; Design undergraduate at Madhav Institute of Technology and Science, Gwalior.
              </p>
              <p className="about-reveal-text text-base text-[#A7A199] leading-relaxed">
                I enjoy exploring technology, building practical applications and experimenting with creative digital experiences.
              </p>
              <p className="about-reveal-text text-base text-[#A7A199] leading-relaxed">
                My interests lie in Computer Vision, Artificial Intelligence, software development and the intersection of technology and design. Whether constructing real-time pose estimation pipelines using OpenCV and MediaPipe or crafting sensory web interactions, I focus on systems that are structurally sound and humanly engaging.
              </p>
            </div>

            {/* Three Focus Pillars */}
            <div className="space-y-6 pt-6 border-t border-white/10">
              <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C5A77D]">
                Core Exploration Tracks
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="about-pillar-card p-6 rounded-lg bg-[#191919] border border-white/10 flex flex-col justify-between hover:border-[#C5A77D]/50 hover:-translate-y-1 transition-all duration-300 shadow-md">
                  <div>
                    <div className="w-8 h-8 rounded-md bg-[#222222] flex items-center justify-center text-[#C5A77D] mb-4">
                      <Eye className="w-4 h-4" />
                    </div>
                    <h3 className="text-sm font-semibold text-[#F4F0E9] mb-2">
                      Computer Vision
                    </h3>
                    <p className="text-xs text-[#A7A199] leading-relaxed">
                      Landmark tracking, spatial coordinate extraction, and real-time activity analysis via OpenCV and MediaPipe.
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/5 text-[11px] font-mono text-[#C5A77D]">
                    OpenCV · MediaPipe
                  </div>
                </div>

                <div className="about-pillar-card p-6 rounded-lg bg-[#191919] border border-white/10 flex flex-col justify-between hover:border-[#C5A77D]/50 hover:-translate-y-1 transition-all duration-300 shadow-md">
                  <div>
                    <div className="w-8 h-8 rounded-md bg-[#222222] flex items-center justify-center text-[#C5A77D] mb-4">
                      <Brain className="w-4 h-4" />
                    </div>
                    <h3 className="text-sm font-semibold text-[#F4F0E9] mb-2">
                      Artificial Intelligence
                    </h3>
                    <p className="text-xs text-[#A7A199] leading-relaxed">
                      Supervised &amp; unsupervised learning paradigms, mathematical foundations in linear algebra and probability.
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/5 text-[11px] font-mono text-[#C5A77D]">
                    NumPy · Pandas · ML
                  </div>
                </div>

                <div className="about-pillar-card p-6 rounded-lg bg-[#191919] border border-white/10 flex flex-col justify-between hover:border-[#C5A77D]/50 hover:-translate-y-1 transition-all duration-300 shadow-md">
                  <div>
                    <div className="w-8 h-8 rounded-md bg-[#222222] flex items-center justify-center text-[#C5A77D] mb-4">
                      <Code className="w-4 h-4" />
                    </div>
                    <h3 className="text-sm font-semibold text-[#F4F0E9] mb-2">
                      Creative Technology
                    </h3>
                    <p className="text-xs text-[#A7A199] leading-relaxed">
                      Transformative canvas shaders, interactive 3D spaces, editorial visual layouts, and responsive interaction logic.
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/5 text-[11px] font-mono text-[#C5A77D]">
                    HTML · CSS · Canvas
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
