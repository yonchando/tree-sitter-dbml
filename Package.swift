// swift-tools-version:5.3

import Foundation
import PackageDescription

var sources = ["src/parser.c"]
if FileManager.default.fileExists(atPath: "src/scanner.c") {
    sources.append("src/scanner.c")
}

let package = Package(
    name: "TreeSitterDbml",
    products: [
        .library(name: "TreeSitterDbml", targets: ["TreeSitterDbml"]),
    ],
    dependencies: [
        .package(url: "https://github.com/tree-sitter/swift-tree-sitter", from: "0.8.0"),
    ],
    targets: [
        .target(
            name: "TreeSitterDbml",
            dependencies: [],
            path: ".",
            sources: sources,
            resources: [
                .copy("queries")
            ],
            publicHeadersPath: "bindings/swift",
            cSettings: [.headerSearchPath("src")]
        ),
        .testTarget(
            name: "TreeSitterDbmlTests",
            dependencies: [
                "SwiftTreeSitter",
                "TreeSitterDbml",
            ],
            path: "bindings/swift/TreeSitterDbmlTests"
        )
    ],
    cLanguageStandard: .c11
)
