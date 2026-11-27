import React, { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Copy, Check, Terminal } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

type WorkspaceTabId = 'python' | 'cpp' | 'computer-vision' | 'problem-solving';

interface CodeSnippet {
  id: WorkspaceTabId;
  tabLabel: string;
  filename: string;
  language: string;
  contextTitle: string;
  contextDescription: string;
  disclaimer: string;
  lines: string[];
}

const SNIPPETS: CodeSnippet[] = [
  {
    id: 'python',
    tabLabel: 'Python',
    filename: 'joint_geometry.py',
    language: 'Python',
    contextTitle: 'Vector Angle Computation',
    contextDescription:
      'Learning example demonstrating how 2D coordinate points from a joint triplet (hip, knee, ankle) can be converted into an interior angle using trigonometric atan2.',
    disclaimer: 'Illustrative learning snippet · Geometric utility pattern',
    lines: [
      'import math',
      '',
      'def calculate_joint_angle(a: tuple, b: tuple, c: tuple) -> float:',
      '    """Compute the interior angle at vertex b given 2D points a, b, c."""',
      '    radians = math.atan2(c[1] - b[1], c[0] - b[0]) - math.atan2(',
      '        a[1] - b[1], a[0] - b[0]',
      '    )',
      '    angle = abs(math.degrees(radians))',
      '    if angle > 180.0:',
      '        angle = 360.0 - angle',
      '    return round(angle, 2)',
    ],
  },
  {
    id: 'cpp',
    tabLabel: 'C++',
    filename: 'pose_history_buffer.cpp',
    language: 'C++',
    contextTitle: 'Object-Oriented Ring Buffer',
    contextDescription:
      'Fixed-capacity circular buffer written in C++ to practice object-oriented encapsulation and O(1) recent-state windowing without dynamic reallocation.',
    disclaimer: 'Illustrative learning snippet · Data structures & OOP',
    lines: [
      '#include <array>',
      '#include <cstddef>',
      '',
      'template <typename T, std::size_t Capacity>',
      'class FrameWindow {',
      'private:',
      '    std::array<T, Capacity> buffer_{};',
      '    std::size_t head_ = 0;',
      '    std::size_t count_ = 0;',
      '',
      'public:',
      '    void push(const T& sample) {',
      '        buffer_[head_] = sample;',
      '        head_ = (head_ + 1) % Capacity;',
      '        if (count_ < Capacity) ++count_;',
      '    }',
      '',
      '    std::size_t size() const { return count_; }',
      '};',
    ],
  },
  {
    id: 'computer-vision',
    tabLabel: 'Computer Vision',
    filename: 'vision_pipeline_concept.py',
    language: 'Python · OpenCV · MediaPipe',
    contextTitle: 'Conceptual Frame & Landmark Loop',
    contextDescription:
      'High-level structural pattern showing how OpenCV video capture frames are converted to RGB and passed into MediaPipe Pose Landmarker for coordinate inspection.',
    disclaimer: 'Conceptual pipeline example · Not full Posture AI production code',
    lines: [
      'import cv2',
      'import mediapipe as mp',
      '',
      '# Conceptual frame loop: Camera Input -> Pose Detection -> Landmarks',
      'pose_module = mp.solutions.pose',
      'capture = cv2.VideoCapture(0)',
      '',
      'with pose_module.Pose(min_detection_confidence=0.5) as detector:',
      '    while capture.isOpened():',
      '        ok, frame = capture.read()',
      '        if not ok:',
      '            break',
      '        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)',
      '        result = detector.process(rgb_frame)',
      '        # Inspect result.pose_landmarks when detected',
      'capture.release()',
    ],
  },
  {
    id: 'problem-solving',
    tabLabel: 'Problem Solving',
    filename: 'sliding_window_stability.py',
    language: 'Algorithms',
    contextTitle: 'Sliding Window Majority Check',
    contextDescription:
      'Algorithmic exercise combining hash-map frequency counting with a sliding window to stabilize noisy discrete sequences in O(n) time.',
    disclaimer: 'Illustrative algorithmic exercise · DSA practice',
    lines: [
      'from collections import Counter',
      '',
      'def dominant_window_state(states: list[str], window: int) -> list[str]:',
      '    """Return the most frequent label in each sliding window of size k."""',
      '    if window <= 0 or window > len(states):',
      '        return []',
      '',
      '    counts = Counter(states[:window])',
      '    result = [counts.most_common(1)[0][0]]',
      '',
      '    for idx in range(window, len(states)):',
      '        counts[states[idx]] += 1',
      '        counts[states[idx - window]] -= 1',
      '        result.append(counts.most_common(1)[0][0])',
      '    return result',
    ],
  },
];

// Restrained syntax highlighter matching obsidian, warm ivory, champagne gold & silver palette
function highlightCodeLine(line: string): React.ReactNode {
  const commentIndex = line.indexOf('#');
  const cppCommentIndex = line.indexOf('//');
  const splitAt =
    commentIndex !== -1 && (cppCommentIndex === -1 || commentIndex < cppCommentIndex)
      ? commentIndex
      : cppCommentIndex;

  const codePart = splitAt !== -1 ? line.slice(0, splitAt) : line;
  const commentPart = splitAt !== -1 ? line.slice(splitAt) : '';

  const tokenRegex =
    /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:import|from|def|return|if|for|in|while|break|with|as|class|private|public|template|typename|const|void|float|int|bool|list|str|tuple|std)\b|\b\d+(?:\.\d+)?\b)/g;

  const nodes: React.ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(codePart)) !== null) {
    if (match.index > lastIdx) {
      nodes.push(codePart.slice(lastIdx, match.index));
    }
    const token = match[0];
    if (token.startsWith('"') || token.startsWith("'")) {
      nodes.push(
        <span key={match.index} className="text-[#BFC3C8]">
          {token}
        </span>
      );
    } else if (/^\d/.test(token)) {
      nodes.push(
        <span key={match.index} className="text-[#C5A77D]">
          {token}
        </span>
      );
    } else {
      nodes.push(
        <span key={match.index} className="text-[#C5A77D] font-semibold">
          {token}
        </span>
      );
    }
    lastIdx = tokenRegex.lastIndex;
  }

  if (lastIdx < codePart.length) {
    nodes.push(codePart.slice(lastIdx));
  }

  return (
    <>
      {nodes}
      {commentPart && <span className="text-[#6F6A63] italic">{commentPart}</span>}
    </>
  );
}

export const EngineeringWorkspace: React.FC = () => {
  const [activeTab, setActiveTab] = useState<WorkspaceTabId>('python');
  const [copied, setCopied] = useState(false);
  const [visibleLines, setVisibleLines] = useState<number>(999);

  const sectionRef = useRef<HTMLElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);

  const currentSnippet =
    SNIPPETS.find((s) => s.id === activeTab) || SNIPPETS[0];

  // GSAP ScrollTrigger entrance
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (editorRef.current) {
        gsap.fromTo(
          editorRef.current,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: editorRef.current,
              start: 'top 82%',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Subtle line-by-line typing reveal on tab change
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setVisibleLines(currentSnippet.lines.length);
      return;
    }

    setVisibleLines(1);
    let line = 1;
    const timer = window.setInterval(() => {
      line += 1;
      setVisibleLines(line);
      if (line >= currentSnippet.lines.length) {
        window.clearInterval(timer);
      }
    }, 38);

    return () => window.clearInterval(timer);
  }, [activeTab, currentSnippet.lines.length]);

  const handleCopy = () => {
    navigator.clipboard.writeText(currentSnippet.lines.join('\n'));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      ref={sectionRef}
      id="workspace"
      className="py-32 bg-[#101010] border-t border-white/10 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 pb-8 border-b border-white/10">
          <div>
            <div className="text-xs font-mono uppercase tracking-[0.25em] text-[#C5A77D] mb-3">
              03C · Engineering Workspace
            </div>
            <h2 className="text-3xl md:text-5xl font-serif font-bold text-[#F4F0E9] tracking-tight">
              CODE &amp; PROBLEM SOLVING.
            </h2>
          </div>
          <p className="text-sm font-mono text-[#A7A199] max-w-sm">
            Readable conceptual patterns across Python, C++, visual processing pipelines, and algorithmic reasoning.
          </p>
        </div>

        {/* Code Editor Container */}
        <div
          ref={editorRef}
          className="rounded-2xl bg-[#141414] border border-white/10 overflow-hidden shadow-2xl"
        >
          {/* Editor Top Tab Strip */}
          <div className="px-4 sm:px-6 py-3 bg-[#191919] border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
              <Terminal className="w-4 h-4 text-[#C5A77D] shrink-0 mr-1" />
              {SNIPPETS.map((snippet) => {
                const isActive = snippet.id === activeTab;
                return (
                  <button
                    key={snippet.id}
                    onClick={() => setActiveTab(snippet.id)}
                    className={`px-3.5 py-1.5 rounded-md text-xs font-mono whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#222222] text-[#C5A77D] border border-[#C5A77D]/40 font-semibold'
                        : 'text-[#A7A199] hover:text-[#F4F0E9] border border-transparent'
                    }`}
                  >
                    {snippet.tabLabel}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
              <span className="text-[11px] font-mono text-[#777] hidden md:inline">
                {currentSnippet.filename}
              </span>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#222222] hover:bg-[#2a2a2a] border border-white/10 text-xs font-mono text-[#F4F0E9] transition-colors cursor-pointer"
                aria-label="Copy code snippet"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#C5A77D]" />
                    <span className="text-[#C5A77D]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#A7A199]" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Editor Split: Code Viewport + Context Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
            {/* Code Viewport (scrolls horizontally only inside itself) */}
            <div className="lg:col-span-8 bg-[#121212] p-5 sm:p-8 overflow-x-auto">
              <pre className="font-mono text-xs sm:text-[13px] leading-6 text-[#F4F0E9] min-w-max">
                <code>
                  {currentSnippet.lines.map((line, i) => {
                    const isShown = i < visibleLines;
                    return (
                      <div
                        key={`${currentSnippet.id}-${i}`}
                        className={`flex transition-opacity duration-200 ${
                          isShown ? 'opacity-100' : 'opacity-15'
                        }`}
                      >
                        <span className="w-8 shrink-0 select-none text-right pr-4 text-[#555] tabular-nums">
                          {i + 1}
                        </span>
                        <span className="whitespace-pre">
                          {line ? highlightCodeLine(line) : ' '}
                        </span>
                      </div>
                    );
                  })}
                </code>
              </pre>
            </div>

            {/* Context Explanation Panel */}
            <div className="lg:col-span-4 bg-[#191919] p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#C5A77D]">
                  {currentSnippet.language}
                </div>
                <h3 className="text-xl font-serif font-bold text-[#F4F0E9]">
                  {currentSnippet.contextTitle}
                </h3>
                <p className="text-xs sm:text-sm text-[#A7A199] leading-relaxed">
                  {currentSnippet.contextDescription}
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 space-y-2">
                <div className="text-[11px] font-mono text-[#BFC3C8]">
                  File: <span className="text-[#F4F0E9]">{currentSnippet.filename}</span>
                </div>
                <div className="text-[11px] font-mono text-[#777]">
                  {currentSnippet.disclaimer}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
