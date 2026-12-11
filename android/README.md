# Atlas da face: Android (Kotlin)

App nativo em Kotlin com Jetpack Compose e OpenGL ES 3. Usa o modelo 3D e as mídias da pasta `assets/` do repositório e o
conteúdo de `shared/atlas-data.json` (gerado por `node tools/export-data.mjs shared` a partir de `data.js` e `media.js`).

- `engine/Meshes.kt`: porte de `meshwork.js` e `smooth.js` (decodifica, suaviza, normais).
- `engine/AtlasRenderer.kt`: câmera em órbita, desenho e toque (raio contra triângulos, com tolerância para o dedo).
- `ui/`: início, atlas com ficha, questões e anotações.

Compilar: `gradlew.bat assembleDebug` (precisa do Android SDK 35 e do JDK 17 ou superior; `local.properties` aponta o SDK).
Fora desta versão: pele, corte, movimentos da mandíbula, demonstração animada e vídeos dentro do app (a ficha abre a página do vídeo).
