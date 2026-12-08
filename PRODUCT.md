# Atlas da face

<!-- impeccable:product-schema 1 -->

## Platform

web

(Duas entregas com o mesmo visual e as mesmas funções: o site em Three.js na raiz, publicado como link, e o app em Expo na pasta `mobile/` do branch `app-expo`, exportado também para a web. O celular vem primeiro; a tela larga também precisa funcionar.)

## Users

Estudantes de odontologia. Usam no celular, em qualquer luz: na faculdade, em casa estudando e na clínica-escola entre atendimentos. Precisam entender onde cada estrutura fica no crânio, o que ela faz e treinar para provas.

## Product Purpose

Um atlas anatômico em 3D da cabeça e do pescoço para estudar e consultar. Tocar numa estrutura leva a câmera até ela, destaca a parte e mostra uma ficha (origem, inserção, ação, inervação, nota clínica, figuras e vídeos). Estudo e consulta rápida têm o mesmo peso. Sucesso é a aluna achar uma estrutura em segundos e acertar mais nas questões com o tempo.

## Positioning

A anatomia é vista no lugar, no modelo 3D real, e é treinada no mesmo modelo: além das questões de texto, o simulado "Onde fica?" pede para tocar na estrutura no crânio. O conteúdo é escrito em pt-BR com a terminologia anatômica em português e revisado com base num livro-texto de anatomia craniofacial para odontologia.

## Operating Context

- Temas: músculos da face, da mastigação e supra-hióideos, ATM, nervo trigêmeo, artérias da cabeça, suturas, língua, glândulas salivares, dentes, e os sistemas respiratório, cardiovascular, nervoso e reprodutor.
- Ferramentas do atlas: nomes sobre o modelo, vistas, corte, pele, demonstração animada, movimentos da mandíbula.
- Questões: treino por tema, simulado com placar e "Onde fica?" (tocar no 3D).
- Anotações pessoais por estrutura, salvas no aparelho.
- Uso com uma mão, em sessões curtas, com conexão que pode ser lenta.

## Capabilities and Constraints

- Modelo 3D: Z-Anatomy (baseado no BodyParts3D, CC BY-SA 4.0), com crédito visível.
- Só mídias com licença livre (Gray's Anatomy em domínio público, Wikimedia Commons com licença compatível). Vídeos do YouTube entram apenas como links de busca.
- Dados salvos só no aparelho (anotações, placares, tema escolhido). Sem login.
- Desempenho é requisito: renderiza só quando algo muda, prepara o modelo fora da thread principal e usa uma versão mais leve no celular.
- Idioma pt-BR em textos, comentários e commits.
- Animações mínimas e com propósito (filosofia Emil Kowalski).

## Brand Commitments

- Nome: Atlas da face.
- Voz: clínica, delicada, precisa.
- Cores anatômicas convencionais no modelo: osso em marfim, músculo em vermelho, nervo em amarelo, artéria em vermelho vivo, disco articular em azul. Cada tema tem uma cor de destaque própria.
- Tema claro e escuro, com botão para alternar e a escolha lembrada.

## Evidence on Hand

- Referência dos textos: Rossi, *Anatomia craniofacial aplicada à odontologia*, 2ª ed., Santos, 2017.
- Figuras de Gray's Anatomy em `assets/gray/`, fotos licenciadas em `assets/fotos/`, vídeos licenciados em `assets/video/`.
- Não há depoimentos, números de uso nem parcerias: não inventar.

## Product Principles

1. Ver no lugar: toda informação aponta para a estrutura no modelo 3D.
2. Estudo e consulta com o mesmo peso: chegar a uma estrutura em poucos toques, e treinar no mesmo lugar.
3. Rigor antes de enfeite: termos corretos, fonte citada, nada inventado.
4. Leve e rápido no celular, sem perder a beleza do modelo.

## Accessibility & Inclusion

Leitura em qualquer luz (claro e escuro com contraste de texto ≥ 4,5:1), alvos de toque de pelo menos 44 px, respeito a "reduzir movimento".
