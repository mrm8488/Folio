import SwiftUI
import PencilKit

/// True two-page spread built for the 7.6" iPhone Duo inner OLED display.
/// Keeps all interactive controls outside the central hinge crease and adopts
/// iOS 27.1's vertical-axis trailing toolbar to preserve vertical reading height.
struct TwoPageSpreadView: View {
    @Bindable var spread: NotebookSpread
    let slips: [PocketSlip]
    let creaseWidth: CGFloat
    let isAngledBook: Bool

    @State private var isSketching = false
    @State private var showPocketDrawer = false

    var body: some View {
        HStack(spacing: 0) {
            // Leading Page (Left of the Hinge Spine)
            LeftReferencePane(spread: spread)
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .padding(.trailing, creaseWidth * 0.5)

            // Physical Book-Spine Crease Reserved Region
            Rectangle()
                .fill(
                    LinearGradient(
                        colors: [
                            .black.opacity(0.0),
                            .black.opacity(isAngledBook ? 0.18 : 0.08),
                            .black.opacity(0.0)
                        ],
                        startPoint: .leading,
                        endPoint: .trailing
                    )
                )
                .frame(width: creaseWidth)
                .allowsHitTesting(false)

            // Trailing Page (Right of the Hinge Spine)
            VStack(alignment: .leading, spacing: 14) {
                HStack {
                    Text(isSketching ? "Freehand ink" : "Journal")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                    Spacer()
                    Text(String(format: "%02d", spread.rightPageNumber))
                        .font(.caption.monospacedDigit())
                        .foregroundStyle(.secondary)
                }

                if isSketching {
                    PencilInkCanvasView(drawingData: $spread.pencilDrawingData)
                } else {
                    TextField("Page heading", text: $spread.rightHeading)
                        .font(.title2.weight(.regular))

                    TextEditor(text: $spread.rightBody)
                        .font(.body)
                        .scrollContentBackground(.hidden)
                }
            }
            .padding(.leading, creaseWidth * 0.5 + 16)
            .padding(.trailing, 16)
            .padding(.vertical, 20)
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
        .background(Color(red: 0.99, green: 0.99, blue: 0.98))
        // iOS 27.1 vertical edge toolbar alongside the right bezel
        .toolbar {
            ToolbarItemGroup(placement: .secondaryAction) {
                Button {
                    isSketching.toggle()
                } label: {
                    Label(isSketching ? "Write" : "Sketch", systemImage: isSketching ? "textformat" : "pencil.tip")
                }

                Button {
                    spread.bookmarked.toggle()
                } label: {
                    Label("Bookmark", systemImage: spread.bookmarked ? "bookmark.fill" : "bookmark")
                        .tint(Color(red: 0.78, green: 0.24, blue: 0.17))
                }

                Button {
                    showPocketDrawer.toggle()
                } label: {
                    Label("Pocket Slips", systemImage: "tray")
                }
                .badge(slips.count)
            }
        }
        .sheet(isPresented: $showPocketDrawer) {
            PocketSlipsSheet(spread: spread, slips: slips)
                .presentationDetents([.medium])
        }
    }
}

private struct LeftReferencePane: View {
    @Bindable var spread: NotebookSpread

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            HStack {
                Text(String(format: "%02d", spread.leftPageNumber))
                    .font(.caption.monospacedDigit())
                    .foregroundStyle(.secondary)
                Spacer()
                Picker("Module", selection: $spread.leftModule) {
                    Text("Daily").tag(LeftModuleType.daily)
                    Text("Rituals").tag(LeftModuleType.habits)
                    Text("Pins").tag(LeftModuleType.moodboard)
                    Text("Notes").tag(LeftModuleType.notes)
                }
                .pickerStyle(.segmented)
                .frame(maxWidth: 210)
            }

            if spread.leftModule == .notes {
                TextEditor(text: $spread.leftNotes)
                    .scrollContentBackground(.hidden)
            } else {
                List {
                    ForEach(spread.priorities) { task in
                        Button {
                            task.isDone.toggle()
                        } label: {
                            HStack(spacing: 10) {
                                Image(systemName: task.isDone ? "checkmark.square.fill" : "square")
                                    .foregroundStyle(task.isDone ? Color(red: 0.78, green: 0.24, blue: 0.17) : .secondary)
                                Text(task.text)
                                    .strikethrough(task.isDone)
                                    .foregroundStyle(task.isDone ? .secondary : .primary)
                            }
                        }
                        .buttonStyle(.plain)
                    }
                }
                .listStyle(.plain)
                .scrollContentBackground(.hidden)
            }
        }
        .padding(.horizontal, 20)
        .padding(.vertical, 20)
    }
}

/// PencilKit bridge for Apple Pencil & finger sketching directly on the spread.
struct PencilInkCanvasView: UIViewRepresentable {
    @Binding var drawingData: Data?

    func makeUIView(context: Context) -> PKCanvasView {
        let canvas = PKCanvasView()
        canvas.drawingPolicy = .anyInput
        canvas.backgroundColor = .clear
        canvas.delegate = context.coordinator
        if let data = drawingData, let drawing = try? PKDrawing(data: data) {
            canvas.drawing = drawing
        }
        return canvas
    }

    func updateUIView(_ uiView: PKCanvasView, context: Context) {}

    func makeCoordinator() -> Coordinator {
        Coordinator(drawingData: $drawingData)
    }

    final class Coordinator: NSObject, PKCanvasViewDelegate {
        @Binding var drawingData: Data?
        init(drawingData: Binding<Data?>) { _drawingData = drawingData }
        func canvasViewDrawingDidChange(_ canvasView: PKCanvasView) {
            drawingData = canvasView.drawing.dataRepresentation()
        }
    }
}

private struct PocketSlipsSheet: View {
    @Bindable var spread: NotebookSpread
    let slips: [PocketSlip]
    @Environment(\.modelContext) private var modelContext

    var body: some View {
        NavigationStack {
            List(slips) { slip in
                HStack {
                    Text(slip.text)
                    Spacer()
                    Button("Paste") {
                        spread.rightBody += "\n\n— " + slip.text
                        modelContext.delete(slip)
                    }
                    .buttonStyle(.borderedProminent)
                }
            }
            .navigationTitle("Pocket Slips")
        }
    }
}
