# Folio — Spatial Two-Page Notebook for iPhone Duo

Folio is a tactile two-page spatial notebook and digital Moleskine built around the physical postures of the **iPhone Duo** (7.6" foldable inner OLED display + 5.4" passport outer display).

This repository includes both:
- **Interactive Web Studio** (`src/`): Uses standards-based Web Components (`<duo-hinge-sensor>` and `<duo-arrangement-view>`) to simulate iOS 27.1 hinge-angle telemetry, book-spine lighting, and dual-screen transitions in the browser.
- **Native iOS 27.1 Swift Package** (`ios/FolioDuo/`): Swift 6.1, SwiftUI, SwiftData, and PencilKit source code ready to open in Xcode 27.1+.

---

## Physical Postures & Experience

| Posture | Hinge Angle | Active Display | Experience |
| :--- | :--- | :--- | :--- |
| **Flat / Book Spread** | `119°–180°` | `7.6"` Inner | True two-page spread across the center crease. Modular left page (Daily Focus, Weekly Rituals, Photo Pinboard, Reference Notes) paired with a right writing & freehand ink sketching page and an iOS 27.1 vertical edge toolbar. |
| **Tabletop Desk Tent** | `75°–118°` | `7.6"` Inner (L-Fold) | Upper angled display shows a quiet clock, active focus countdown timer, and top commitments; lower flat deck provides timer controls and a quick desk scratchpad. |
| **Closed Pocket Card** | `0°–35°` | `5.4"` Outer | One-handed thumb-zone index card capture and quick task check-off. Notes tucked here appear in the spread's Pocket Slips inbox when unfolded. |

---

## iOS 27.1 SDK & Web Component Parity

| Hardware Capability | Native iOS 27.1 (`ios/FolioDuo`) | Web Simulation (`src/web-components`) |
| :--- | :--- | :--- |
| Hinge & Posture State | `DuoPostureManager` + `horizontalSizeClass` / `verticalSizeClass` | `<duo-hinge-sensor>` emitting `duo-posture-change` CustomEvents |
| Crease & Safe-Area Framing | `ArrangementView` + reserved crease geometry | `<duo-arrangement-view>` Shadow DOM with 3D fold perspective & spine gutter |
| Freehand Ink Layer | `PencilKit` (`PKCanvasView`) persisted via SwiftData | PointerEvents pressure-aware HTML5 `InkCanvas` persisted to `localStorage` |
| Edge Controls | iOS 27.1 vertical `.toolbar(placement: .secondaryAction)` | Trailing 44pt vertical tool rail beside the right page margin |

---

## Getting Started (Web)

### Prerequisites
- Node.js 22+ (or 24 LTS)

### Run Locally
```bash
npm install
npm run dev
```
Open `http://localhost:3000`.

### Build & Type-Check
```bash
npm run lint
npm run build
```

---

## Using the Native iOS 27.1 Source

The native Swift package lives in `ios/FolioDuo/`:

```text
ios/FolioDuo/
├── Package.swift
└── Sources/FolioDuo/
    ├── FolioDuoApp.swift
    ├── DuoPostureManager.swift
    ├── Models/
    │   └── SpreadModels.swift
    └── Views/
        ├── FolioRootView.swift
        ├── TwoPageSpreadView.swift
        └── TabletopAndPassportViews.swift
```

Open `ios/FolioDuo/Package.swift` in Xcode 27.1+ (or add the `FolioDuo` local Swift package to an iOS 27.1 App target). You can also inspect, copy, or download all Swift source files directly from the **iOS Code** tab inside the web app.

---

## Deploying to GitHub Pages

Automatic deployment is configured in `.github/workflows/deploy.yml` with relative Vite paths (`base: './'`) and `public/.nojekyll`.

1. Push this repository to the `main` branch on GitHub.
2. In GitHub, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Every push to `main` (or manual run from the **Actions** tab) builds `dist/` and deploys automatically.
