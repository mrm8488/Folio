import SwiftUI
import Observation

/// Physical posture states mapped from iPhone Duo's hinge sensor and size classes.
public enum DuoPosture: String, Sendable {
    case closed     // 0°–35°: 5.4" Passport outer display (compact width)
    case tabletop   // 75°–118°: 7.6" L-folded desk tent across horizontal hinge
    case book       // 119°–165°: 7.6" slightly angled two-page book spread
    case flat       // 166°–180°: 7.6" open flat two-page spread
}

/// Observable coordinator bridging iOS 27.1 hinge-posture events,
/// asymmetric safe-area insets, and SwiftUI size classes.
@MainActor
@Observable
public final class DuoPostureManager {
    public var hingeAngleDegrees: Double = 180.0
    public var posture: DuoPosture = .flat
    public var creaseWidth: CGFloat = 20.0
    public var isOuterDisplayActive: Bool = false

    public init() {}

    /// Updates layout posture from iOS 27.1 hardware hinge telemetry + SwiftUI size classes.
    /// Avoids deprecated UIScreen.main references in favor of scene-scoped geometry.
    public func updateFromScene(
        hingeAngle: Double,
        horizontalSizeClass: UserInterfaceSizeClass?,
        verticalSizeClass: UserInterfaceSizeClass?,
        reservedCreaseRect: CGRect
    ) {
        let clamped = min(max(hingeAngle, 0), 180)
        self.hingeAngleDegrees = clamped
        self.creaseWidth = max(reservedCreaseRect.width, reservedCreaseRect.height, 18)

        if clamped <= 35 || horizontalSizeClass == .compact {
            self.posture = .closed
            self.isOuterDisplayActive = true
        } else if clamped <= 118 || verticalSizeClass == .compact {
            self.posture = .tabletop
            self.isOuterDisplayActive = false
        } else if clamped <= 165 {
            self.posture = .book
            self.isOuterDisplayActive = false
        } else {
            self.posture = .flat
            self.isOuterDisplayActive = false
        }
    }
}
