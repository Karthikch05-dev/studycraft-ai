import type {
  DayKind,
  PlanInput,
  PlanTemplate,
  StudyDay,
  StudyPlan,
} from '../types';

export const QUICK_TEMPLATES: PlanTemplate[] = [
  {
    id: 'gate-cse',
    label: 'GATE CSE Sprint',
    badge: '14 days',
    input: {
      exam: 'GATE CSE',
      subjects: ['Data Structures', 'Algorithms', 'DBMS', 'Operating Systems', 'Computer Networks'],
      hours: 4,
      duration: 14,
      level: 'intermediate',
      includeRevision: true,
      goal: 'Prioritize PYQs and weak areas before mock tests.',
    },
  },
  {
    id: 'interview-prep',
    label: 'Full-Stack & DSA Interview',
    badge: '10 days',
    input: {
      exam: 'Software Engineering Interviews',
      subjects: ['Arrays & Graphs', 'Dynamic Programming', 'System Design', 'SQL & APIs', 'JavaScript / TS'],
      hours: 3,
      duration: 10,
      level: 'intermediate',
      includeRevision: true,
      goal: 'Timed coding rounds plus concise system-design notes.',
    },
  },
  {
    id: 'jee-focus',
    label: 'JEE Mains Focus',
    badge: '14 days',
    input: {
      exam: 'JEE Mains',
      subjects: ['Physics', 'Chemistry', 'Mathematics'],
      hours: 5,
      duration: 14,
      level: 'advanced',
      includeRevision: true,
      goal: 'Balance high-weightage chapters with timed mocks.',
    },
  },
  {
    id: 'semester-finals',
    label: 'University Finals',
    badge: '7 days',
    input: {
      exam: 'Semester Finals',
      subjects: ['Machine Learning', 'Software Engineering', 'Web Technologies'],
      hours: 3.5,
      duration: 7,
      level: 'beginner',
      includeRevision: true,
      goal: 'Cover lecture notes clearly and leave final day for revision.',
    },
  },
];

export function uid(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
}

export function todayISO(): string {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

export function formatDayDate(startDate: string, dayOffset: number): string {
  const d = new Date(`${startDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return `Day ${dayOffset + 1}`;
  d.setDate(d.getDate() + dayOffset);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', weekday: 'short' });
}

// High-craft local spaced-repetition planner (used automatically if AI backend isn't reachable)
export function generateLocalPlan(input: PlanInput): StudyPlan {
  const subjects =
    input.subjects.length > 0 ? input.subjects : ['Core Concepts', 'Practice'];
  const duration = Math.max(1, Math.min(90, Math.round(input.duration)));
  const dailyHours = Math.max(0.5, Math.min(16, input.hours));
  const days: StudyDay[] = [];

  const levelVerb: Record<PlanInput['level'], string> = {
    beginner: 'Core fundamentals & worked examples',
    intermediate: 'Applied concepts & problem sets',
    advanced: 'High-yield depth & timed edge cases',
  };

  for (let i = 0; i < duration; i++) {
    const dayNum = i + 1;
    const isFinalMock = input.includeRevision && duration >= 6 && dayNum === duration - 1;
    const isFinalReview = input.includeRevision && duration >= 3 && dayNum === duration;
    const isCheckpointRev =
      input.includeRevision && !isFinalMock && !isFinalReview && duration >= 7 && dayNum % 5 === 0;
    const isPracticeDay = !isFinalMock && !isFinalReview && !isCheckpointRev && dayNum % 3 === 0;

    const subject = subjects[i % subjects.length];
    let kind: DayKind = 'learn';
    let topic = `${subject} — Block ${Math.floor(i / subjects.length) + 1}`;
    let taskTexts: string[] = [];

    if (isFinalReview) {
      kind = 'revision';
      topic = 'Final Consolidation & Light Recall';
      taskTexts = [
        `Skim summary sheet & tricky formulas across ${subjects.slice(0, 3).join(', ')}`,
        'Review error log from earlier practice and mock sessions',
        'Rest early and prepare exam checklist',
      ];
    } else if (isFinalMock) {
      kind = 'mock';
      topic = `Full-Length ${input.exam} Mock Test`;
      taskTexts = [
        `Attempt a timed mock covering ${subjects.join(', ')}`,
        'Analyze wrong & slow questions without checking solutions first',
        'Write down top 5 concepts to tighten tomorrow',
      ];
    } else if (isCheckpointRev) {
      kind = 'revision';
      topic = `Spaced Revision Checkpoint (Days ${Math.max(1, dayNum - 4)}–${dayNum - 1})`;
      taskTexts = [
        `Active-recall summary for ${subjects.slice(0, 2).join(' & ')} without notes`,
        'Re-attempt 5–8 previously marked tough problems',
        'Update formula / cheat sheet with missed insights',
      ];
    } else if (isPracticeDay) {
      kind = 'practice';
      topic = `${subject} — Targeted Problem Drill`;
      const minutesDrill = Math.round(dailyHours * 60 * 0.65);
      taskTexts = [
        `Solve timed practice questions on ${subject} (${minutesDrill} min)`,
        'Log every mistake pattern & missing concept',
        `Short recap of key rules before wrap-up`,
      ];
    } else {
      kind = 'learn';
      const minutesCore = Math.round(dailyHours * 60 * 0.55);
      taskTexts = [
        `${levelVerb[input.level]} in ${subject} (${minutesCore} min)`,
        'Build concise bullet notes in your own words (no passive highlighting)',
        'Complete 3–5 quick check questions to lock in retention',
      ];
    }

    days.push({
      id: uid('day'),
      day: dayNum,
      subject: isFinalMock || isFinalReview || isCheckpointRev ? 'All Subjects' : subject,
      topic,
      kind,
      hours: dailyHours,
      notes: '',
      tasks: taskTexts.map((text) => ({ id: uid('task'), text, done: false })),
    });
  }

  return {
    id: uid('plan'),
    exam: input.exam.trim(),
    subjects,
    dailyHours,
    duration,
    level: input.level,
    goal: input.goal?.trim(),
    source: 'smart-local',
    createdAt: new Date().toISOString(),
    startDate: todayISO(),
    focusMinutesLogged: 0,
    days,
  };
}

interface RawApiDay {
  day?: number;
  subject?: string;
  topic?: string;
  kind?: string;
  tasks?: string[];
  hours?: number;
}

export function normalizeApiDays(
  rawDays: RawApiDay[],
  input: PlanInput,
  provider: 'groq' | 'gemini'
): StudyPlan {
  const validKinds: DayKind[] = ['learn', 'practice', 'revision', 'mock'];
  const days: StudyDay[] = rawDays.map((item, idx) => {
    const k = String(item.kind || 'learn').toLowerCase() as DayKind;
    const kind: DayKind = validKinds.includes(k) ? k : 'learn';
    const rawTasks = Array.isArray(item.tasks) && item.tasks.length > 0
      ? item.tasks
      : ['Focused study session', 'Quick active-recall summary'];

    return {
      id: uid('day'),
      day: Number(item.day) || idx + 1,
      subject: String(item.subject || input.subjects[idx % input.subjects.length] || 'General'),
      topic: String(item.topic || `Day ${idx + 1} Study Focus`),
      kind,
      hours: Number(item.hours) || input.hours,
      notes: '',
      tasks: rawTasks.map((t) => ({
        id: uid('task'),
        text: String(t).trim(),
        done: false,
      })),
    };
  });

  return {
    id: uid('plan'),
    exam: input.exam.trim(),
    subjects: input.subjects,
    dailyHours: input.hours,
    duration: days.length,
    level: input.level,
    goal: input.goal?.trim(),
    source: provider,
    createdAt: new Date().toISOString(),
    startDate: todayISO(),
    focusMinutesLogged: 0,
    days,
  };
}

export async function generateRoadmap(
  input: PlanInput,
  idToken?: string | null
): Promise<StudyPlan> {
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (idToken) headers.Authorization = `Bearer ${idToken}`;

    const res = await fetch('/api/roadmap', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        exam: input.exam,
        subjects: input.subjects.join(', '),
        hours: input.hours,
        duration: input.duration,
        level: input.level,
        includeRevision: input.includeRevision,
        goal: input.goal,
      }),
    });

    if (res.ok) {
      const data = (await res.json()) as {
        provider?: 'groq' | 'gemini';
        days?: RawApiDay[];
      };
      if (Array.isArray(data.days) && data.days.length > 0) {
        return normalizeApiDays(data.days, input, data.provider === 'gemini' ? 'gemini' : 'groq');
      }
    }
  } catch {
    // Gracefully fall back to Smart Local Planner Engine
  }

  return generateLocalPlan(input);
}

export function isDayDone(day: StudyDay): boolean {
  return day.tasks.length > 0 && day.tasks.every((t) => t.done);
}

export function computePlanStats(plan: StudyPlan) {
  const totalTasks = plan.days.reduce((sum, d) => sum + d.tasks.length, 0);
  const doneTasks = plan.days.reduce((sum, d) => sum + d.tasks.filter((t) => t.done).length, 0);
  const completedDays = plan.days.filter(isDayDone).length;
  const totalHours = plan.days.reduce((sum, d) => sum + d.hours, 0);
  const completedHours = plan.days.reduce((sum, d) => {
    if (d.tasks.length === 0) return sum;
    const ratio = d.tasks.filter((t) => t.done).length / d.tasks.length;
    return sum + d.hours * ratio;
  }, 0);

  // Current contiguous streak from Day 1 forward
  let streak = 0;
  for (const d of plan.days) {
    if (isDayDone(d)) streak++;
    else break;
  }

  const pct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
  return {
    totalTasks,
    doneTasks,
    completedDays,
    totalDays: plan.days.length,
    totalHours: Math.round(totalHours * 10) / 10,
    completedHours: Math.round(completedHours * 10) / 10,
    streak,
    pct,
  };
}

export function planToMarkdown(plan: StudyPlan): string {
  const lines: string[] = [
    `# ${plan.exam} — Study Roadmap`,
    `> ${plan.duration} days · ${plan.dailyHours} hrs/day · ${plan.level} · Subjects: ${plan.subjects.join(', ')}`,
    '',
  ];
  for (const day of plan.days) {
    lines.push(`## Day ${day.day} · ${day.topic} (${day.kind}, ${day.hours}h)`);
    lines.push(`**Subject:** ${day.subject}`);
    for (const t of day.tasks) {
      lines.push(`- [${t.done ? 'x' : ' '}] ${t.text}`);
    }
    if (day.notes.trim()) {
      lines.push(`> Notes: ${day.notes.trim()}`);
    }
    lines.push('');
  }
  return lines.join('\n');
}

export function planToCSV(plan: StudyPlan): string {
  const esc = (s: string) => `"${String(s).replace(/"/g, '""')}"`;
  const rows = [['Day', 'Date', 'Subject', 'Type', 'Topic', 'Hours', 'Tasks', 'Done', 'Notes']];
  plan.days.forEach((d, idx) => {
    rows.push([
      String(d.day),
      formatDayDate(plan.startDate, idx),
      d.subject,
      d.kind,
      d.topic,
      String(d.hours),
      d.tasks.map((t) => `${t.done ? '[x]' : '[ ]'} ${t.text}`).join('; '),
      isDayDone(d) ? 'Yes' : 'No',
      d.notes,
    ]);
  });
  return rows.map((r) => r.map(esc).join(',')).join('\n');
}

export function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
