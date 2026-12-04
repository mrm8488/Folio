import Foundation
import SwiftData

public enum PaperRuling: String, Codable, CaseIterable, Sendable {
    case dots
    case ruled
    case grid
    case blank
}

public enum LeftModuleType: String, Codable, CaseIterable, Sendable {
    case daily
    case habits
    case moodboard
    case notes
}

@Model
public final class NotebookSpread {
    @Attribute(.unique) public var id: UUID
    public var leftPageNumber: Int
    public var rightPageNumber: Int
    public var title: String
    public var createdAt: Date
    public var rulingRaw: String
    public var leftModuleRaw: String
    public var leftNotes: String
    public var rightHeading: String
    public var rightBody: String
    public var pullQuote: String
    public var bookmarked: Bool

    /// Serialized PencilKit PKDrawing data for zero-latency freehand ink persistence.
    @Attribute(.externalStorage) public var pencilDrawingData: Data?

    @Relationship(deleteRule: .cascade) public var priorities: [PriorityTask]
    @Relationship(deleteRule: .cascade) public var habits: [HabitTrack]

    public var ruling: PaperRuling {
        get { PaperRuling(rawValue: rulingRaw) ?? .dots }
        set { rulingRaw = newValue.rawValue }
    }

    public var leftModule: LeftModuleType {
        get { LeftModuleType(rawValue: leftModuleRaw) ?? .daily }
        set { leftModuleRaw = newValue.rawValue }
    }

    public init(
        leftPageNumber: Int,
        rightPageNumber: Int,
        title: String,
        ruling: PaperRuling = .dots,
        leftModule: LeftModuleType = .daily
    ) {
        self.id = UUID()
        self.leftPageNumber = leftPageNumber
        self.rightPageNumber = rightPageNumber
        self.title = title
        self.createdAt = .now
        self.rulingRaw = ruling.rawValue
        self.leftModuleRaw = leftModule.rawValue
        self.leftNotes = ""
        self.rightHeading = ""
        self.rightBody = ""
        self.pullQuote = ""
        self.bookmarked = false
        self.priorities = []
        self.habits = []
    }
}

@Model
public final class PriorityTask {
    public var id: UUID
    public var text: String
    public var isDone: Bool

    public init(text: String, isDone: Bool = false) {
        self.id = UUID()
        self.text = text
        self.isDone = isDone
    }
}

@Model
public final class HabitTrack {
    public var id: UUID
    public var name: String
    public var completedDaysMask: Int // 7-bit Mon–Sun bitmask

    public init(name: String, completedDaysMask: Int = 0) {
        self.id = UUID()
        self.name = name
        self.completedDaysMask = completedDaysMask
    }
}

@Model
public final class PocketSlip {
    public var id: UUID
    public var text: String
    public var createdAt: Date
    public var sourcePosture: String

    public init(text: String, sourcePosture: String) {
        self.id = UUID()
        self.text = text
        self.createdAt = .now
        self.sourcePosture = sourcePosture
    }
}
