export interface UniverseNodeSpec {
  id: string;
  label: string;
  meta: string;
  orbit: 0 | 1 | 2;
  angle: number;
  color: string;
  category: 'careers' | 'languages' | 'exams';
}

export const UNIVERSE_NODES: UniverseNodeSpec[] = [
  { id: 'ai-engineer', label: 'AI Engineer', meta: '16d · Career', orbit: 0, angle: 0.4, color: '#174f43', category: 'careers' },
  { id: 'fullstack-dev', label: 'Full-Stack', meta: '14d · Career', orbit: 0, angle: 2.55, color: '#174f43', category: 'careers' },
  { id: 'dsa-system-design', label: 'DSA', meta: '14d · Career', orbit: 0, angle: 4.55, color: '#174f43', category: 'careers' },
  { id: 'lang-python', label: 'Python', meta: '12d · Language', orbit: 1, angle: 1.05, color: '#78866c', category: 'languages' },
  { id: 'lang-javascript', label: 'JavaScript', meta: '12d · Language', orbit: 1, angle: 3.15, color: '#78866c', category: 'languages' },
  { id: 'lang-rust', label: 'Rust', meta: '12d · Language', orbit: 1, angle: 5.25, color: '#78866c', category: 'languages' },
  { id: 'lang-sql', label: 'SQL', meta: '12d · Language', orbit: 2, angle: 0.95, color: '#5c6b5e', category: 'languages' },
  { id: 'gate-cse', label: 'GATE CSE', meta: '14d · Exam', orbit: 2, angle: 4.05, color: '#8f5d47', category: 'exams' },
];
