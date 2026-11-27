import React from 'react';
import { ArrowUp } from 'lucide-react';

export const Footer: React.FC = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#101010] border-t border-white/10 py-16 text-[#A7A199] text-xs">
      <div className="max-w-7xl mx-auto px-6 md:px-10 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex flex-col items-center md:items-start gap-1">
          <span className="text-base font-serif font-bold text-[#F4F0E9] tracking-wider">
            VAISHNAVI SHARMA
          </span>
          <span className="font-mono text-[11px] text-[#777]">
            Computer Science &amp; Design · MITS Gwalior
          </span>
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-6 font-medium text-xs">
          <a href="#about" className="hover:text-[#F4F0E9] transition-colors">
            About
          </a>
          <a href="#projects" className="hover:text-[#F4F0E9] transition-colors">
            Projects
          </a>
          <a href="#skills" className="hover:text-[#F4F0E9] transition-colors">
            Skills
          </a>
          <a href="#education" className="hover:text-[#F4F0E9] transition-colors">
            Journey
          </a>
          <a href="#research" className="hover:text-[#F4F0E9] transition-colors">
            Research
          </a>
          <a href="#contact" className="hover:text-[#F4F0E9] transition-colors">
            Contact
          </a>
        </nav>

        <div className="flex items-center gap-6">
          <span className="font-mono text-[11px] text-[#777]">
            © 2026 Vaishnavi Sharma
          </span>
          <button
            onClick={scrollToTop}
            className="flex items-center gap-1.5 p-2 rounded-md bg-[#191919] border border-white/10 hover:border-[#C5A77D] hover:text-[#C5A77D] transition-colors cursor-pointer text-[11px] font-mono uppercase"
            aria-label="Scroll to top"
          >
            <span>Top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
