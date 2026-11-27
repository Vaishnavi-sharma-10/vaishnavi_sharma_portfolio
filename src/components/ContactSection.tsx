import React, { useState, useEffect, useRef } from 'react';
import { Mail, Phone, Github, Linkedin, Copy, Check, Send, ArrowUpRight } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const ContactSection: React.FC = () => {
  const [copiedType, setCopiedType] = useState<'email' | 'phone' | null>(null);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const channelsRef = useRef<HTMLDivElement>(null);
  const formBoxRef = useRef<HTMLDivElement>(null);

  const email = 'vaishnavi102518@gmail.com';
  const phone = '+91 7999629765';
  const github = 'https://github.com/Vaishnavi-sharma-10';
  const linkedin = 'https://www.linkedin.com/in/vaishnavi-sharma-4550b83a2/';

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Large heading reveal
      if (headingRef.current) {
        gsap.fromTo(
          headingRef.current,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: headingRef.current,
              start: 'top 85%',
            },
          }
        );
      }

      // 2. Staggered contact channel cards
      gsap.fromTo(
        '.contact-channel-item',
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.12,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: channelsRef.current,
            start: 'top 85%',
          },
        }
      );

      // 3. Form card reveal
      if (formBoxRef.current) {
        gsap.fromTo(
          formBoxRef.current,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: formBoxRef.current,
              start: 'top 85%',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const copyToClipboard = (text: string, type: 'email' | 'phone') => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => {
      setCopiedType(null);
    }, 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;
    setFormSubmitted(true);
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="py-32 bg-[#101010] border-t border-white/10 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-20 pb-8 border-b border-white/10">
          <div>
            <div className="text-xs font-mono uppercase tracking-[0.25em] text-[#C5A77D] mb-3">
              06 · Direct Channels
            </div>
            <h2
              ref={headingRef}
              className="text-3xl md:text-5xl lg:text-6xl font-serif font-bold text-[#F4F0E9] tracking-tight leading-tight"
            >
              HAVE AN INTERESTING IDEA? <br />
              <span className="text-[#C5A77D]">LET&apos;S CONNECT.</span>
            </h2>
          </div>
          <p className="text-sm font-mono text-[#A7A199] max-w-xs">
            Open for research collaborations, engineering internships, and creative technical dialogues.
          </p>
        </div>

        {/* 2-Column Contact Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Direct Credentials & External Links */}
          <div ref={channelsRef} className="lg:col-span-5 space-y-6">
            <p className="text-base text-[#BFC3C8] leading-relaxed">
              Whether you are looking to discuss Computer Vision pipelines, review real-time activity recognition models, or explore high-craft digital experiences, feel free to reach out directly.
            </p>

            {/* Direct Channel Cards */}
            <div className="space-y-4 pt-2">
              {/* Email */}
              <div className="contact-channel-item p-5 rounded-xl bg-[#191919] border border-white/10 hover:border-[#C5A77D]/50 hover:-translate-y-1 transition-all duration-300 flex items-center justify-between gap-4 shadow-lg">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-[#222222] flex items-center justify-center text-[#C5A77D] shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-[#A7A199]">
                      Direct Email
                    </div>
                    <a
                      href={`mailto:${email}`}
                      className="text-sm font-mono font-medium text-[#F4F0E9] hover:text-[#C5A77D] transition-colors truncate block"
                    >
                      {email}
                    </a>
                  </div>
                </div>
                <button
                  onClick={() => copyToClipboard(email, 'email')}
                  className="p-2 rounded-md bg-[#222222] text-[#A7A199] hover:text-[#F4F0E9] hover:bg-[#2a2a2a] transition-colors cursor-pointer shrink-0"
                  title="Copy email to clipboard"
                  aria-label="Copy email address"
                >
                  {copiedType === 'email' ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Phone */}
              <div className="contact-channel-item p-5 rounded-xl bg-[#191919] border border-white/10 hover:border-[#C5A77D]/50 hover:-translate-y-1 transition-all duration-300 flex items-center justify-between gap-4 shadow-lg">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-[#222222] flex items-center justify-center text-[#C5A77D] shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-[#A7A199]">
                      Phone / Mobile
                    </div>
                    <a
                      href={`tel:${phone}`}
                      className="text-sm font-mono font-medium text-[#F4F0E9] hover:text-[#C5A77D] transition-colors truncate block"
                    >
                      {phone}
                    </a>
                  </div>
                </div>
                <button
                  onClick={() => copyToClipboard(phone, 'phone')}
                  className="p-2 rounded-md bg-[#222222] text-[#A7A199] hover:text-[#F4F0E9] hover:bg-[#2a2a2a] transition-colors cursor-pointer shrink-0"
                  title="Copy phone number to clipboard"
                  aria-label="Copy phone number"
                >
                  {copiedType === 'phone' ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Social / Profiles */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <a
                  href={github}
                  target="_blank"
                  rel="noreferrer"
                  className="contact-channel-item p-4 rounded-xl bg-[#191919] border border-white/10 hover:border-[#C5A77D]/50 hover:-translate-y-1 transition-all duration-300 flex items-center justify-between group shadow-lg"
                >
                  <div className="flex items-center gap-2.5">
                    <Github className="w-4 h-4 text-[#C5A77D]" />
                    <span className="text-xs font-mono font-medium text-[#F4F0E9]">GitHub</span>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#A7A199] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>

                <a
                  href={linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="contact-channel-item p-4 rounded-xl bg-[#191919] border border-white/10 hover:border-[#C5A77D]/50 hover:-translate-y-1 transition-all duration-300 flex items-center justify-between group shadow-lg"
                >
                  <div className="flex items-center gap-2.5">
                    <Linkedin className="w-4 h-4 text-[#C5A77D]" />
                    <span className="text-xs font-mono font-medium text-[#F4F0E9]">LinkedIn</span>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#A7A199] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Direct Message Transmission Form */}
          <div ref={formBoxRef} className="lg:col-span-7">
            <div className="p-8 md:p-10 rounded-2xl bg-[#191919] border border-white/10 shadow-2xl">
              <div className="text-xs font-mono uppercase tracking-wider text-[#C5A77D] mb-2">
                Direct Inquiry
              </div>
              <h3 className="text-2xl font-serif font-bold text-[#F4F0E9] mb-6">
                Send a Message
              </h3>

              {formSubmitted ? (
                <div className="py-12 flex flex-col items-center justify-center text-center space-y-4 animate-in fade-in duration-300">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                    <Check className="w-6 h-6" />
                  </div>
                  <h4 className="text-lg font-serif font-semibold text-[#F4F0E9]">
                    Message Transmitted
                  </h4>
                  <p className="text-xs text-[#A7A199] max-w-sm">
                    Thank you for reaching out, {formData.name}. Your note has been received and you will hear back promptly at {formData.email}.
                  </p>
                  <button
                    onClick={() => {
                      setFormSubmitted(false);
                      setFormData({ name: '', email: '', subject: '', message: '' });
                    }}
                    className="mt-4 px-4 py-2 text-xs font-mono uppercase tracking-wider text-[#C5A77D] hover:underline cursor-pointer"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A7A199] mb-1.5">
                        Your Name
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Alex Mercer"
                        className="w-full px-4 py-3 rounded-lg bg-[#141414] border border-white/10 text-sm text-[#F4F0E9] placeholder-[#555] focus:outline-none focus:border-[#C5A77D] transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A7A199] mb-1.5">
                        Your Email
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="alex@domain.com"
                        className="w-full px-4 py-3 rounded-lg bg-[#141414] border border-white/10 text-sm text-[#F4F0E9] placeholder-[#555] focus:outline-none focus:border-[#C5A77D] transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A7A199] mb-1.5">
                      Subject
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      placeholder="Collaboration / Posture AI Inquiry"
                      className="w-full px-4 py-3 rounded-lg bg-[#141414] border border-white/10 text-sm text-[#F4F0E9] placeholder-[#555] focus:outline-none focus:border-[#C5A77D] transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A7A199] mb-1.5">
                      Message
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Write your note or project details here..."
                      className="w-full px-4 py-3 rounded-lg bg-[#141414] border border-white/10 text-sm text-[#F4F0E9] placeholder-[#555] focus:outline-none focus:border-[#C5A77D] transition-colors resize-none"
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-between">
                    <span className="text-[11px] font-mono text-[#777]">
                      Direct to inbox
                    </span>
                    <button
                      type="submit"
                      className="flex items-center gap-2 px-6 py-3 rounded-md bg-[#C5A77D] hover:bg-[#d6bc95] text-[#101010] text-xs font-semibold tracking-wider transition-all cursor-pointer shadow-md active:scale-95 hover:shadow-[#C5A77D]/20 hover:-translate-y-0.5 duration-200"
                    >
                      <span>TRANSMIT MESSAGE</span>
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
