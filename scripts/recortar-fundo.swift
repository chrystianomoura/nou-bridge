// Tira o fundo de uma foto (macOS Vision). Compile: swiftc scripts/recortar-fundo.swift -o recortar-fundo
// Uso: ./recortar-fundo entrada.jpg saida.png

import Vision
import CoreImage
import AppKit
let a = CommandLine.arguments
let url = URL(fileURLWithPath: a[1])
let h = VNImageRequestHandler(url: url)
let req = VNGenerateForegroundInstanceMaskRequest()
try h.perform([req])
guard let r = req.results?.first else { print("sem sujeito"); exit(1) }
let buf = try r.generateMaskedImage(ofInstances: r.allInstances, from: h, croppedToInstancesExtent: false)
let ci = CIImage(cvPixelBuffer: buf)
let ctx = CIContext()
let cs = CGColorSpace(name: CGColorSpace.sRGB)!
try ctx.writePNGRepresentation(of: ci, to: URL(fileURLWithPath: a[2]), format: .RGBA8, colorSpace: cs)
print("ok", a[2])
