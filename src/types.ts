export interface ProjectData {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  technologies: string[];
  description: string;
  features: string[];
  githubUrl: string;
}

export interface SkillCategory {
  name: string;
  skills: {
    name: string;
    level?: string;
    context?: string;
  }[];
}

export interface EducationMilestone {
  period: string;
  degree: string;
  institution: string;
  location: string;
  details: string[];
}
