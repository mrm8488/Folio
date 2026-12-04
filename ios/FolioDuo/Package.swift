// swift-tools-version: 6.1
import PackageDescription

let package = Package(
    name: "FolioDuo",
    platforms: [
        .iOS(.v27)
    ],
    products: [
        .library(
            name: "FolioDuo",
            targets: ["FolioDuo"]
        )
    ],
    targets: [
        .target(
            name: "FolioDuo",
            path: "Sources/FolioDuo"
        )
    ]
)
