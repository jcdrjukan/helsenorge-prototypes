// Måledata — synthetic seeded demo data, ported from maledata-mobile-wireframe-v3.html
// (concept wireframe referenced in the Obsidian working notes). Deterministic
// seeded PRNG so the same 90-day series renders on every visit; there is no
// real PMD/VKP integration behind this prototype.

export type MaledataSource = 'device' | 'form';

export interface MaledataSeries {
  id: string;
  name: string;
  unit: string;
  /** Fixed y-axis bounds for the panel. */
  lo: number;
  hi: number;
  /** Clinician-set target/reference band, or null if none exists yet
   *  (per the working notes' data-contract gap — the display must work in
   *  both states). */
  band: [number, number] | null;
  decimals: number;
  source: MaledataSource;
  /** Ordinal/form-registered scale (e.g. a 0–4 symptom score) — rendered as
   *  discrete markers, never an interpolated line (§8 of the working notes). */
  ordinal?: boolean;
  /** The scale's own real endpoints (e.g. 0 and 4), used for the chart's
   *  gridlines when ordinal is true — distinct from lo/hi, which pad the
   *  plot area for visual headroom and aren't meant to be shown as ticks.
   *  Defaults to 0–4 (Tungpust's scale) when omitted. */
  scaleMin?: number;
  scaleMax?: number;
  /** 90 values, oldest first, most recent last. null = missing that day. */
  values: (number | null)[];
  /** KOLS (2026-12-02): plain-language meaning of each ordinal level,
   *  indexed by value − scaleMin. A bare "2" on a symptom scale is
   *  meaningless (working notes §4), so cards and tables show the words. */
  levelLabels?: string[];
  /** KOLS: per-day yes/no qualifier drawn as a different marker shape
   *  (Slim: discoloured, i.e. yellow/green, sputum). Same indexing as values. */
  flags?: boolean[];
  /** Text for a flagged day, e.g. "gult/grønt". */
  flagLabel?: string;
  /** KOLS: registered every N days instead of daily (CAT: weekly). Days off
   *  the schedule aren't "missing" — nothing is expected then. */
  everyDays?: number;
  /** With everyDays: the schedule falls on days where offset % everyDays === phase. */
  phase?: number;
}

/** Whether a registration was expected `offset` days before today. */
export function isExpected(s: MaledataSeries, offset: number): boolean {
  return !s.everyDays || offset % s.everyDays === (s.phase ?? 0);
}

/** "2 – Mye verre", "1 – Lite, gult/grønt", or just the formatted value. */
export function describeValue(s: MaledataSeries, v: number, flagged = false): string {
  const label = s.levelLabels?.[v - (s.scaleMin ?? 0)];
  const base = label ? `${formatValue(v, s.decimals)} – ${label}` : formatValue(v, s.decimals);
  return flagged && s.flagLabel ? `${base}, ${s.flagLabel}` : base;
}

const N = 90;

function seededRng(seed: number) {
  let s = seed;
  return function rnd() {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/** Daily device reading: independent noise around a stable baseline
 *  (KOLS, 2026-12-02: replaces the random walk, which drifted into the
 *  clamps and flattened out). */
function noisy(rnd: () => number, base: number, noise: number, missingProb: number): (number | null)[] {
  return Array.from({ length: N }, () => {
    const v = base + (rnd() - 0.5) * noise;
    return rnd() < missingProb ? null : v;
  });
}

// Each series gets its own seed so panels don't visually echo one another.
const rndPuls = seededRng(19);
const rndSpo2 = seededRng(23);
const rndTemp = seededRng(31);
const rndPust = seededRng(37);
const rndSlim = seededRng(43);
const rndCat = seededRng(47);

// ─── KOLS demo story (2026-12-02) ───────────────────────────────────
// One exacerbation peaking ~10 days ago (index 79) and easing off since:
// oxygen saturation dips below the target band, pulse and temperature
// rise, breathlessness and sputum get worse and the sputum turns
// yellow/green, and that week's CAT score jumps. The panels only make
// sense read together, which is the point of the shared time axis.
const EPISODE_PEAK = 79;
function episode(i: number): number {
  return Math.exp(-((i - EPISODE_PEAK) ** 2) / (2 * 2.5 ** 2));
}
function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}
function withEpisode(vals: (number | null)[], size: number, lo: number, hi: number): (number | null)[] {
  return vals.map((v, i) => (v == null ? null : clamp(v + size * episode(i), lo, hi)));
}
/** Daily ordinal symptom score: independent noise around a base, plus the episode. */
function symptom(rnd: () => number, base: number, noise: number, size: number, max: number, missingProb: number): (number | null)[] {
  return Array.from({ length: N }, (_, i) => {
    const v = Math.round(clamp(base + (rnd() - 0.5) * noise + size * episode(i), 0, max));
    return rnd() < missingProb ? null : v;
  });
}

const SLIM_AMOUNT = symptom(rndSlim, 1, 1.2, 1.8, 3, 0.08);
const SLIM_DISCOLOURED = SLIM_AMOUNT.map((v, i) => v != null && (episode(i) > 0.3 || rndSlim() < 0.04));

// CAT: weekly, on days where offset % 7 === 2 (latest one 2 days ago).
const CAT_PHASE = 2;
const CAT_VALUES: (number | null)[] = Array.from({ length: N }, (_, i) => {
  const offset = N - 1 - i;
  if (offset % 7 !== CAT_PHASE) return null;
  if (offset === 51) return null; // one missed week
  // Weekly score reflects the past week, so the bump lags the daily peak a little.
  const recentEpisode = Math.max(...[0, 1, 2, 3, 4, 5, 6].map(d => episode(i - d)));
  return Math.round(clamp(14 + (rndCat() - 0.5) * 4 + 10 * recentEpisode, 0, 40));
});

export const SERIES: MaledataSeries[] = [
  {
    id: 'spo2',
    name: 'Oksygenmetning',
    unit: '%',
    lo: 82,
    // Headroom above the band top, like the other panels.
    hi: 99,
    // Individual, clinician-set target typical for KOLS (lower than the
    // general-population 95–100 %).
    band: [88, 94],
    decimals: 0,
    source: 'device',
    values: withEpisode(noisy(rndSpo2, 92, 2.5, 0.06), -6.5, 82, 99).map(v =>
      v == null ? null : Math.round(v)
    ),
  },
  {
    id: 'puls',
    name: 'Puls',
    unit: '/min',
    lo: 50,
    hi: 118,
    band: [60, 100],
    decimals: 0,
    source: 'device',
    values: withEpisode(noisy(rndPuls, 78, 9, 0.06), 26, 50, 118).map(v =>
      v == null ? null : Math.round(v)
    ),
  },
  {
    id: 'temp',
    name: 'Temperatur',
    unit: '°C',
    lo: 35,
    hi: 39.5,
    band: [36, 37.8],
    decimals: 1,
    source: 'device',
    values: withEpisode(noisy(rndTemp, 36.7, 0.5, 0.15), 1.5, 35, 39.5),
  },
  {
    id: 'pust',
    name: 'Tungpust',
    unit: '0–3',
    lo: -0.5,
    hi: 4.5,
    band: null,
    decimals: 0,
    source: 'form',
    ordinal: true,
    scaleMin: 0,
    scaleMax: 3,
    levelLabels: ['Som vanlig', 'Litt verre', 'Mye verre', 'Svært mye verre'],
    values: symptom(rndPust, 0.3, 1.0, 2.6, 3, 0.08),
  },
  {
    id: 'slim',
    name: 'Slim',
    unit: '0–3',
    lo: -0.5,
    hi: 4.5,
    band: null,
    decimals: 0,
    source: 'form',
    ordinal: true,
    scaleMin: 0,
    scaleMax: 3,
    levelLabels: ['Ingen', 'Lite', 'Moderat', 'Mye'],
    flags: SLIM_DISCOLOURED,
    flagLabel: 'gult/grønt',
    values: SLIM_AMOUNT,
  },
  {
    id: 'cat',
    name: 'CAT-score',
    unit: '0–40',
    lo: -4,
    hi: 52,
    band: null,
    decimals: 0,
    source: 'form',
    ordinal: true,
    scaleMin: 0,
    scaleMax: 40,
    everyDays: 7,
    phase: CAT_PHASE,
    values: CAT_VALUES,
  },
];

const MONTHS_SHORT = ['jan', 'feb', 'mar', 'apr', 'mai', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'des'];

/** Calendar date for a series index that is `offset` days before today. */
export function dateForOffset(offset: number): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - offset);
  return d;
}

export function dateLabel(offset: number): string {
  const d = dateForOffset(offset);
  return `${d.getDate()}. ${MONTHS_SHORT[d.getMonth()]}`;
}

export function agoLabel(offset: number): string {
  if (offset === 0) return 'i dag';
  if (offset === 1) return 'i går';
  return `${offset} dager siden`;
}

export function formatValue(v: number, decimals: number): string {
  return v.toFixed(decimals).replace('.', ',');
}

export interface LatestReading {
  value: number;
  /** Days before today. */
  offset: number;
  outOfRange: boolean;
  stale: boolean;
}

export function latestReading(s: MaledataSeries): LatestReading | null {
  let i = N - 1;
  while (i >= 0 && s.values[i] == null) i--;
  if (i < 0) return null;
  const value = s.values[i] as number;
  const offset = N - 1 - i;
  const outOfRange = !!s.band && (value < s.band[0] || value > s.band[1]);
  return { value, offset, outOfRange, stale: offset > (s.everyDays ?? 1) + 1 };
}

/** The most recent `days` values for a series, oldest first. */
export function windowValues(s: MaledataSeries, days: number): (number | null)[] {
  return s.values.slice(N - days);
}

export const TOTAL_DAYS = N;

// ─── Blood pressure: morning + evening readings (floating-bar chart) ────
// Each day has up to two readings; a null reading is a missing bar (its
// slot stays empty, the other bar doesn't shift). The most recent 7 days
// are the fixed sample week from the chart spec (oldest first); the
// earlier 83 days are seeded in the same pattern (morning ~140/88,
// evening ~128/80) so the longer timeframes have something to show.

export type BpReading = { sys: number; dia: number } | null;
export interface BpDay {
  morning: BpReading;
  evening: BpReading;
}

const BP_SAMPLE_MORNING: [number, number][] = [[141, 88], [145, 90], [138, 86], [143, 89], [139, 87], [136, 85], [140, 88]];
const BP_SAMPLE_EVENING: [number, number][] = [[129, 80], [132, 82], [127, 79], [130, 81], [126, 78], [128, 80], [125, 79]];

const rndBp = seededRng(53);
function bpReading(sysBase: number, diaBase: number): BpReading {
  if (rndBp() < 0.05) return null;
  const sys = Math.round(sysBase + (rndBp() - 0.5) * 16);
  const dia = Math.round(diaBase + (rndBp() - 0.5) * 10);
  return { sys, dia };
}

/** 90 days, oldest first, most recent last — same indexing as SERIES values. */
export const BP_DAYS: BpDay[] = Array.from({ length: N }, (_, i) => {
  const s = i - (N - 7);
  if (s >= 0) {
    const [ms, md] = BP_SAMPLE_MORNING[s];
    const [es, ed] = BP_SAMPLE_EVENING[s];
    return { morning: { sys: ms, dia: md }, evening: { sys: es, dia: ed } };
  }
  return { morning: bpReading(141, 88), evening: bpReading(128, 80) };
});

/** The most recent `days` BP days, oldest first. */
export function bpWindow(days: number): BpDay[] {
  return BP_DAYS.slice(N - days);
}

export function formatBp(r: NonNullable<BpReading>): string {
  return `${r.sys}/${r.dia}`;
}

const WEEKDAYS_SHORT = ['søn', 'man', 'tir', 'ons', 'tor', 'fre', 'lør'];
const WEEKDAYS_LONG = ['søndag', 'mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag'];

export function weekdayShort(offset: number): string {
  return WEEKDAYS_SHORT[dateForOffset(offset).getDay()];
}

/** e.g. "Tirsdag 29. sep" */
export function weekdayDateLabel(offset: number): string {
  const w = WEEKDAYS_LONG[dateForOffset(offset).getDay()];
  return `${w[0].toUpperCase()}${w.slice(1)} ${dateLabel(offset)}`;
}

// Blodtrykk's daily value = that day's latest systolic reading
// (evening if present, else morning), so the card/CSV agree with the chart.
{
  const sbp = SERIES.find(x => x.id === 'sbp');
  if (sbp) sbp.values = BP_DAYS.map(d => (d.evening ?? d.morning)?.sys ?? null);
}

// ─── Trend for the latest-registration cards ────────────────────────
// Neutral, descriptive change over a fixed window — never a verdict
// (working notes §8: no good/bad colours or words; whether "up" is good
// depends on the series and the patient). Compares averages, not two
// single readings, so day-to-day noise doesn't flip it: the mean of the
// readings in the most recent 3 days vs. the mean of the readings 3 days
// around the start of the window. Below a per-series threshold it's
// reported as "about unchanged". Ordinal/form series get no trend text.

export const TREND_DAYS = 14;

/** Smallest change worth reporting, per series (same unit as the series). */
const TREND_STABLE: Record<string, number> = {
  vekt: 0.5,
  sbp: 5,
  puls: 5,
  spo2: 1,
  temp: 0.3,
};

export interface Trend {
  /** Recent mean minus earlier mean. */
  delta: number;
  /** |delta| is below the series' threshold. */
  stable: boolean;
}

function meanOf(vals: (number | null)[]): number | null {
  const present = vals.filter((v): v is number => v != null);
  return present.length ? present.reduce((a, b) => a + b, 0) / present.length : null;
}

export function trendFor(s: MaledataSeries, days = TREND_DAYS): Trend | null {
  if (s.ordinal) return null;
  const w = windowValues(s, days);
  const earlier = meanOf(w.slice(0, 3));
  const recent = meanOf(w.slice(-3));
  if (earlier == null || recent == null) return null;
  const delta = recent - earlier;
  const threshold = TREND_STABLE[s.id] ?? 0;
  return { delta, stable: Math.abs(delta) < threshold };
}

/** e.g. "+0,8 kg siste 14 dager", "−5 mmHg siste 14 dager",
 *  "Omtrent uendret siste 14 dager". Uses a real minus sign (U+2212). */
export function trendLabel(s: MaledataSeries, t: Trend, days = TREND_DAYS): string {
  const period = `siste ${days} dager`;
  if (t.stable) return `Omtrent uendret ${period}`;
  const sign = t.delta > 0 ? '+' : '−';
  return `${sign}${formatValue(Math.abs(t.delta), s.decimals)} ${s.unit} ${period}`;
}

// ─── Blood pressure card: full reading + two-part trend ─────────────
// The card shows the latest full reading ("125/79 mmHg") — the same
// reading the Blodtrykk series' daily value is taken from (that day's
// evening reading if present, else morning). Its change line reports
// systolic and diastolic separately ("+4/+2 mmHg siste 14 dager"),
// computed exactly like trendFor(): mean of the most recent 3 days vs.
// the first 3 days of the window; "Omtrent uendret" only if both parts
// are below their thresholds.

const BP_DIA_STABLE = 3;

function dayReading(d: BpDay): BpReading {
  return d.evening ?? d.morning;
}

/** Latest full BP reading and how many days ago it was taken. */
export function latestBp(): { reading: NonNullable<BpReading>; offset: number } | null {
  for (let i = N - 1; i >= 0; i--) {
    const r = dayReading(BP_DAYS[i]);
    if (r) return { reading: r, offset: N - 1 - i };
  }
  return null;
}

export function bpTrendLabel(days = TREND_DAYS): string | null {
  const w = bpWindow(days).map(dayReading);
  const part = (rs: BpReading[], key: 'sys' | 'dia') => meanOf(rs.map(r => (r ? r[key] : null)));
  const sysE = part(w.slice(0, 3), 'sys');
  const sysR = part(w.slice(-3), 'sys');
  const diaE = part(w.slice(0, 3), 'dia');
  const diaR = part(w.slice(-3), 'dia');
  if (sysE == null || sysR == null || diaE == null || diaR == null) return null;
  const dSys = Math.round(sysR - sysE);
  const dDia = Math.round(diaR - diaE);
  const period = `siste ${days} dager`;
  if (Math.abs(sysR - sysE) < (TREND_STABLE.sbp ?? 5) && Math.abs(diaR - diaE) < BP_DIA_STABLE) {
    return `Omtrent uendret ${period}`;
  }
  const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0');
  return `${signed(dSys)}/${signed(dDia)} mmHg ${period}`;
}
