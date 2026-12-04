import type { DuoPosture, DuoSDKState, FoldAxis } from '../types/folio';

/**
 * Computes iOS 27.1 iPhone Duo hardware & layout environment values
 * from physical hinge angle (0..180 deg) and fold orientation.
 *
 * Mirrors:
 * - UIDuoPostureSession (hingeAngle, posture)
 * - SwiftUI @Environment(\.horizontalSizeClass / \.verticalSizeClass)
 * - iOS 27.1 ArrangementView & ReservedRegion crease insets
 * - W3C CSS Viewport Segments API (window.viewport.segments) when on real foldable hardware
 */
export function computeDuoSDKState(
  hingeAngle: number,
  preferredAxis: FoldAxis = 'vertical'
): DuoSDKState {
  const clamped = Math.max(0, Math.min(180, Math.round(hingeAngle)));

  const hasNativeSegments =
    typeof window !== 'undefined' &&
    'viewport' in window &&
    Array.isArray((window as unknown as { viewport?: { segments?: unknown[] } }).viewport?.segments) &&
    ((window as unknown as { viewport?: { segments?: unknown[] } }).viewport?.segments?.length ?? 0) > 1;

  if (clamped <= 35) {
    return {
      hingeAngle: clamped,
      posture: 'closed',
      activeDisplay: 'outer-5.4',
      foldAxis: 'vertical',
      horizontalSizeClass: 'compact',
      verticalSizeClass: 'regular',
      creaseWidthPt: 0,
      toolbarAxis: 'bottom-thumb',
      physicalDimensionsInch: { diagonal: 5.4, width: 3.1, height: 4.4 },
      usesNativeViewportSegments: hasNativeSegments,
    };
  }

  if (clamped <= 118) {
    return {
      hingeAngle: clamped,
      posture: 'tabletop',
      activeDisplay: 'inner-7.6',
      foldAxis: 'horizontal',
      horizontalSizeClass: 'regular',
      verticalSizeClass: 'compact',
      creaseWidthPt: 22,
      toolbarAxis: 'vertical-trailing',
      physicalDimensionsInch: { diagonal: 7.6, width: 5.9, height: 4.8 },
      usesNativeViewportSegments: hasNativeSegments,
    };
  }

  if (clamped <= 165) {
    return {
      hingeAngle: clamped,
      posture: 'book',
      activeDisplay: 'inner-7.6',
      foldAxis: preferredAxis,
      horizontalSizeClass: 'regular',
      verticalSizeClass: 'regular',
      creaseWidthPt: 26,
      toolbarAxis: 'vertical-trailing',
      physicalDimensionsInch: { diagonal: 7.6, width: 5.9, height: 4.8 },
      usesNativeViewportSegments: hasNativeSegments,
    };
  }

  return {
    hingeAngle: clamped,
    posture: 'flat',
    activeDisplay: 'inner-7.6',
    foldAxis: preferredAxis,
    horizontalSizeClass: 'regular',
    verticalSizeClass: 'regular',
    creaseWidthPt: 18,
    toolbarAxis: 'vertical-trailing',
    physicalDimensionsInch: { diagonal: 7.6, width: 5.9, height: 4.8 },
    usesNativeViewportSegments: hasNativeSegments,
  };
}

/**
 * Custom Web Component: <duo-hinge-sensor>
 * Headless standards-based custom element simulating iOS 27.1 UIDuoPostureSession.
 * Dispatches `duo-posture-change` CustomEvents whenever angle or axis mutates.
 */
class DuoHingeSensorElement extends HTMLElement {
  static observedAttributes = ['angle', 'axis'];

  private _state: DuoSDKState = computeDuoSDKState(180, 'vertical');

  get state(): DuoSDKState {
    return this._state;
  }

  connectedCallback() {
    this.syncAndEmit();
  }

  attributeChangedCallback() {
    this.syncAndEmit();
  }

  private syncAndEmit() {
    const angle = Number(this.getAttribute('angle') ?? 180);
    const axis = (this.getAttribute('axis') as FoldAxis) || 'vertical';
    this._state = computeDuoSDKState(angle, axis);

    this.dispatchEvent(
      new CustomEvent<DuoSDKState>('duo-posture-change', {
        detail: this._state,
        bubbles: true,
        composed: true,
      })
    );
  }
}

/**
 * Custom Web Component: <duo-arrangement-view>
 * Mirrors SwiftUI's iOS 27.1 ArrangementView + ReservedRegion hardware framing.
 * Renders the physical titanium frame, 5.4" outer passport vs 7.6" inner OLED screen,
 * live 3D perspective fold shading, stitched book spine crease, and asymmetric safe area.
 */
class DuoArrangementViewElement extends HTMLElement {
  static observedAttributes = ['angle', 'posture', 'axis', 'bookmarked'];

  private shadow: ShadowRoot;

  constructor() {
    super();
    this.shadow = this.attachShadow({ mode: 'open' });
    this.shadow.innerHTML = `
      <style>
        :host {
          display: block;
          width: 100%;
          --duo-angle: 180;
          --duo-fold-deg: 0deg;
          --duo-spine-opacity: 0.16;
          --duo-tilt-x: 0deg;
        }

        .stage {
          display: flex;
          align-items: center;
          justify-content: center;
          perspective: 1800px;
          width: 100%;
          padding: 4px 0 8px;
        }

        /* Titanium Outer Bezel */
        .chassis {
          position: relative;
          background: linear-gradient(145deg, #27272A 0%, #141416 55%, #1E1E22 100%);
          border-radius: 30px;
          padding: 11px;
          box-shadow:
            0 28px 60px -20px rgba(24, 24, 27, 0.28),
            0 8px 20px -8px rgba(24, 24, 27, 0.16),
            inset 0 0 0 1px rgba(255, 255, 255, 0.14);
          transition:
            max-width 360ms cubic-bezier(0.16, 1, 0.3, 1),
            transform 360ms cubic-bezier(0.16, 1, 0.3, 1),
            border-radius 320ms cubic-bezier(0.16, 1, 0.3, 1);
          width: 100%;
          transform-style: preserve-3d;
        }

        /* Side Touch ID Power Button (Signature iPhone Duo hardware cue) */
        .chassis::after {
          content: "";
          position: absolute;
          right: -3px;
          top: 96px;
          width: 3px;
          height: 54px;
          border-radius: 0 3px 3px 0;
          background: linear-gradient(180deg, #52525B, #27272A);
        }

        /* Flat & Book Open (7.6" Display) */
        .chassis[data-posture="flat"],
        .chassis[data-posture="book"] {
          max-width: 820px;
        }

        .chassis[data-posture="book"] {
          transform: rotateX(4deg);
        }

        /* Tabletop L-Fold (7.6" Landscape Horizontal Hinge) */
        .chassis[data-posture="tabletop"] {
          max-width: 680px;
          transform: rotateX(6deg);
        }

        /* Closed 5.4" Passport Outer Display */
        .chassis[data-posture="closed"] {
          max-width: 392px;
          border-radius: 32px;
        }

        .screen-frame {
          position: relative;
          background: #FCFCFA;
          border-radius: 21px;
          overflow: hidden;
          min-height: 580px;
          display: flex;
          flex-direction: column;
          box-shadow: inset 0 0 0 1px rgba(24, 24, 27, 0.08);
        }

        .chassis[data-posture="closed"] .screen-frame {
          min-height: 560px;
        }

        .chassis[data-posture="tabletop"] .screen-frame {
          min-height: 590px;
          background: #F4F4F3;
        }

        /* Subtle Top Status / Camera Cutout Safe Area */
        .status-strip {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 8px 18px 6px;
          font-family: "JetBrains Mono", ui-monospace, monospace;
          font-size: 11px;
          color: #71717A;
          background: #FCFCFA;
          border-bottom: 1px solid rgba(24, 24, 27, 0.05);
          user-select: none;
          position: relative;
          z-index: 4;
        }

        .camera-dot {
          width: 8px;
          height: 8px;
          border-radius: 999px;
          background: #18181B;
          opacity: 0.78;
        }

        /* Red Ribbon Bookmark extending softly from top spine */
        .ribbon {
          position: absolute;
          top: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 12px;
          height: 30px;
          background: #C83E2B;
          clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%);
          z-index: 12;
          opacity: 0;
          pointer-events: none;
          transition: opacity 200ms ease, transform 200ms ease;
        }

        .chassis[data-bookmarked="true"][data-posture="flat"] .ribbon,
        .chassis[data-bookmarked="true"][data-posture="book"] .ribbon {
          opacity: 1;
        }

        /* Split Content Grid */
        .inner-grid {
          flex: 1;
          display: grid;
          position: relative;
          min-height: 540px;
          transform-style: preserve-3d;
        }

        .chassis[data-posture="flat"] .inner-grid,
        .chassis[data-posture="book"] .inner-grid {
          grid-template-columns: 1fr 1fr;
        }

        .chassis[data-posture="tabletop"] .inner-grid {
          grid-template-columns: 1fr;
          grid-template-rows: 1fr auto 1fr;
        }

        .chassis[data-posture="closed"] .inner-grid {
          grid-template-columns: 1fr;
        }

        .pane {
          position: relative;
          min-width: 0;
          min-height: 0;
          display: flex;
          flex-direction: column;
          transition: transform 320ms cubic-bezier(0.16, 1, 0.3, 1);
        }

        /* Subtle 3D Book-Angle Shading on Open Pages */
        .chassis[data-posture="book"] .pane-leading {
          transform-origin: right center;
          transform: rotateY(var(--duo-fold-deg));
          box-shadow: inset -18px 0 28px -18px rgba(24, 24, 27, var(--duo-spine-opacity));
        }

        .chassis[data-posture="book"] .pane-trailing {
          transform-origin: left center;
          transform: rotateY(calc(var(--duo-fold-deg) * -1));
          box-shadow: inset 18px 0 28px -18px rgba(24, 24, 27, var(--duo-spine-opacity));
        }

        .chassis[data-posture="flat"] .pane-leading {
          box-shadow: inset -10px 0 18px -14px rgba(24, 24, 27, 0.14);
        }

        .chassis[data-posture="flat"] .pane-trailing {
          box-shadow: inset 10px 0 18px -14px rgba(24, 24, 27, 0.14);
        }

        /* Center Vertical Book Spine Overlay */
        .vertical-spine {
          display: none;
          position: absolute;
          top: 0;
          bottom: 0;
          left: 50%;
          width: 24px;
          transform: translateX(-50%);
          pointer-events: none;
          z-index: 6;
          background: linear-gradient(
            90deg,
            rgba(24, 24, 27, 0) 0%,
            rgba(24, 24, 27, 0.05) 36%,
            rgba(24, 24, 27, 0.14) 50%,
            rgba(24, 24, 27, 0.05) 64%,
            rgba(24, 24, 27, 0) 100%
          );
        }

        .chassis[data-posture="flat"] .vertical-spine,
        .chassis[data-posture="book"] .vertical-spine {
          display: block;
        }

        /* Horizontal Hinge Bar in Tabletop L-Fold Mode */
        .horizontal-hinge {
          display: none;
          height: 16px;
          background: linear-gradient(
            180deg,
            rgba(24, 24, 27, 0.12) 0%,
            rgba(24, 24, 27, 0.22) 50%,
            rgba(24, 24, 27, 0.09) 100%
          );
          align-items: center;
          justify-content: center;
          position: relative;
          z-index: 6;
        }

        .horizontal-hinge::before {
          content: "";
          width: 68px;
          height: 3px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.55);
        }

        .chassis[data-posture="tabletop"] .horizontal-hinge {
          display: flex;
        }

        .chassis[data-posture="tabletop"] .pane-leading {
          transform-origin: bottom center;
          transform: rotateX(-5deg);
          background: #18181B;
        }

        .chassis[data-posture="tabletop"] .pane-trailing {
          transform-origin: top center;
          transform: rotateX(4deg);
          background: #FCFCFA;
        }

        /* Closed Outer Slot visibility */
        .outer-container {
          display: none;
          flex: 1;
        }

        .chassis[data-posture="closed"] .pane-leading,
        .chassis[data-posture="closed"] .pane-trailing {
          display: none;
        }

        .chassis[data-posture="closed"] .outer-container {
          display: flex;
          flex-direction: column;
        }

        /* Responsive fallback on narrow phones */
        @media (max-width: 720px) {
          .chassis {
            border-radius: 22px;
            padding: 6px;
          }
          .chassis[data-posture="flat"] .inner-grid,
          .chassis[data-posture="book"] .inner-grid {
            grid-template-columns: 1fr;
          }
          .vertical-spine {
            display: none !important;
          }
        }
      </style>

      <div class="stage">
        <div class="chassis" id="chassis" data-posture="flat" data-bookmarked="false">
          <div class="screen-frame">
            <div class="ribbon" aria-hidden="true"></div>
            <div class="status-strip">
              <span id="status-left">9:41</span>
              <span class="camera-dot" aria-hidden="true"></span>
              <span id="status-right">7.6" Inner · 180°</span>
            </div>

            <div class="inner-grid">
              <div class="vertical-spine" aria-hidden="true"></div>

              <div class="pane pane-leading">
                <slot name="leading"></slot>
              </div>

              <div class="horizontal-hinge" aria-hidden="true"></div>

              <div class="pane pane-trailing">
                <slot name="trailing"></slot>
              </div>

              <div class="outer-container">
                <slot name="outer"></slot>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  connectedCallback() {
    this.updateView();
  }

  attributeChangedCallback() {
    this.updateView();
  }

  private updateView() {
    const chassis = this.shadow.getElementById('chassis');
    const statusRight = this.shadow.getElementById('status-right');
    const statusLeft = this.shadow.getElementById('status-left');
    if (!chassis || !statusRight || !statusLeft) return;

    const angle = Number(this.getAttribute('angle') ?? 180);
    const posture = (this.getAttribute('posture') as DuoPosture) || 'flat';
    const bookmarked = this.getAttribute('bookmarked') === 'true';

    chassis.setAttribute('data-posture', posture);
    chassis.setAttribute('data-bookmarked', String(bookmarked));

    const now = new Date();
    const hh = now.getHours().toString().padStart(2, '0');
    const mm = now.getMinutes().toString().padStart(2, '0');
    statusLeft.textContent = `${hh}:${mm}`;

    if (posture === 'closed') {
      statusRight.textContent = `5.4" Outer · ${angle}°`;
    } else if (posture === 'tabletop') {
      statusRight.textContent = `7.6" Tabletop · ${angle}°`;
    } else if (posture === 'book') {
      statusRight.textContent = `7.6" Book · ${angle}°`;
    } else {
      statusRight.textContent = `7.6" Flat · ${angle}°`;
    }

    // Compute subtle physical page angle for book posture (0deg at 180 -> 11deg at 120)
    const bookFoldDeg = posture === 'book' ? Math.min(11, Math.max(2, (180 - angle) * 0.18)) : 0;
    const spineOpacity = posture === 'book' ? Math.min(0.32, 0.14 + (180 - angle) * 0.003) : 0.14;
    this.style.setProperty('--duo-fold-deg', `${bookFoldDeg.toFixed(1)}deg`);
    this.style.setProperty('--duo-spine-opacity', spineOpacity.toFixed(2));
  }
}

export function registerDuoWebComponents() {
  if (typeof window === 'undefined' || !window.customElements) return;
  if (!customElements.get('duo-hinge-sensor')) {
    customElements.define('duo-hinge-sensor', DuoHingeSensorElement);
  }
  if (!customElements.get('duo-arrangement-view')) {
    customElements.define('duo-arrangement-view', DuoArrangementViewElement);
  }
}
