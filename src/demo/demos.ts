/**
 * Demo tabs bundled with the app. All of these are original practice exercises
 * written for TabForge, in alphaTex (https://alphatab.net/docs/alphatex/introduction).
 */
export interface DemoTab {
  title: string;
  artist: string;
  tex: string;
}

const STANDARD = '(E4 B3 G3 D3 A2 E2)';
const BASS = '(G2 D2 A1 E1)';

const chromaticBar = (s: number) => `1.${s} 2.${s} 3.${s} 4.${s}`;

export const DEMO_TABS: DemoTab[] = [
  {
    title: 'Chromatic Warm-up',
    artist: 'TabForge Exercises',
    tex: `
\\title "Chromatic Warm-up"
\\artist "TabForge Exercises"
\\tempo 80
.
\\track "Guitar"
\\staff {score tabs}
\\tuning ${STANDARD}
\\instrument 27
\\ts (4 4)
\\section "Up"
:16 ${chromaticBar(6)} ${chromaticBar(5)} ${chromaticBar(4)} ${chromaticBar(3)} |
:16 ${chromaticBar(2)} ${chromaticBar(1)} 5.1 4.1 3.1 2.1 5.2 4.2 3.2 2.2 |
\\section "Down"
:16 5.3 4.3 3.3 2.3 5.4 4.4 3.4 2.4 5.5 4.5 3.5 2.5 5.6 4.6 3.6 2.6 |
:1 2.6
`,
  },
  {
    title: 'C Major Scale – Open Position',
    artist: 'TabForge Exercises',
    tex: `
\\title "C Major Scale – Open Position"
\\artist "TabForge Exercises"
\\tempo 100
.
\\track "Guitar"
\\staff {score tabs}
\\tuning ${STANDARD}
\\instrument 25
\\ts (4 4)
\\section "Ascending"
:8 3.5 0.4 2.4 3.4 0.3 2.3 0.2 1.2 |
\\section "Descending"
:8 1.2 0.2 2.3 0.3 3.4 2.4 0.4 3.5 |
\\section "Chord"
:2 (3.5 2.4 0.3 1.2 0.1) r |
:1 (3.5 2.4 0.3 1.2 0.1)
`,
  },
  {
    title: 'Shuffle Practice in A',
    artist: 'TabForge Exercises',
    tex: `
\\title "Shuffle Practice in A"
\\artist "TabForge Exercises"
\\tempo 110
.
\\track "Rhythm Guitar"
\\staff {score tabs}
\\tuning ${STANDARD}
\\instrument 29
\\ts (4 4)
\\section "I"
:8 (0.5 2.4) (0.5 2.4) (0.5 4.4) (0.5 4.4) (0.5 2.4) (0.5 2.4) (0.5 4.4) (0.5 4.4) |
:8 (0.5 2.4) (0.5 2.4) (0.5 4.4) (0.5 4.4) (0.5 2.4) (0.5 2.4) (0.5 4.4) (0.5 4.4) |
\\section "IV"
:8 (0.4 2.3) (0.4 2.3) (0.4 4.3) (0.4 4.3) (0.4 2.3) (0.4 2.3) (0.4 4.3) (0.4 4.3) |
\\section "I"
:8 (0.5 2.4) (0.5 2.4) (0.5 4.4) (0.5 4.4) (0.5 2.4) (0.5 2.4) (0.5 4.4) (0.5 4.4) |
\\section "V"
:8 (2.5 4.4) (2.5 4.4) (2.5 6.4) (2.5 6.4) (0.4 2.3) (0.4 2.3) (0.4 4.3) (0.4 4.3) |
\\section "End"
:1 (0.5 2.4 2.3)
\\track "Bass"
\\staff {tabs}
\\tuning ${BASS}
\\instrument 33
\\ts (4 4)
:4 0.3 4.4 0.4 2.4 |
:4 0.3 4.4 0.4 2.4 |
:4 0.4 4.3 0.3 2.3 |
:4 0.3 4.4 0.4 2.4 |
:4 2.3 4.3 0.4 2.4 |
:1 0.3
`,
  },
];
