import type {
  DayKind,
  PlanInput,
  PlanTemplate,
  ResourceLink,
  RoadmapTrack,
  StudyDay,
  StudyPlan,
} from '../types';
import {
  findMatchingTrack,
  inferResourcesForTopic,
  moduleToResources,
} from '../data/roadmaps';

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
  return new Date().toISOString().slice(0, 10);
}

export function formatDayDate(startDate: string, dayOffset: number): string {
  const d = new Date(`${startDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return `Day ${dayOffset + 1}`;
  d.setDate(d.getDate() + dayOffset);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', weekday: 'short' });
}

function sanitizeUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString();
    return null;
  } catch {
    return null;
  }
}

// Instantly convert any curated Language or Career track into a full interactive StudyPlan
export function trackToPlan(
  track: RoadmapTrack,
  customHours?: number,
  customDuration?: number
): StudyPlan {
  const hours = customHours ?? track.defaultHours;
  const targetLen = customDuration
    ? Math.max(1, Math.min(90, Math.round(customDuration)))
    : track.modules.length;

  const days: StudyDay[] = [];
  for (let i = 0; i < targetLen; i++) {
    const mod = track.modules[i % track.modules.length];
    const pass = Math.floor(i / track.modules.length);
    const topic =
      pass === 0 ? mod.topic : `${mod.topic} (Deep Practice Round ${pass + 1})`;
    const resources = moduleToResources(mod, track);

    days.push({
      id: uid('day'),
      day: i + 1,
      subject: mod.subject,
      topic,
      kind: mod.kind,
      hours,
      notes: '',
      resources,
      tasks: mod.tasks.map((text) => ({ id: uid('task'), text, done: false })),
    });
  }

  return {
    id: uid('plan'),
    exam: track.title,
    subjects: Array.from(new Set(track.modules.map((m) => m.subject))),
    dailyHours: hours,
    duration: days.length,
    level: track.level,
    goal: track.shortDesc,
    category: track.category,
    source: 'curated',
    createdAt: new Date().toISOString(),
    startDate: todayISO(),
    focusMinutesLogged: 0,
    days,
  };
}

// Smart local spaced-repetition planner (handles curated matches + custom exams with YouTube & HackerRank links!)
export function generateLocalPlan(input: PlanInput): StudyPlan {
  const matched = findMatchingTrack(input.exam);
  if (matched && input.subjects.length <= 2) {
    return trackToPlan(matched, input.hours, input.duration);
  }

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
        'Rest early and prepare final checklist',
      ];
    } else if (isFinalMock) {
      kind = 'mock';
      topic = `Full-Length ${input.exam} Mock Test`;
      taskTexts = [
        `Attempt a timed mock covering ${subjects.join(', ')}`,
        'Analyze wrong & slow questions before checking solutions',
        'Note top 5 concepts to tighten tomorrow',
      ];
    } else if (isCheckpointRev) {
      kind = 'revision';
      topic = `Spaced Revision Checkpoint (Days ${Math.max(1, dayNum - 4)}–${dayNum - 1})`;
      taskTexts = [
        `Active-recall summary for ${subjects.slice(0, 2).join(' & ')} without notes`,
        'Re-attempt 5 previously marked tough problems',
        'Update cheat sheet with missed insights',
      ];
    } else if (isPracticeDay) {
      kind = 'practice';
      topic = `${subject} — Targeted Problem Drill`;
      const minutesDrill = Math.round(dailyHours * 60 * 0.65);
      taskTexts = [
        `Solve timed practice questions on ${subject} (${minutesDrill} min)`,
        'Log mistake patterns & missing concepts in Day Notes',
        'Quick recap of key rules before wrap-up',
      ];
    } else {
      kind = 'learn';
      const minutesCore = Math.round(dailyHours * 60 * 0.55);
      taskTexts = [
        `${levelVerb[input.level]} in ${subject} (${minutesCore} min)`,
        'Write concise bullet notes in your own words',
        'Complete 3–5 quick check questions to lock retention',
      ];
    }

    const daySubject =
      isFinalMock || isFinalReview || isCheckpointRev ? 'All Subjects' : subject;

    days.push({
      id: uid('day'),
      day: dayNum,
      subject: daySubject,
      topic,
      kind,
      hours: dailyHours,
      notes: '',
      resources: inferResourcesForTopic(input.exam, daySubject === 'All Subjects' ? input.exam : daySubject, topic, kind),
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
  resources?: { label?: string; type?: string; url?: string }[];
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
    const subject = String(item.subject || input.subjects[idx % input.subjects.length] || 'General');
    const topic = String(item.topic || `Day ${idx + 1} Study Focus`);
    const rawTasks =
      Array.isArray(item.tasks) && item.tasks.length > 0
        ? item.tasks
        : ['Focused study session', 'Quick active-recall summary'];

    const safeResources: ResourceLink[] = [];
    if (Array.isArray(item.resources)) {
      for (const r of item.resources) {
        const safe = r.url ? sanitizeUrl(r.url) : null;
        if (!safe) continue;
        const type =
          r.type === 'youtube' || r.type === 'hackerrank' || r.type === 'docs'
            ? r.type
            : 'docs';
        safeResources.push({
          label: String(r.label || type),
          type,
          url: safe,
        });
      }
    }

    const resources =
      safeResources.length > 0
        ? safeResources
        : inferResourcesForTopic(input.exam, subject, topic, kind);

    return {
      id: uid('day'),
      day: Number(item.day) || idx + 1,
      subject,
      topic,
      kind,
      hours: Number(item.hours) || input.hours,
      notes: '',
      resources,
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
  // Prefer rich curated roadmap when the user clearly typed a known language or career track
  const exactTrack = findMatchingTrack(input.exam);
  if (exactTrack && input.subjects.length === 0) {
    return trackToPlan(exactTrack, input.hours, input.duration);
  }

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
    // Gracefully fall back to curated/local planner
  }

  return generateLocalPlan(input);
}

// Upgrade any legacy localStorage plans missing `resources`
export function hydratePlanResources(plan: StudyPlan): StudyPlan {
  return {
    ...plan,
    days: plan.days.map((d) => ({
      ...d,
      resources:
        Array.isArray(d.resources) && d.resources.length > 0
          ? d.resources
          : inferResourcesForTopic(plan.exam, d.subject, d.topic, d.kind),
    })),
  };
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
    `> ${plan.duration} days · ${plan.dailyHours} hrs/day · ${plan.level}`,
    '',
  ];
  for (const day of plan.days) {
    lines.push(`## Day ${day.day} · ${day.topic} (${day.kind}, ${day.hours}h)`);
    lines.push(`**Subject:** ${day.subject}`);
    if (day.resources.length > 0) {
      lines.push(
        `**Resources:** ${day.resources.map((r) => `[${r.label}](${r.url})`).join(' · ')}`
      );
    }
    for (const t of day.tasks) {
      lines.push(`- [${t.done ? 'x' : ' '}] ${t.text}`);
    }
    if (day.notes.trim()) lines.push(`> Notes: ${day.notes.trim()}`);
    lines.push('');
  }
  return lines.join('\n');
}

export function planToCSV(plan: StudyPlan): string {
  const esc = (s: string) => `"${String(s).replace(/"/g, '""')}"`;
  const rows = [['Day', 'Date', 'Subject', 'Type', 'Topic', 'Hours', 'Tasks', 'Resources', 'Done', 'Notes']];
  plan.days.forEach((d, idx) => {
    rows.push([
      String(d.day),
      formatDayDate(plan.startDate, idx),
      d.subject,
      d.kind,
      d.topic,
      String(d.hours),
      d.tasks.map((t) => `${t.done ? '[x]' : '[ ]'} ${t.text}`).join('; '),
      d.resources.map((r) => `${r.label}: ${r.url}`).join(' | '),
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
