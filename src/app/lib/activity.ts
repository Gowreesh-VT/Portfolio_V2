// Server-only data fetching for the Activity section.
// Both sources are public and need no API keys; results are cached for an hour.

export const GITHUB_USERNAME = "Gowreesh-VT";
export const LEETCODE_USERNAME = "Gowreesh-VT";

const REVALIDATE_SECONDS = 3600;
const DAYS_SHOWN = 53 * 7;

export type Day = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };

export type GithubActivity = {
  username: string;
  total: number;
  days: Day[];
  currentStreak: number;
  longestStreak: number;
  bestDay: { date: string; count: number } | null;
};

export type LeetcodeActivity = {
  username: string;
  solved: { all: number; easy: number; medium: number; hard: number };
  available: { all: number; easy: number; medium: number; hard: number };
  ranking: number | null;
  contest: { rating: number; attended: number; topPercentage: number } | null;
  days: Day[];
  total: number;
  activeDays: number;
  maxStreak: number;
};

export type ActivityData = {
  github: GithubActivity | null;
  leetcode: LeetcodeActivity | null;
};

const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Dates for the last 53 weeks, starting on a Sunday and ending today (UTC). */
function buildDateRange(): string[] {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const start = new Date(today);
  start.setUTCDate(start.getUTCDate() - (DAYS_SHOWN - 1));
  start.setUTCDate(start.getUTCDate() - start.getUTCDay()); // back up to Sunday
  const dates: string[] = [];
  for (const d = new Date(start); d <= today; d.setUTCDate(d.getUTCDate() + 1)) {
    dates.push(iso(d));
  }
  return dates;
}

/** Bucket counts into 0–4 using quartiles of the non-zero days. */
function toDays(counts: Map<string, number>, dates: string[]): Day[] {
  const nonZero = dates.map((d) => counts.get(d) ?? 0).filter((c) => c > 0).sort((a, b) => a - b);
  const q = (p: number) => nonZero[Math.min(nonZero.length - 1, Math.floor(p * nonZero.length))] ?? 1;
  const [q1, q2, q3] = [q(0.25), q(0.5), q(0.75)];
  return dates.map((date) => {
    const count = counts.get(date) ?? 0;
    const level = count === 0 ? 0 : count <= q1 ? 1 : count <= q2 ? 2 : count <= q3 ? 3 : 4;
    return { date, count, level };
  });
}

function streaks(days: Day[]) {
  let longest = 0;
  let run = 0;
  for (const d of days) {
    run = d.count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  // Current streak: count back from today; an empty "today" doesn't break it yet.
  let current = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].count > 0) current++;
    else if (i === days.length - 1) continue;
    else break;
  }
  return { current, longest };
}

async function getGithub(dates: string[]): Promise<GithubActivity | null> {
  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`,
      { next: { revalidate: REVALIDATE_SECONDS } }
    );
    if (!res.ok) return null;
    const json: { contributions: { date: string; count: number }[] } = await res.json();
    const counts = new Map(json.contributions.map((c) => [c.date, c.count]));
    const days = toDays(counts, dates);
    const total = days.reduce((s, d) => s + d.count, 0);
    const best = days.reduce<Day | null>((b, d) => (!b || d.count > b.count ? d : b), null);
    const { current, longest } = streaks(days);
    return {
      username: GITHUB_USERNAME,
      total,
      days,
      currentStreak: current,
      longestStreak: longest,
      bestDay: best && best.count > 0 ? { date: best.date, count: best.count } : null,
    };
  } catch {
    return null;
  }
}

async function leetcodeQuery<T>(query: string): Promise<T | null> {
  try {
    const res = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        referer: "https://leetcode.com",
        "user-agent": "Mozilla/5.0 (portfolio activity widget)",
      },
      body: JSON.stringify({ query }),
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return (json?.data as T) ?? null;
  } catch {
    return null;
  }
}

type LcCalendar = { submissionCalendar: string; totalActiveDays: number; streak: number } | null;

async function getLeetcode(dates: string[]): Promise<LeetcodeActivity | null> {
  const thisYear = new Date().getUTCFullYear();
  const u = LEETCODE_USERNAME;
  const data = await leetcodeQuery<{
    matchedUser: {
      profile: { ranking: number } | null;
      submitStatsGlobal: { acSubmissionNum: { difficulty: string; count: number }[] };
      thisYear: LcCalendar;
      lastYear: LcCalendar;
    } | null;
    allQuestionsCount: { difficulty: string; count: number }[];
    userContestRanking: { rating: number; attendedContestsCount: number; topPercentage: number } | null;
  }>(`query {
    matchedUser(username: "${u}") {
      profile { ranking }
      submitStatsGlobal { acSubmissionNum { difficulty count } }
      thisYear: userCalendar(year: ${thisYear}) { submissionCalendar totalActiveDays streak }
      lastYear: userCalendar(year: ${thisYear - 1}) { submissionCalendar totalActiveDays streak }
    }
    allQuestionsCount { difficulty count }
    userContestRanking(username: "${u}") { rating attendedContestsCount topPercentage }
  }`);

  const user = data?.matchedUser;
  if (!user) return null;

  const counts = new Map<string, number>();
  for (const cal of [user.lastYear, user.thisYear]) {
    if (!cal?.submissionCalendar) continue;
    const parsed: Record<string, number> = JSON.parse(cal.submissionCalendar);
    for (const [ts, c] of Object.entries(parsed)) {
      counts.set(iso(new Date(Number(ts) * 1000)), c);
    }
  }
  const days = toDays(counts, dates);

  const pick = (arr: { difficulty: string; count: number }[] | undefined, k: string) =>
    arr?.find((x) => x.difficulty === k)?.count ?? 0;
  const ac = user.submitStatsGlobal.acSubmissionNum;
  const all = data?.allQuestionsCount;
  const contest = data?.userContestRanking;

  return {
    username: u,
    solved: { all: pick(ac, "All"), easy: pick(ac, "Easy"), medium: pick(ac, "Medium"), hard: pick(ac, "Hard") },
    available: { all: pick(all, "All"), easy: pick(all, "Easy"), medium: pick(all, "Medium"), hard: pick(all, "Hard") },
    ranking: user.profile?.ranking ?? null,
    contest:
      contest && contest.attendedContestsCount > 0
        ? {
            rating: Math.round(contest.rating),
            attended: contest.attendedContestsCount,
            topPercentage: contest.topPercentage,
          }
        : null,
    days,
    total: days.reduce((s, d) => s + d.count, 0),
    activeDays: days.filter((d) => d.count > 0).length,
    maxStreak: streaks(days).longest,
  };
}

export async function getActivity(): Promise<ActivityData> {
  const dates = buildDateRange();
  const [github, leetcode] = await Promise.all([getGithub(dates), getLeetcode(dates)]);
  return { github, leetcode };
}
