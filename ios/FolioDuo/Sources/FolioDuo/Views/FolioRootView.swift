import SwiftUI
import SwiftData

/// Root iOS 27.1 scene view using horizontal/vertical size classes and
/// DuoPostureManager to transition seamlessly between:
/// - 5.4" Passport outer screen (ClosedPocketView)
/// - 7.6" L-Fold desk tent (TabletopDeskView)
/// - 7.6" Two-page book spread (TwoPageSpreadView)
struct FolioRootView: View {
    @Environment(\.horizontalSizeClass) private var horizontalSizeClass
    @Environment(\.verticalSizeClass) private var verticalSizeClass
    @Environment(\.modelContext) private var modelContext
    @Environment(DuoPostureManager.self) private var postureManager

    @Query(sort: \NotebookSpread.leftPageNumber) private var spreads: [NotebookSpread]
    @Query(sort: \PocketSlip.createdAt, order: .reverse) private var slips: [PocketSlip]

    @State private var selectedSpreadID: UUID?

    private var activeSpread: NotebookSpread? {
        spreads.first(where: { $0.id == selectedSpreadID }) ?? spreads.first
    }

    var body: some View {
        Group {
            if let spread = activeSpread {
                switch postureManager.posture {
                case .closed:
                    ClosedPassportView(spread: spread, slips: slips)
                case .tabletop:
                    TabletopDeskView(spread: spread)
                case .book, .flat:
                    TwoPageSpreadView(
                        spread: spread,
                        slips: slips,
                        creaseWidth: postureManager.creaseWidth,
                        isAngledBook: postureManager.posture == .book
                    )
                }
            } else {
                ContentUnavailableView(
                    "No Spreads Yet",
                    systemImage: "book.pages",
                    description: Text("Create your first two-page spread to begin.")
                )
            }
        }
        .animation(.spring(response: 0.34, dampingFraction: 0.86), value: postureManager.posture)
        .onChange(of: horizontalSizeClass) { _, newValue in
            postureManager.updateFromScene(
                hingeAngle: postureManager.hingeAngleDegrees,
                horizontalSizeClass: newValue,
                verticalSizeClass: verticalSizeClass,
                reservedCreaseRect: CGRect(x: 0, y: 0, width: 22, height: 0)
            )
        }
        .onAppear {
            if spreads.isEmpty {
                let first = NotebookSpread(
                    leftPageNumber: 1,
                    rightPageNumber: 2,
                    title: "Morning Studio Spread"
                )
                modelContext.insert(first)
                selectedSpreadID = first.id
            }
        }
    }
}
