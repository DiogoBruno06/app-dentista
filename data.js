// Conteúdo anatômico (pt-BR). Fontes: Wikipedia (Masseter, Facial muscles, Muscles of mastication,
// Temporomandibular joint, Trigeminal nerve, Nervo mandibular) e descrições anatômicas clássicas.

export const COLORS = {
  // Cores de dissecação real (tons de atlas como Netter/Sobotta), não de esquema: o destaque de cada ficha vem da seleção.
  bone: '#e4d6ba', teeth: '#efe7d6', cavity: '#2b2320',
  face: '#a8453b', mast: '#963832', nerve: '#e2c98a',
  // Disco articular (fibrocartilagem branco-acinzentada), cápsula e ligamentos fibrosos (branco-amarelados).
  // Superfícies articulares da ATM: fibrocartilagem branco-perolada sobre o osso (mais clara e lisa que o osso ao redor).
  condilo: '#ebece4', fossa: '#e8eae2', eminencia: '#e8eae2',
  disco: '#c6ccce', ligamento: '#d8ccaa', capsula: '#c9c2b0', lig_esfeno: '#d8ccaa', facial: '#e2c98a', skin: '#d4a189',
  supra: '#a0443a', globo: '#ece6dc', iris: '#5d7f93', pupila: '#12161a', artery: '#b8282f', digastrico_tendao: '#ddd2b6', cartilage: '#d9ddd2',
  // Língua (mucosa rosada) e glândulas salivares (amareladas, lobuladas); ductos esbranquiçados.
  lingua: '#b85f68', parotida: '#d7b48a', submandibular: '#d7b48a', sublingual: '#d7b48a', ducto_parotideo: '#d6c6a8', ducto_submandibular: '#d6c6a8',
  // Respiratório: mucosa rosada, cartilagens claras, pulmões rosa-acinzentados.
  cav_nasal: '#c27a7c', faringe: '#b56a6e', laringe_r: '#d9ddd2', traqueia: '#dcd3bf', bronquios: '#d6c8b4', diafragma: '#9a3d34',
  lobo_sup_dir: '#b88e8b', lobo_med_dir: '#b28886', lobo_inf_dir: '#ad8381', lobo_sup_esq: '#b88e8b', lobo_inf_esq: '#ad8381',
  // Cardiovascular: miocárdio vermelho-escuro; artérias em vermelho e veias em azul-arroxeado (convenção dos atlas).
  ventr_esq: '#8a2e2c', ventr_dir: '#953630', atrio_esq: '#7e2c2f', atrio_dir: '#86303a', valva_aortica: '#e4d8b8', coronarias: '#b8282f',
  aorta_asc: '#b8282f', aorta_desc: '#b8282f', tronco_braq: '#b8282f', veias_pulm: '#b8303a', tronco_pulm: '#40538f', cava_sup: '#40538f', cava_inf: '#40538f',
  // Nervoso: substância cinzenta rosada, substância branca e medula claras; nervos branco-amarelados.
  lobo_frontal: '#d9b6aa', lobo_parietal: '#d6b2a7', lobo_temporal: '#d3ada2', lobo_occipital: '#d8b4a9', insula: '#cfa99f',
  corpo_caloso: '#ece4d4', diencefalo: '#d7bdb2', cerebelo: '#c9a198', tronco_encef: '#d6c0b0', medula: '#e6d9c4',
  nervo_vago: '#e2c98a', plexo_braq: '#e2c98a', intercostais: '#e2c98a', simpatico: '#d8bd7c', nervo_optico: '#e2c98a',
  // Reprodutor e bexiga.
  testiculo: '#e3c9bb', epididimo: '#c4968a', ducto_def: '#ddd2b6', gl_seminal: '#d1ad8a', prostata: '#b77d6c', uretra: '#d1979b', penis: '#c48a7c', bexiga: '#d6aa86',
};

// Cores próprias de peças ósseas na sua aba (sem nada selecionado, todas coloridas; numa ficha ou demonstração, só a da vez).
// ATM e dentes: cor real (fibrocartilagem; esmalte e cemento), sem tom próprio.
export const TINTS = {
  // Suturas: uma cor para cada uma.
  su_coronal: '#e0584a', su_sagital: '#e8a33c', su_lambdoide: '#4f9fe0', su_escamosa: '#6fbf73', su_pterio: '#a874d8', su_occipitomastoide: '#3fb8a8',
  su_frontozigomatica: '#ee78ad', su_zigomaticomaxilar: '#cfb83e', su_temporozigomatica: '#8597f0', su_frontonasal: '#f0904e', su_internasal: '#b98652',
  su_palatina_mediana: '#e0507e', su_palatina_transversa: '#3fc6dc',
};

export const CATS = [
  { id: 'face', name: 'Face', accent: '#c25443', note: 'Músculos da expressão facial · nervo facial (VII)', bone: 1,
    view: { dir: [0.38, 0.1, 1], dist: 5.2, target: [0, 0.05, 0.2] } },
  { id: 'mast', name: 'Mastigação', accent: '#a3372f', note: 'Músculos da mastigação · nervo mandibular (V3)', bone: 1,
    view: { dir: [1, 0.12, 0.45], dist: 5.2, target: [0.08, 0.05, -0.1] } },
  { id: 'atm', name: 'ATM', accent: '#3f78ab', note: 'Articulação temporomandibular · côndilo, disco, fossa e eminência', bone: 1,
    view: { dir: [1, -0.12, 0.18], dist: 2.1, target: [0.414, -0.15, -0.013] } },
  { id: 'trig', name: 'Trigêmeo', accent: '#a87a06', note: 'Nervo trigêmeo (V) e seus ramos', bone: 0.3,
    view: { dir: [0.85, 0.3, 0.75], dist: 5.2, target: [0.08, 0.05, 0] } },
  { id: 'supra', name: 'Supra-hióideos', accent: '#b4573a', note: 'Músculos supra-hióideos · osso hioide', bone: 1,
    view: { dir: [0.7, -0.5, 0.85], dist: 3.6, target: [0, -0.62, 0.2] } },
  { id: 'pescoco', name: 'Pescoço', accent: '#b0583c', note: 'Músculos do pescoço · esternocleidomastóideo, trapézio, escalenos e infra-hióideos', bone: 0.55,
    view: { dir: [0.75, -0.1, 0.9], dist: 5.6, target: [0.05, -1.05, 0.05] } },
  { id: 'olhos', name: 'Olhos', accent: '#2f7f95', note: 'Globo ocular e músculos extrínsecos · nervos oculomotor (III), troclear (IV) e abducente (VI)', bone: 0.22,
    view: { dir: [0.35, 0.12, 1], dist: 2.6, target: [0, 0.11, 0.45] } },
  { id: 'art', name: 'Artérias', accent: '#c4283a', note: 'Vascularização arterial da cabeça', bone: 0.3,
    view: { dir: [1, 0.1, 0.45], dist: 6.4, target: [0.1, -0.45, 0.02] } },
  { id: 'suturas', name: 'Suturas', accent: '#9a5b2e', note: 'Suturas do crânio e da face · fontanelas', bone: 1,
    view: { dir: [0.75, 0.35, 0.6], dist: 5.4, target: [0, 0.15, 0] } },
  { id: 'lingua', name: 'Língua', accent: '#b8456a', note: 'Língua e seus músculos · glândulas salivares', bone: 0.35,
    view: { dir: [0.85, -0.3, 0.6], dist: 3.6, target: [0.18, -0.5, 0.22] } },
  { id: 'dentes', name: 'Dentes', accent: '#7a4fb5', note: 'Dentição permanente · incisivos, caninos, pré-molares e molares', bone: 1,
    view: { dir: [0.45, -0.08, 1], dist: 3.1, target: [0, -0.52, 0.42] } },
  { id: 'resp', name: 'Respiratório', accent: '#2f86a0', note: 'Sistema respiratório · vias aéreas, pulmões e diafragma', bone: 0.25, body: true,
    view: { dir: [0.55, 0.1, 1], dist: 10, target: [0, -2.2, 0.05] } },
  { id: 'cardio', name: 'Cardiovascular', accent: '#b8323f', note: 'Sistema cardiovascular · coração e grandes vasos', bone: 0.25, body: true,
    view: { dir: [0.35, 0.1, 1], dist: 5.4, target: [0.15, -2.8, 0.1] } },
  { id: 'nervoso', name: 'Nervoso', accent: '#6d55b8', note: 'Sistema nervoso · encéfalo, medula e nervos', bone: 0.2, body: true,
    view: { dir: [0.8, 0.25, 0.7], dist: 4.6, target: [0, 0.45, -0.25] } },
  { id: 'repro', name: 'Reprodutor', accent: '#a8507e', note: 'Sistema reprodutor · masculino no 3D, feminino em fotos', bone: 0.3, body: true,
    view: { dir: [0.5, 0.1, 1], dist: 5.4, target: [0, -7.75, 0.1] } },
  { id: 'all', name: 'Tudo', accent: '#5d6670', note: 'Todas as estruturas juntas', bone: 1,
    view: { dir: [0.6, 0.12, 1], dist: 5.2, target: [0.05, 0.05, 0] } },
];

const VII = 'Nervo facial (VII)';
const atmView = { dir: [1, -0.12, 0.2], dist: 1.6 };
const ptView = { dir: [0.8, -0.35, 0.5], dist: 2.7, target: [0.2, -0.25, 0.05] };

export const ITEMS = [
  // ---------------- Face ----------------
  { id: 'frontal', cat: 'face', name: 'Frontal', alt: "Ventre frontal do occipitofrontal", keys: ['frontal'], motion: { fixed: 'top', text: 'Contração do frontal: puxa a pele da fronte para cima e eleva os supercílios.' },
    view: { dir: [0.25, 0.3, 1], dist: 2.9, target: [0, 0.35, 0.5] }, rows: [
    ["Origem", "Aponeurose epicrânica (gálea aponeurótica), que o liga ao ventre occipital."],
    ["Inserção", "Pele da fronte e dos supercílios; suas fibras são verticais."],
    ["Ação", "Eleva a pele da fronte e os supercílios, criando pregas horizontais (expressão de surpresa ou atenção)."],
    ["Inervação", "Ramos temporais do nervo facial (VII), que cruzam o arco zigomático."],
    ["Na clínica", "Na paralisia facial periférica (paralisia de Bell) a fronte do lado afetado não enruga; numa lesão central, como o AVC, ela costuma ser poupada."] ] },
  { id: 'corrugador', cat: 'face', name: 'Corrugador do supercílio', keys: ['corrugador'], motion: { fixed: 'medial', text: 'Contração do corrugador: aproxima os supercílios e forma as rugas verticais da glabela.' }, rows: [
    ["Origem", "Parte medial do arco superciliar do osso frontal."],
    ["Inserção", "Pele da extremidade lateral do supercílio; fica sob o frontal e o orbicular do olho."],
    ["Ação", "Puxa o supercílio medialmente, formando pregas verticais na glabela; com o prócero, leva os supercílios para dentro e para baixo (expressão de dúvida)."],
    ["Inervação", "Ramos temporais do nervo facial (VII)."],
    ["Na clínica", "Com o prócero, forma o complexo glabelar, alvo frequente da toxina botulínica na harmonização orofacial."] ] },
  { id: 'procero', cat: 'face', name: 'Prócero', keys: ['procero'], motion: { fixed: 'bottom', text: 'Contração do prócero: abaixa a pele entre os supercílios.' }, central: true, rows: [
    ["Origem", "Osso nasal."],
    ["Inserção", "Pele da glabela, entre os supercílios."],
    ["Ação", "Puxa para baixo a parte medial dos supercílios e forma uma prega horizontal na raiz do nariz."],
    ["Inervação", "Ramos temporais do nervo facial (VII)."],
    ["Na clínica", "Tratado junto com o corrugador nas rugas de expressão da glabela."] ] },
  { id: 'orbicular_olho', cat: 'face', name: 'Orbicular do olho', keys: ['orbicular_olho'], motion: { fixed: 'ring', text: 'Contração do orbicular do olho: o anel se fecha em torno da órbita e fecha as pálpebras.' }, rows: [
    ["Origem", "Ligamentos palpebrais medial e lateral, osso lacrimal e crista lacrimal da maxila."],
    ["Inserção", "Parte palpebral: pele da pálpebra. Parte orbital: pele ao redor da órbita."],
    ["Ação", "Fecha as pálpebras: a parte palpebral faz o piscar leve, que espalha a lágrima; a parte orbital fecha com força para proteger o olho."],
    ["Inervação", "Ramos temporais (parte superior) e zigomáticos (parte inferior) do nervo facial (VII)."],
    ["Na clínica", "Na paralisia facial o olho não fecha, perde lubrificação e a córnea pode ulcerar. Anestésico depositado por engano na parótida, no bloqueio do alveolar inferior, pode causar esse quadro de forma transitória."] ] },
  { id: 'nasal', cat: 'face', name: 'Nasal', keys: ['nasal'], motion: { fixed: 'bottom', text: 'Contração do nasal: comprime a narina (parte transversa).' }, rows: [
    ["Origem", "Eminência canina da maxila."],
    ["Inserção", "Parte transversa: dorso do nariz, unindo-se à do outro lado. Parte alar: asa do nariz."],
    ["Ação", "A parte transversa (compressora) comprime a narina; a parte alar (dilatadora) a dilata."],
    ["Inervação", "Ramos bucais do nervo facial (VII)."],
    ["Na clínica", "As narinas dilatando a cada respiração são um sinal de esforço respiratório."] ] },
  { id: 'levantador_labio', cat: 'face', name: 'Levantador do lábio superior', keys: ['levantador_labio'], motion: { fixed: 'top', text: 'Contração do levantador do lábio superior: eleva e everte o lábio superior.' }, rows: [
    ["Origem", "Margem infraorbital, parcialmente coberta pelo orbicular do olho."],
    ["Inserção", "Pele do lábio superior, misturando-se ao orbicular da boca."],
    ["Ação", "Eleva o lábio superior (participa da risada)."],
    ["Inervação", "Ramos bucais do nervo facial (VII)."],
    ["Na clínica", "Cobre quase todo o levantador do ângulo da boca e fica sobre a região do forame infraorbital."],
    ["Na anestesia", "No bloqueio do infraorbital, a agulha entra pelo fórnice na altura do 2º pré-molar e sobe pela fossa canina, por baixo destes músculos, até perto do forame."] ] },
  { id: 'zigomatico_menor', cat: 'face', name: 'Zigomático menor', keys: ['zigomatico_menor'], motion: { fixed: 'mouth', text: 'Contração do zigomático menor: eleva o lábio superior.' }, rows: [
    ["Origem", "Face lateral do osso zigomático."],
    ["Inserção", "Pele do lábio superior."],
    ["Ação", "Eleva o lábio superior em direção superolateral, participando da risada."],
    ["Inervação", "Ramos zigomáticos e bucais do nervo facial (VII)."],
    ["Na clínica", "Pode estar fundido ao zigomático maior, formando um só músculo. Conta na análise estética do sorriso."] ] },
  { id: 'zigomatico_maior', cat: 'face', name: 'Zigomático maior', keys: ['zigomatico_maior'], motion: { fixed: 'mouth', text: 'Contração do zigomático maior: puxa o ângulo da boca para cima e para fora (sorriso).' }, rows: [
    ["Origem", "Face lateral do osso zigomático."],
    ["Inserção", "Pele do ângulo da boca, no modíolo."],
    ["Ação", "Por ser oblíquo, puxa o ângulo da boca para cima e para fora: é o principal músculo do sorriso."],
    ["Inervação", "Ramos zigomáticos e bucais do nervo facial (VII)."],
    ["Na clínica", "Com o levantador do lábio superior, define a altura do sorriso e a exposição gengival (sorriso gengival)."] ] },
  { id: 'levantador_angulo', cat: 'face', name: 'Levantador do ângulo da boca', keys: ['levantador_angulo'], motion: { fixed: 'top', text: 'Contração do levantador do ângulo da boca: eleva o canto da boca.' }, rows: [
    ["Origem", "Fossa canina da maxila, logo abaixo do forame infraorbital."],
    ["Inserção", "Pele do ângulo da boca (modíolo)."],
    ["Ação", "Eleva o ângulo da boca, participando da risada."],
    ["Inervação", "Ramos bucais do nervo facial (VII)."],
    ["Na clínica", "Fica quase todo coberto pelo levantador do lábio superior."],
    ["Na anestesia", "Sua origem na fossa canina marca o caminho da agulha no bloqueio do infraorbital; o forame fica cerca de 1 cm abaixo da margem da órbita, na linha da pupila."] ] },
  { id: 'risorio', cat: 'face', name: 'Risório', keys: ['risorio'], motion: { fixed: 'mouth', text: 'Contração do risório: estica o ângulo da boca para o lado.' }, rows: [
    ["Origem", "Fáscia massetérica, sem inserção óssea."],
    ["Inserção", "Pele do ângulo da boca (modíolo)."],
    ["Ação", "Puxa o ângulo da boca lateralmente; agindo sozinho, dá um sorriso pouco amplo."],
    ["Inervação", "Ramos bucais do nervo facial (VII)."],
    ["Na clínica", "Músculo inconstante: pode ser pouco desenvolvido ou faltar."] ] },
  { id: 'orbicular_boca', cat: 'face', name: 'Orbicular da boca', keys: ['orbicular_boca'], motion: { fixed: 'ring', text: 'Contração do orbicular da boca: fecha e projeta os lábios.' }, central: true,
    view: { dir: [0.35, -0.05, 1], dist: 2.3, target: [0, -0.36, 0.7] }, rows: [
    ["Origem", "Pele dos lábios e fossas incisivas da maxila e mentuais da mandíbula; recebe fibras dos músculos vizinhos."],
    ["Inserção", "Pele e mucosa dos lábios; um feixe superior chega ao septo nasal (depressor do septo)."],
    ["Ação", "Funciona como esfíncter: comprime os lábios e os projeta para a frente (\"bico\"); essencial na fala, na sucção e no selamento labial."],
    ["Inervação", "Ramos bucais (parte superior) e marginal da mandíbula (parte inferior) do nervo facial (VII)."],
    ["Na clínica", "A pressão dos lábios ajuda a equilibrar a posição dos incisivos. Na paralisia facial, a perda de tônus dificulta a fala e deixa escapar saliva e alimento."] ] },
  { id: 'bucinador', cat: 'face', name: 'Bucinador', keys: ['bucinador'], motion: { fixed: 'mouth', text: 'Contração do bucinador: comprime a bochecha contra os dentes.' }, rows: [
    ["Origem", "Base do processo alveolar da maxila e da parte alveolar da mandíbula (na altura dos fórnices) e ligamento pterigomandibular."],
    ["Inserção", "Ângulo da boca, misturando-se ao orbicular da boca."],
    ["Ação", "Empurra o alimento contra os dentes, comprime a bochecha na sucção, acompanha os movimentos da mandíbula evitando a mordedura e ajuda a puxar o ângulo da boca no sorriso."],
    ["Inervação", "Ramos bucais do nervo facial (VII)."],
    ["Na clínica", "É perfurado pelo ducto parotídeo e coberto em parte pelo corpo adiposo da bochecha. Não confundir com o nervo bucal (V3), só sensitivo. Na paralisia facial, o alimento se acumula no vestíbulo e a bochecha é mordida."] ] },
  { id: 'depressor', cat: 'face', name: 'Depressor do ângulo da boca', keys: ['depressor'], motion: { fixed: 'bottom', text: 'Contração do depressor do ângulo da boca: abaixa o canto da boca.' }, rows: [
    ["Origem", "Base da mandíbula, de forma ampla; mistura-se ao platisma."],
    ["Inserção", "Pele do ângulo da boca (modíolo)."],
    ["Ação", "Abaixa o ângulo da boca (expressão de tristeza, acentuada no choro)."],
    ["Inervação", "Ramo marginal da mandíbula do nervo facial (VII)."],
    ["Na clínica", "Uma lesão do ramo marginal, em cirurgias da região submandibular, deixa o sorriso assimétrico."] ] },
  { id: 'depressor_labio', cat: 'face', name: 'Depressor do lábio inferior', keys: ['depressor_labio'], motion: { fixed: 'bottom', text: 'Contração do depressor do lábio inferior: abaixa o lábio inferior.' }, rows: [
    ["Origem", "Base da mandíbula, logo acima do depressor do ângulo da boca, e tubérculo mentual."],
    ["Inserção", "Pele do lábio inferior."],
    ["Ação", "Abaixa o lábio inferior até evertê-lo."],
    ["Inervação", "Ramo marginal da mandíbula do nervo facial (VII)."],
    ["Na clínica", "Fica sobre a região do forame mentual e é parcialmente coberto pelo depressor do ângulo da boca; lesões do ramo marginal deixam o lábio inferior sem abaixar do lado afetado."] ] },
  { id: 'mentual_m', cat: 'face', name: 'Mentual', keys: ['mentual'], motion: { fixed: 'top', text: 'Contração do mentual: eleva a pele do queixo e projeta o lábio inferior.' }, rows: [
    ["Origem", "Fossa mentual da mandíbula, medial ao depressor do lábio inferior."],
    ["Inserção", "Pele do mento."],
    ["Ação", "Eleva a pele do mento e acentua o sulco labiomentual."],
    ["Inervação", "Ramo marginal da mandíbula do nervo facial (VII)."],
    ["Na clínica", "Fica hiperativo quando os lábios não se fecham sem esforço (queixo em \"casca de laranja\"). Precisa ser reposicionado nos acessos cirúrgicos à região anterior da mandíbula."] ] },

  { id: 'facial', cat: 'face', name: 'Nervo facial (VII)', keys: ['facial'], rows: [
    ["Saída do crânio", "Entra no temporal pelo meato acústico interno, percorre o canal facial e sai pelo forame estilomastóideo."],
    ["Trajeto", "Logo após sair dá os ramos estilo-hióideo, digástrico e auricular posterior; na parótida divide-se nos troncos temporofacial e cervicofacial (plexo intraparotídeo)."],
    ["Ramos", "Terminais: temporais, zigomáticos, bucais, marginal da mandíbula e cervical. Dentro do osso: petroso maior, nervo do estapédio e corda do tímpano."],
    ["Inerva", "Motor: músculos da expressão facial, estapédio, estilo-hióideo e ventre posterior do digástrico. Pelo nervo intermédio: paladar dos 2/3 anteriores da língua e do palato e secreção das glândulas submandibular, sublingual e lacrimal."],
    ["Na clínica", "A paralisia facial (de Bell ou por cirurgia, trauma, infecção) impede fechar o olho e desvia a boca para o lado sadio; a mastigação depende do trigêmeo e se mantém. Anestésico depositado na parótida no bloqueio do alveolar inferior pode paralisá-lo por algumas horas."] ] },

  // ---------------- Mastigação ----------------
  { id: 'masseter', cat: 'mast', name: 'Masseter', alt: "Feixes superficial e profundo", keys: ['masseter'], motion: { fixed: 'top', text: 'Contração do masseter: eleva a mandíbula e fecha a boca.', jaw: 'close' }, rows: [
    ["Origem", "Feixe superficial: margem inferior do osso zigomático até a sutura zigomaticotemporal. Feixe profundo: margem inferior do arco zigomático, dessa sutura para trás."],
    ["Inserção", "Os dois feixes se sobrepõem e se inserem juntos nos dois terços inferiores da face lateral do ramo e no ângulo (tuberosidade massetérica)."],
    ["Ação", "Principal e mais potente elevador da mandíbula; o feixe superficial, oblíquo, ajuda numa leve protrusão."],
    ["Inervação", "Nervo massetérico (V3), que cruza a incisura da mandíbula e também envia ramos à cápsula da ATM."],
    ["Na clínica", "Apertamento e bruxismo podem hipertrofiá-lo, alargando o terço inferior do rosto. Palpa-se pedindo para apertar os dentes; o ducto parotídeo passa sobre ele."] ] },
  { id: 'temporal', cat: 'mast', name: 'Temporal', keys: ['temporal'], motion: { fixed: 'top', text: 'Contração do temporal: eleva a mandíbula; as fibras posteriores a retraem.', jaw: 'close' },
    view: { dir: [1, 0.3, 0.15], dist: 3.3, target: [0.25, 0.1, 0] }, rows: [
    ["Origem", "Linha temporal inferior, todo o soalho da fossa temporal e face profunda da fáscia temporal."],
    ["Inserção", "Margens e face medial do processo coronoide e crista temporal da mandíbula; às vezes chega ao trígono retromolar."],
    ["Ação", "Eleva a mandíbula (sobretudo as fibras anteriores, verticais); as fibras posteriores, horizontais, a retraem."],
    ["Inervação", "Nervos temporais profundos anterior e posterior (V3)."],
    ["Na clínica", "Quando o tendão alcança o trígono retromolar, dificulta o descolamento do retalho na extração do terceiro molar e a extensão da prótese total inferior. A DTM muscular é a forma mais comum de DTM."] ] },
  { id: 'pterigoideo_medial', cat: 'mast', name: 'Pterigóideo medial', keys: ['pterigoideo_medial'], motion: { fixed: 'top', text: 'Contração do pterigóideo medial: eleva a mandíbula (junto com o masseter).', jaw: 'close' }, xray: 0.3, view: ptView, rows: [
    ["Origem", "Fossa pterigoide, entre as lâminas medial e lateral do processo pterigoide do esfenoide."],
    ["Inserção", "Face medial do ângulo da mandíbula (tuberosidade pterigóidea)."],
    ["Ação", "Eleva a mandíbula e ajuda numa leve protrusão, como o masseter, do qual é o equivalente medial, porém menos potente."],
    ["Inervação", "Nervo pterigóideo medial (V3), que entra pela borda posterior do músculo."],
    ["Na clínica", "Forma a parede medial do espaço pterigomandibular, onde se deposita o anestésico no bloqueio do alveolar inferior. Uma agulha que o atravessa pode causar trismo."] ] },
  { id: 'pterigoideo_lateral', cat: 'mast', name: 'Pterigóideo lateral', keys: ['pterigoideo_lateral'], motion: { fixed: 'front', text: 'Contração do pterigóideo lateral: puxa côndilo e disco para a frente (protrusão).', jaw: 'protrude' }, xray: 0.3, view: ptView, rows: [
    ["Origem", "Cabeça superior: crista infratemporal da asa maior do esfenoide. Cabeça inferior: face lateral da lâmina lateral do processo pterigoide."],
    ["Inserção", "Cabeça superior: margem anterior do disco articular (e cápsula). Cabeça inferior: fóvea pterigóidea, na face anterior do processo condilar."],
    ["Ação", "Principal protrusor; com o ventre anterior do digástrico, abaixa a mandíbula. Estabiliza o disco e, agindo de um lado só, leva o mento para o lado oposto."],
    ["Inervação", "Nervo pterigóideo lateral, ramo do nervo mandibular (V3)."],
    ["Na clínica", "Após a rotação inicial (cerca de 2 cm de abertura), puxa côndilo e disco para baixo e para a frente, permitindo abrir até uns 6 cm. Sua ligação com o disco é estudada no deslocamento de disco nas DTMs."] ] },

  // ---------------- ATM ----------------
  { id: 'condilo', cat: 'atm', name: 'Côndilo da mandíbula', alt: "Cabeça da mandíbula", keys: ['condilo'], xray: 1, view: atmView, rows: [
    ["O que é", "Cabeça da mandíbula: convexa, com 15 a 20 mm no sentido médio-lateral e 8 a 10 mm no anteroposterior, com polos medial e lateral; revestida por fibrocartilagem."],
    ["Movimento", "Só gira nos primeiros cerca de 20 mm de abertura; depois gira e desliza para baixo e para a frente até a borda inferior do tubérculo articular."],
    ["Na clínica", "Tem um centro de crescimento cartilaginoso até a maturidade: traumas no queixo na infância podem afetar o crescimento da mandíbula. Imobilização prolongada pode levar à anquilose da ATM."] ] },
  { id: 'fossa', cat: 'atm', name: 'Fossa mandibular', keys: ['fossa'], xray: 1, noJaw: true, view: { dir: [1, -0.75, 0.35], dist: 1.6 }, rows: [
    ["O que é", "Depressão côncava na parte escamosa do temporal, à frente do meato acústico externo; o centro é uma lâmina óssea muito fina que a separa da fossa média do crânio."],
    ["Função", "Aloja a cabeça da mandíbula e o disco com a boca fechada, mas não recebe a carga da mastigação, que recai sobre o tubérculo articular."],
    ["Na clínica", "Palpa-se a ATM à frente da orelha enquanto o paciente abre e fecha a boca; estalos e crepitação são percebidos ali."] ] },
  { id: 'eminencia', cat: 'atm', name: 'Eminência articular', alt: "Tubérculo articular", keys: ['eminencia'], xray: 1, view: { dir: [1, -0.45, 0.45], dist: 1.6 }, rows: [
    ["O que é", "Saliência transversa e resistente da parte escamosa do temporal, à frente da fossa mandibular; sua vertente posteroinferior tem a fibrocartilagem mais espessa."],
    ["Função", "É a superfície de trabalho da ATM: na abertura e na mastigação, o conjunto cabeça-disco desliza sobre ela."],
    ["Na clínica", "Na abertura máxima a cabeça pode ultrapassá-la sem ser patológico; se fica presa à frente e não volta, há luxação, com a boca travada aberta."] ] },
  { id: 'disco', cat: 'atm', name: 'Disco articular', keys: ['disco'], xray: 1, view: atmView, rows: [
    ["O que é", "Lâmina de fibrocartilagem, espessa na periferia e fina no centro, que separa totalmente a articulação em compartimentos superior e inferior."],
    ["Função", "Preso aos polos da cabeça da mandíbula, fica parado na rotação (compartimento inferior) e a acompanha na translação (superior). À frente une-se à cabeça superior do pterigóideo lateral; atrás, à zona bilaminar."],
    ["Na clínica", "A zona bilaminar (coxim retrodiscal) é rica em fibras elásticas e nervosas. Alterações na fixação do disco costumam dar ruídos; deslocamento com redução estala ao abrir e fechar, sem redução limita a abertura."] ] },
  { id: 'ligamento', cat: 'atm', name: 'Ligamento temporomandibular', alt: "Ligamento lateral", keys: ['ligamento'], xray: 1, view: atmView, veil: 0.5, rows: [
    ["O que é", "Único ligamento verdadeiro da ATM: reforça a face lateral da cápsula, indo obliquamente do tubérculo articular até o colo da mandíbula."],
    ["Função", "Sustenta a articulação e limita a retrusão da mandíbula; tem fibras oblíquas e, mais profundas, horizontais."],
    ["Na clínica", "Protege a zona bilaminar (tecidos retrodiscais) de compressão quando a mandíbula é empurrada para trás."] ] },
  { id: 'lig_esfeno', cat: 'atm', name: 'Ligamento esfenomandibular', keys: ['lig_esfeno'], view: atmView, veil: 0.6, rows: [
    ["O que é", "Faixa fibrosa da espinha do esfenoide até a língula, na altura do forame mandibular."],
    ["Função", "Ligamento acessório da ATM, com pouca influência nos movimentos da mandíbula."],
    ["Na clínica", "Sua importância é anestésica: está ao lado do trajeto dos nervos alveolar inferior e lingual até o forame mandibular."],
    ["Na anestesia", "No bloqueio do alveolar inferior, a agulha costuma tocar osso na língula, onde ele se prende; se esse contato bloquear o avanço, afasta-se a agulha um pouco medialmente."] ] },
  { id: 'capsula', cat: 'atm', name: 'Cápsula articular', keys: ['capsula'], xray: 1, view: atmView, veil: 0, rows: [
    ["O que é", "Envoltório de tecido fibroso frouxo que segue os limites das superfícies articulares; na mandíbula desce mais no colo por trás e chega à fóvea pterigóidea pela frente."],
    ["Função", "Permite movimentos amplos; sua membrana sinovial produz a sinóvia, que lubrifica e nutre a fibrocartilagem, separada nos dois compartimentos."],
    ["Inervação", "Nervo auriculotemporal e ramos dos nervos massetérico e temporais profundos (V3), estes proprioceptivos."],
    ["Na clínica", "A inflamação da cápsula (capsulite) dói à palpação à frente da orelha e piora ao abrir a boca."] ] },

  // ---------------- Trigêmeo ----------------
  { id: 'ganglio', cat: 'trig', name: 'Gânglio trigeminal', alt: "Gânglio de Gasser", keys: ['ganglio', 'raiz'], xray: 0.2,
    view: { dir: [0.7, 0.55, 0.45], dist: 2.5, target: [0.18, 0, -0.05] }, rows: [
    ["Onde fica", "Na fossa média do crânio, sobre a impressão trigeminal perto do ápice da parte petrosa do temporal, protegido por uma bolsa de meninges (cavo trigeminal ou de Meckel)."],
    ["O que é", "Maior gânglio do corpo: reúne os neurônios sensitivos do trigêmeo e dele saem V1, V2 e V3. A raiz motora, menor, não passa por ele e se une só ao V3."],
    ["Na clínica", "A neuralgia do trigêmeo causa crises de dor em choque e pode ser confundida com dor de dente, levando a tratamentos de canal e extrações desnecessários."] ] },
  { id: 'v1', cat: 'trig', name: 'Nervo oftálmico (V1)', keys: ['v1'], xray: 0.3, rows: [
    ["Saída do crânio", "Fissura orbital superior."],
    ["Trajeto", "Na órbita divide-se em nervos frontal, nasociliar e lacrimal; o supraorbital, ramo do frontal, passa pelo forame supraorbital e sobe pela fronte."],
    ["Sensibilidade", "Fronte e couro cabeludo anterior, pálpebra superior, raiz do nariz, parte da mucosa nasal e dos seios frontal, etmoidal e esfenoidal; também a córnea."],
    ["Tipo", "Apenas sensitivo."],
    ["Na clínica", "Não participa da anestesia odontológica. O herpes-zóster oftálmico acomete o seu território."] ] },
  { id: 'v2', cat: 'trig', name: 'Nervo maxilar (V2)', keys: ['v2'], xray: 0.3, rows: [
    ["Saída do crânio", "Forame redondo, para a fossa pterigopalatina."],
    ["Trajeto", "Passa à fossa infratemporal e entra na órbita pela fissura orbital inferior; como nervo infraorbital percorre sulco e canal infraorbitais e sai pelo forame infraorbital."],
    ["Sensibilidade", "Pálpebra inferior, bochecha, nariz, lábio superior, dentes e gengiva superiores, palato, cavidade nasal e seio maxilar. É só sensitivo."],
    ["Ramos dentários", "Alveolares superiores posteriores: molares, menos a raiz mesiovestibular do 1º molar. Médios (muitas vezes ausentes): pré-molares e essa raiz. Anteriores: canino e incisivos."],
    ["Na clínica", "A sinusite maxilar pode imitar dor nos dentes posteriores superiores, que têm a mesma inervação do seio."],
    ["Na anestesia", "O osso maxilar pouco denso permite infiltrativas no fórnice para dentes isolados. Bloqueios: alveolares superiores posteriores, infraorbital, nasopalatino (papila incisiva) e palatino maior."] ] },
  { id: 'v3', cat: 'trig', name: 'Nervo mandibular (V3)', keys: ['v3', 'alveolar_inferior', 'mentual_n', 'lingual', 'bucal'], xray: 0.3, rows: [
    ["Saída do crânio", "Forame oval, para a fossa infratemporal."],
    ["Tipo", "O único ramo misto: recebe toda a raiz motora do trigêmeo."],
    ["Ramos", "Meníngeo (volta pelo forame espinhoso), ramos motores (massetérico, temporais profundos, pterigóideos, tensores), bucal, auriculotemporal, lingual e alveolar inferior. O auriculotemporal (ATM, orelha, parótida, têmpora) não aparece separado neste modelo."],
    ["Motor", "Músculos da mastigação, tensor do tímpano, tensor do véu palatino e, pelo nervo milo-hióideo, milo-hióideo e ventre anterior do digástrico."],
    ["Sensibilidade", "Lábio inferior, dentes e gengiva inferiores, mento, bochecha, soalho da boca, dois terços anteriores da língua, parte da orelha e da têmpora."],
    ["Na clínica", "Uma lesão motora do V3 faz a mandíbula desviar para o lado lesado ao abrir. Bloquear o tronco inteiro (troncular) é técnica extraoral, pouco usada."],
    ["Na anestesia", "Injetando cerca de 1 cm acima do forame mandibular (uns 3 cm acima do plano oclusal), bloqueiam-se de uma vez o alveolar inferior, o lingual e o bucal."] ] },
  { id: 'alveolar_inferior', cat: 'trig', name: 'Nervo alveolar inferior', keys: ['alveolar_inferior'], xray: 0.25,
    view: { dir: [1, -0.05, 0.4], dist: 2.6, target: [0.3, -0.42, 0.25] }, rows: [
    ["Trajeto", "Desce medial ao ramo, entre ele e o ligamento esfenomandibular, entra no forame mandibular (marcado pela língula) e percorre o canal mandibular até os pré-molares."],
    ["Inerva", "Molares e pré-molares e seu periodonto; antes do forame dá o nervo milo-hióideo. Na região do forame mentual divide-se em mentual e incisivo (dentes anteriores)."],
    ["Na clínica", "Passa perto das raízes dos terceiros molares: a extração pode causar parestesia do lábio. Em mandíbulas atróficas, o canal limita implantes e o nervo pode ser transposto."],
    ["Na anestesia", "Bloqueio no nível do forame mandibular: polegar na fossa retromolar, agulha entre ele e a prega pterigomandibular, cerca de 1,5 cm acima do plano oclusal, vinda dos pré-molares do lado oposto (direta) ou do mesmo lado (indireta)."] ] },
  { id: 'mentual_n', cat: 'trig', name: 'Nervo mentual', keys: ['mentual_n'], xray: 0.4,
    view: { dir: [0.6, -0.1, 1], dist: 2.4, target: [0.15, -0.5, 0.6] }, rows: [
    ["Saída", "Forame mentual, abaixo do 1º pré-molar, do 2º ou entre os dois."],
    ["Sensibilidade", "Pele e mucosa do mento, lábio inferior e gengiva vestibular inferior dos pré-molares para a frente."],
    ["Na clínica", "Localizar o forame na radiografia evita lesões em implantes e cirurgias de pré-molares. Com o nervo incisivo, permite anestesiar os dentes anteriores sem anestesiar a língua."],
    ["Na anestesia", "Injeção no fórnice dos pré-molares, com a agulha inclinada de trás para a frente e cerca de 45° de lateral para medial, seguindo a saída do forame; bloqueia também o incisivo."] ] },
  { id: 'lingual', cat: 'trig', name: 'Nervo lingual', keys: ['lingual'], xray: 0.22,
    view: { dir: [0.75, -0.45, 0.5], dist: 2.6, target: [0.25, -0.38, 0.25] }, rows: [
    ["Trajeto", "Desce entre os pterigóideos medial e lateral, onde recebe a corda do tímpano (VII), e segue medial à fossa retromolar, rente à parede lingual da mandíbula, até a língua."],
    ["Sensibilidade", "Dois terços anteriores da língua, soalho da boca, gengiva lingual inferior e glândulas submandibular e sublingual. O paladar e a secreção vêm da corda do tímpano, que só o acompanha."],
    ["Na clínica", "Fica muito perto da cortical lingual do terceiro molar: cuidado em extrações e retalhos linguais."],
    ["Na anestesia", "No nível do forame mandibular fica cerca de 8 mm à frente do alveolar inferior, por isso é bloqueado na mesma injeção."] ] },
  { id: 'bucal', cat: 'trig', name: 'Nervo bucal', keys: ['bucal'], xray: 0.3, rows: [
    ["Trajeto", "Sai do V3 descendo obliquamente junto à face medial do ramo, cruza a fossa retromolar e chega à face lateral da mandíbula e à bochecha; passa sobre o bucinador sem inervá-lo."],
    ["Sensibilidade", "Pele e mucosa da bochecha e gengiva vestibular dos molares inferiores."],
    ["Na clínica", "Complementa o bloqueio do alveolar inferior nas extrações de molares inferiores."],
    ["Na anestesia", "Injeção na fossa retromolar, mais ou menos na metade da sua altura, até tocar o osso. Também é atingido no bloqueio feito cerca de 1 cm acima do forame mandibular."] ] },

  // ---------------- Supra-hióideos ----------------
  // Ficam acima do hioide, entre ele e a mandíbula ou a base do crânio. Camadas: superficial (digástrico e estilo-hióideo),
  // média (milo-hióideo) e profunda (gênio-hióideo).
  { id: 'digastrico', cat: 'supra', name: 'Digástrico', alt: 'Ventres anterior e posterior, unidos pelo tendão intermediário', keys: ['digastrico_ant', 'digastrico_post', 'digastrico_tendao'],
    view: { dir: [1, -0.35, 0.45], dist: 3.3, target: [0.15, -0.6, 0.1] }, rows: [
    ["Origem", "Ventre posterior: incisura mastóidea do temporal, medial ao processo mastoide. Ventre anterior: fossa digástrica, na face interna da base da mandíbula, junto à sínfise."],
    ["Inserção", "Os dois ventres terminam no tendão intermediário, que passa por uma alça fibrosa presa ao corpo e ao corno maior do hioide (e atravessa o estilo-hióideo)."],
    ["Ação", "Com o hioide fixo pelos infra-hióideos, abaixa a mandíbula e ajuda a abrir a boca. Com a mandíbula fixa, eleva o hioide na deglutição; o ventre posterior também o puxa para trás."],
    ["Inervação", "Ventre anterior: nervo milo-hióideo (V3, ramo do alveolar inferior). Ventre posterior: nervo facial (VII). A dupla inervação mostra a origem em arcos faríngeos diferentes."],
    ["Na clínica", "O ventre posterior é um marco cirúrgico do pescoço: a carótida externa, a jugular interna e os nervos hipoglosso e acessório passam profundamente a ele. Os dois ventres e a mandíbula delimitam o trígono submandibular, onde fica a glândula submandibular."] ] },
  { id: 'estilo_hioideo', cat: 'supra', name: 'Estilo-hióideo', keys: ['estilo_hioideo'],
    view: { dir: [1, -0.25, 0.25], dist: 3.2, target: [0.2, -0.55, 0.05] }, rows: [
    ["Origem", "Face posterior do processo estiloide do temporal."],
    ["Inserção", "Corpo do hioide, na junção com o corno maior; perto da inserção, divide-se para deixar passar o tendão do digástrico."],
    ["Ação", "Eleva o hioide e o puxa para trás, alongando o soalho da boca na deglutição."],
    ["Inervação", "Nervo facial (VII), por um ramo que sai logo após o forame estilomastóideo."],
    ["Na clínica", "Corre paralelo ao ventre posterior do digástrico. O ligamento estilo-hióideo, que vai do estiloide ao corno menor, pode se calcificar (síndrome de Eagle) e causar dor ao engolir ou ao girar a cabeça."] ] },
  { id: 'milo_hioideo', cat: 'supra', name: 'Milo-hióideo', alt: 'Diafragma da boca', keys: ['milo_hioideo'],
    view: { dir: [0.35, -1, 0.35], dist: 3, target: [0, -0.62, 0.32] }, rows: [
    ["Origem", "Linha milo-hióidea, na face interna do corpo da mandíbula, da sínfise até a região do terceiro molar."],
    ["Inserção", "Fibras posteriores no corpo do hioide; as anteriores e médias se encontram com as do outro lado numa rafe mediana, do mento ao hioide."],
    ["Ação", "Forma o soalho da boca. Eleva o soalho e a língua no início da deglutição e eleva o hioide; com o hioide fixo, ajuda a abaixar a mandíbula."],
    ["Inervação", "Nervo milo-hióideo (V3), que sai do alveolar inferior antes do forame mandibular e corre no sulco milo-hióideo."],
    ["Na clínica", "Separa o espaço sublingual (acima) do submandibular (abaixo). Como a linha milo-hióidea sobe para trás, os ápices dos molares ficam abaixo dela: infecções desses dentes drenam para o espaço submandibular e podem evoluir para a angina de Ludwig. A linha também limita a borda lingual da prótese total inferior."] ] },
  { id: 'genio_hioideo', cat: 'supra', name: 'Gênio-hióideo', keys: ['genio_hioideo'],
    view: { dir: [0.4, -1, 0.5], dist: 2.8, target: [0, -0.66, 0.35] }, rows: [
    ["Origem", "Espinha geniana (tubérculo mentual) inferior, na face interna da sínfise da mandíbula."],
    ["Inserção", "Face anterior do corpo do hioide."],
    ["Ação", "Puxa o hioide para cima e para a frente, alargando a faringe na deglutição; com o hioide fixo, ajuda a abaixar e retrair a mandíbula."],
    ["Inervação", "Fibras do primeiro nervo cervical (C1), que chegam junto com o nervo hipoglosso (XII)."],
    ["Na clínica", "Fica logo acima do milo-hióideo, ao lado do músculo do lado oposto. As espinhas genianas são referência em implantes e enxertos da região anterior da mandíbula, pela inserção dos músculos e pela artéria que entra no forame lingual."] ] },
  { id: 'hioide', cat: 'supra', name: 'Osso hioide', alt: 'Corpo, cornos maiores e menores', keys: ['hioide'],
    view: { dir: [0.5, -0.4, 1], dist: 2.6, target: [0, -0.82, 0.05] }, rows: [
    ["Posição", "No pescoço, na altura da terceira vértebra cervical, entre a mandíbula e a cartilagem tireóidea. É o único osso do corpo que não se articula com outro: fica suspenso por músculos e ligamentos."],
    ["Partes", "Corpo (à frente), dois cornos maiores (para trás) e dois cornos menores (para cima, onde se prende o ligamento estilo-hióideo)."],
    ["Função", "Ponto de apoio dos músculos supra e infra-hióideos e da língua. Os supra-hióideos o elevam na deglutição; os infra-hióideos o fixam ou abaixam, e então os supra-hióideos podem abaixar a mandíbula."],
    ["Na clínica", "Sua posição aparece na telerradiografia de perfil e entra em análises da via aérea e da postura da língua (respiração bucal, apneia do sono). Fratura do hioide é rara e sugere trauma direto ou estrangulamento."] ] },

  // ---------------- Artérias ----------------
  // Modelo: Z-Anatomy. A tireóidea superior, a lingual e a auricular posterior não existem nesse modelo e aparecem só no texto.
  { id: 'art_carotida_comum', cat: 'art', name: 'Artéria carótida comum', keys: ['a_carotida_comum'], xray: 0.3,
    view: { dir: [1, 0.05, 0.6], dist: 4, target: [0.2, -1.1, 0.1] }, rows: [
    ["Origem", "À direita, do tronco braquiocefálico; à esquerda, direto do arco da aorta."],
    ["Trajeto", "Sobe no pescoço dentro da bainha carótica, com a veia jugular interna lateral a ela e o nervo vago atrás. Não dá ramos."],
    ["Divisão", "Na altura da margem superior da cartilagem tireóidea (C3–C4) divide-se em carótida externa e interna. Na bifurcação ficam o seio carótico (pressão) e o glomo carótico (oxigênio)."],
    ["Na clínica", "É onde se palpa o pulso carotídeo, na margem anterior do esternocleidomastóideo. A bifurcação é local frequente de placas de ateroma (estenose de carótida, risco de AVC); compressão do seio carótico pode causar bradicardia e desmaio."] ] },
  { id: 'art_carotida_externa', cat: 'art', name: 'Artéria carótida externa', keys: ['a_carotida_externa'], xray: 0.3, rows: [
    ["Origem", "Bifurcação da carótida comum, na altura da margem superior da cartilagem tireóidea."],
    ["Trajeto", "Sobe à frente da carótida interna, passa profundamente ao ventre posterior do digástrico e ao estilo-hióideo e entra na parótida, atrás do ramo da mandíbula."],
    ["Ramos", "Anteriores: tireóidea superior, lingual e facial. Posteriores: occipital e auricular posterior. Medial: faríngea ascendente. Terminais (no colo da mandíbula, dentro da parótida): temporal superficial e maxilar. Tireóidea superior, lingual e auricular posterior não aparecem neste modelo."],
    ["Irriga", "Quase toda a face, o couro cabeludo, a boca, os dentes, a língua, a faringe, a tireoide e a dura-máter (pela meníngea média)."],
    ["Na clínica", "Pode ser ligada para controlar sangramentos graves da face e da boca, porque os ramos dos dois lados se anastomosam muito. A lingual, que irriga a língua e o soalho da boca, é a fonte do sangramento sublingual em perfurações da cortical lingual em implantes."] ] },
  { id: 'art_carotida_interna', cat: 'art', name: 'Artéria carótida interna', keys: ['a_carotida_interna'], xray: 0.25,
    view: { dir: [1, 0.2, 0.35], dist: 4.6, target: [0.12, -0.1, 0] }, rows: [
    ["Origem", "Bifurcação da carótida comum."],
    ["Trajeto", "Sobe sem dar ramos no pescoço, entra no crânio pelo canal carótico do temporal (porção petrosa), atravessa o seio cavernoso (porção cavernosa) e termina no cérebro."],
    ["Ramos", "Oftálmica (órbita, olho e parte da fronte e do nariz) e, no cérebro, cerebral anterior, cerebral média, comunicante posterior e corióidea anterior, que formam o círculo arterial do cérebro (polígono de Willis)."],
    ["Irriga", "A maior parte do encéfalo, o olho e a órbita."],
    ["Na clínica", "No seio cavernoso fica junto do nervo abducente; infecções da face que chegam ao seio pela veia angular (o \"triângulo perigoso\") podem atingi-la. A obstrução causa AVC no território da cerebral média."] ] },
  { id: 'art_faringea', cat: 'art', name: 'Artéria faríngea ascendente', keys: ['a_faringea_asc'], xray: 0.25,
    view: { dir: [0.9, -0.1, 0.7], dist: 3.4, target: [0.15, -0.45, 0.15] }, rows: [
    ["Origem", "Face medial da carótida externa, perto da sua origem; é o menor ramo dela."],
    ["Trajeto", "Sobe entre a carótida interna e a parede da faringe até a base do crânio."],
    ["Irriga", "Faringe, palato mole, tonsila palatina, tuba auditiva, orelha média (ramo timpânico inferior) e dura-máter (ramos meníngeos)."],
    ["Na clínica", "Contribui para o sangramento após amigdalectomia e é uma das artérias tratadas em embolizações de tumores da base do crânio e da nasofaringe."] ] },
  { id: 'art_facial', cat: 'art', name: 'Artéria facial', alt: 'Com submentual, labiais e angular', keys: ['a_facial'], xray: 0.3,
    view: { dir: [0.7, 0, 1], dist: 4.2, target: [0.2, -0.25, 0.3] }, rows: [
    ["Origem", "Face anterior da carótida externa, logo acima da lingual (às vezes num tronco linguofacial comum)."],
    ["Trajeto", "Sobe profundamente à glândula submandibular, contorna a base da mandíbula na margem anterior do masseter e sobe tortuosa pela face, ao lado da boca e do nariz, até o ângulo medial do olho, onde termina como artéria angular."],
    ["Ramos", "No pescoço: palatina ascendente, tonsilar, glandulares e submentual. Na face: labial inferior, labial superior, lateral do nariz e angular."],
    ["Irriga", "Tonsila, palato mole, glândula submandibular, músculos e pele da face, lábios e nariz."],
    ["Na clínica", "O pulso facial é palpado onde ela cruza a base da mandíbula, à frente do masseter. Fica próxima dos vestíbulos e do soalho da boca: cuidado em incisões vestibulares profundas, em cirurgias submandibulares e em preenchimentos dos sulcos nasolabiais (risco de necrose ou embolia)."] ] },
  { id: 'art_occipital', cat: 'art', name: 'Artéria occipital', keys: ['a_occipital'], xray: 0.3,
    view: { dir: [0.7, 0.2, -1], dist: 4.6, target: [0.25, 0.05, -0.5] }, rows: [
    ["Origem", "Face posterior da carótida externa, na altura da facial."],
    ["Trajeto", "Segue para trás ao longo da margem inferior do ventre posterior do digástrico, passa medial ao processo mastoide e sobe tortuosa pelo couro cabeludo da nuca."],
    ["Irriga", "Músculos da nuca (incluindo o esternocleidomastóideo), couro cabeludo da região occipital e dura-máter da fossa posterior."],
    ["Na clínica", "Cortes no couro cabeludo occipital sangram muito por causa dela. A auricular posterior, que sai logo acima e irriga a orelha e a região atrás dela, não aparece neste modelo."] ] },
  { id: 'art_temporal_superficial', cat: 'art', name: 'Artéria temporal superficial', alt: 'Com a facial transversa e o ramo frontal', keys: ['a_temporal_sup'], xray: 0.3,
    view: { dir: [1, 0.25, 0.3], dist: 4.4, target: [0.35, 0.15, 0.05] }, rows: [
    ["Origem", "Ramo terminal menor da carótida externa, dentro da parótida, atrás do colo da mandíbula."],
    ["Trajeto", "Sobe à frente do trago, cruza o arco zigomático junto ao nervo auriculotemporal e se divide em ramos frontal e parietal no couro cabeludo."],
    ["Ramos", "Facial transversa (abaixo do arco zigomático, sobre o masseter), temporal média, zigomático-orbital, auriculares anteriores, frontal e parietal."],
    ["Irriga", "Parótida, ATM, masseter, pele da têmpora, fronte e couro cabeludo."],
    ["Na clínica", "O pulso é palpado à frente do trago. Fica perto da ATM: atenção nos acessos cirúrgicos pré-auriculares. A arterite temporal (de células gigantes) causa dor na têmpora e claudicação da mandíbula ao mastigar."] ] },
  { id: 'art_maxilar', cat: 'art', name: 'Artéria maxilar', alt: 'Com meníngea média, temporais profundas, bucal, alveolares e palatinas', keys: ['a_maxilar'], xray: 0.25,
    view: { dir: [1, -0.1, 0.45], dist: 3.6, target: [0.28, -0.12, 0.15] }, rows: [
    ["Origem", "Ramo terminal maior da carótida externa, atrás do colo da mandíbula, dentro da parótida."],
    ["Trajeto", "Passa medial ao colo da mandíbula (1ª parte, mandibular), cruza a fossa infratemporal junto ao pterigóideo lateral (2ª parte, pterigóidea) e entra na fossa pterigopalatina (3ª parte, pterigopalatina)."],
    ["Ramos", "1ª parte: auricular profunda, timpânica anterior, meníngea média, meníngea acessória e alveolar inferior. 2ª parte: temporais profundas, massetérica, pterigóideas e bucal. 3ª parte: alveolar superior posterior, infraorbital, palatina descendente (palatina maior), do canal pterigóideo e esfenopalatina."],
    ["Irriga", "Dentes e gengivas superiores e inferiores, músculos da mastigação, ATM, palato, cavidade nasal, seio maxilar e dura-máter."],
    ["Na clínica", "A alveolar superior posterior pode ser atingida no bloqueio do nervo alveolar superior posterior (hematoma na bochecha) e na cirurgia do seio maxilar. A palatina maior sai pelo forame palatino maior, perto do segundo/terceiro molar: cuidado em enxertos de palato. A esfenopalatina é a causa principal das epistaxes posteriores."] ] },
  { id: 'art_alveolar_inferior', cat: 'art', name: 'Artéria alveolar inferior', alt: 'Com os ramos milo-hióideo e mentual', keys: ['a_alveolar_inf'], xray: 0.2,
    view: { dir: [1, -0.05, 0.4], dist: 2.6, target: [0.3, -0.42, 0.25] }, rows: [
    ["Origem", "1ª parte da artéria maxilar, medial ao ramo da mandíbula."],
    ["Trajeto", "Desce com o nervo alveolar inferior até o forame mandibular, dá o ramo milo-hióideo antes de entrar e percorre o canal mandibular; no forame mentual dá o ramo mentual e continua como ramo incisivo."],
    ["Irriga", "Mandíbula, dentes e gengiva inferiores, milo-hióideo e, pelo ramo mentual, mento e lábio inferior."],
    ["Na clínica", "Fica junto do nervo no bloqueio do alveolar inferior: a aspiração antes de injetar evita a injeção intravascular. Também sangra em extrações de terceiros molares próximos ao canal e em perfurações do canal durante implantes."] ] },
  { id: 'art_oftalmica', cat: 'art', name: 'Artéria oftálmica', alt: 'Com a supratroclear', keys: ['a_oftalmica'], xray: 0.2,
    view: { dir: [0.6, 0.2, 1], dist: 3, target: [0.12, 0.18, 0.45] }, rows: [
    ["Origem", "Primeiro ramo da carótida interna, logo após sair do seio cavernoso."],
    ["Trajeto", "Entra na órbita pelo canal óptico, abaixo do nervo óptico, e cruza para o lado medial da órbita."],
    ["Ramos", "Central da retina, ciliares, lacrimal, supraorbital, etmoidais anterior e posterior, palpebrais, supratroclear e dorsal do nariz."],
    ["Irriga", "Olho, músculos e glândula da órbita, pálpebras, parte da cavidade nasal, fronte e dorso do nariz."],
    ["Na clínica", "A supratroclear e a dorsal do nariz se comunicam com a angular (da facial): por isso preenchimentos na glabela e no nariz podem levar material até a artéria central da retina e causar cegueira."] ] },
  // ---------------- Suturas do crânio ----------------
  // Recortadas do Z-Anatomy: faixa onde dois ossos vizinhos se tocam (tools/sutures.mjs).
  { id: 'suturas', cat: 'suturas', name: 'O que são suturas', alt: 'Articulações fibrosas do crânio', keys: ['su_coronal', 'su_sagital', 'su_lambdoide', 'su_escamosa', 'su_pterio', 'su_occipitomastoide', 'su_frontozigomatica', 'su_zigomaticomaxilar', 'su_temporozigomatica', 'su_frontonasal', 'su_internasal', 'su_palatina_mediana', 'su_palatina_transversa'],
    view: { dir: [0.75, 0.35, 0.6], dist: 5.4, target: [0, 0.15, 0] }, rows: [
    ["O que são", "Articulações fibrosas, quase imóveis, entre os ossos do crânio e da face. As \"rachaduras\" que se veem no crânio seco são essas linhas. Cada cor no modelo é uma sutura."],
    ["Tipos", "Serrátil (bordas em dentes de serra que se encaixam: coronal, sagital, lambdoide), escamosa (bordas em bisel, uma sobre a outra: temporoparietal) e plana (bordas retas: internasal, palatina mediana)."],
    ["Fontanelas", "No recém-nascido os ossos ainda não se tocam nos cantos: anterior (bregma, fecha por volta de 18 a 24 meses), posterior (lambda, 2 a 3 meses), anterolaterais (ptério) e posterolaterais (astério), que fecham no primeiro ano."],
    ["Função", "Permitem que a cabeça se molde no parto e que o crânio cresça junto com o encéfalo; nas suturas da face, acompanham o crescimento da maxila para baixo e para a frente."],
    ["Fechamento", "Ossificam aos poucos ao longo da vida adulta (sinostose), em ordem irregular. A palatina mediana se interdigita e se torna resistente na adolescência."],
    ["Na clínica", "Craniossinostose (fechamento precoce) deforma o crânio. Na ortodontia, suturas abertas permitem a expansão rápida da maxila. Em traumas, as fraturas da face costumam seguir as suturas."] ] },
  { id: 'su_coronal', cat: 'suturas', name: 'Sutura coronal', alt: 'Frontal e parietais', keys: ['su_coronal'], view: { dir: [0.9, 0.55, 0.3], dist: 4.6 }, rows: [
    ["Entre", "Osso frontal e os dois parietais, cruzando o topo do crânio de um lado ao outro, como um arco de orelha a orelha."],
    ["Pontos", "Bregma: encontro com a sagital, onde fica a fontanela anterior (a \"moleira\"), que fecha entre 18 e 24 meses."],
    ["Tipo", "Serrátil."],
    ["Na clínica", "Seu fechamento precoce de um lado deixa a fronte e a órbita assimétricas (plagiocefalia anterior). A fontanela anterior aberta é examinada em bebês: abaulada sugere pressão intracraniana alta; afundada, desidratação."] ] },
  { id: 'su_sagital', cat: 'suturas', name: 'Sutura sagital', alt: 'Entre os parietais', keys: ['su_sagital'], view: { dir: [0.35, 1, 0.1], dist: 4.6 }, rows: [
    ["Entre", "Os dois ossos parietais, na linha média do topo do crânio, do bregma ao lambda."],
    ["Tipo", "Serrátil, com interdigitações bem marcadas."],
    ["Na clínica", "É a sinostose mais comum: o crânio cresce para a frente e para trás e fica longo e estreito (escafocefalia). Por baixo dela corre o seio sagital superior, que drena o sangue do encéfalo."] ] },
  { id: 'su_lambdoide', cat: 'suturas', name: 'Sutura lambdoide', alt: 'Occipital e parietais', keys: ['su_lambdoide'], view: { dir: [0.45, 0.4, -1], dist: 4.6 }, rows: [
    ["Entre", "Osso occipital e os dois parietais, na parte de trás do crânio, em forma de V invertido (a letra grega lambda)."],
    ["Pontos", "Lambda: encontro com a sagital, onde fica a fontanela posterior, que fecha com 2 a 3 meses. Astério: encontro com a occipitomastóidea e a parietomastóidea."],
    ["Na clínica", "Pequenos ossos extras dentro dela (ossos suturais ou wormianos) são comuns e não devem ser confundidos com fraturas na radiografia."] ] },
  { id: 'su_escamosa', cat: 'suturas', name: 'Sutura escamosa', alt: 'Temporoparietal', keys: ['su_escamosa'], view: { dir: [1, 0.25, 0.05], dist: 4 }, rows: [
    ["Entre", "Parte escamosa do temporal e o parietal, na lateral do crânio, acima da orelha."],
    ["Tipo", "Escamosa: a borda do temporal se sobrepõe à do parietal em bisel, como escamas."],
    ["Na clínica", "Pelo lado de dentro, sob ela, correm ramos da artéria meníngea média. É uma região de osso fino, coberta pelo músculo temporal."] ] },
  { id: 'su_pterio', cat: 'suturas', name: 'Ptério', alt: 'Suturas esfenofrontal, esfenoparietal e esfenoescamosa', keys: ['su_pterio'], view: { dir: [1, 0.15, 0.35], dist: 3.4 }, rows: [
    ["O que é", "Encontro de quatro ossos (frontal, parietal, asa maior do esfenoide e temporal) num H, cerca de 3 cm acima do arco zigomático e 2,5 cm atrás do processo frontal do zigomático."],
    ["Suturas", "Esfenofrontal, esfenoparietal e esfenoescamosa. No recém-nascido, é a fontanela anterolateral (esfenoidal)."],
    ["Na clínica", "É o ponto mais fino da lateral do crânio. Logo por dentro passa o ramo anterior da artéria meníngea média (ramo da maxilar): um golpe na têmpora pode rompê-la e causar hematoma extradural, com piora depois de um intervalo lúcido. É um acesso clássico em neurocirurgia."] ] },
  { id: 'su_occipitomastoide', cat: 'suturas', name: 'Sutura occipitomastóidea', keys: ['su_occipitomastoide'], view: { dir: [0.9, -0.1, -0.6], dist: 3.6 }, rows: [
    ["Entre", "Osso occipital e a parte mastóidea do temporal, atrás e abaixo da orelha."],
    ["Pontos", "Astério: onde encontra a lambdoide e a parietomastóidea; no recém-nascido, a fontanela posterolateral (mastóidea)."],
    ["Na clínica", "Perto dela, por dentro, corre o seio sigmoide e sai a veia emissária mastóidea, ponto de referência em cirurgias do ouvido e da fossa posterior."] ] },
  { id: 'su_frontozigomatica', cat: 'suturas', name: 'Sutura frontozigomática', keys: ['su_frontozigomatica'], view: { dir: [0.8, 0.1, 0.8], dist: 3 }, rows: [
    ["Entre", "Processo zigomático do frontal e processo frontal do zigomático, na margem lateral da órbita."],
    ["Na clínica", "Palpável como um pequeno degrau na borda lateral da órbita. Nas fraturas do complexo zigomático (o zigoma se solta em três pontos), ela se separa e dói à palpação; é por onde se faz o acesso para fixá-la com placa."] ] },
  { id: 'su_zigomaticomaxilar', cat: 'suturas', name: 'Sutura zigomaticomaxilar', keys: ['su_zigomaticomaxilar'], view: { dir: [0.75, -0.05, 0.85], dist: 3 }, rows: [
    ["Entre", "Osso zigomático e processo zigomático da maxila, passando pelo soalho e pela margem inferior da órbita até a face da bochecha."],
    ["Na clínica", "Passa pelas fraturas do complexo zigomático e pela Le Fort II. Abaixo dela fica o pilar zigomático (crista infrazigomática), osso grosso usado para ancorar mini-implantes na ortodontia e que se palpa acima do 1º molar superior. O forame infraorbital fica logo medial a ela."] ] },
  { id: 'su_temporozigomatica', cat: 'suturas', name: 'Sutura temporozigomática', keys: ['su_temporozigomatica'], view: { dir: [1, 0.05, 0.25], dist: 3 }, rows: [
    ["Entre", "Processo zigomático do temporal e processo temporal do zigomático: juntos formam o arco zigomático."],
    ["Na clínica", "O arco é palpável e frágil: afundado por um trauma, pode prender o processo coronoide da mandíbula e limitar a abertura da boca. Nele se origina o masseter."] ] },
  { id: 'su_frontonasal', cat: 'suturas', name: 'Sutura frontonasal', alt: 'E frontomaxilar', keys: ['su_frontonasal'], view: { dir: [0.35, 0.1, 1], dist: 3 }, rows: [
    ["Entre", "Frontal e ossos nasais (e, ao lado, frontal e processos frontais das maxilas), na raiz do nariz."],
    ["Pontos", "Násio: ponto médio da sutura frontonasal, referência da cefalometria (linha SN, ângulos SNA e SNB)."],
    ["Na clínica", "A Le Fort III (disjunção craniofacial) e a II passam por esta região; fraturas naso-órbito-etmoidais podem lesar o ducto nasolacrimal e o canto medial do olho."] ] },
  { id: 'su_internasal', cat: 'suturas', name: 'Sutura internasal', keys: ['su_internasal'], view: { dir: [0.3, 0.2, 1], dist: 2.6 }, rows: [
    ["Entre", "Os dois ossos nasais, na linha média do dorso do nariz."],
    ["Tipo", "Plana; por trás, apoia-se na espinha nasal do frontal e na lâmina perpendicular do etmoide."],
    ["Na clínica", "Os ossos nasais são os que mais se fraturam na face."] ] },
  { id: 'su_palatina_mediana', cat: 'suturas', name: 'Sutura palatina mediana', alt: 'E intermaxilar', keys: ['su_palatina_mediana'], view: { dir: [0.15, -1, 0.35], dist: 2.8 }, rows: [
    ["Entre", "Os processos palatinos das duas maxilas e as lâminas horizontais dos dois palatinos, na linha média do céu da boca; na frente continua como sutura intermaxilar, entre os incisivos centrais."],
    ["Pontos", "Na frente, a papila e o forame incisivo (nervo nasopalatino); atrás, a espinha nasal posterior."],
    ["Na clínica", "A expansão rápida da maxila (disjunção) abre esta sutura com um aparelho fixo nos dentes, e aparece um diastema entre os incisivos centrais. Funciona bem até a adolescência; depois a sutura fica interdigitada e pode exigir mini-implantes ou cirurgia. O toro palatino cresce ao longo dela, e a fissura palatina é a falha na fusão das lâminas no embrião."] ] },
  { id: 'su_palatina_transversa', cat: 'suturas', name: 'Sutura palatina transversa', keys: ['su_palatina_transversa'], view: { dir: [0.4, -1, 0.15], dist: 2.8 }, rows: [
    ["Entre", "Processo palatino da maxila (dois terços anteriores do palato duro) e lâmina horizontal do palatino (terço posterior)."],
    ["Pontos", "Perto da sua ponta lateral, junto ao 3º molar, abre-se o forame palatino maior (nervo e vasos palatinos maiores)."],
    ["Na clínica", "Referência para achar o forame palatino maior no bloqueio do nervo palatino maior: cerca de 1 cm da margem gengival, na altura do 2º ou 3º molar."] ] },

  // ---------------- Língua e glândulas salivares ----------------
  // Estiloglosso, palatoglosso e intrínsecos não existem no Z-Anatomy: são feixes esquemáticos (anatomy.js).
  { id: 'lingua', cat: 'lingua', name: 'Língua', keys: ['lingua'], xray: 0.25, view: { dir: [0.75, 0.25, 0.65], dist: 2.4, target: [0, -0.62, 0.3] }, rows: [
    ["O que é", "Órgão muscular coberto de mucosa, com ápice, corpo (dois terços anteriores, na boca) e raiz (terço posterior, na orofaringe), separados pelo sulco terminal em V."],
    ["Músculos intrínsecos", "Longitudinal superior, longitudinal inferior, transverso e vertical: ficam dentro da própria língua e mudam sua forma (encurtar, estreitar, achatar, enrolar). No modelo, ilustração esquemática feita à parte."],
    ["Músculos extrínsecos", "Genioglosso (protrai), hioglosso (abaixa), estiloglosso (retrai e eleva) e palatoglosso (eleva a raiz e fecha o istmo das fauces). Mudam a posição da língua. Estiloglosso e palatoglosso aparecem como ilustração esquemática, feita à parte."],
    ["Papilas e glândulas", "Papilas filiformes (as mais numerosas, só táteis), fungiformes, folhadas e valadas (em V, à frente do sulco terminal), essas três com botões gustativos. Glândulas linguais: serosas de von Ebner (junto às valadas), mucosas de Weber (raiz) e anteriores de Blandin-Nuhn (sob o ápice)."],
    ["Inervação motora", "Nervo hipoglosso (XII) para todos os músculos, exceto o palatoglosso (vago, X)."],
    ["Inervação sensitiva", "Dois terços anteriores: sensibilidade geral pelo nervo lingual (V3) e gustação pela corda do tímpano (VII). Terço posterior: glossofaríngeo (IX) para as duas. Perto da epiglote: vago (X)."],
    ["Funções", "Mastigação (leva o alimento para entre os dentes e forma o bolo), deglutição, fala, gustação e limpeza da boca."],
    ["Na clínica", "Lesão do hipoglosso: a língua protraída desvia para o lado lesado. No bloqueio do alveolar inferior, o lingual costuma ser anestesiado junto, e a língua fica dormente. Câncer de boca é mais comum nas bordas laterais e no ventre da língua: examine-os sempre."] ] },
  { id: 'genioglosso', cat: 'lingua', name: 'Genioglosso', keys: ['genioglosso'], xray: 0.25, motion: { fixed: 'front', text: 'Contração do genioglosso: puxa a língua para a frente e para fora da boca.' },
    view: { dir: [1, 0.05, 0.4], dist: 2.4, target: [0.05, -0.64, 0.34] }, rows: [
    ["Origem", "Espinha mentual superior (tubérculo geniano), na face interna da sínfise da mandíbula."],
    ["Inserção", "Em leque: dorso da língua, do ápice à raiz, e corpo do hioide (fibras inferiores)."],
    ["Ação", "Protrai a língua (pôr a língua para fora); as fibras anteriores a abaixam no meio, formando um sulco. Agindo de um lado só, desvia o ápice para o lado oposto."],
    ["Inervação", "Nervo hipoglosso (XII)."],
    ["Na clínica", "Mantém a via aérea aberta: quando relaxa no sono ou na anestesia geral, a língua cai para trás e obstrui a orofaringe (por isso se projeta a mandíbula para a frente). Avançar o tubérculo geniano é uma cirurgia para apneia do sono."] ] },
  { id: 'hioglosso', cat: 'lingua', name: 'Hioglosso', keys: ['hioglosso'], xray: 0.25, motion: { fixed: 'bottom', text: 'Contração do hioglosso: puxa as bordas da língua para baixo.' },
    view: { dir: [1, -0.1, 0.25], dist: 2.4, target: [0.1, -0.68, 0.2] }, rows: [
    ["Origem", "Corpo e corno maior do hioide."],
    ["Inserção", "Parte lateral e inferior da língua, misturando-se ao estiloglosso."],
    ["Ação", "Abaixa e retrai a língua, sobretudo suas bordas."],
    ["Inervação", "Nervo hipoglosso (XII)."],
    ["Na clínica", "É um ponto de referência no soalho da boca: na sua face lateral passam o nervo lingual, o ducto submandibular e o nervo hipoglosso; a artéria lingual passa por dentro (medial) dele."] ] },
  // Estiloglosso, palatoglosso e intrínsecos: o Z-Anatomy não os tem; modelados à parte (feixes esquemáticos), como o bucinador.
  { id: 'estiloglosso', cat: 'lingua', name: 'Estiloglosso', alt: 'Músculo extrínseco · ilustração esquemática', keys: ['estiloglosso'], xray: 0.25, motion: { fixed: 'back', text: 'Contração do estiloglosso: puxa a língua para trás e para cima.' },
    view: { dir: [1, 0.1, 0.15], dist: 2.6, target: [0.25, -0.45, 0.05] }, rows: [
    ["Origem", "Ponta e face anterior do processo estiloide do temporal e ligamento estilomandibular."],
    ["Inserção", "Borda lateral da língua, da raiz ao ápice, misturando-se às fibras do hioglosso e do longitudinal inferior."],
    ["Ação", "Retrai a língua e eleva suas bordas, formando uma calha que empurra o bolo alimentar para trás na deglutição."],
    ["Inervação", "Nervo hipoglosso (XII)."],
    ["Na clínica", "Com o genioglosso, controla a posição da língua na via aérea. O processo estiloide alongado (síndrome de Eagle) pode doer ao engolir, pelos músculos e ligamentos que se prendem nele."] ] },
  { id: 'palatoglosso', cat: 'lingua', name: 'Palatoglosso', alt: 'Músculo extrínseco · ilustração esquemática', keys: ['palatoglosso'], xray: 0.2, motion: { fixed: 'top', text: 'Contração do palatoglosso: eleva a raiz da língua e aproxima os arcos palatoglossos.' },
    view: { dir: [0.9, 0.05, 0.6], dist: 2.2, target: [0.06, -0.48, 0.14] }, rows: [
    ["Origem", "Aponeurose palatina, na face oral do palato mole."],
    ["Inserção", "Parte lateral da raiz da língua, misturando-se ao transverso."],
    ["Ação", "Eleva a raiz da língua e abaixa o palato mole, estreitando o istmo das fauces: separa a boca da orofaringe ao mastigar e no início da deglutição."],
    ["Inervação", "Nervo vago (X), pelo plexo faríngeo: o único músculo da língua que não é inervado pelo hipoglosso."],
    ["Na clínica", "Forma o arco palatoglosso (pilar anterior das fauces), à frente da tonsila palatina, um ponto de referência no exame da orofaringe e nas amigdalectomias."] ] },
  { id: 'long_sup', cat: 'lingua', name: 'Longitudinal superior', alt: 'Músculo intrínseco · ilustração esquemática', keys: ['long_sup'], veil: 0, xray: 0.2,
    view: { dir: [0.7, 0.6, 0.6], dist: 2.2, target: [0, -0.5, 0.36] }, rows: [
    ["Posição", "Camada fina logo abaixo da mucosa do dorso, da raiz ao ápice; parte das fibras nasce do septo da língua e da submucosa perto da epiglote."],
    ["Ação", "Encurta a língua e curva o ápice e as bordas para cima, deixando o dorso côncavo."],
    ["Inervação", "Nervo hipoglosso (XII)."],
    ["Função", "Ajuda a formar e segurar o bolo alimentar e a articular sons com a ponta da língua (como l e r)."] ] },
  { id: 'long_inf', cat: 'lingua', name: 'Longitudinal inferior', alt: 'Músculo intrínseco · ilustração esquemática', keys: ['long_inf'], veil: 0, xray: 0.2,
    view: { dir: [0.9, -0.3, 0.5], dist: 2.2, target: [0.05, -0.55, 0.36] }, rows: [
    ["Posição", "Feixe estreito de cada lado na parte de baixo da língua, entre o genioglosso e o hioglosso, da raiz ao ápice."],
    ["Ação", "Encurta a língua e curva o ápice para baixo, deixando o dorso convexo."],
    ["Inervação", "Nervo hipoglosso (XII)."],
    ["Função", "Com o longitudinal superior, controla o comprimento e a curvatura da ponta da língua na fala e na deglutição."] ] },
  { id: 'transverso', cat: 'lingua', name: 'Transverso da língua', alt: 'Músculo intrínseco · ilustração esquemática', keys: ['transverso'], veil: 0, xray: 0.2,
    view: { dir: [0.3, 0.5, 1], dist: 2.2, target: [0, -0.52, 0.38] }, rows: [
    ["Posição", "Fibras que vão do septo mediano da língua até a mucosa das bordas, entre as camadas longitudinais."],
    ["Ação", "Estreita e alonga a língua (por exemplo, ao pôr a língua para fora, junto com o genioglosso)."],
    ["Inervação", "Nervo hipoglosso (XII)."],
    ["Função", "Permite a língua fina e pontuda usada para limpar os dentes e o vestíbulo e na fala."] ] },
  { id: 'vertical', cat: 'lingua', name: 'Vertical da língua', alt: 'Músculo intrínseco · ilustração esquemática', keys: ['vertical'], veil: 0, xray: 0.2,
    view: { dir: [0.4, 0.2, 1], dist: 2.2, target: [0, -0.5, 0.38] }, rows: [
    ["Posição", "Fibras da mucosa do dorso para a face inferior, nas partes laterais do corpo da língua."],
    ["Ação", "Achata e alarga a língua."],
    ["Inervação", "Nervo hipoglosso (XII)."],
    ["Função", "Com o transverso, muda a forma da língua sem mudar sua posição: mastigação, sucção e articulação dos sons."] ] },
  { id: 'parotida', cat: 'lingua', name: 'Glândula parótida', keys: ['parotida'], xray: 0.4, view: { dir: [1, 0.05, 0.3], dist: 2.9, target: [0.52, -0.28, 0.03] }, rows: [
    ["O que é", "A maior glândula salivar, à frente e abaixo da orelha, sobre o ramo da mandíbula e o masseter; às vezes há uma glândula acessória ao longo do ducto."],
    ["Saliva", "Serosa (aquosa, rica em amilase, que começa a digerir o amido). Produz cerca de 25% da saliva em repouso e a maior parte quando se mastiga."],
    ["Ducto", "Ducto parotídeo (de Stenon): cruza o masseter, perfura o bucinador e se abre na papila parotídea, em frente ao 2º molar superior."],
    ["Inervação", "Secreção: fibras parassimpáticas do glossofaríngeo (IX), pelo gânglio ótico e nervo auriculotemporal (V3)."],
    ["Na clínica", "O nervo facial (VII) atravessa a glândula e se divide dentro dela: tumores e cirurgias da parótida podem paralisar a face. Anestésico injetado na parótida, no bloqueio do alveolar inferior feito muito atrás, causa paralisia facial temporária. A caxumba inflama as parótidas."] ] },
  { id: 'ducto_parotideo', cat: 'lingua', name: 'Ducto parotídeo', alt: 'Ducto de Stenon', keys: ['ducto_parotideo'], xray: 0.4, view: { dir: [1, 0.05, 0.6], dist: 2.6, target: [0.48, -0.3, 0.35] }, rows: [
    ["Trajeto", "Sai da borda anterior da parótida, passa sobre o masseter cerca de um dedo abaixo do arco zigomático, contorna sua borda anterior, perfura o bucinador e se abre na boca."],
    ["Abertura", "Papila parotídea, na mucosa da bochecha em frente ao 2º molar superior."],
    ["Na clínica", "Na papila se colhe saliva e se faz a sialografia. Cálculos (sialolitíase) são menos comuns aqui que no submandibular. Cortes na bochecha nessa linha podem seccionar o ducto."] ] },
  { id: 'submandibular', cat: 'lingua', name: 'Glândula submandibular', keys: ['submandibular'], xray: 0.3, view: { dir: [0.9, -0.45, 0.4], dist: 2.6, target: [0.22, -0.66, 0.24] }, rows: [
    ["O que é", "Glândula do tamanho de uma noz no trígono submandibular, abaixo do corpo da mandíbula; dobra-se em volta da borda posterior do milo-hióideo, com uma parte superficial e outra profunda."],
    ["Saliva", "Mista, mais serosa. Produz cerca de 70% da saliva em repouso."],
    ["Ducto", "Ducto submandibular (de Wharton): vai para a frente no soalho da boca e se abre na carúncula sublingual, ao lado do frênulo da língua."],
    ["Inervação", "Secreção: fibras parassimpáticas da corda do tímpano (VII), que seguem com o nervo lingual até o gânglio submandibular."],
    ["Na clínica", "É a glândula com mais cálculos salivares (saliva mais espessa e ducto que sobe contra a gravidade): incha e dói ao comer. Infecções de molares inferiores podem chegar ao espaço submandibular, onde ela fica."] ] },
  { id: 'ducto_submandibular', cat: 'lingua', name: 'Ducto submandibular', alt: 'Ducto de Wharton', keys: ['ducto_submandibular'], xray: 0.3, view: { dir: [0.6, 0.6, 0.6], dist: 2.4, target: [0.1, -0.64, 0.4] }, rows: [
    ["Trajeto", "Sai da parte profunda da glândula, passa acima do milo-hióideo, entre ele e o hioglosso, e segue no soalho da boca ao lado da glândula sublingual."],
    ["Abertura", "Carúncula sublingual, de cada lado do frênulo da língua."],
    ["Na clínica", "O nervo lingual cruza o ducto por baixo, de lateral para medial, junto aos molares: cuidado ao remover cálculos ou operar o soalho da boca. Cálculos pequenos podem ser sentidos à palpação bimanual."] ] },
  { id: 'sublingual', cat: 'lingua', name: 'Glândula sublingual', keys: ['sublingual'], xray: 0.3, view: { dir: [0.4, 0.7, 0.7], dist: 2.3, target: [0.08, -0.66, 0.5] }, rows: [
    ["O que é", "A menor das glândulas salivares maiores, em forma de amêndoa, no soalho da boca, sob a mucosa da prega sublingual, apoiada na fossa sublingual da mandíbula, acima do milo-hióideo."],
    ["Saliva", "Mucosa (espessa). Produz cerca de 5% da saliva."],
    ["Ductos", "Vários ductos pequenos (de Rivinus) que se abrem na prega sublingual; alguns se juntam no ducto de Bartholin, que desemboca no submandibular."],
    ["Inervação", "Secreção: corda do tímpano (VII), pelo nervo lingual e gânglio submandibular, como a submandibular."],
    ["Na clínica", "A rânula é um cisto de saliva no soalho da boca, em geral da sublingual; quando atravessa o milo-hióideo e aparece no pescoço, chama-se rânula mergulhante."] ] },

  // ---------------- Dentes ----------------
  // Dentição permanente sem os terceiros molares (o modelo não os tem). Numeração FDI: quadrante (1 a 4) + posição (1 a 8).
  { id: 'dente_partes', cat: 'dentes', name: 'Partes do dente', alt: 'Anatomia geral e numeração', keys: ['d_ic_sup', 'd_il_sup', 'd_c_sup', 'd_pm1_sup', 'd_pm2_sup', 'd_m1_sup', 'd_m2_sup', 'd_ic_inf', 'd_il_inf', 'd_c_inf', 'd_pm1_inf', 'd_pm2_inf', 'd_m1_inf', 'd_m2_inf'],
    xray: 0.3, view: { dir: [0.45, -0.08, 1], dist: 3.1, target: [0, -0.52, 0.42] }, rows: [
    ["Coroa", "Parte visível na boca, coberta de esmalte. Tem as faces vestibular (para lábio ou bochecha), lingual ou palatina, mesial (para a linha média), distal e, nos posteriores, oclusal, com cúspides e sulcos."],
    ["Colo", "Estreitamento onde o esmalte encontra o cemento (junção amelocementária); a gengiva se prende logo acima."],
    ["Raiz", "Parte presa no alvéolo do osso, coberta de cemento. Anteriores têm uma raiz; pré-molares, uma ou duas; molares superiores, três; molares inferiores, duas. Com o osso translúcido, o modelo mostra as raízes dentro dos alvéolos."],
    ["Camadas", "Esmalte: o tecido mais duro do corpo, sem sensibilidade e sem regeneração. Dentina: forma o corpo do dente e é sensível (túbulos). Polpa: nervos e vasos no centro, na câmara pulpar e nos canais radiculares, que entram pelo forame apical. O modelo mostra só a forma externa."],
    ["Periodonto", "Gengiva, ligamento periodontal, cemento e osso alveolar: prendem o dente e amortecem a mastigação. O ligamento tem receptores que informam a força da mordida."],
    ["Grupos e funções", "Incisivos: cortar. Caninos: perfurar e rasgar; guiam a mandíbula na lateralidade. Pré-molares: rasgar e começar a triturar. Molares: triturar e moer."],
    ["Numeração FDI", "Dois dígitos: o quadrante (1 superior direito, 2 superior esquerdo, 3 inferior esquerdo, 4 inferior direito, sempre do lado do paciente) e a posição a partir da linha média (1 incisivo central a 8 terceiro molar). Ex.: 36 é o 1º molar inferior esquerdo."],
    ["Dentições", "Decídua (de leite): 20 dentes, sem pré-molares, numerados de 5 a 8 no quadrante (51 a 85). Permanente: 32 dentes, incluindo os terceiros molares (sisos: 18, 28, 38, 48), que não aparecem neste modelo."] ] },

  { id: 'dente_inervacao', cat: 'dentes', name: 'Inervação dos dentes', alt: 'Nervos maxilar (V2) e mandibular (V3)', keys: ['d_ic_sup', 'd_il_sup', 'd_c_sup', 'd_pm1_sup', 'd_pm2_sup', 'd_m1_sup', 'd_m2_sup', 'd_ic_inf', 'd_il_inf', 'd_c_inf', 'd_pm1_inf', 'd_pm2_inf', 'd_m1_inf', 'd_m2_inf'],
    nerves: ['ganglio', 'v2', 'v3', 'alveolar_inferior', 'mentual_n', 'lingual', 'bucal'], xray: 0.25, view: { dir: [1, 0.08, 0.45], dist: 3.6, target: [0.15, -0.3, 0.15] }, rows: [
    ["Origem", "Toda a sensibilidade dos dentes vem do nervo trigêmeo (V): os superiores pelo maxilar (V2) e os inferiores pelo mandibular (V3). Em branco-amarelado no modelo, como os nervos reais."],
    ["Dentes superiores", "Nervos alveolares superiores, ramos do V2, que formam o plexo dental superior: posterior (molares, exceto às vezes a raiz mesiovestibular do 1º molar), médio (pré-molares e essa raiz; falta em parte das pessoas) e anterior (caninos e incisivos). O modelo mostra o tronco do V2; os ramos alveolares, finos, não aparecem."],
    ["Gengiva e palato superiores", "Vestibular: os mesmos alveolares superiores e, na frente, o infraorbital. Palatina: nervo nasopalatino (dos caninos aos incisivos, pela papila incisiva) e palatino maior (pré-molares e molares)."],
    ["Dentes inferiores", "Nervo alveolar inferior (V3): entra pelo forame mandibular, percorre o canal e dá ramos a molares e pré-molares. Perto do forame mentual divide-se em nervo mentual (sai para lábio e mento) e nervo incisivo (canino e incisivos)."],
    ["Gengiva inferior", "Vestibular: nervo bucal (molares) e mentual (pré-molares para a frente). Lingual: nervo lingual, junto com dois terços anteriores da língua e soalho da boca."],
    ["Na anestesia", "Superiores: infiltração no fórnice basta na maioria dos dentes (osso fino e poroso); bloqueios do alveolar superior posterior, infraorbital, nasopalatino e palatino maior. Inferiores: bloqueio do alveolar inferior (que pega também o lingual) para molares e pré-molares, mais o bucal para a gengiva vestibular; anteriores podem ser anestesiados pelo bloqueio do mentual e incisivo."],
    ["Na clínica", "Dor de dente pode ser referida a outro dente ou à orelha pelo mesmo nervo, e a sinusite maxilar pode imitar dor nos molares superiores. Fibras do outro lado cruzam a linha média nos incisivos inferiores."] ] },

  { id: 'dente_ic_sup', cat: 'dentes', name: 'Incisivo central superior', alt: '11 e 21', keys: ['d_ic_sup'], nerves: ['ganglio', 'v2'], xray: 0.35, view: { dir: [0.15, -0.25, 1], dist: 1.5 }, rows: [
    ["Número (FDI)", "11 (direito) e 21 (esquerdo)."],
    ["Coroa", "O maior incisivo, em forma de pá; borda incisal reta, com três mamelos logo após a erupção. Na palatina, cíngulo, cristas marginais e fossa lingual."],
    ["Raiz", "Uma, cônica e de secção quase triangular; um canal."],
    ["Função", "Corta os alimentos (incisão). É o dente mais importante na estética do sorriso e ajuda a pronunciar f, v e s."],
    ["Erupção", "Entre 7 e 8 anos."],
    ["Inervação", "Polpa e vestibular: nervo alveolar superior anterior (V2). Palato: nervo nasopalatino."],
    ["Na clínica", "É o dente que mais sofre trauma e fratura, pela posição à frente. Anestesia por infiltração no fórnice; a palatina, pela papila incisiva (nasopalatino)."] ] },
  { id: 'dente_il_sup', cat: 'dentes', name: 'Incisivo lateral superior', alt: '12 e 22', keys: ['d_il_sup'], nerves: ['ganglio', 'v2'], xray: 0.35, view: { dir: [0.3, -0.25, 1], dist: 1.5 }, rows: [
    ["Número (FDI)", "12 (direito) e 22 (esquerdo)."],
    ["Coroa", "Parecida com a do central, porém menor e mais estreita, com o ângulo distal mais arredondado; fossa lingual profunda."],
    ["Raiz", "Uma, mais fina, muitas vezes com o ápice curvo para distal."],
    ["Função", "Corta os alimentos e completa a estética anterior."],
    ["Erupção", "Entre 8 e 9 anos."],
    ["Inervação", "Nervo alveolar superior anterior (V2); palato: nasopalatino."],
    ["Na clínica", "É o dente com mais variação de forma (conoide) e, depois dos terceiros molares, um dos que mais faltam por agenesia. O forame cego na fossa lingual acumula placa e favorece cárie."] ] },
  { id: 'dente_c_sup', cat: 'dentes', name: 'Canino superior', alt: '13 e 23', keys: ['d_c_sup'], nerves: ['ganglio', 'v2'], xray: 0.35, view: { dir: [0.7, -0.2, 1], dist: 1.5 }, rows: [
    ["Número (FDI)", "13 (direito) e 23 (esquerdo)."],
    ["Coroa", "Uma cúspide pontiaguda, com vertentes mesial (mais curta) e distal; crista vestibular marcada."],
    ["Raiz", "Uma, a mais longa da boca (cerca de 17 mm); levanta o osso e forma a eminência canina."],
    ["Função", "Perfura e rasga alimentos. Na lateralidade, guia a mandíbula e afasta os dentes de trás (guia canina), protegendo-os de forças laterais."],
    ["Erupção", "Entre 11 e 12 anos."],
    ["Inervação", "Nervo alveolar superior anterior (V2); palato: nasopalatino e palatino maior."],
    ["Na clínica", "Depois dos terceiros molares, é o dente que mais fica incluso, em geral para palatina. Pela raiz longa e firme, é um bom pilar de prótese e a base do arco do sorriso."] ] },
  { id: 'dente_pm1_sup', cat: 'dentes', name: '1º pré-molar superior', alt: '14 e 24', keys: ['d_pm1_sup'], nerves: ['ganglio', 'v2'], xray: 0.35, view: { dir: [1, -0.2, 0.6], dist: 1.5 }, rows: [
    ["Número (FDI)", "14 (direito) e 24 (esquerdo)."],
    ["Coroa", "Duas cúspides, vestibular (maior e mais alta) e palatina, separadas por um sulco mesiodistal."],
    ["Raiz", "Em geral duas, vestibular e palatina, com dois canais."],
    ["Função", "Rasga e começa a triturar; faz a transição entre canino e molares."],
    ["Erupção", "Entre 10 e 11 anos, no lugar do 1º molar decíduo."],
    ["Inervação", "Nervo alveolar superior médio (quando existe) ou anterior (V2); palato: palatino maior."],
    ["Na clínica", "É o dente mais extraído em tratamentos ortodônticos para ganhar espaço. As duas raízes finas exigem cuidado no tratamento de canal."] ] },
  { id: 'dente_pm2_sup', cat: 'dentes', name: '2º pré-molar superior', alt: '15 e 25', keys: ['d_pm2_sup'], nerves: ['ganglio', 'v2'], xray: 0.35, view: { dir: [1, -0.2, 0.5], dist: 1.5 }, rows: [
    ["Número (FDI)", "15 (direito) e 25 (esquerdo)."],
    ["Coroa", "Duas cúspides quase do mesmo tamanho, mais arredondadas que as do 1º pré-molar."],
    ["Raiz", "Em geral uma, achatada, com um ou dois canais."],
    ["Função", "Tritura os alimentos junto com os molares."],
    ["Erupção", "Entre 10 e 12 anos, no lugar do 2º molar decíduo."],
    ["Inervação", "Nervo alveolar superior médio ou posterior (V2); palato: palatino maior."],
    ["Na clínica", "O ápice pode ficar perto do seio maxilar. No bloqueio do infraorbital, a agulha entra pelo fórnice na altura dos pré-molares."] ] },
  { id: 'dente_m1_sup', cat: 'dentes', name: '1º molar superior', alt: '16 e 26 · molar dos 6 anos', keys: ['d_m1_sup'], nerves: ['ganglio', 'v2'], xray: 0.35, view: { dir: [1, -0.2, 0.3], dist: 1.5 }, rows: [
    ["Número (FDI)", "16 (direito) e 26 (esquerdo)."],
    ["Coroa", "Quatro cúspides (mesiovestibular, distovestibular, mesiopalatina, a maior, e distopalatina), unidas pela ponte de esmalte oblíqua; muitas vezes um tubérculo extra na mesiopalatina (de Carabelli)."],
    ["Raiz", "Três: mesiovestibular, distovestibular e palatina (a maior). A mesiovestibular costuma ter um segundo canal."],
    ["Função", "Principal dente da trituração. Sua relação com o molar inferior define a classe de oclusão de Angle."],
    ["Erupção", "Por volta dos 6 anos, atrás dos decíduos, sem substituir nenhum dente."],
    ["Inervação", "Nervo alveolar superior posterior (a raiz mesiovestibular pode receber o médio); palato: palatino maior."],
    ["Na clínica", "Raízes rentes ao soalho do seio maxilar: extrações podem abrir comunicação bucossinusal, e a sinusite pode doer como dor de dente. É muito afetado por cárie por erupcionar cedo."] ] },
  { id: 'dente_m2_sup', cat: 'dentes', name: '2º molar superior', alt: '17 e 27 · molar dos 12 anos', keys: ['d_m2_sup'], nerves: ['ganglio', 'v2'], xray: 0.35, view: { dir: [1, -0.2, 0.2], dist: 1.5 }, rows: [
    ["Número (FDI)", "17 (direito) e 27 (esquerdo)."],
    ["Coroa", "Menor que a do 1º molar; a cúspide distopalatina é reduzida ou ausente."],
    ["Raiz", "Três, mais próximas entre si e às vezes fundidas."],
    ["Função", "Tritura os alimentos e completa a mesa oclusal."],
    ["Erupção", "Entre 12 e 13 anos."],
    ["Inervação", "Nervo alveolar superior posterior (V2); palato: palatino maior."],
    ["Na clínica", "O ducto parotídeo se abre na bochecha em frente a ele (papila parotídea). Também tem raízes perto do seio maxilar."] ] },

  { id: 'dente_ic_inf', cat: 'dentes', name: 'Incisivo central inferior', alt: '31 e 41', keys: ['d_ic_inf'], nerves: ['v3', 'alveolar_inferior', 'mentual_n'], xray: 0.35, view: { dir: [0.15, 0.3, 1], dist: 1.5 }, rows: [
    ["Número (FDI)", "31 (esquerdo) e 41 (direito)."],
    ["Coroa", "O menor dente da boca, simétrico, com borda incisal reta e lingual lisa."],
    ["Raiz", "Uma, estreita e achatada de mesial para distal; pode ter dois canais (vestibular e lingual)."],
    ["Função", "Corta os alimentos contra a palatina dos incisivos superiores."],
    ["Erupção", "Entre 6 e 7 anos, um dos primeiros permanentes."],
    ["Inervação", "Nervo incisivo, ramo terminal do alveolar inferior (V3); fibras do outro lado cruzam a linha média."],
    ["Na clínica", "Acumula cálculo (tártaro) na lingual, em frente às carúnculas onde desembocam as glândulas submandibulares. A infiltração funciona bem aqui, pelo osso fino."] ] },
  { id: 'dente_il_inf', cat: 'dentes', name: 'Incisivo lateral inferior', alt: '32 e 42', keys: ['d_il_inf'], nerves: ['v3', 'alveolar_inferior', 'mentual_n'], xray: 0.35, view: { dir: [0.3, 0.3, 1], dist: 1.5 }, rows: [
    ["Número (FDI)", "32 (esquerdo) e 42 (direito)."],
    ["Coroa", "Um pouco maior que a do central, com o ângulo distal mais arredondado e leve rotação no arco."],
    ["Raiz", "Uma, mais longa que a do central; com frequência dois canais."],
    ["Função", "Corta os alimentos."],
    ["Erupção", "Entre 7 e 8 anos."],
    ["Inervação", "Nervo incisivo (alveolar inferior, V3)."],
    ["Na clínica", "O segundo canal costuma passar despercebido no tratamento de canal; a radiografia em outro ângulo ajuda a achá-lo."] ] },
  { id: 'dente_c_inf', cat: 'dentes', name: 'Canino inferior', alt: '33 e 43', keys: ['d_c_inf'], nerves: ['v3', 'alveolar_inferior', 'mentual_n'], xray: 0.35, view: { dir: [0.7, 0.3, 1], dist: 1.5 }, rows: [
    ["Número (FDI)", "33 (esquerdo) e 43 (direito)."],
    ["Coroa", "Uma cúspide, menos pontiaguda e mais estreita que a do canino superior."],
    ["Raiz", "Uma, longa; às vezes bifurcada em vestibular e lingual."],
    ["Função", "Rasga alimentos e participa da guia canina na lateralidade."],
    ["Erupção", "Entre 9 e 10 anos."],
    ["Inervação", "Nervo incisivo (alveolar inferior, V3)."],
    ["Na clínica", "Com os incisivos, é anestesiado pelo bloqueio do nervo incisivo junto ao forame mentual, sem anestesiar a língua."] ] },
  { id: 'dente_pm1_inf', cat: 'dentes', name: '1º pré-molar inferior', alt: '34 e 44', keys: ['d_pm1_inf'], nerves: ['v3', 'alveolar_inferior', 'mentual_n'], xray: 0.35, view: { dir: [1, 0.3, 0.6], dist: 1.5 }, rows: [
    ["Número (FDI)", "34 (esquerdo) e 44 (direito)."],
    ["Coroa", "Cúspide vestibular grande e lingual pequena, quase sem função; lembra um canino."],
    ["Raiz", "Uma, às vezes com dois canais."],
    ["Função", "Rasga e ajuda o canino a guiar a mandíbula."],
    ["Erupção", "Entre 10 e 12 anos."],
    ["Inervação", "Nervos alveolar inferior e incisivo (V3); gengiva vestibular: nervo mentual."],
    ["Na clínica", "O forame mentual fica abaixo dos pré-molares inferiores, perto dos ápices: atenção em implantes, cirurgias e no bloqueio do mentual."] ] },
  { id: 'dente_pm2_inf', cat: 'dentes', name: '2º pré-molar inferior', alt: '35 e 45', keys: ['d_pm2_inf'], nerves: ['v3', 'alveolar_inferior', 'mentual_n'], xray: 0.35, view: { dir: [1, 0.3, 0.5], dist: 1.5 }, rows: [
    ["Número (FDI)", "35 (esquerdo) e 45 (direito)."],
    ["Coroa", "Uma cúspide vestibular e uma ou duas linguais (formas de duas ou três cúspides)."],
    ["Raiz", "Uma, cônica."],
    ["Função", "Tritura os alimentos junto com os molares."],
    ["Erupção", "Entre 11 e 12 anos."],
    ["Inervação", "Nervo alveolar inferior (V3); gengiva vestibular: nervo mentual."],
    ["Na clínica", "Depois dos terceiros molares, está entre os dentes que mais faltam por agenesia. O forame mentual costuma ficar abaixo dele ou entre os dois pré-molares."] ] },
  { id: 'dente_m1_inf', cat: 'dentes', name: '1º molar inferior', alt: '36 e 46 · molar dos 6 anos', keys: ['d_m1_inf'], nerves: ['v3', 'alveolar_inferior', 'bucal', 'lingual'], xray: 0.35, view: { dir: [1, 0.3, 0.3], dist: 1.5 }, rows: [
    ["Número (FDI)", "36 (esquerdo) e 46 (direito)."],
    ["Coroa", "Cinco cúspides: três vestibulares (mesiovestibular, distovestibular e distal) e duas linguais."],
    ["Raiz", "Duas, mesial e distal, bem separadas; a mesial costuma ter dois canais."],
    ["Função", "Principal dente da trituração na mandíbula; na oclusão normal (classe I), seu sulco vestibular recebe a cúspide mesiovestibular do 1º molar superior."],
    ["Erupção", "Por volta dos 6 anos, muitas vezes o primeiro permanente da boca."],
    ["Inervação", "Nervo alveolar inferior (V3); gengiva vestibular: nervo bucal; gengiva lingual: nervo lingual."],
    ["Na clínica", "É o dente permanente mais afetado por cárie e um dos mais perdidos. Anestesia: bloqueio do alveolar inferior, que pega também o lingual; o bucal recebe injeção à parte."] ] },
  { id: 'dente_m2_inf', cat: 'dentes', name: '2º molar inferior', alt: '37 e 47 · molar dos 12 anos', keys: ['d_m2_inf'], nerves: ['v3', 'alveolar_inferior', 'bucal', 'lingual'], xray: 0.35, view: { dir: [1, 0.3, 0.2], dist: 1.5 }, rows: [
    ["Número (FDI)", "37 (esquerdo) e 47 (direito)."],
    ["Coroa", "Quatro cúspides, duas vestibulares e duas linguais, com sulcos em cruz."],
    ["Raiz", "Duas, mesial e distal, mais próximas que as do 1º molar e às vezes fundidas."],
    ["Função", "Tritura os alimentos."],
    ["Erupção", "Entre 11 e 13 anos."],
    ["Inervação", "Nervo alveolar inferior (V3); gengivas: bucal e lingual."],
    ["Na clínica", "Os ápices ficam abaixo da linha milo-hióidea: infecções podem descer para o espaço submandibular. O 3º molar incluso logo atrás pode causar cárie na sua face distal."] ] },


  // ---------------- Sistema respiratório ----------------
  { id: 'cav_nasal', cat: 'resp', name: 'Cavidade nasal', keys: ['cav_nasal'], view: { dir: [0.9, 0.1, 0.6], dist: 2.6 }, rows: [
    ["O que é", "Espaço dividido pelo septo nasal, das narinas às coanas; as conchas nasais aumentam a superfície da mucosa."],
    ["Função", "Filtra, aquece e umedece o ar inspirado; abriga o epitélio olfatório no teto e recebe a drenagem dos seios paranasais e do ducto nasolacrimal."],
    ["Na odontologia", "O soalho da cavidade nasal é o palato duro; ápices de incisivos e caninos superiores ficam perto dele. Bloqueio do nasopalatino: o nervo atravessa o septo até o forame incisivo."] ] },
  { id: 'faringe', cat: 'resp', name: 'Faringe', alt: 'Naso, oro e laringofaringe', keys: ['faringe'], view: { dir: [1, 0.05, 0.2], dist: 3 }, rows: [
    ["O que é", "Tubo muscular da base do crânio até a 6ª vértebra cervical, atrás das cavidades nasal e oral e da laringe; tem três partes: nasofaringe, orofaringe e laringofaringe."],
    ["Função", "Caminho comum do ar e do alimento. Na deglutição, o palato mole fecha a nasofaringe e a epiglote protege a laringe."],
    ["Na odontologia", "As tonsilas palatinas ficam na orofaringe, entre os arcos palatoglosso e palatofaríngeo. Infecções dentárias podem chegar ao espaço parafaríngeo, ao lado dela, e ameaçar a via aérea."] ] },
  { id: 'laringe_r', cat: 'resp', name: 'Laringe', alt: 'Cartilagens tireóidea e cricóidea', keys: ['laringe_r'], view: { dir: [0.8, 0.05, 1], dist: 2.4 }, rows: [
    ["O que é", "Órgão de cartilagens (tireóidea, cricóidea, aritenóideas e epiglote) entre a faringe e a traqueia, na altura de C3 a C6. O modelo mostra a tireóidea e a cricóidea."],
    ["Função", "Protege a via aérea ao engolir e produz a voz com as pregas vocais, que vibram com a passagem do ar."],
    ["Na clínica", "A proeminência laríngea (pomo de Adão) é a cartilagem tireóidea. Na obstrução da via aérea, a cricotireoidostomia é feita na membrana entre a tireóidea e a cricóidea."],
    ["Na odontologia", "Objetos que caem na boca durante o atendimento podem ser aspirados para a laringe e a traqueia: use isolamento absoluto ou gaze de proteção."] ] },
  { id: 'traqueia', cat: 'resp', name: 'Traqueia', keys: ['traqueia'], view: { dir: [0.5, 0.05, 1], dist: 3.2 }, rows: [
    ["O que é", "Tubo de 10 a 12 cm, da cartilagem cricóidea (C6) até a carina (T4–T5), sustentado por 16 a 20 anéis de cartilagem em forma de C, abertos para trás."],
    ["Função", "Conduz o ar até os brônquios; seu epitélio com cílios e muco leva partículas para cima (escada mucociliar)."],
    ["Na clínica", "A traqueostomia é feita abaixo da cricóidea. A carina é muito sensível e provoca tosse forte quando tocada."] ] },
  { id: 'bronquios', cat: 'resp', name: 'Brônquios', alt: 'Principais e lobares', keys: ['bronquios'], view: { dir: [0.4, 0.1, 1], dist: 3.4 }, rows: [
    ["O que é", "A traqueia se divide na carina em brônquios principais direito e esquerdo, que se ramificam em lobares (3 à direita, 2 à esquerda) e segmentares."],
    ["Diferença", "O brônquio principal direito é mais curto, largo e vertical que o esquerdo."],
    ["Na clínica e na odontologia", "Por isso corpos estranhos aspirados (dentes, coroas, limas endodônticas) costumam ir para o pulmão direito. Se um objeto some na boca e o paciente tosse, a radiografia de tórax é obrigatória."] ] },
  { id: 'pulmao_dir', cat: 'resp', name: 'Pulmão direito', alt: '3 lobos', keys: ['lobo_sup_dir', 'lobo_med_dir', 'lobo_inf_dir'], view: { dir: [-1, 0.1, 0.5], dist: 5 }, motion: { organ: 'breath' }, rows: [
    ["O que é", "Órgão das trocas gasosas, com três lobos (superior, médio e inferior) separados pelas fissuras oblíqua e horizontal; é mais largo e curto que o esquerdo, por causa do fígado."],
    ["Função", "Nos alvéolos, o oxigênio passa para o sangue e o gás carbônico sai. É envolvido pela pleura, que permite o deslizamento na respiração."],
    ["Na clínica", "A ausculta é feita na parede do tórax sobre cada lobo. É o pulmão mais afetado por aspiração."] ] },
  { id: 'pulmao_esq', cat: 'resp', name: 'Pulmão esquerdo', alt: '2 lobos', keys: ['lobo_sup_esq', 'lobo_inf_esq'], view: { dir: [1, 0.1, 0.5], dist: 5 }, motion: { organ: 'breath' }, rows: [
    ["O que é", "Dois lobos (superior e inferior) separados pela fissura oblíqua; a incisura cardíaca e a língula abrigam o coração."],
    ["Função", "Trocas gasosas, como o direito; é um pouco menor."],
    ["Na odontologia", "Pacientes com doença pulmonar crônica (DPOC, asma) toleram mal a posição muito deitada e o uso de dique de borracha; atenção a broncoespasmo e ao uso de anestésicos com sulfito em asmáticos."] ] },
  { id: 'diafragma', cat: 'resp', name: 'Diafragma', keys: ['diafragma'], view: { dir: [0.6, 0.3, 1], dist: 6 }, motion: { organ: 'breath' }, rows: [
    ["O que é", "Músculo em cúpula que separa o tórax do abdome; prende-se no processo xifoide, nas costelas inferiores e nas vértebras lombares (pilares)."],
    ["Função", "Principal músculo da inspiração: ao contrair, abaixa a cúpula e aumenta o volume do tórax. É atravessado pela veia cava inferior, pelo esôfago e pela aorta."],
    ["Inervação", "Nervo frênico (C3, C4 e C5): \"C3, 4 e 5 mantêm o diafragma vivo\"."],
    ["Na clínica", "Irritação do diafragma pode doer no ombro, pelo mesmo segmento nervoso. Soluço é a contração involuntária dele."] ] },

  // ---------------- Sistema cardiovascular ----------------
  { id: 'coracao', cat: 'cardio', name: 'Coração', alt: 'Visão geral', keys: ['atrio_dir', 'atrio_esq', 'ventr_dir', 'ventr_esq'], view: { dir: [0.3, 0.1, 1], dist: 3.4 }, motion: { organ: 'beat' }, rows: [
    ["O que é", "Bomba muscular com quatro câmaras, no mediastino, atrás do esterno e com dois terços à esquerda da linha média; o ápice fica no 5º espaço intercostal esquerdo."],
    ["Circulação", "Lado direito: recebe sangue venoso do corpo (cavas) e manda para os pulmões (tronco pulmonar). Lado esquerdo: recebe sangue oxigenado dos pulmões (veias pulmonares) e manda para o corpo (aorta)."],
    ["Valvas", "Tricúspide e mitral entre átrios e ventrículos; pulmonar e aórtica na saída dos ventrículos."],
    ["Na odontologia", "Pacientes com prótese valvar ou endocardite prévia precisam de profilaxia antibiótica em procedimentos com sangramento gengival. Em cardiopatas, limite a adrenalina do anestésico e controle a dor e a ansiedade."] ] },
  { id: 'atrio_dir', cat: 'cardio', name: 'Átrio direito', keys: ['atrio_dir'], view: { dir: [-0.6, 0.1, 1], dist: 2.2 }, motion: { organ: 'beat' }, rows: [
    ["O que é", "Câmara que recebe o sangue venoso das veias cavas superior e inferior e do seio coronário."],
    ["Função", "Passa o sangue ao ventrículo direito pela valva tricúspide. Na sua parede fica o nó sinoatrial, o marca-passo natural do coração."],
    ["Na clínica", "O forame oval (aberto no feto) fica no septo entre os átrios e pode permanecer pérvio no adulto."] ] },
  { id: 'atrio_esq', cat: 'cardio', name: 'Átrio esquerdo', keys: ['atrio_esq'], view: { dir: [0.3, 0.2, -1], dist: 2.4 }, motion: { organ: 'beat' }, rows: [
    ["O que é", "Câmara mais posterior do coração; recebe as quatro veias pulmonares com sangue oxigenado."],
    ["Função", "Passa o sangue ao ventrículo esquerdo pela valva mitral."],
    ["Na clínica", "Fica logo à frente do esôfago (por isso o ecocardiograma transesofágico o vê tão bem). Na fibrilação atrial, coágulos se formam no seu apêndice: muitos desses pacientes usam anticoagulantes, importante antes de extrações."] ] },
  { id: 'ventr_dir', cat: 'cardio', name: 'Ventrículo direito', keys: ['ventr_dir'], view: { dir: [0.2, 0.1, 1], dist: 2.4 }, motion: { organ: 'beat' }, rows: [
    ["O que é", "Forma a maior parte da face anterior do coração; parede mais fina que a do esquerdo, com músculos papilares e cordas tendíneas presos à tricúspide."],
    ["Função", "Bombeia o sangue venoso para os pulmões pelo tronco pulmonar, com pressão baixa."],
    ["Na clínica", "Sobrecarrega em doenças pulmonares crônicas (cor pulmonale)."] ] },
  { id: 'ventr_esq', cat: 'cardio', name: 'Ventrículo esquerdo', keys: ['ventr_esq'], view: { dir: [0.9, 0.1, 0.5], dist: 2.4 }, motion: { organ: 'beat' }, rows: [
    ["O que é", "A câmara de parede mais grossa (cerca de três vezes a do direito); forma o ápice do coração."],
    ["Função", "Bombeia o sangue oxigenado para todo o corpo pela aorta, com alta pressão; a valva mitral impede o refluxo para o átrio."],
    ["Na clínica", "O infarto atinge principalmente ele. A dor do infarto pode irradiar para a mandíbula e os dentes inferiores do lado esquerdo e ser confundida com dor de dente."] ] },
  { id: 'valva_aortica', cat: 'cardio', name: 'Valva aórtica', keys: ['valva_aortica'], view: { dir: [0.3, 0.6, 1], dist: 1.6 }, rows: [
    ["O que é", "Três válvulas semilunares (direita, esquerda e não coronariana) na saída do ventrículo esquerdo; atrás de duas delas nascem as artérias coronárias."],
    ["Função", "Abre na sístole e fecha na diástole, impedindo o sangue da aorta de voltar ao ventrículo."],
    ["Na odontologia", "Próteses valvares e endocardite prévia indicam profilaxia antibiótica em procedimentos odontológicos invasivos: bactérias da boca podem se fixar na valva (endocardite infecciosa)."] ] },
  { id: 'coronarias', cat: 'cardio', name: 'Artérias coronárias', keys: ['coronarias'], view: { dir: [0.3, 0.1, 1], dist: 2.4 }, rows: [
    ["O que é", "Primeiros ramos da aorta: a coronária esquerda (descendente anterior e circunflexa) e a direita, que correm nos sulcos do coração. O seio coronário recolhe o sangue venoso."],
    ["Função", "Irrigam o próprio músculo cardíaco (miocárdio)."],
    ["Na clínica", "A obstrução causa angina e infarto. Na odontologia, pacientes com angina instável ou infarto recente (menos de 6 meses) só devem fazer atendimento de urgência; tenha nitroglicerina e oxigênio no consultório."] ] },
  { id: 'aorta', cat: 'cardio', name: 'Aorta', alt: 'Ascendente, arco e descendente', keys: ['aorta_asc', 'aorta_desc', 'tronco_braq'], view: { dir: [0.9, 0.1, 0.5], dist: 6 }, rows: [
    ["Trajeto", "Sai do ventrículo esquerdo (ascendente), forma o arco atrás do manúbrio e desce à esquerda da coluna (torácica e, depois do diafragma, abdominal) até se dividir nas ilíacas em L4."],
    ["Ramos do arco", "Tronco braquiocefálico (que dá a subclávia e a carótida comum direitas), carótida comum esquerda e subclávia esquerda."],
    ["Na odontologia", "As carótidas que irrigam a face (veja a aba Artérias) nascem daqui. A pressão arterial deve ser medida antes do atendimento: acima de 180/110 mmHg, adie procedimentos eletivos."] ] },
  { id: 'tronco_pulm', cat: 'cardio', name: 'Tronco pulmonar', alt: 'E artérias pulmonares', keys: ['tronco_pulm'], view: { dir: [0.2, 0.3, 1], dist: 2.6 }, rows: [
    ["O que é", "Sai do ventrículo direito e se divide em artérias pulmonares direita e esquerda, abaixo do arco da aorta."],
    ["Função", "Leva sangue pobre em oxigênio aos pulmões: são as únicas artérias com sangue venoso depois do nascimento (por isso em azul)."],
    ["Na clínica", "A embolia pulmonar (coágulo que vem das veias das pernas) obstrui essas artérias."] ] },
  { id: 'veias_pulm', cat: 'cardio', name: 'Veias pulmonares', keys: ['veias_pulm'], view: { dir: [0.2, 0.2, -1], dist: 2.6 }, rows: [
    ["O que é", "Quatro veias (duas de cada pulmão) que chegam ao átrio esquerdo."],
    ["Função", "Trazem o sangue oxigenado dos pulmões: são as únicas veias com sangue arterial no adulto (por isso em vermelho)."],
    ["Na clínica", "Focos elétricos em volta delas iniciam muitas fibrilações atriais; a ablação isola essas veias."] ] },
  { id: 'cavas', cat: 'cardio', name: 'Veias cavas', alt: 'Superior e inferior', keys: ['cava_sup', 'cava_inf'], view: { dir: [-0.9, 0.1, 0.5], dist: 6 }, rows: [
    ["O que é", "A cava superior se forma pela união das veias braquiocefálicas e traz o sangue da cabeça, do pescoço e dos braços; a inferior traz o do abdome e das pernas. Ambas chegam ao átrio direito."],
    ["Na odontologia", "O sangue venoso da face desce pelas jugulares até a cava superior. Infecções da face podem seguir as veias até o seio cavernoso (trombose), por isso a região entre o nariz e o lábio superior é chamada de triângulo perigoso."] ] },

  // ---------------- Sistema nervoso ----------------
  { id: 'encefalo', cat: 'nervoso', name: 'Encéfalo', alt: 'Visão geral', keys: ['lobo_frontal', 'lobo_parietal', 'lobo_temporal', 'lobo_occipital'], xray: 0.15, view: { dir: [0.9, 0.3, 0.6], dist: 3.6, target: [0, 0.55, -0.1] }, rows: [
    ["O que é", "Parte do sistema nervoso central dentro do crânio: cérebro (dois hemisférios com lobos frontal, parietal, temporal, occipital e a ínsula), diencéfalo, tronco encefálico e cerebelo."],
    ["Organização", "O córtex (substância cinzenta) fica na superfície dos giros; por dentro, a substância branca liga as áreas entre si e com a medula. No modelo, os lobos têm a cor real do córtex; o nome de cada um aparece ao tocar."],
    ["Na odontologia", "As sensações dos dentes chegam ao córtex somatossensorial (giro pós-central), onde a boca e a face ocupam uma área enorme: por isso a boca é tão sensível."] ] },
  { id: 'lobo_frontal', cat: 'nervoso', name: 'Lobo frontal', keys: ['lobo_frontal'], xray: 0.15, view: { dir: [0.6, 0.3, 1], dist: 2.6 }, rows: [
    ["Posição", "À frente do sulco central, sobre as órbitas."],
    ["Funções", "Movimento voluntário (giro pré-central, motor primário), planejamento, decisão, comportamento, personalidade e fala (área de Broca, no hemisfério dominante)."],
    ["Na odontologia", "O controle voluntário da mastigação e dos movimentos da língua começa no giro pré-central, numa área grande para a boca."] ] },
  { id: 'lobo_parietal', cat: 'nervoso', name: 'Lobo parietal', keys: ['lobo_parietal'], xray: 0.15, view: { dir: [0.5, 1, 0.2], dist: 2.6 }, rows: [
    ["Posição", "Atrás do sulco central, sob o osso parietal."],
    ["Funções", "Sensibilidade do corpo (giro pós-central): tato, dor, temperatura e posição; integra as sensações e a noção de espaço."],
    ["Na odontologia", "A dor de dente e o tato da boca são percebidos aqui, depois de passar pelo trigêmeo e pelo tálamo."] ] },
  { id: 'lobo_temporal', cat: 'nervoso', name: 'Lobo temporal', keys: ['lobo_temporal'], xray: 0.15, view: { dir: [1, 0.05, 0.2], dist: 2.6 }, rows: [
    ["Posição", "Abaixo do sulco lateral, na fossa média do crânio, ao lado da ATM."],
    ["Funções", "Audição, compreensão da linguagem (área de Wernicke), memória (hipocampo, na face medial) e emoções."],
    ["Na clínica", "Só uma lâmina fina de osso separa a fossa mandibular da ATM da fossa média do crânio, onde fica este lobo."] ] },
  { id: 'lobo_occipital', cat: 'nervoso', name: 'Lobo occipital', keys: ['lobo_occipital'], xray: 0.15, view: { dir: [0.3, 0.2, -1], dist: 2.6 }, rows: [
    ["Posição", "Na parte de trás do cérebro, sobre o tentório do cerebelo."],
    ["Funções", "Visão: o córtex visual primário fica em volta do sulco calcarino, na face medial."],
    ["Na clínica", "Lesões causam perda de parte do campo visual."] ] },
  { id: 'insula', cat: 'nervoso', name: 'Ínsula', keys: ['insula'], xray: 0.1, view: { dir: [1, 0.1, 0.3], dist: 2.2 }, rows: [
    ["Posição", "Escondida no fundo do sulco lateral, coberta pelos lobos frontal, parietal e temporal."],
    ["Funções", "Paladar (córtex gustativo), sensações viscerais, dor e emoções ligadas ao corpo."],
    ["Na odontologia", "O paladar dos dois terços anteriores da língua chega pela corda do tímpano (VII) e o do terço posterior pelo glossofaríngeo (IX); tudo é percebido na ínsula."] ] },
  { id: 'corpo_caloso', cat: 'nervoso', name: 'Corpo caloso', keys: ['corpo_caloso'], xray: 0.1, view: { dir: [1, 0.3, 0.2], dist: 2.4 }, rows: [
    ["O que é", "Maior feixe de substância branca do encéfalo, em arco no fundo da fissura longitudinal."],
    ["Função", "Liga os dois hemisférios cerebrais, permitindo que trabalhem juntos."] ] },
  { id: 'diencefalo', cat: 'nervoso', name: 'Diencéfalo', alt: 'Tálamo e hipotálamo', keys: ['diencefalo'], xray: 0.1, view: { dir: [1, 0.2, 0.3], dist: 2.2 }, rows: [
    ["O que é", "Centro do encéfalo, entre os hemisférios e o mesencéfalo: tálamo, hipotálamo, epitálamo e subtálamo."],
    ["Funções", "O tálamo retransmite quase todas as sensações ao córtex (inclusive a dor dos dentes). O hipotálamo controla temperatura, fome, sede, sono e hormônios (pela hipófise)."] ] },
  { id: 'cerebelo', cat: 'nervoso', name: 'Cerebelo', keys: ['cerebelo'], xray: 0.15, view: { dir: [0.6, 0.1, -1], dist: 2.4 }, rows: [
    ["Posição", "Na fossa posterior do crânio, atrás do tronco encefálico, abaixo do lobo occipital."],
    ["Funções", "Coordenação, equilíbrio, tônus e precisão dos movimentos, inclusive os rápidos e finos da fala e da mastigação."],
    ["Na clínica", "Lesões causam desequilíbrio e tremor ao tentar alcançar algo (ataxia). O álcool afeta o cerebelo."] ] },
  { id: 'tronco_encef', cat: 'nervoso', name: 'Tronco encefálico', alt: 'Mesencéfalo, ponte e bulbo', keys: ['tronco_encef'], xray: 0.12, view: { dir: [1, 0.05, 0.4], dist: 2.4 }, rows: [
    ["O que é", "Liga o cérebro à medula: mesencéfalo, ponte e bulbo (medula oblonga)."],
    ["Funções", "Contém centros vitais da respiração e do ritmo cardíaco, os núcleos da maioria dos nervos cranianos e as vias entre cérebro e medula."],
    ["Na odontologia", "O trigêmeo (V) entra na ponte; os núcleos do facial (VII), do glossofaríngeo (IX), do vago (X) e do hipoglosso (XII) estão aqui. A descompressão microvascular trata a neuralgia do trigêmeo afastando uma artéria que comprime a raiz do nervo junto à ponte."] ] },
  { id: 'medula', cat: 'nervoso', name: 'Medula espinal', keys: ['medula'], xray: 0.2, view: { dir: [1, 0.05, 0.3], dist: 9, target: [0, -3.5, -0.6] }, rows: [
    ["O que é", "Continuação do bulbo dentro do canal vertebral, do forame magno até L1–L2; abaixo dela os nervos formam a cauda equina."],
    ["Organização", "Substância cinzenta em H por dentro (cornos anterior motor e posterior sensitivo) e substância branca por fora, com os tratos que sobem e descem. Dela saem 31 pares de nervos espinais."],
    ["Na clínica", "A punção lombar é feita abaixo do fim da medula (L3–L4 ou L4–L5) para não atingi-la."] ] },
  { id: 'nervo_vago', cat: 'nervoso', name: 'Nervo vago (X)', keys: ['nervo_vago'], xray: 0.2, view: { dir: [1, 0.05, 0.6], dist: 7, target: [0, -2, 0] }, rows: [
    ["Trajeto", "Sai do bulbo pelo forame jugular e desce no pescoço junto à carótida e à jugular interna, até o tórax e o abdome."],
    ["Funções", "Principal nervo parassimpático: diminui a frequência cardíaca, controla a laringe e a faringe (voz e deglutição) e o trato digestivo."],
    ["Na odontologia", "A síncope vasovagal (desmaio) na cadeira do dentista é uma resposta exagerada do vago ao medo ou à dor: o pulso cai e a pressão também. Deite o paciente com as pernas elevadas."] ] },
  { id: 'nervo_optico', cat: 'nervoso', name: 'Nervo óptico (II)', alt: 'Quiasma e tratos ópticos', keys: ['nervo_optico'], xray: 0.15, view: { dir: [0.3, 0.6, 1], dist: 2.2 }, rows: [
    ["Trajeto", "Sai do olho, atravessa o canal óptico e forma o quiasma óptico acima da hipófise; continua como trato óptico até o tálamo e o córtex visual."],
    ["Função", "Visão. No quiasma, as fibras da metade nasal de cada retina cruzam para o outro lado."],
    ["Na clínica", "Tumores da hipófise comprimem o quiasma e tiram a visão lateral dos dois olhos."] ] },
  { id: 'plexo_braq', cat: 'nervoso', name: 'Plexo braquial', keys: ['plexo_braq'], xray: 0.2, view: { dir: [0.5, 0.1, 1], dist: 4, target: [0.6, -1.3, -0.1] }, rows: [
    ["O que é", "Rede de nervos formada pelos ramos anteriores de C5 a T1, entre os músculos escalenos e sob a clavícula, até a axila."],
    ["Função", "Inerva todo o membro superior (nervos mediano, ulnar, radial, musculocutâneo e axilar)."],
    ["Na odontologia", "Postura ruim do dentista (pescoço e ombros) pode comprimir o plexo e causar formigamento nas mãos; a ergonomia previne."] ] },
  { id: 'intercostais', cat: 'nervoso', name: 'Nervos intercostais', keys: ['intercostais'], xray: 0.3, view: { dir: [1, 0.1, 0.6], dist: 6, target: [0, -3.5, 0] }, rows: [
    ["O que é", "Ramos anteriores de T1 a T11, que correm sob cada costela, no sulco costal, junto com a artéria e a veia intercostais."],
    ["Função", "Inervam os músculos intercostais (respiração) e a pele do tórax e do abdome (dermátomos)."],
    ["Na clínica", "O herpes-zóster segue um dermátomo intercostal, numa faixa de um lado só; no rosto, o mesmo vírus pode atingir um ramo do trigêmeo."] ] },
  { id: 'simpatico', cat: 'nervoso', name: 'Tronco simpático', keys: ['simpatico'], xray: 0.25, view: { dir: [1, 0.05, 0.4], dist: 7, target: [0, -2.5, -0.3] }, rows: [
    ["O que é", "Cadeia de gânglios de cada lado da coluna, da base do crânio ao cóccix; o gânglio cervical superior envia fibras à cabeça junto com as artérias."],
    ["Função", "Parte simpática do sistema nervoso autônomo: luta ou fuga (aumenta a frequência cardíaca, dilata a pupila, contrai os vasos)."],
    ["Na odontologia", "A adrenalina do anestésico age nos mesmos receptores do sistema simpático: diminui o sangramento e prolonga a anestesia, mas pode acelerar o coração. Saliva grossa e boca seca no estresse também vêm do simpático."] ] },

  // ---------------- Sistema reprodutor ----------------
  // O modelo 3D do Z-Anatomy é masculino; o sistema feminino aparece com fotos reais e texto, ancorado na pelve.
  { id: 'pelve', cat: 'repro', name: 'Pelve', alt: 'Ossos do quadril, sacro e cóccix', keys: ['pelve'], view: { dir: [0.5, 0.2, 1], dist: 5 }, rows: [
    ["O que é", "Anel ósseo formado pelos dois ossos do quadril (ílio, ísquio e púbis), pelo sacro e pelo cóccix; abriga a bexiga, o reto e os órgãos reprodutores."],
    ["Diferenças", "A pelve feminina é mais larga e rasa, com abertura superior oval e ângulo subpúbico maior, adaptada ao parto; a masculina é mais estreita e alta. O modelo é masculino."] ] },
  { id: 'testiculo', cat: 'repro', name: 'Testículos', keys: ['testiculo'], view: { dir: [0.4, 0, 1], dist: 2.2 }, rows: [
    ["O que é", "Gônadas masculinas, dentro do escroto, fora da cavidade abdominal (temperatura cerca de 2 °C menor)."],
    ["Função", "Produzem os espermatozoides (túbulos seminíferos) e a testosterona (células de Leydig)."],
    ["Na clínica", "Descem do abdome no feto; quando não descem (criptorquidia), aumenta o risco de infertilidade e câncer."] ] },
  { id: 'epididimo', cat: 'repro', name: 'Epidídimo', keys: ['epididimo'], view: { dir: [1, 0, 0.3], dist: 1.8 }, rows: [
    ["O que é", "Ducto muito enovelado (cerca de 6 m) colado à face posterior do testículo, com cabeça, corpo e cauda."],
    ["Função", "Armazena os espermatozoides e completa sua maturação."] ] },
  { id: 'ducto_def', cat: 'repro', name: 'Ducto deferente', keys: ['ducto_def'], view: { dir: [1, 0.1, 0.5], dist: 3 }, rows: [
    ["Trajeto", "Sobe do epidídimo no funículo espermático, passa pelo canal inguinal, cruza a pelve por trás da bexiga e se une à vesícula seminal formando o ducto ejaculatório."],
    ["Função", "Transporta os espermatozoides por contrações da sua parede muscular."],
    ["Na clínica", "A vasectomia secciona os ductos deferentes no escroto."] ] },
  { id: 'gl_seminal', cat: 'repro', name: 'Glândulas seminais', alt: 'Vesículas seminais', keys: ['gl_seminal'], view: { dir: [0.3, 0.2, -1], dist: 2 }, rows: [
    ["Posição", "Atrás da bexiga, acima da próstata."],
    ["Função", "Produzem cerca de 70% do líquido seminal, rico em frutose, que nutre os espermatozoides."] ] },
  { id: 'prostata', cat: 'repro', name: 'Próstata', keys: ['prostata'], view: { dir: [0.8, 0.1, 0.6], dist: 1.8 }, rows: [
    ["Posição", "Abaixo da bexiga, envolvendo a primeira parte da uretra; o reto fica logo atrás (por isso o toque retal)."],
    ["Função", "Produz parte do líquido seminal (com o PSA)."],
    ["Na clínica", "O crescimento benigno com a idade aperta a uretra e dificulta urinar. O câncer de próstata é um dos mais comuns nos homens."] ] },
  { id: 'uretra', cat: 'repro', name: 'Uretra', keys: ['uretra'], view: { dir: [1, 0.1, 0.4], dist: 2.2 }, rows: [
    ["O que é", "Canal que leva a urina da bexiga para fora; no homem (cerca de 20 cm) também conduz o sêmen e tem partes prostática, membranosa e esponjosa."],
    ["Diferença", "A uretra feminina tem cerca de 4 cm, o que facilita infecções urinárias."] ] },
  { id: 'penis', cat: 'repro', name: 'Pênis', keys: ['penis'], view: { dir: [0.6, 0, 1], dist: 2.2 }, rows: [
    ["O que é", "Formado por dois corpos cavernosos e um corpo esponjoso (que contém a uretra e termina na glande)."],
    ["Função", "Ereção pelo enchimento de sangue dos corpos cavernosos (parassimpático) e ejaculação (simpático)."] ] },
  { id: 'bexiga', cat: 'repro', name: 'Bexiga urinária', alt: 'Referência na pelve', keys: ['bexiga'], view: { dir: [0.5, 0.2, 1], dist: 2.4 }, rows: [
    ["O que é", "Reservatório muscular da urina, atrás do púbis; recebe os ureteres e se esvazia pela uretra. Faz parte do sistema urinário e serve de referência para os órgãos reprodutores."],
    ["Relações", "No homem fica à frente do reto, com a próstata abaixo; na mulher fica à frente do útero e da vagina."] ] },
  { id: 'utero', cat: 'repro', name: 'Útero', alt: 'Sistema feminino · fotos reais', keys: ['pelve'], view: { dir: [0.5, 0.2, 1], dist: 4 }, rows: [
    ["O modelo", "O corpo do Z-Anatomy é masculino, então o útero não aparece no 3D; a pelve fica destacada como referência e as fotos reais mostram o órgão."],
    ["O que é", "Órgão muscular oco, em forma de pera invertida, entre a bexiga e o reto; tem fundo, corpo e colo, que se abre na vagina."],
    ["Função", "Recebe o embrião, que se implanta no endométrio, e abriga a gestação; o miométrio contrai no parto. O endométrio descama na menstruação."],
    ["Na odontologia", "Na gestação, a gengivite é comum (hormônios). O 2º trimestre é o melhor período para tratamento eletivo; radiografias com avental de chumbo são seguras quando necessárias e a lidocaína com adrenalina pode ser usada."] ] },
  { id: 'ovarios', cat: 'repro', name: 'Ovários e tubas uterinas', alt: 'Sistema feminino · fotos reais', keys: ['pelve'], view: { dir: [0.5, 0.2, 1], dist: 4 }, rows: [
    ["O modelo", "Não aparecem no 3D, que é masculino; veja as fotos reais."],
    ["Ovários", "Gônadas femininas, de cada lado do útero: produzem os óvulos e os hormônios estrógeno e progesterona."],
    ["Tubas uterinas", "Ligam a região dos ovários ao útero; a fecundação costuma acontecer na sua parte mais larga (ampola)."],
    ["Na clínica", "A gravidez fora do útero (ectópica) costuma ocorrer na tuba e é uma emergência."] ] },
  { id: 'vagina', cat: 'repro', name: 'Vagina', alt: 'Sistema feminino · fotos reais', keys: ['pelve'], view: { dir: [0.5, 0.2, 1], dist: 4 }, rows: [
    ["O modelo", "Não aparece no 3D, que é masculino; veja as fotos reais."],
    ["O que é", "Canal fibromuscular de 7 a 9 cm, do colo do útero ao vestíbulo, entre a bexiga e a uretra (à frente) e o reto (atrás)."],
    ["Função", "Recebe o pênis na relação sexual, dá passagem ao fluxo menstrual e é o canal do parto."] ] },
  // Pescoço: o modelo 3D não traz estes músculos; são feixes esquemáticos sobre os marcos ósseos (mastoide, esterno, clavícula, vértebras).
  { id: 'platisma', cat: 'pescoco', name: 'Platisma', alt: 'Lâmina fina logo sob a pele do pescoço', keys: ['platisma'],
    view: { dir: [0.45, -0.1, 1], dist: 4.2, target: [0.1, -1.1, 0.25] }, rows: [
    ["Origem", "Fáscia que recobre os músculos peitoral maior e deltoide, na parte superior do tórax."],
    ["Inserção", "Borda inferior da mandíbula e pele da parte inferior da face, misturando-se aos músculos da boca (orbicular da boca e depressor do ângulo da boca)."],
    ["Ação", "Tensiona a pele do pescoço, ajuda a abaixar a mandíbula e puxa o ângulo da boca para baixo, como na expressão de tensão ou espanto."],
    ["Inervação", "Ramo cervical do nervo facial (VII)."],
    ["Na clínica", "É o plano mais superficial do pescoço, logo abaixo da pele: nas incisões e suturas da região ele é um ponto de referência. Na paralisia facial, o lado afetado perde a tensão do platisma."] ] },
  { id: 'esternocleido', cat: 'pescoco', name: 'Esternocleidomastóideo', alt: 'Do esterno e da clavícula ao processo mastoide', keys: ['esternocleido'],
    view: { dir: [1, -0.1, 0.55], dist: 4.4, target: [0.25, -1.0, 0.05] }, rows: [
    ["Origem", "Cabeça esternal: face anterior do manúbrio do esterno. Cabeça clavicular: terço medial da clavícula."],
    ["Inserção", "Processo mastoide do temporal e metade lateral da linha nucal superior do occipital."],
    ["Ação", "De um lado: inclina a cabeça para o mesmo lado e gira o rosto para o lado oposto. Dos dois lados: flexiona o pescoço, levando a cabeça para a frente. Com a cabeça fixa, ajuda a elevar o esterno na inspiração forçada."],
    ["Inervação", "Nervo acessório (XI, raiz espinal); a sensibilidade de posição vem de ramos do plexo cervical (C2 e C3)."],
    ["Na clínica", "É o principal ponto de referência do pescoço: divide-o em trígono anterior e trígono posterior, e a carótida comum e a jugular interna correm profundamente a ele. No torcicolo congênito o músculo é encurtado e a cabeça fica inclinada."] ] },
  { id: 'trapezio', cat: 'pescoco', name: 'Trapézio', alt: 'Do occipital e da coluna ao ombro', keys: ['trapezio'],
    view: { dir: [0.5, 0, -1], dist: 4.8, target: [0.15, -1.0, -0.6] }, rows: [
    ["Origem", "Osso occipital (linha nucal superior e protuberância occipital externa), ligamento nucal e processos espinhosos de C7 a T12."],
    ["Inserção", "Terço lateral da clavícula, acrômio e espinha da escápula."],
    ["Ação", "Fibras superiores: elevam a escápula (dar de ombros) e inclinam e estendem o pescoço. Fibras médias: aproximam as escápulas. Fibras inferiores: abaixam a escápula."],
    ["Inervação", "Nervo acessório (XI), motor; ramos de C3 e C4 levam a sensibilidade de posição."],
    ["Na clínica", "A lesão do nervo acessório, comum em cirurgias do pescoço, derruba o ombro e dificulta elevar o braço. A tensão das fibras superiores é causa frequente de dor cervical e cefaleia tensional, queixa comum de quem trabalha curvado, como o cirurgião-dentista."] ] },
  { id: 'escalenos', cat: 'pescoco', name: 'Escalenos', alt: 'Anterior, médio e posterior: das vértebras cervicais às primeiras costelas', keys: ['escalenos'],
    view: { dir: [0.9, -0.05, 0.6], dist: 3.6, target: [0.28, -1.25, -0.05] }, rows: [
    ["Origem", "Processos transversos das vértebras cervicais: anterior em C3 a C6, médio em C2 a C7 e posterior em C5 a C7."],
    ["Inserção", "Anterior: tubérculo do escaleno, na 1ª costela. Médio: face superior da 1ª costela. Posterior: 2ª costela."],
    ["Ação", "Elevam as duas primeiras costelas (músculos acessórios da inspiração) e, de um lado só, inclinam e giram o pescoço."],
    ["Inervação", "Ramos anteriores dos nervos cervicais (C3 a C8)."],
    ["Na clínica", "O plexo braquial e a artéria subclávia passam entre o escaleno anterior e o médio, e a veia subclávia passa à frente do anterior. Um músculo espessado ou uma costela cervical comprime esses elementos: síndrome do desfiladeiro torácico, com formigamento no braço."] ] },
  { id: 'esterno_hioideo', cat: 'pescoco', name: 'Esterno-hióideo', alt: 'Infra-hióideo: do esterno ao hioide', keys: ['esterno_hioideo'],
    view: { dir: [0.5, -0.05, 1], dist: 2.8, target: [0.05, -1.3, 0.2] }, rows: [
    ["Origem", "Face posterior do manúbrio do esterno e extremidade medial da clavícula."],
    ["Inserção", "Borda inferior do corpo do hioide."],
    ["Ação", "Abaixa o hioide depois da deglutição e o fixa para que o digástrico possa abrir a boca."],
    ["Inervação", "Alça cervical (C1 a C3)."],
    ["Na clínica", "Os infra-hióideos formam os músculos em fita do pescoço, a camada que recobre a laringe e a tireoide. Eles ancoram o hioide por baixo: sem essa âncora, os supra-hióideos não conseguem abaixar a mandíbula."] ] },
  { id: 'esternotireoideo', cat: 'pescoco', name: 'Esternotireóideo', alt: 'Infra-hióideo: do esterno à cartilagem tireóidea', keys: ['esternotireoideo'],
    view: { dir: [0.5, -0.05, 1], dist: 2.8, target: [0.07, -1.35, 0.18] }, rows: [
    ["Origem", "Face posterior do manúbrio do esterno e 1ª cartilagem costal."],
    ["Inserção", "Linha oblíqua da cartilagem tireóidea."],
    ["Ação", "Abaixa a laringe depois da deglutição e da fonação."],
    ["Inervação", "Alça cervical (C2 e C3)."],
    ["Na clínica", "Fica atrás do esterno-hióideo e à frente da glândula tireoide. Quando a tireoide aumenta (bócio), esse músculo é afastado e pode ser comprimido."] ] },
  { id: 'tireo_hioideo', cat: 'pescoco', name: 'Tireo-hióideo', alt: 'Infra-hióideo: da cartilagem tireóidea ao hioide', keys: ['tireo_hioideo'],
    view: { dir: [0.7, 0, 1], dist: 2.2, target: [0.1, -0.93, 0.15] }, rows: [
    ["Origem", "Linha oblíqua da cartilagem tireóidea."],
    ["Inserção", "Corno maior e parte lateral do corpo do hioide."],
    ["Ação", "Aproxima o hioide e a laringe: abaixa o hioide ou, com ele fixo, eleva a laringe, o que fecha a entrada das vias aéreas na deglutição."],
    ["Inervação", "Fibras de C1 que acompanham o nervo hipoglosso (XII)."],
    ["Na clínica", "É a continuação do esterno-tireóideo para cima, e o único infra-hióideo que não é inervado pela alça cervical."] ] },
  { id: 'omo_hioideo', cat: 'pescoco', name: 'Omo-hióideo', alt: 'Infra-hióideo de dois ventres: da escápula ao hioide', keys: ['omo_hioideo'],
    view: { dir: [1, -0.05, 0.6], dist: 3.6, target: [0.3, -1.2, 0.0] }, rows: [
    ["Origem", "Borda superior da escápula, perto da incisura da escápula."],
    ["Inserção", "Borda inferior do corpo do hioide. Os dois ventres se unem por um tendão intermediário, preso à clavícula por uma alça de fáscia."],
    ["Ação", "Abaixa e estabiliza o hioide; também tensiona a fáscia do pescoço e mantém aberta a veia jugular interna."],
    ["Inervação", "Alça cervical (C1 a C3)."],
    ["Na clínica", "O ventre superior ajuda a delimitar os trígonos do pescoço, e o inferior cruza o trígono posterior. É referência na cirurgia do pescoço."] ] },

  // Olhos: globo e músculos extrínsecos, desenhados na órbita (esquema); o orbicular do olho está na aba Face e o nervo óptico em Nervoso.
  { id: 'globo', cat: 'olhos', name: 'Bulbo do olho', alt: 'Globo ocular dentro da órbita', keys: ['globo', 'iris', 'pupila'], xray: 0.15,
    view: { dir: [0.5, 0.15, 1], dist: 1.9, target: [0.31, 0.11, 0.5] }, rows: [
    ["O que é", "Esfera de cerca de 24 mm de diâmetro, alojada na órbita, protegida por gordura e pelos ossos da face e do crânio. A esclera (o branco do olho) a reveste, e à frente fica a córnea transparente."],
    ["Camadas", "Túnica fibrosa (esclera e córnea), túnica vascular (corioide, corpo ciliar e íris) e túnica nervosa (retina). Por dentro, o humor aquoso, o cristalino e o corpo vítreo."],
    ["Função", "Foca a luz na retina, que a converte em sinais nervosos levados pelo nervo óptico (II) até o encéfalo."],
    ["Na clínica", "A margem da órbita fica logo acima do forame infraorbital, por onde sai o nervo infraorbital (V2), alvo de anestesia do lábio superior e da bochecha. Fraturas do assoalho da órbita podem prender o reto inferior e causar dormência nessa região."] ] },
  { id: 'reto_superior', cat: 'olhos', name: 'Reto superior', alt: 'Músculo extraocular', keys: ['reto_superior'], xray: 0.15,
    view: { dir: [0.6, 0.6, 0.8], dist: 1.7, target: [0.27, 0.13, 0.4] }, rows: [
    ["Origem", "Anel tendíneo comum (de Zinn), no ápice da órbita."],
    ["Inserção", "Esclera, na parte superior do globo, a cerca de 7,7 mm da borda da córnea."],
    ["Ação", "Eleva o olho; também o gira um pouco para dentro (aduz) e leva o polo superior para dentro (inciclotorção)."],
    ["Inervação", "Nervo oculomotor (III)."],
    ["Na clínica", "A paralisia do oculomotor deixa o olho voltado para fora e para baixo e derruba a pálpebra. O reto superior é testado pedindo ao paciente que olhe para cima e para fora."] ] },
  { id: 'reto_inferior', cat: 'olhos', name: 'Reto inferior', alt: 'Músculo extraocular', keys: ['reto_inferior'], xray: 0.15,
    view: { dir: [0.6, -0.6, 0.8], dist: 1.7, target: [0.27, 0.09, 0.4] }, rows: [
    ["Origem", "Anel tendíneo comum (de Zinn), no ápice da órbita."],
    ["Inserção", "Esclera, na parte inferior do globo, a cerca de 6,5 mm da borda da córnea."],
    ["Ação", "Abaixa o olho; também o gira um pouco para dentro (aduz) e leva o polo superior para fora (exciclotorção)."],
    ["Inervação", "Nervo oculomotor (III)."],
    ["Na clínica", "É o músculo que mais se prende em fraturas do assoalho da órbita (tipo blow-out), e o paciente perde o olhar para cima, com visão dupla. O assoalho da órbita é também o teto do seio maxilar."] ] },
  { id: 'reto_medial', cat: 'olhos', name: 'Reto medial', alt: 'Músculo extraocular', keys: ['reto_medial'], xray: 0.15,
    view: { dir: [-0.2, 0.9, 0.7], dist: 1.9, target: [0.25, 0.11, 0.4] }, rows: [
    ["Origem", "Anel tendíneo comum (de Zinn), no ápice da órbita."],
    ["Inserção", "Esclera, no lado do nariz (medial), a cerca de 5,5 mm da borda da córnea, a inserção mais próxima dela."],
    ["Ação", "Aduz o olho: o gira em direção ao nariz. Nos dois olhos juntos, é o músculo da convergência, usado para ler de perto."],
    ["Inervação", "Nervo oculomotor (III)."],
    ["Na clínica", "É o maior e mais forte dos retos e o mais operado na cirurgia de estrabismo."] ] },
  { id: 'reto_lateral', cat: 'olhos', name: 'Reto lateral', alt: 'Músculo extraocular', keys: ['reto_lateral'], xray: 0.15,
    view: { dir: [1, 0.5, 0.45], dist: 1.9, target: [0.3, 0.11, 0.4] }, rows: [
    ["Origem", "Anel tendíneo comum (de Zinn), no ápice da órbita."],
    ["Inserção", "Esclera, no lado da têmpora (lateral), a cerca de 6,9 mm da borda da córnea."],
    ["Ação", "Abduz o olho: o gira para fora, em direção à têmpora."],
    ["Inervação", "Nervo abducente (VI): o único músculo do olho que ele inerva."],
    ["Na clínica", "O abducente tem trajeto longo no crânio e é o nervo ocular mais vulnerável a aumento da pressão intracraniana. Sua paralisia deixa o olho voltado para o nariz (esotropia) e dá visão dupla horizontal."] ] },
  { id: 'obliquo_superior', cat: 'olhos', name: 'Oblíquo superior', alt: 'Músculo extraocular com polia (tróclea)', keys: ['obliquo_superior'], xray: 0.15,
    view: { dir: [0.4, 0.8, 0.8], dist: 1.7, target: [0.25, 0.15, 0.4] }, rows: [
    ["Origem", "Corpo do esfenoide, acima do canal óptico, no ápice da órbita."],
    ["Inserção", "Esclera, na parte posterior, superior e lateral do globo, depois de passar pela tróclea, uma polia de cartilagem presa ao ângulo superomedial da órbita."],
    ["Ação", "Abaixa o olho quando ele está voltado para o nariz, como ao ler ou descer escadas; também o gira para fora (abduz) e leva o polo superior para dentro (inciclotorção)."],
    ["Inervação", "Nervo troclear (IV)."],
    ["Na clínica", "A paralisia do troclear dá visão dupla vertical ao olhar para baixo, e o paciente inclina a cabeça para o lado oposto para compensar. É o nervo craniano mais fino e o único que sai pela face posterior do tronco encefálico."] ] },
  { id: 'obliquo_inferior', cat: 'olhos', name: 'Oblíquo inferior', alt: 'Músculo extraocular do assoalho da órbita', keys: ['obliquo_inferior'], xray: 0.15,
    view: { dir: [0.4, -0.8, 0.8], dist: 1.7, target: [0.27, 0.06, 0.45] }, rows: [
    ["Origem", "Face orbital da maxila, no assoalho da órbita, perto da abertura do canal nasolacrimal: o único músculo do olho que nasce na parte da frente da órbita."],
    ["Inserção", "Esclera, na parte posterior, inferior e lateral do globo, passando por baixo do reto inferior."],
    ["Ação", "Eleva o olho quando ele está voltado para o nariz; também o gira para fora (abduz) e leva o polo superior para fora (exciclotorção)."],
    ["Inervação", "Nervo oculomotor (III)."],
    ["Na clínica", "Está apoiado no assoalho da órbita, que é o teto do seio maxilar: infecções de origem dentária e tumores da maxila podem alcançar a órbita e causar dor, inchaço e limitação do olhar."] ] },
  { id: 'levantador_palpebra', cat: 'olhos', name: 'Levantador da pálpebra superior', alt: 'Abre o olho', keys: ['levantador_palpebra'], xray: 0.15,
    view: { dir: [0.5, 0.7, 0.8], dist: 1.7, target: [0.3, 0.16, 0.45] }, rows: [
    ["Origem", "Asa menor do esfenoide, acima do canal óptico, no ápice da órbita."],
    ["Inserção", "Pele e tarso (placa de tecido firme) da pálpebra superior, por uma aponeurose larga."],
    ["Ação", "Eleva a pálpebra superior e abre o olho: age contra o orbicular do olho, que o fecha."],
    ["Inervação", "Nervo oculomotor (III). Uma pequena parte de fibras lisas, o tarsal superior (de Müller), recebe fibras simpáticas."],
    ["Na clínica", "Ptose palpebral (pálpebra caída): paralisia do oculomotor, em que a queda é completa, ou síndrome de Horner, por lesão simpática, em que é leve."] ] },
];
