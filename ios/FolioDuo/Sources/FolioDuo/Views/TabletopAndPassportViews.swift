import SwiftUI
import SwiftData

/// Tabletop L-Fold Desk Tent View (hinge angle 75°–118°).
/// Upper angled half renders a calm ambient focus clock & commitments;
/// lower flat half acts as a tactile focus console and quick scratchpad.
struct TabletopDeskView: View {
    @Bindable var spread: NotebookSpread
    @Environment(\.modelContext) private var modelContext

    @State private var scratchText = ""
    @State private var remainingSeconds = 25 * 60
    @State private var isTimerRunning = false

    private let timer = Timer.publish(every: 1, on: .main, in: .common).autoconnect()

    var body: some View {
        VStack(spacing: 0) {
            // Top Angled Display Half
            VStack(alignment: .leading, spacing: 14) {
                HStack(alignment: .firstTextBaseline) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text(spread.title)
                            .font(.title3.weight(.medium))
                            .foregroundStyle(.white)
                        Text("Spread \(spread.leftPageNumber)–\(spread.rightPageNumber)")
                            .font(.caption.monospacedDigit())
                            .foregroundStyle(.white.opacity(0.6))
                    }
                    Spacer()
                    Text(formattedTime)
                        .font(.system(size: 32, weight: .medium, design: .monospaced))
                        .foregroundStyle(.white)
                }

                Divider().overlay(.white.opacity(0.15))

                ForEach(spread.priorities.prefix(3)) { task in
                    Button {
                        task.isDone.toggle()
                    } label: {
                        HStack(spacing: 10) {
                            Image(systemName: task.isDone ? "checkmark.square.fill" : "square")
                                .foregroundStyle(task.isDone ? Color(red: 0.78, green: 0.24, blue: 0.17) : .white.opacity(0.6))
                            Text(task.text)
                                .strikethrough(task.isDone)
                                .foregroundStyle(task.isDone ? .white.opacity(0.45) : .white)
                        }
                    }
                    .buttonStyle(.plain)
                }
            }
            .padding(24)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .background(Color(red: 0.09, green: 0.09, blue: 0.10))

            // Horizontal Hinge Reserved Divider
            Rectangle()
                .fill(.black.opacity(0.22))
                .frame(height: 18)

            // Bottom Flat Desk Pad Half
            VStack(spacing: 14) {
                HStack {
                    Button(isTimerRunning ? "Pause Focus" : "Start Focus") {
                        isTimerRunning.toggle()
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(.black)

                    Button("Reset 25m") {
                        isTimerRunning = false
                        remainingSeconds = 25 * 60
                    }
                    .buttonStyle(.bordered)

                    Spacer()
                }

                TextField("Desk scratchpad — jot a passing thought...", text: $scratchText, axis: .vertical)
                    .lineLimit(3...6)
                    .padding(12)
                    .background(.white, in: RoundedRectangle(cornerRadius: 12))

                HStack {
                    Spacer()
                    Button("Save Pocket Slip") {
                        guard !scratchText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else { return }
                        modelContext.insert(PocketSlip(text: scratchText, sourcePosture: "tabletop"))
                        scratchText = ""
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(Color(red: 0.78, green: 0.24, blue: 0.17))
                }
            }
            .padding(22)
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(Color(red: 0.99, green: 0.99, blue: 0.98))
        }
        .onReceive(timer) { _ in
            if isTimerRunning && remainingSeconds > 0 {
                remainingSeconds -= 1
            }
        }
    }

    private var formattedTime: String {
        String(format: "%02d:%02d", remainingSeconds / 60, remainingSeconds % 60)
    }
}

/// Closed 5.4" Passport Outer Display View (hinge angle 0°–35°).
/// Designed strictly for one-handed thumb-zone capture & priority glances.
struct ClosedPassportView: View {
    @Bindable var spread: NotebookSpread
    let slips: [PocketSlip]
    @Environment(\.modelContext) private var modelContext

    @State private var quickThought = ""

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            VStack(alignment: .leading, spacing: 4) {
                Text("Spread \(spread.leftPageNumber)–\(spread.rightPageNumber)")
                    .font(.caption.monospacedDigit())
                    .foregroundStyle(.secondary)
                Text(spread.title)
                    .font(.title3.weight(.medium))
            }

            VStack(spacing: 8) {
                ForEach(spread.priorities.prefix(3)) { task in
                    Button {
                        task.isDone.toggle()
                    } label: {
                        HStack(spacing: 10) {
                            Image(systemName: task.isDone ? "checkmark.square.fill" : "square")
                                .foregroundStyle(task.isDone ? Color(red: 0.78, green: 0.24, blue: 0.17) : .secondary)
                            Text(task.text)
                                .strikethrough(task.isDone)
                                .frame(maxWidth: .infinity, alignment: .leading)
                        }
                        .padding(12)
                        .frame(minHeight: 44)
                        .background(.white, in: RoundedRectangle(cornerRadius: 12))
                    }
                    .buttonStyle(.plain)
                }
            }

            Spacer()

            // Lower Thumb-Zone Index Card Capture
            HStack(spacing: 8) {
                TextField("Quick index card thought...", text: $quickThought)
                    .padding(.horizontal, 12)
                    .frame(minHeight: 44)
                    .background(.white, in: RoundedRectangle(cornerRadius: 12))

                Button {
                    let trimmed = quickThought.trimmingCharacters(in: .whitespacesAndNewlines)
                    guard !trimmed.isEmpty else { return }
                    modelContext.insert(PocketSlip(text: trimmed, sourcePosture: "outer-5.4"))
                    quickThought = ""
                } label: {
                    Image(systemName: "plus")
                        .frame(width: 44, height: 44)
                }
                .buttonStyle(.borderedProminent)
                .tint(Color(red: 0.78, green: 0.24, blue: 0.17))
            }
        }
        .padding(20)
        .background(Color(red: 0.97, green: 0.97, blue: 0.96))
    }
}
