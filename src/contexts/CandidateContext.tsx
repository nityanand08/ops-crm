import React, { createContext, useContext, useState, useEffect } from 'react';

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  jobRole: string;
  workExperience: string;
  skills: string[];
  education: string;
  location: string;
  resumeUrl?: string;
  notes: string;
  status: 'New' | 'Screened' | 'Interviewed' | 'Hired' | 'Rejected';
  dateAdded: string;
  lastUpdated: string;
  source?: string;
  matchScore?: number;
}

interface CandidateContextType {
  candidates: Candidate[];
  addCandidate: (candidate: Omit<Candidate, 'id' | 'dateAdded' | 'lastUpdated' | 'status'>) => void;
  updateCandidate: (id: string, candidate: Partial<Candidate>) => void;
  deleteCandidate: (id: string) => void;
  getCandidate: (id: string) => Candidate | undefined;
  resetSampleCandidates: () => void;
}

const CandidateContext = createContext<CandidateContextType | undefined>(undefined);

export const useCandidate = () => {
  const context = useContext(CandidateContext);
  if (context === undefined) {
    throw new Error('useCandidate must be used within a CandidateProvider');
  }
  return context;
};

const sampleCandidates: Candidate[] = [
  {
    id: '1',
    name: 'Alex Johnson',
    email: 'alex.johnson@email.com',
    phone: '+1 (555) 123-4567',
    jobRole: 'Software Engineer',
    workExperience: '3-5 years',
    skills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'Docker', 'AWS'],
    education: 'Bachelor of Computer Science',
    location: 'San Francisco, CA',
    notes: 'Strong full-stack developer with excellent problem-solving skills. Experience with microservices architecture.',
    status: 'New',
    dateAdded: '2026-11-28',
    lastUpdated: '2026-12-01',
    source: 'LinkedIn',
    matchScore: 94,
  },
  {
    id: '2',
    name: 'Sarah Chen',
    email: 'sarah.chen@email.com',
    phone: '+1 (555) 234-5678',
    jobRole: 'Product Manager',
    workExperience: '5+ years',
    skills: ['Product Strategy', 'Agile', 'Data Analysis', 'Leadership', 'User Research', 'Roadmapping'],
    education: 'MBA, Masters in Business Administration',
    location: 'New York, NY',
    notes: 'Senior product manager with proven track record in B2B SaaS. Led multiple successful product launches.',
    status: 'Screened',
    dateAdded: '2026-11-25',
    lastUpdated: '2026-12-02',
    source: 'Referral',
    matchScore: 96,
  },
  {
    id: '3',
    name: 'Marcus Williams',
    email: 'marcus.williams@email.com',
    phone: '+1 (555) 345-6789',
    jobRole: 'HR Manager',
    workExperience: '2-4 years',
    skills: ['Recruitment', 'Employee Relations', 'Performance Management', 'HRIS', 'Compliance'],
    education: 'Bachelor of Human Resources Management',
    location: 'Chicago, IL',
    notes: 'Experienced HR professional with focus on talent acquisition and employee engagement programs.',
    status: 'Interviewed',
    dateAdded: '2026-11-20',
    lastUpdated: '2026-12-01',
    source: 'Direct',
    matchScore: 88,
  },
  {
    id: '4',
    name: 'Emily Rodriguez',
    email: 'emily.rodriguez@email.com',
    phone: '+1 (555) 456-7890',
    jobRole: 'Data Engineer',
    workExperience: '2-4 years',
    skills: ['Python', 'SQL', 'Apache Spark', 'AWS', 'ETL', 'Kafka', 'Airflow'],
    education: 'Master of Data Science',
    location: 'Austin, TX',
    notes: 'Data engineer specializing in real-time data processing and cloud infrastructure.',
    status: 'New',
    dateAdded: '2026-11-30',
    lastUpdated: '2026-12-03',
    source: 'GitHub',
    matchScore: 92,
  },
  {
    id: '5',
    name: 'David Kumar',
    email: 'david.kumar@email.com',
    phone: '+1 (555) 567-8901',
    jobRole: 'Frontend Developer',
    workExperience: '1-3 years',
    skills: ['React', 'Vue.js', 'JavaScript', 'CSS', 'Figma', 'Responsive Design'],
    education: 'Bachelor of Computer Science',
    location: 'Seattle, WA',
    notes: 'Creative frontend developer with strong UI/UX sensibilities and modern framework expertise.',
    status: 'Hired',
    dateAdded: '2026-11-10',
    lastUpdated: '2026-11-26',
    source: 'Referral',
    matchScore: 97,
  },
  {
    id: '6',
    name: 'Lisa Thompson',
    email: 'lisa.thompson@email.com',
    phone: '+1 (555) 678-9012',
    jobRole: 'DevOps Engineer',
    workExperience: '3-5 years',
    skills: ['Kubernetes', 'Docker', 'Jenkins', 'Terraform', 'AWS', 'Monitoring'],
    education: 'Bachelor of Information Technology',
    location: 'Denver, CO',
    notes: 'DevOps engineer with expertise in container orchestration and infrastructure automation.',
    status: 'Screened',
    dateAdded: '2026-11-22',
    lastUpdated: '2026-11-29',
    source: 'LinkedIn',
    matchScore: 91,
  },
  {
    id: '7',
    name: 'Robert Garcia',
    email: 'robert.garcia@email.com',
    phone: '+1 (555) 789-0123',
    jobRole: 'Sales Manager',
    workExperience: '5+ years',
    skills: ['Sales Strategy', 'CRM', 'Team Leadership', 'Negotiation', 'Account Management'],
    education: 'Bachelor of Business Administration',
    location: 'Miami, FL',
    notes: 'Results-driven sales manager with consistent track record of exceeding targets.',
    status: 'New',
    dateAdded: '2026-12-01',
    lastUpdated: '2026-12-02',
    source: 'Inbound',
    matchScore: 86,
  },
  {
    id: '8',
    name: 'Jennifer Lee',
    email: 'jennifer.lee@email.com',
    phone: '+1 (555) 890-1234',
    jobRole: 'UX Designer',
    workExperience: '2-4 years',
    skills: ['Figma', 'Sketch', 'Prototyping', 'User Research', 'Wireframing', 'Design Systems'],
    education: 'Bachelor of Design',
    location: 'Portland, OR',
    notes: 'User-centered designer with experience in both web and mobile applications.',
    status: 'Rejected',
    dateAdded: '2026-11-12',
    lastUpdated: '2026-11-24',
    source: 'Dribbble',
    matchScore: 76,
  },
  {
    id: '9',
    name: 'Michael Brown',
    email: 'michael.brown@email.com',
    phone: '+1 (555) 901-2345',
    jobRole: 'Backend Developer',
    workExperience: '3-5 years',
    skills: ['Java', 'Spring Boot', 'MySQL', 'Redis', 'Microservices', 'REST APIs'],
    education: 'Bachelor of Computer Science',
    location: 'Boston, MA',
    notes: 'Backend developer with strong experience in enterprise Java applications.',
    status: 'Interviewed',
    dateAdded: '2026-11-18',
    lastUpdated: '2026-12-02',
    source: 'LinkedIn',
    matchScore: 90,
  },
  {
    id: '10',
    name: 'Amanda Taylor',
    email: 'amanda.taylor@email.com',
    phone: '+1 (555) 012-3456',
    jobRole: 'Marketing Manager',
    workExperience: '2-4 years',
    skills: ['Digital Marketing', 'SEO', 'Content Strategy', 'Analytics', 'Social Media', 'Email Marketing'],
    education: 'Bachelor of Marketing',
    location: 'Los Angeles, CA',
    notes: 'Digital marketing specialist with expertise in growth marketing and conversion optimization.',
    status: 'Hired',
    dateAdded: '2026-11-08',
    lastUpdated: '2026-11-22',
    source: 'Referral',
    matchScore: 95,
  },
];

export const CandidateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);

  useEffect(() => {
    const savedCandidates = localStorage.getItem('crm_candidates');
    if (savedCandidates) {
      try {
        const parsed = JSON.parse(savedCandidates);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCandidates(parsed);
          return;
        }
      } catch {
        // Fallback to sample data if storage is corrupted
      }
    }
    setCandidates(sampleCandidates);
    localStorage.setItem('crm_candidates', JSON.stringify(sampleCandidates));
  }, []);

  const addCandidate = (candidateData: Omit<Candidate, 'id' | 'dateAdded' | 'lastUpdated' | 'status'>) => {
    const today = new Date().toISOString().split('T')[0];
    const newCandidate: Candidate = {
      ...candidateData,
      id: Date.now().toString(),
      dateAdded: today,
      lastUpdated: today,
      status: 'New',
      source: candidateData.source || 'Direct',
    };

    const updatedCandidates = [newCandidate, ...candidates];
    setCandidates(updatedCandidates);
    localStorage.setItem('crm_candidates', JSON.stringify(updatedCandidates));
  };

  const updateCandidate = (id: string, updates: Partial<Candidate>) => {
    const updatedCandidates = candidates.map((candidate) =>
      candidate.id === id
        ? { ...candidate, ...updates, lastUpdated: new Date().toISOString().split('T')[0] }
        : candidate
    );
    setCandidates(updatedCandidates);
    localStorage.setItem('crm_candidates', JSON.stringify(updatedCandidates));
  };

  const deleteCandidate = (id: string) => {
    const updatedCandidates = candidates.filter((candidate) => candidate.id !== id);
    setCandidates(updatedCandidates);
    localStorage.setItem('crm_candidates', JSON.stringify(updatedCandidates));
  };

  const getCandidate = (id: string) => {
    return candidates.find((candidate) => candidate.id === id);
  };

  const resetSampleCandidates = () => {
    setCandidates(sampleCandidates);
    localStorage.setItem('crm_candidates', JSON.stringify(sampleCandidates));
  };

  return (
    <CandidateContext.Provider
      value={{
        candidates,
        addCandidate,
        updateCandidate,
        deleteCandidate,
        getCandidate,
        resetSampleCandidates,
      }}
    >
      {children}
    </CandidateContext.Provider>
  );
};
