import SwiftUI
import SwiftData

/// Entry point for Folio on iPhone Duo (iOS 27.1 SDK).
/// Registers both the primary 7.6" foldable WindowGroup and the compact
/// 5.4" passport outer-display scene for instant pocket capture.
@main
struct FolioDuoApp: App {
    @State private var postureManager = DuoPostureManager()

    var body: some Scene {
        WindowGroup("Folio Notebook") {
            FolioRootView()
                .environment(postureManager)
        }
        .modelContainer(for: [
            NotebookSpread.self,
            PriorityTask.self,
            HabitTrack.self,
            PocketSlip.self
        ])
        .defaultSize(width: 820, height: 680)
    }
}
