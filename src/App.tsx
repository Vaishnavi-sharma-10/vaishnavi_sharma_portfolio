import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { ScrollProgress } from './components/ScrollProgress';
import { CustomCursor } from './components/CustomCursor';
import { BrushRevealHero } from './components/BrushRevealHero';
import { AboutSection } from './components/AboutSection';
import { ProjectsSection } from './components/ProjectsSection';
import { SkillsSection } from './components/SkillsSection';
import { ComputerVisionLab } from './components/ComputerVisionLab';
import { EngineeringWorkspace } from './components/EngineeringWorkspace';
import { EducationSection } from './components/EducationSection';
import { ResearchSection } from './components/ResearchSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ResumeModal } from './components/ResumeModal';

export default function App() {
  const [resumeOpen, setResumeOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#101010] text-[#F4F0E9] selection:bg-[#C5A77D]/30 selection:text-[#F4F0E9] relative">
      {/* Global Scroll Progress Indicator */}
      <ScrollProgress />

      {/* Global Interactive Custom Cursor */}
      <CustomCursor />

      {/* 3-Zone Fixed Navbar */}
      <Navbar onOpenResume={() => setResumeOpen(true)} />

      {/* Signature Dual Canvas Brush Reveal Hero */}
      <BrushRevealHero onOpenResume={() => setResumeOpen(true)} />

      {/* Animated Monograph Sections */}
      <main>
        <AboutSection />
        <ProjectsSection />
        <SkillsSection />
        <ComputerVisionLab />
        <EngineeringWorkspace />
        <EducationSection />
        <ResearchSection />
        <ContactSection />
      </main>

      {/* Editorial Footer */}
      <Footer />

      {/* Academic Resume / Credentials Modal */}
      <ResumeModal isOpen={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}
