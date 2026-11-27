import React, { useEffect } from 'react';
import { X, Download, Printer, ExternalLink, GraduationCap, Code2, Mail, Phone, MapPin } from 'lucide-react';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ResumeModal: React.FC<ResumeModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-3xl max-h-[90vh] bg-[#141414] border border-white/15 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Control Bar */}
        <div className="p-4 sm:px-8 border-b border-white/10 flex items-center justify-between bg-[#191919]">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C5A77D]" />
            <span className="text-xs font-mono uppercase tracking-wider text-[#F4F0E9]">
              Academic &amp; Technical Curriculum Vitae
            </span>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/assets/Vaishnavi_Sharma_Resume.pdf"
              download="Vaishnavi_Sharma_Resume.pdf"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#C5A77D] hover:bg-[#d6bc95] text-[#101010] text-xs font-semibold tracking-wider transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>DOWNLOAD PDF</span>
            </a>

            <button
              onClick={handlePrint}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#222222] hover:bg-[#2a2a2a] text-[#F4F0E9] border border-white/10 text-xs font-mono transition-colors cursor-pointer"
              title="Print CV"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-md text-[#A7A199] hover:text-[#F4F0E9] hover:bg-[#222222] transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Formatted Resume Content */}
        <div className="p-6 sm:p-10 overflow-y-auto space-y-8 bg-[#141414] text-[#F4F0E9]">
          {/* Header Lockup */}
          <div className="border-b border-white/10 pb-6">
            <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight text-[#F4F0E9]">
              VAISHNAVI SHARMA
            </h1>
            <p className="text-sm font-medium text-[#C5A77D] mt-1">
              Computer Science &amp; Design Undergraduate · AI &amp; Computer Vision Enthusiast
            </p>
            <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-xs font-mono text-[#A7A199] mt-3">
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-[#C5A77D]" />
                vaishnavi102518@gmail.com
              </span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-[#C5A77D]" />
                +91 7999629765
              </span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#C5A77D]" />
                Gwalior, Madhya Pradesh, India
              </span>
            </div>
          </div>

          {/* Education */}
          <div className="space-y-3">
            <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-[#C5A77D]">
              Education
            </h2>
            <div className="p-4 rounded-lg bg-[#191919] border border-white/5 space-y-1.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <div className="font-semibold text-sm text-[#F4F0E9]">
                  B.Tech — Computer Science &amp; Design
                </div>
                <div className="text-xs font-mono text-[#A7A199]">
                  Expected Graduation: 2029
                </div>
              </div>
              <div className="text-xs text-[#BFC3C8]">
                Madhav Institute of Technology and Science (MITS), Gwalior
              </div>
            </div>
          </div>

          {/* Featured Technical Project */}
          <div className="space-y-3">
            <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-[#C5A77D]">
              Featured Technical Work
            </h2>
            <div className="p-4 rounded-lg bg-[#191919] border border-white/5 space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-semibold text-sm text-[#F4F0E9]">
                  Posture AI — Real-Time Human Activity Recognition
                </h3>
                <span className="text-[11px] font-mono text-[#C5A77D]">Python · OpenCV · MediaPipe</span>
              </div>
              <p className="text-xs text-[#A7A199] leading-relaxed">
                Developed a working computer vision system that ingests webcam video feeds in real time, extracts 33 3D spatial body landmarks using MediaPipe Pose Landmarker, and identifies physical activities (Sitting, Standing, Walking, Running) alongside postural spinal alignment analysis.
              </p>
              <ul className="text-xs text-[#A7A199] space-y-1 pl-4 list-disc marker:text-[#C5A77D]">
                <li>Webcam-based streaming visual ingestion and frame normalization.</li>
                <li>Real-time kinematic joint angle computation and center-of-gravity monitoring.</li>
                <li>Automated heuristic classification across four posture regimes.</li>
              </ul>
            </div>
          </div>

          {/* Technical Skills Summary */}
          <div className="space-y-3">
            <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-[#C5A77D]">
              Skills &amp; Methodologies
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-[#191919] border border-white/5">
                <strong className="text-[#F4F0E9] block mb-1">Programming &amp; Core:</strong>
                <span className="text-[#A7A199]">Python (Intermediate), C, C++, Data Structures &amp; Algorithms, Object-Oriented Programming</span>
              </div>
              <div className="p-3 rounded-lg bg-[#191919] border border-white/5">
                <strong className="text-[#F4F0E9] block mb-1">Computer Vision &amp; AI:</strong>
                <span className="text-[#A7A199]">OpenCV, MediaPipe Pose Landmarker, Pose Estimation, Activity Recognition, Supervised/Unsupervised ML</span>
              </div>
              <div className="p-3 rounded-lg bg-[#191919] border border-white/5">
                <strong className="text-[#F4F0E9] block mb-1">Libraries &amp; Tooling:</strong>
                <span className="text-[#A7A199]">NumPy, Pandas, Matplotlib, GitHub, Visual Studio Code</span>
              </div>
              <div className="p-3 rounded-lg bg-[#191919] border border-white/5">
                <strong className="text-[#F4F0E9] block mb-1">Mathematical Foundations:</strong>
                <span className="text-[#A7A199]">Linear Algebra, Multivariable Calculus, Probability &amp; Statistics</span>
              </div>
            </div>
          </div>

          {/* Note regarding PDF file */}
          <div className="p-3.5 rounded-lg bg-[#191919]/60 border border-white/5 text-[11px] font-mono text-[#777] flex items-center justify-between">
            <span>Primary PDF Target: /assets/Vaishnavi_Sharma_Resume.pdf</span>
            <span className="text-[#C5A77D]">Version 2026.1</span>
          </div>
        </div>
      </div>
    </div>
  );
};
