# Atlas da face: iOS (Swift)

App nativo em SwiftUI com SceneKit. Mesmo modelo 3D, mesmas fichas e mesmas questões da versão web.

1. Num Mac com Xcode 15 ou superior: `brew install xcodegen`.
2. Nesta pasta: `xcodegen` (gera `AtlasDaFace.xcodeproj` a partir de `project.yml`).
3. Abrir no Xcode, escolher um iPhone e rodar.

Conteúdo: `../../shared/atlas-data.json` (gerado por `node tools/export-data.mjs shared`), `assets/head.json`, `fotos/` e `gray/`.
Este código não foi compilado: foi escrito no Windows, sem Xcode. Esperar pequenos erros de compilação na primeira vez.
Fora desta versão: pele, corte, movimentos da mandíbula, demonstração animada e vídeos dentro do app.
