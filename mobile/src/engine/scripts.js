// Roteiros: demonstrações por aba, vistas anatômicas e planos de corte.
import * as THREE from 'three';

export const DEMOS = {
  face: [
    { ids: ['zigomatico_maior', 'zigomatico_menor', 'risorio', 'levantador_angulo'], text: 'Sorriso: zigomáticos maior e menor, risório e levantador do ângulo da boca puxam os cantos da boca para cima e para fora.' },
    { ids: ['frontal'], text: 'Surpresa: o frontal eleva os supercílios e enruga a fronte.' },
    { ids: ['corrugador', 'procero'], text: 'Franzir: o corrugador aproxima os supercílios e o prócero abaixa a pele da glabela.' },
    { ids: ['orbicular_olho'], text: 'Fechar os olhos com força: orbicular do olho.' },
    { ids: ['orbicular_boca', 'bucinador', 'mentual_m'], text: 'Bico e sopro: o orbicular da boca projeta os lábios, o bucinador comprime as bochechas e o mentual eleva o queixo.' },
    { ids: ['depressor', 'depressor_labio'], text: 'Tristeza: os depressores do ângulo da boca e do lábio inferior puxam para baixo.' },
    { ids: ['levantador_labio', 'nasal'], text: 'Desdém: o levantador do lábio superior eleva o lábio e o nasal comprime a narina.' },
  ],
  mast: [
    { ids: ['pterigoideo_lateral'], jaw: 'open', text: 'Abertura: o pterigóideo lateral puxa côndilo e disco para a frente enquanto a boca abre.' },
    { ids: ['masseter', 'temporal', 'pterigoideo_medial'], jaw: 'close', text: 'Fechamento: masseter, temporal e pterigóideo medial elevam a mandíbula.' },
    { ids: ['pterigoideo_lateral', 'pterigoideo_medial'], jaw: 'side', text: 'Lateralidade: os pterigóideos de um lado levam a mandíbula para o lado oposto, na moagem.' },
    { ids: ['masseter', 'temporal', 'pterigoideo_medial'], jaw: 'close', text: 'Novo fechamento: o ciclo mastigatório se repete.' },
  ],
  trig: [
    { ids: ['ganglio'], bone: 0.25, text: 'Gânglio trigeminal: dele partem os nervos oftálmico (V1), maxilar (V2) e mandibular (V3).' },
    { ids: ['v1'], bone: 0.25, text: 'V1, oftálmico: fronte, pálpebra superior, córnea e dorso do nariz.' },
    { ids: ['v2'], bone: 0.25, text: 'V2, maxilar: dentes e gengiva superiores, palato, bochecha e lábio superior.' },
    { ids: ['v3'], bone: 0.25, text: 'V3, mandibular: dentes inferiores, língua, lábio inferior e os músculos da mastigação.' },
    { ids: ['alveolar_inferior', 'mentual_n'], bone: 0.25, text: 'Alveolar inferior e mentual: o alvo do bloqueio mandibular.' },
    { ids: ['lingual', 'bucal'], bone: 0.25, text: 'Lingual (língua e gengiva lingual) e bucal (bochecha e gengiva vestibular dos molares).' },
  ],
  // ATM: só a articulação do lado da vista, uma peça por vez, depois o movimento.
  atm: [
    { ids: ['fossa'], ctx: ['eminencia'], noJaw: true, look: [1, -0.7, 0.35], text: 'Fossa mandibular: a cavidade do osso temporal onde o côndilo fica com a boca fechada.' },
    { ids: ['eminencia'], ctx: ['fossa'], noJaw: true, look: [1, -0.7, 0.35], text: 'Eminência articular: a rampa à frente da fossa, por onde o côndilo desliza quando a boca abre muito.' },
    { ids: ['condilo'], ctx: ['fossa', 'eminencia'], look: [1, -0.05, 0.12], text: 'Côndilo: a cabeça da mandíbula, que gira e desliza dentro da articulação.' },
    { ids: ['disco'], ctx: ['condilo', 'fossa', 'eminencia'], look: [1, -0.05, 0.12], text: 'Disco articular: lâmina de fibrocartilagem entre o côndilo e a fossa.' },
    { ids: ['disco'], ctx: ['condilo', 'fossa', 'eminencia'], look: [1, -0.05, 0.12], marks: 'spaces', text: 'O disco divide a articulação em dois espaços: o superior, entre disco e fossa, onde acontece a translação; e o inferior, entre disco e côndilo, onde acontece a rotação.' },
    { ids: ['capsula', 'ligamento'], look: [1, -0.08, 0.3], text: 'Por fora, a cápsula articular envolve a articulação e o ligamento lateral a reforça.' },
    { ids: ['condilo', 'disco'], jaw: 'atmRot', text: 'Abertura, 1ª fase (rotação): o côndilo gira sob o disco, no espaço inferior, nos primeiros cerca de 20 mm.' },
    { ids: ['condilo', 'disco', 'eminencia'], jaw: 'atmTrans', text: 'Abertura, 2ª fase (translação): côndilo e disco deslizam juntos para a frente e para baixo sobre a eminência, no espaço superior.' },
    { ids: ['condilo', 'disco', 'fossa'], jaw: 'atmClose', text: 'Fechamento: o caminho se inverte e côndilo e disco voltam à fossa.' },
  ],
  suturas: [
    { ids: ['su_coronal', 'su_sagital', 'su_lambdoide'], view: { dir: [0.5, 1, -0.35], dist: 5, target: [0, 0.4, -0.1] }, text: 'Calota: coronal (frontal e parietais), sagital (entre os parietais) e lambdoide (occipital e parietais). Bregma e lambda são as antigas fontanelas.' },
    { ids: ['su_escamosa', 'su_pterio', 'su_occipitomastoide'], view: { dir: [1, 0.15, 0.1], dist: 4.6, target: [0, 0.05, -0.1] }, text: 'Lateral: escamosa (temporal sobre o parietal), ptério (encontro de frontal, parietal, esfenoide e temporal, sobre a artéria meníngea média) e occipitomastóidea.' },
    { ids: ['su_frontozigomatica', 'su_zigomaticomaxilar', 'su_temporozigomatica'], view: { dir: [0.85, 0.05, 0.75], dist: 3.6, target: [0.25, -0.05, 0.3] }, text: 'Zigomático: preso ao frontal, à maxila e ao temporal; nas fraturas do complexo zigomático, ele se solta nessas suturas.' },
    { ids: ['su_frontonasal', 'su_internasal'], view: { dir: [0.3, 0.1, 1], dist: 3.2, target: [0, 0.05, 0.6] }, text: 'Nariz: frontonasal (com o násio, ponto da cefalometria) e internasal.' },
    { ids: ['su_palatina_mediana', 'su_palatina_transversa'], view: { dir: [0.2, -1, 0.3], dist: 3, target: [0, -0.35, 0.35] }, text: 'Palato duro, visto de baixo: palatina mediana (aberta na expansão rápida da maxila) e palatina transversa (junto ao forame palatino maior).' },
  ],
  lingua: [
    { ids: ['lingua'], bone: 0.3, view: { dir: [0.8, 0.2, 0.7], dist: 2.3, target: [0.02, -0.72, 0.3] }, text: 'Língua: músculo coberto de mucosa, com papilas e botões gustativos; movida pelo hipoglosso (XII) e sentida pelo lingual (V3), corda do tímpano (VII) e glossofaríngeo (IX).' },
    { ids: ['genioglosso'], bone: 0.3, view: { dir: [1, 0.05, 0.35], dist: 2.3, target: [0.05, -0.74, 0.34] }, text: 'Genioglosso: do mento ao dorso da língua, em leque; põe a língua para fora e impede que ela caia para trás.' },
    { ids: ['hioglosso'], bone: 0.3, view: { dir: [1, -0.1, 0.25], dist: 2.3, target: [0.1, -0.78, 0.2] }, text: 'Hioglosso: do hioide às bordas da língua; abaixa e retrai a língua.' },
    { ids: ['estiloglosso', 'palatoglosso'], bone: 0.3, view: { dir: [1, 0.1, 0.35], dist: 2.7, target: [0.2, -0.55, 0.08] }, text: 'Estiloglosso (do processo estiloide, puxa a língua para trás e para cima) e palatoglosso (do palato mole, eleva a raiz e fecha a passagem para a orofaringe; inervado pelo vago).' },
    { ids: ['long_sup', 'long_inf', 'transverso', 'vertical'], bone: 0.3, view: { dir: [0.55, 0.45, 0.8], dist: 2.3, target: [0, -0.62, 0.36] }, text: 'Intrínsecos, dentro da própria língua: longitudinais superior e inferior (encurtam e curvam), transverso (estreita e alonga) e vertical (achata e alarga).' },
    { ids: ['parotida', 'ducto_parotideo'], bone: 0.3, view: { dir: [1, 0.05, 0.45], dist: 3, target: [0.48, -0.4, 0.15] }, text: 'Parótida: a maior glândula salivar, à frente da orelha; seu ducto cruza o masseter e se abre em frente ao 2º molar superior.' },
    { ids: ['submandibular', 'ducto_submandibular'], bone: 0.3, view: { dir: [0.9, -0.4, 0.45], dist: 2.5, target: [0.18, -0.76, 0.3] }, text: 'Submandibular: abaixo da mandíbula; produz a maior parte da saliva em repouso e se abre ao lado do frênulo da língua.' },
    { ids: ['sublingual'], bone: 0.3, view: { dir: [0.45, 0.65, 0.7], dist: 2.3, target: [0.08, -0.76, 0.48] }, text: 'Sublingual: no soalho da boca, sob a língua; saliva mucosa por vários ductos pequenos.' },
  ],
  dentes: [
    { ids: ['dente_ic_sup', 'dente_il_sup', 'dente_ic_inf', 'dente_il_inf'], jaw: 'ajar', view: { dir: [0.25, 0.02, 1], dist: 2.1, target: [0, -0.56, 0.6] }, text: 'Incisivos (8): bordas retas para cortar os alimentos; uma raiz cada.' },
    { ids: ['dente_c_sup', 'dente_c_inf'], jaw: 'ajar', view: { dir: [0.75, 0.02, 1], dist: 2.2, target: [0.12, -0.56, 0.52] }, text: 'Caninos (4): uma cúspide pontiaguda para perfurar e rasgar; têm a raiz mais longa e guiam a mandíbula nos movimentos laterais.' },
    { ids: ['dente_pm1_sup', 'dente_pm2_sup', 'dente_pm1_inf', 'dente_pm2_inf'], jaw: 'ajar', view: { dir: [1, 0.02, 0.6], dist: 2.2, target: [0.18, -0.56, 0.42] }, text: 'Pré-molares (8): duas cúspides; rasgam e começam a triturar. Nascem no lugar dos molares de leite.' },
    { ids: ['dente_m1_sup', 'dente_m2_sup', 'dente_m1_inf', 'dente_m2_inf'], jaw: 'ajar', view: { dir: [1, 0.02, 0.25], dist: 2.3, target: [0.22, -0.56, 0.3] }, text: 'Molares (8 aqui, 12 com os sisos): várias cúspides e raízes; trituram e moem.' },
    { ids: ['dente_inervacao'], jaw: 'ajar', bone: 0.25, labels: false, nerves: ['v2', 'alveolar_inferior', 'mentual_n'], view: { dir: [1, 0.08, 0.45], dist: 3.4, target: [0.15, -0.3, 0.15] }, text: 'Inervação: os dentes superiores recebem os alveolares superiores, ramos do nervo maxilar (V2); os inferiores, o alveolar inferior, ramo do mandibular (V3), que corre dentro da mandíbula e termina no mentual e no incisivo.' },
    { ids: ['dente_partes'], jaw: 'ajar', bone: 0.3, labels: false, view: { dir: [0.5, -0.05, 1], dist: 3.1, target: [0, -0.52, 0.42] }, text: 'Com o osso translúcido aparecem as raízes dentro dos alvéolos: a coroa fica na boca e a raiz, presa no osso.' },
  ],
  trig: [
    { ids: ['ganglio'], bone: 0.25, text: 'Gânglio trigeminal: dele partem os nervos oftálmico (V1), maxilar (V2) e mandibular (V3).' },
    { ids: ['v1'], bone: 0.25, text: 'V1, oftálmico: fronte, pálpebra superior, córnea e dorso do nariz.' },
    { ids: ['v2'], bone: 0.25, text: 'V2, maxilar: dentes e gengiva superiores, palato, bochecha e lábio superior.' },
    { ids: ['v3'], bone: 0.25, text: 'V3, mandibular: dentes inferiores, língua, lábio inferior e os músculos da mastigação.' },
    { ids: ['alveolar_inferior', 'mentual_n'], bone: 0.25, text: 'Alveolar inferior e mentual: o alvo do bloqueio mandibular.' },
    { ids: ['lingual', 'bucal'], bone: 0.25, text: 'Lingual (língua e gengiva lingual) e bucal (bochecha e gengiva vestibular dos molares).' },
  ],
  supra: [
    { ids: ['hioide'], text: 'O hioide fica suspenso no pescoço, sem articular com outro osso; os supra-hióideos o ligam à mandíbula e ao crânio.' },
    { ids: ['digastrico_ant', 'digastrico_post', 'digastrico_tendao'], text: 'Digástrico: dois ventres unidos por um tendão preso ao hioide. Abaixa a mandíbula ou eleva o hioide.' },
    { ids: ['estilo_hioideo'], text: 'Estilo-hióideo: do processo estiloide ao hioide, que eleva e puxa para trás ao engolir.' },
    { ids: ['milo_hioideo'], text: 'Milo-hióideo: o soalho da boca; eleva a língua no início da deglutição.' },
    { ids: ['genio_hioideo'], text: 'Gênio-hióideo: do mento ao hioide, puxa o hioide para a frente e alarga a faringe.' },
  ],
  art: [
    { ids: ['a_carotida_comum'], bone: 0.25, text: 'Carótida comum: sobe no pescoço e se divide em externa e interna na altura da cartilagem tireóidea.' },
    { ids: ['a_carotida_externa', 'a_faringea_asc', 'a_occipital'], bone: 0.25, text: 'Carótida externa e seus ramos para a faringe e a nuca (faríngea ascendente e occipital).' },
    { ids: ['a_facial'], bone: 0.25, text: 'Facial: contorna a base da mandíbula à frente do masseter e sobe pela face até o canto do olho.' },
    { ids: ['a_temporal_sup', 'a_maxilar'], bone: 0.25, text: 'Ramos terminais da externa: temporal superficial (têmpora e couro cabeludo) e maxilar (dentes, mastigação, palato, nariz).' },
    { ids: ['a_alveolar_inf'], bone: 0.25, text: 'Alveolar inferior: ramo da maxilar que percorre o canal mandibular e irriga os dentes inferiores.' },
    { ids: ['a_carotida_interna', 'a_oftalmica'], bone: 0.25, text: 'Carótida interna: sem ramos no pescoço, entra no crânio e irriga o encéfalo; dá a oftálmica para a órbita.' },
  ],
};
DEMOS.supra = [
  { ids: ['hioide'], text: 'O hioide fica suspenso no pescoço, sem articular com outro osso; os supra-hióideos o ligam à mandíbula e ao crânio.' },
  { ids: ['digastrico_ant', 'digastrico_post', 'digastrico_tendao'], text: 'Digástrico: dois ventres unidos por um tendão preso ao hioide. Abaixa a mandíbula ou eleva o hioide.' },
  { ids: ['estilo_hioideo'], text: 'Estilo-hióideo: do processo estiloide ao hioide, que eleva e puxa para trás ao engolir.' },
  { ids: ['milo_hioideo'], text: 'Milo-hióideo: o soalho da boca; eleva a língua no início da deglutição.' },
  { ids: ['genio_hioideo'], text: 'Gênio-hióideo: do mento ao hioide, puxa o hioide para a frente e alarga a faringe.' },
];
DEMOS.art = [
  { ids: ['a_carotida_comum'], bone: 0.25, text: 'Carótida comum: sobe no pescoço e se divide em externa e interna na altura da cartilagem tireóidea.' },
  { ids: ['a_carotida_externa', 'a_faringea_asc', 'a_occipital'], bone: 0.25, text: 'Carótida externa e seus ramos para a faringe e a nuca (faríngea ascendente e occipital).' },
  { ids: ['a_facial'], bone: 0.25, text: 'Facial: contorna a base da mandíbula à frente do masseter e sobe pela face até o canto do olho.' },
  { ids: ['a_temporal_sup', 'a_maxilar'], bone: 0.25, text: 'Ramos terminais da externa: temporal superficial (têmpora e couro cabeludo) e maxilar (dentes, mastigação, palato, nariz).' },
  { ids: ['a_alveolar_inf'], bone: 0.25, text: 'Alveolar inferior: ramo da maxilar que percorre o canal mandibular e irriga os dentes inferiores.' },
  { ids: ['a_carotida_interna', 'a_oftalmica'], bone: 0.25, text: 'Carótida interna: sem ramos no pescoço, entra no crânio e irriga o encéfalo; dá a oftálmica para a órbita.' },
];
Object.assign(DEMOS, {
  resp: [
    { ids: ['cav_nasal'], bone: 0.25, view: { dir: [0.9, 0.1, 0.6], dist: 2.8, target: [0, -0.1, 0.5] }, text: 'Inspiração: o ar entra pela cavidade nasal, onde é filtrado, aquecido e umedecido.' },
    { ids: ['faringe', 'laringe_r'], bone: 0.25, view: { dir: [1, 0.05, 0.4], dist: 3.4, target: [0, -0.6, 0.15] }, text: 'Desce pela faringe (caminho comum com o alimento) e passa pela laringe, entre as pregas vocais.' },
    { ids: ['traqueia', 'bronquios'], bone: 0.25, view: { dir: [0.4, 0.1, 1], dist: 4.4, target: [0.1, -2.2, -0.3] }, text: 'A traqueia leva o ar até a carina, onde se divide nos brônquios principais; o direito é mais vertical.' },
    { ids: ['pulmao_dir', 'pulmao_esq'], anim: 'breath', bone: 0.25, view: { dir: [0.4, 0.1, 1], dist: 7, target: [0, -2.8, 0] }, text: 'Nos pulmões (três lobos à direita, dois à esquerda), os alvéolos trocam oxigênio por gás carbônico.' },
    { ids: ['diafragma'], anim: 'breath', bone: 0.25, view: { dir: [0.6, 0.25, 1], dist: 7, target: [0, -4.2, 0] }, text: 'O diafragma contrai e desce: o tórax aumenta e o ar entra. Ao relaxar, sobe e o ar sai.' },
  ],
  cardio: [
    { ids: ['cavas'], bone: 0.25, view: { dir: [-0.5, 0.1, 1], dist: 7, target: [0, -3.2, 0] }, text: 'O sangue venoso do corpo chega pelas veias cavas superior e inferior (em azul).' },
    { ids: ['atrio_dir', 'ventr_dir'], anim: 'beat', bone: 0.25, view: { dir: [-0.2, 0.1, 1], dist: 3.2, target: [0.1, -2.9, 0.2] }, text: 'Entra no átrio direito e passa pela tricúspide ao ventrículo direito.' },
    { ids: ['tronco_pulm'], bone: 0.25, view: { dir: [0.2, 0.3, 1], dist: 3.4, target: [0.2, -2.6, 0] }, text: 'O ventrículo direito o bombeia pelo tronco pulmonar até os pulmões, onde recebe oxigênio.' },
    { ids: ['veias_pulm', 'atrio_esq'], bone: 0.25, view: { dir: [0.2, 0.2, -1], dist: 3.4, target: [0.1, -2.7, -0.2] }, text: 'Volta oxigenado pelas veias pulmonares ao átrio esquerdo, atrás do coração.' },
    { ids: ['ventr_esq', 'valva_aortica'], anim: 'beat', bone: 0.25, view: { dir: [0.9, 0.1, 0.5], dist: 3.2, target: [0.35, -2.9, 0.1] }, text: 'Passa pela mitral ao ventrículo esquerdo, que o empurra pela valva aórtica.' },
    { ids: ['aorta', 'coronarias'], bone: 0.25, view: { dir: [0.8, 0.1, 0.6], dist: 7, target: [0.1, -3.2, 0] }, text: 'A aorta distribui o sangue para o corpo; os primeiros ramos, as coronárias, irrigam o próprio coração.' },
  ],
  nervoso: [
    { ids: ['lobo_frontal', 'lobo_parietal', 'lobo_temporal', 'lobo_occipital'], bone: 0.12, view: { dir: [1, 0.3, 0.4], dist: 3.6, target: [0, 0.55, -0.2] }, text: 'Cérebro: lobos frontal (movimento, decisão), parietal (sensibilidade), temporal (audição, memória) e occipital (visão).' },
    { ids: ['insula', 'diencefalo'], bone: 0.12, view: { dir: [1, 0.2, 0.3], dist: 2.8, target: [0, 0.45, -0.15] }, text: 'Por dentro: a ínsula (paladar) e o diencéfalo, cujo tálamo retransmite as sensações, inclusive a dor de dente.' },
    { ids: ['tronco_encef', 'cerebelo'], bone: 0.12, view: { dir: [1, 0.05, -0.3], dist: 3, target: [0, 0, -0.5] }, text: 'Tronco encefálico, com os núcleos do trigêmeo e de outros nervos cranianos, e cerebelo, que coordena os movimentos.' },
    { ids: ['medula'], bone: 0.2, view: { dir: [1, 0.05, 0.3], dist: 10, target: [0, -3.5, -0.6] }, text: 'A medula espinal desce no canal vertebral e solta os nervos espinais.' },
    { ids: ['nervo_vago', 'simpatico'], bone: 0.2, view: { dir: [1, 0.05, 0.6], dist: 7, target: [0, -2.2, -0.2] }, text: 'Sistema autônomo: o vago (parassimpático) freia o coração; o tronco simpático o acelera, como a adrenalina do anestésico.' },
    { ids: ['plexo_braq', 'intercostais'], bone: 0.25, view: { dir: [0.6, 0.1, 1], dist: 8, target: [0, -3, 0] }, text: 'Nervos periféricos: o plexo braquial vai para os braços e os intercostais correm sob as costelas.' },
  ],
  repro: [
    { ids: ['pelve'], bone: 0.3, view: { dir: [0.5, 0.2, 1], dist: 5, target: [0, -7.2, 0] }, text: 'A pelve abriga a bexiga e os órgãos reprodutores. O modelo 3D é masculino.' },
    { ids: ['testiculo', 'epididimo'], bone: 0.3, view: { dir: [0.5, 0, 1], dist: 2.4, target: [0, -8.35, 0.35] }, text: 'Os testículos produzem os espermatozoides, que amadurecem no epidídimo.' },
    { ids: ['ducto_def'], bone: 0.3, view: { dir: [1, 0.1, 0.5], dist: 3.6, target: [0, -7.7, 0] }, text: 'O ducto deferente sobe pelo canal inguinal e contorna a bexiga por trás.' },
    { ids: ['gl_seminal', 'prostata'], bone: 0.3, view: { dir: [0.4, 0.2, -1], dist: 2.6, target: [0, -7.45, -0.4] }, text: 'As glândulas seminais e a próstata acrescentam o líquido seminal.' },
    { ids: ['uretra', 'penis', 'bexiga'], bone: 0.3, view: { dir: [1, 0.1, 0.5], dist: 3.4, target: [0, -7.8, 0.1] }, text: 'A uretra atravessa a próstata e o pênis, levando a urina da bexiga e o sêmen.' },
  ],
});
DEMOS.all = [...DEMOS.face, ...DEMOS.mast];

// Normas do crânio, com o plano de Frankfurt (órbita–pório) na horizontal.
export const VIEWS = {
  lateral: { label: 'Lateral', dir: s => [s, 0, 0], title: 'Norma lateral', text: 'Plano de Frankfurt na horizontal. Masseter, temporal, mímica e ligamento lateral da ATM.' },
  oblique: { label: '¾', dir: s => [s * 0.8, 0.12, 0.6], title: 'Anterolateral ¾', text: 'Mímica, masseter e temporal juntos, como nos atlas.' },
  frontal: { label: 'Frontal', dir: () => [0, 0, 1], title: 'Norma frontal', text: 'Mímica, simetria e forames supraorbital, infraorbital e mentual.' },
  medial: { label: 'Medial', dir: s => [-s, 0.05, 0.12], title: 'Vista medial', text: 'Corte sagital visto por dentro: pterigóideos, ligamentos esfenomandibular e estilomandibular, forame mandibular.' },
};

export const CUT_AXES = {
  x: { label: 'Sagital', v: new THREE.Vector3(1, 0, 0), min: -0.6, max: 0.6, def: 0 },
  z: { label: 'Coronal', v: new THREE.Vector3(0, 0, 1), min: -1.2, max: 0.8, def: -0.12 },
  y: { label: 'Horizontal', v: new THREE.Vector3(0, 1, 0), min: -0.9, max: 1.3, def: -0.05 },
};
