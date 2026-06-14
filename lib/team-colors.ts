// Page: Layout-7.3 — 신청자 팀 색상 그룹

export const TEAM_AVATAR_STYLES = [
  "bg-primary ring-primary",
  "bg-sky-500 ring-sky-500",
  "bg-amber-500 ring-amber-500",
  "bg-violet-500 ring-violet-500",
] as const;

export function teamColorIndex(teamId: string) {
  const match = teamId.match(/(\d+)/);
  const n = match ? Number.parseInt(match[1], 10) : 0;
  return Math.abs(n) % TEAM_AVATAR_STYLES.length;
}

export function pickTeamId(seed?: string) {
  if (seed) {
    let hash = 0;
    for (let i = 0; i < seed.length; i += 1) {
      hash = (hash + seed.charCodeAt(i) * (i + 1)) % TEAM_AVATAR_STYLES.length;
    }
    return `team-${hash}`;
  }
  return `team-${Math.floor(Math.random() * TEAM_AVATAR_STYLES.length)}`;
}
