import type { NotebookSpread, PocketSlip } from '../types/folio';

export const INITIAL_SPREADS: NotebookSpread[] = [
  {
    id: 'spread-01',
    leftPageNumber: 1,
    rightPageNumber: 2,
    title: 'Autumn Studio Planning',
    dateLabel: 'Dec 04, 2026',
    ruling: 'dots',
    leftModule: 'daily',
    bookmarked: true,
    priorities: [
      { id: 'p-1', text: 'Finalize two-page hinge feel & spine shadow', done: true },
      { id: 'p-2', text: 'Draft Kyoto exhibition lighting notes', done: false },
      { id: 'p-3', text: 'Review Q1 material samples with binder', done: false },
    ],
    schedule: [
      { id: 's-1', time: '09:00', label: 'Quiet coffee & morning pages' },
      { id: 's-2', time: '11:30', label: 'Product walk-through — Fold transitions' },
      { id: 's-3', time: '14:30', label: 'Paper weight & binding review' },
      { id: 's-4', time: '17:00', label: 'Evening walk without phone open' },
    ],
    habits: [
      { id: 'h-1', name: 'Morning pages', days: [true, true, true, true, true, false, false] },
      { id: 'h-2', name: '45m Deep reading', days: [true, false, true, true, true, false, false] },
      { id: 'h-3', name: 'Walk 8k steps', days: [true, true, false, true, true, false, false] },
      { id: 'h-4', name: 'Sketch 10 min', days: [false, true, true, false, true, false, false] },
    ],
    moodboardPins: [
      {
        id: 'm-1',
        imageUrl: '/src/assets/images/moodboard_ceramic_cup_1796415373792.jpg',
        caption: 'Stoneware glaze & warm travertine texture study',
        location: 'Studio Desk',
      },
      {
        id: 'm-2',
        imageUrl: '/src/assets/images/moodboard_kyoto_moss_1796415374220.jpg',
        caption: 'Cedar veranda morning shadow angle',
        location: 'Kyoto',
      },
      {
        id: 'm-3',
        imageUrl: '/src/assets/images/moodboard_brutalist_stairs_1796415373666.jpg',
        caption: 'Spiral concrete geometry — contrast reference',
        location: 'Zurich',
      },
    ],
    leftNotes:
      'Keep the left page anchored to reference material so the right page stays unhurried and clear.',
    rightHeading: 'Why a finite spread calms the mind',
    rightBody:
      'Endless vertical scrolling turns every note into an inbox. On paper, a two-page spread has physical edges—you see what matters today on the left, and you think out loud on the right.\n\nWhen the phone folds to 100 degrees on a wooden desk, the top half should step back into quiet awareness: just the clock, the three commitments that actually move the needle, and room to breathe.\n\nNotes for the binding:\n- Subtle 20pt dot grid, never heavy\n- One vermilion ribbon for the active spread\n- Closed outer display stays strictly one-handed',
    pullQuote: 'A finite page creates clarity that an infinite canvas never will.',
    sketchDataUrl: null,
  },
  {
    id: 'spread-02',
    leftPageNumber: 3,
    rightPageNumber: 4,
    title: 'Visual & Material Studies',
    dateLabel: 'Dec 03, 2026',
    ruling: 'blank',
    leftModule: 'moodboard',
    bookmarked: false,
    priorities: [
      { id: 'p-21', text: 'Compare matte archival paper contrast', done: true },
      { id: 'p-22', text: 'Photograph cedar light at 08:30', done: true },
      { id: 'p-23', text: 'Sketch stairwell curvature study', done: false },
    ],
    schedule: [
      { id: 's-21', time: '08:30', label: 'Natural window light test' },
      { id: 's-22', time: '13:00', label: 'Gallery reference walk' },
    ],
    habits: [
      { id: 'h-21', name: 'Morning pages', days: [true, true, true, false, false, false, false] },
      { id: 'h-22', name: 'Analog photography', days: [true, false, true, true, false, false, false] },
    ],
    moodboardPins: [
      {
        id: 'm-21',
        imageUrl: '/src/assets/images/moodboard_kyoto_moss_1796415374220.jpg',
        caption: 'Cedar veranda & morning moss shadow',
        location: 'Kyoto',
      },
      {
        id: 'm-22',
        imageUrl: '/src/assets/images/moodboard_brutalist_stairs_1796415373666.jpg',
        caption: 'Monochrome concrete stair lighting',
        location: 'Zurich',
      },
      {
        id: 'm-23',
        imageUrl: '/src/assets/images/moodboard_ceramic_cup_1796415373792.jpg',
        caption: 'Brass pen & linen spine proportion',
        location: 'Atelier',
      },
    ],
    leftNotes: 'Tactile reference pins collected across November and December.',
    rightHeading: 'Light, stone, and quiet ink',
    rightBody:
      'Looking at these three frames side by side reveals the palette immediately: raw stone, cedar shadow, deep graphite ink, and zero artificial gloss.\n\nNotice how the center crease naturally separates observation (left) from reflection (right). Switch to Ink mode on the right rail to sketch directly over the blank spread.',
    pullQuote: 'Observation belongs on the left; interpretation belongs on the right.',
    sketchDataUrl: null,
  },
  {
    id: 'spread-03',
    leftPageNumber: 5,
    rightPageNumber: 6,
    title: 'Weekly Rituals & Tempo',
    dateLabel: 'Dec 01, 2026',
    ruling: 'ruled',
    leftModule: 'habits',
    bookmarked: false,
    priorities: [
      { id: 'p-31', text: 'Protect two uninterrupted morning blocks', done: true },
      { id: 'p-32', text: 'Clear pocket slips every Sunday evening', done: false },
      { id: 'p-33', text: 'Finish chapter 4 of The Timeless Way of Building', done: true },
    ],
    schedule: [
      { id: 's-31', time: '07:45', label: 'Espresso + 15m reading' },
      { id: 's-32', time: '18:30', label: 'Weekly review & spread reset' },
    ],
    habits: [
      { id: 'h-31', name: 'Morning pages', days: [true, true, true, true, true, true, false] },
      { id: 'h-32', name: '45m Deep reading', days: [true, true, false, true, true, true, false] },
      { id: 'h-33', name: 'Walk 8k steps', days: [true, true, true, false, true, true, true] },
      { id: 'h-34', name: 'No screens after 22:00', days: [false, true, true, true, false, true, false] },
    ],
    moodboardPins: [
      {
        id: 'm-31',
        imageUrl: '/src/assets/images/moodboard_ceramic_cup_1796415373792.jpg',
        caption: 'Morning ritual anchor',
        location: 'Home',
      },
    ],
    leftNotes: 'Track rhythm rather than perfection.',
    rightHeading: 'Notes on sustainable pace',
    rightBody:
      'Checking off small ink dots across a single week gives honest feedback without gamified streaks or noisy notifications.\n\nWhat worked this week:\n- Leaving the Duo folded in Tabletop mode beside the laptop during 25-minute writing sprints.\n- Capturing stray thoughts on the 5.4" outer screen instead of opening a full browser.',
    pullQuote: 'Consistency is quiet; momentum shows up in the margins.',
    sketchDataUrl: null,
  },
];

export const INITIAL_POCKET_SLIPS: PocketSlip[] = [
  {
    id: 'slip-1',
    text: 'Ask print shop about 100gsm uncoated Munken Lynx paper stock',
    createdAt: '08:14',
    source: 'outer-5.4',
  },
  {
    id: 'slip-2',
    text: 'Quote from Dieter Rams: Good design is as little design as possible',
    createdAt: '10:42',
    source: 'tabletop-pad',
  },
];
