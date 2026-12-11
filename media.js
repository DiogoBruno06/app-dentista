// Vídeos reais, fotos reais e buscas no YouTube de cada ficha. Sem DOM: o atlas e a tela de questões usam este arquivo.
// ---------- Vídeos reais (Wikimedia Commons, licenças livres): o que cada parte faz, com o que observar ----------
// CLIPS: trechos cortados e convertidos para MP4 (assets/video). VIDEOS: ficha -> trecho + o que observar.
const CLIPS = {
  'atm-rm': { credit: 'Ressonância magnética em tempo real de uma ATM normal, corte sagital, frente à esquerda (o olho aparece no canto). Biomedizinische NMR Forschungs GmbH (Instituto Max Planck), Wikimedia Commons, CC BY-SA 3.0.', page: 'https://commons.wikimedia.org/wiki/File:Real-time_MRI_-_Temporomandibular_Joint.ogv' },
  'rm-degluticao': { credit: 'Ressonância magnética em tempo real de uma pessoa engolindo suco, corte sagital da cabeça, rosto à esquerda. Biomedizinische NMR Forschungs GmbH (Instituto Max Planck), Wikimedia Commons, CC BY-SA 3.0.', page: 'https://commons.wikimedia.org/wiki/File:Real-time_MRI_-_Swallowing_(Pineapple_Juice).ogv' },
  'rm-fala': { credit: 'Ressonância magnética em tempo real de uma pessoa falando (inglês), corte sagital da cabeça, rosto à esquerda; tem som. Biomedizinische NMR Forschungs GmbH (Instituto Max Planck), Wikimedia Commons, CC BY-SA 3.0.', page: 'https://commons.wikimedia.org/wiki/File:Real-time_MRI_-_Speaking_(English).ogv' },
  'expr-alegria': { credit: 'Expressão de alegria. Trecho de Livingstone, Vezer, McGarry, Lang e Russo (2016), vídeo 1 do artigo sobre mímica facial no Parkinson; Wikimedia Commons, CC BY 4.0.', page: 'https://commons.wikimedia.org/wiki/File:Deficits-in-the-Mimicry-of-Facial-Expressions-in-Parkinsons-Disease-Video1.ogv' },
  'expr-tristeza': { credit: 'Expressão de tristeza. Trecho de Livingstone, Vezer, McGarry, Lang e Russo (2016), vídeo 1 do artigo sobre mímica facial no Parkinson; Wikimedia Commons, CC BY 4.0.', page: 'https://commons.wikimedia.org/wiki/File:Deficits-in-the-Mimicry-of-Facial-Expressions-in-Parkinsons-Disease-Video1.ogv' },
  'expr-raiva': { credit: 'Expressão de raiva. Trecho de Livingstone, Vezer, McGarry, Lang e Russo (2016), vídeo 1 do artigo sobre mímica facial no Parkinson; Wikimedia Commons, CC BY 4.0.', page: 'https://commons.wikimedia.org/wiki/File:Deficits-in-the-Mimicry-of-Facial-Expressions-in-Parkinsons-Disease-Video1.ogv' },
  'expr-medo': { credit: 'Expressão de medo. Trecho de Livingstone, Vezer, McGarry, Lang e Russo (2016), vídeo 1 do artigo sobre mímica facial no Parkinson; Wikimedia Commons, CC BY 4.0.', page: 'https://commons.wikimedia.org/wiki/File:Deficits-in-the-Mimicry-of-Facial-Expressions-in-Parkinsons-Disease-Video1.ogv' },
  'cir-anestesia': { sensitive: true, credit: 'Anestesia infiltrativa na região dos incisivos superiores. Trecho do filme "Replantation und Stabilisierung luxierter und frakturierter Frontzähne" (1976), Dr. Klaus Friedhelm Müller; Wikimedia Commons, CC BY-SA 4.0.', page: 'https://commons.wikimedia.org/wiki/File:Replantation_und_Stabilisierung_luxierter_und_frakturierter_Frontz%C3%A4hne_-1976_Dr._Klaus_Friedhelm_M%C3%BCller,_Sinn.webm' },
  'cir-extracao': { sensitive: true, credit: 'Extração de um incisivo central superior luxado. Trecho do filme "Replantation und Stabilisierung luxierter und frakturierter Frontzähne" (1976), Dr. Klaus Friedhelm Müller; Wikimedia Commons, CC BY-SA 4.0.', page: 'https://commons.wikimedia.org/wiki/File:Replantation_und_Stabilisierung_luxierter_und_frakturierter_Frontz%C3%A4hne_-1976_Dr._Klaus_Friedhelm_M%C3%BCller,_Sinn.webm' },
  'cir-raiz': { sensitive: true, credit: 'Incisivo fora do alvéolo, preparado para o reimplante. Trecho do filme "Replantation und Stabilisierung luxierter und frakturierter Frontzähne" (1976), Dr. Klaus Friedhelm Müller; Wikimedia Commons, CC BY-SA 4.0.', page: 'https://commons.wikimedia.org/wiki/File:Replantation_und_Stabilisierung_luxierter_und_frakturierter_Frontz%C3%A4hne_-1976_Dr._Klaus_Friedhelm_M%C3%BCller,_Sinn.webm' },
};
const ALEGRIA = 'Observe os cantos da boca subindo e indo para fora no sorriso.';
const VIDEOS = {
  // ATM: ressonância da articulação
  condilo: ['atm-rm', 'Observe a cabeça da mandíbula, embaixo: na abertura ela primeiro gira e depois desliza para a frente (para a esquerda) até ficar sob a eminência; no fechamento volta para a fossa.'],
  fossa: ['atm-rm', 'A linha curva escura no alto, abaixo do encéfalo, é o osso temporal formando a fossa: com a boca fechada o côndilo está nela; com a boca aberta ela fica vazia.'],
  eminencia: ['atm-rm', 'À frente da fossa (para a esquerda), o temporal faz uma saliência: é a eminência. Na abertura ampla o côndilo desce por ela e para logo abaixo do seu ponto mais baixo.'],
  disco: ['atm-rm', 'O disco é a faixa escura (sinal baixo) entre o côndilo e o temporal. Numa ATM normal, como esta, ele fica sobre o côndilo e acompanha seu deslizamento para a frente.'],
  ligamento: ['atm-rm', 'O ligamento não se distingue nesta sequência; observe o movimento que ele guia e limita: o côndilo gira, desliza para a frente e volta sem passar do lugar.'],
  lig_esfeno: ['atm-rm', 'Este ligamento fica medial à articulação e não aparece neste corte; observe o côndilo e o ramo descendo e avançando, perto do eixo onde ele atua.'],
  capsula: ['atm-rm', 'A cápsula envolve tudo o que se vê movendo no centro da imagem: côndilo, disco, fossa e eminência; observe como permite o grande deslizamento para a frente.'],
  pterigoideo_lateral: ['atm-rm', 'O pterigóideo lateral é quem puxa o côndilo e o disco para a frente: observe o côndilo deslizando até a eminência na abertura ampla.'],
  // Face: expressões de pessoas reais
  frontal: ['expr-medo', 'No medo, o frontal puxa os supercílios para cima e enruga a testa na horizontal.'],
  corrugador: ['expr-raiva', 'Na raiva, o corrugador aproxima e abaixa os supercílios, formando as rugas verticais entre eles.'],
  procero: ['expr-raiva', 'Na raiva, o prócero puxa para baixo a pele entre os supercílios e marca uma prega na raiz do nariz.'],
  orbicular_olho: ['expr-alegria', 'No sorriso verdadeiro, a parte orbital do orbicular do olho contrai: os olhos se estreitam e aparecem os "pés de galinha".'],
  nasal: ['expr-raiva', 'Na raiva, as narinas se dilatam e o nariz se enruga, com ajuda do nasal e dos levantadores do lábio.'],
  levantador_labio: ['expr-raiva', 'Na raiva, o lábio superior sobe e mostra os dentes de cima: é o levantador do lábio superior.'],
  levantador_angulo: ['expr-alegria', 'O levantador do ângulo da boca ajuda a elevar o canto da boca no sorriso. ' + ALEGRIA],
  zigomatico_menor: ['expr-alegria', 'O zigomático menor eleva o lábio superior e aprofunda o sulco nasolabial no sorriso.'],
  zigomatico_maior: ['expr-alegria', 'O zigomático maior é o principal músculo do sorriso. ' + ALEGRIA],
  risorio: ['expr-alegria', 'O risório puxa o canto da boca para o lado e alarga o sorriso.'],
  orbicular_boca: ['rm-fala', 'Ressonância da fala: observe os lábios, à esquerda, se fechando, se projetando e se abrindo a cada som; é o orbicular da boca trabalhando.'],
  depressor: ['expr-tristeza', 'Na tristeza, o depressor do ângulo da boca puxa os cantos da boca para baixo.'],
  depressor_labio: ['expr-tristeza', 'Na tristeza, o lábio inferior desce e se projeta um pouco: é o depressor do lábio inferior.'],
  mentual_m: ['expr-tristeza', 'Na tristeza, o mentual enruga a pele do queixo e eleva o lábio inferior, o "beicinho".'],
  // Trigêmeo: anestesia (sensível)
  v2: ['cir-anestesia', 'Infiltração no fórnice e no palato junto aos incisivos superiores: o anestésico atinge os ramos do nervo alveolar superior anterior e do nasopalatino, ramos do nervo maxilar (V2).'],
  // Supra-hióideos e hioide: ressonância da deglutição
  hioide: ['rm-degluticao', 'Observe o hioide, abaixo da raiz da língua: ao engolir ele sobe e vai para a frente, puxado pelos supra-hióideos, e depois volta.'],
  digastrico: ['rm-degluticao', 'Ao engolir, o digástrico (com os outros supra-hióideos) eleva o hioide: observe o hioide subindo sob a raiz da língua e voltando depois.'],
  estilo_hioideo: ['rm-degluticao', 'O estilo-hióideo eleva e puxa o hioide para trás ao engolir: observe o movimento do hioide.'],
  milo_hioideo: ['rm-degluticao', 'O milo-hióideo forma o soalho da boca e o eleva no início da deglutição, empurrando a língua contra o palato.'],
  genio_hioideo: ['rm-degluticao', 'O gênio-hióideo puxa o hioide para a frente ao engolir, alargando a faringe: observe o hioide avançando.'],
  // Língua: ressonâncias
  lingua: ['rm-degluticao', 'Observe a língua (a grande massa clara na boca): ela se encosta no palato e empurra o líquido para trás, para a faringe.'],
  genioglosso: ['rm-fala', 'Na fala, o genioglosso leva a língua para a frente e para cima: observe a língua avançando contra os dentes e o palato.'],
  hioglosso: ['rm-degluticao', 'O hioglosso abaixa e recua a língua: observe a língua descendo depois de empurrar o líquido.'],
  estiloglosso: ['rm-degluticao', 'O estiloglosso puxa a língua para trás e para cima: observe a raiz da língua recuando ao engolir.'],
  palatoglosso: ['rm-degluticao', 'O palatoglosso eleva a raiz da língua e aproxima o palato mole: observe a passagem da boca para a faringe se fechando e abrindo.'],
  long_sup: ['rm-fala', 'Os músculos intrínsecos mudam a forma da língua a cada som: observe o dorso se encurtando e curvando para cima.'],
  long_inf: ['rm-fala', 'Os músculos intrínsecos mudam a forma da língua a cada som: observe a ponta da língua curvando para baixo.'],
  transverso: ['rm-fala', 'Os músculos intrínsecos mudam a forma da língua a cada som: observe a língua se estreitando e alongando.'],
  vertical: ['rm-fala', 'Os músculos intrínsecos mudam a forma da língua a cada som: observe a língua se achatando.'],
  // Dentes: filme cirúrgico (sensível)
  dente_ic_sup: ['cir-extracao', 'Incisivo central superior luxado sendo removido com fórceps: observe o alvéolo que fica vazio no osso.'],
  dente_partes: ['cir-raiz', 'Fora da boca, o dente mostra suas partes: a coroa, branca, e a raiz, longa, que fica presa no alvéolo.'],
  dente_inervacao: ['cir-anestesia', 'Infiltração junto aos incisivos superiores: o anestésico age nos ramos alveolares superiores e no nasopalatino.'],
};
// ---------- Vídeos no YouTube: busca pronta de cada ficha (o Claude não deixa embutir o player; os botões abrem o YouTube) ----------
// [vídeo real: dissecação ou clínica, imagem: raio X, tomografia, ressonância, ultrassom ou angiografia]
const YT = {
  frontal: ['frontalis muscle cadaver dissection', 'frontalis muscle ultrasound'],
  corrugador: ['corrugator supercilii dissection', 'corrugator supercilii ultrasound'],
  procero: ['procerus muscle dissection', 'procerus corrugator ultrasound'],
  orbicular_olho: ['orbicularis oculi dissection', 'orbicularis oculi ultrasound'],
  nasal: ['nasalis muscle dissection', 'nasalis muscle ultrasound'],
  levantador_labio: ['levator labii superioris dissection', 'levator labii superioris ultrasound'],
  zigomatico_menor: ['zygomaticus minor dissection', 'zygomaticus minor ultrasound'],
  zigomatico_maior: ['zygomaticus major dissection', 'zygomaticus major muscle ultrasound'],
  levantador_angulo: ['levator anguli oris dissection', 'levator anguli oris ultrasound'],
  risorio: ['risorius muscle dissection', 'risorius muscle ultrasound'],
  orbicular_boca: ['orbicularis oris dissection', 'orbicularis oris ultrasound'],
  bucinador: ['buccinator muscle dissection', 'buccinator muscle ultrasound'],
  depressor: ['depressor anguli oris dissection', 'depressor anguli oris ultrasound'],
  depressor_labio: ['depressor labii inferioris dissection', 'depressor labii inferioris ultrasound'],
  mentual_m: ['mentalis muscle dissection', 'mentalis muscle ultrasound'],
  facial: ['facial nerve dissection parotid', 'facial nerve MRI anatomy'],
  masseter: ['masseter muscle dissection', 'masseter muscle ultrasound'],
  temporal: ['temporalis muscle dissection', 'temporalis muscle MRI anatomy'],
  pterigoideo_medial: ['medial pterygoid muscle dissection', 'medial pterygoid MRI anatomy'],
  pterigoideo_lateral: ['lateral pterygoid muscle dissection', 'lateral pterygoid dynamic MRI'],
  condilo: ['mandibular condyle TMJ dissection', 'TMJ dynamic MRI condyle'],
  fossa: ['mandibular fossa temporal bone skull', 'TMJ CBCT mandibular fossa'],
  eminencia: ['articular eminence TMJ dissection', 'TMJ dynamic MRI articular eminence'],
  disco: ['TMJ articular disc dissection', 'TMJ disc displacement MRI'],
  ligamento: ['temporomandibular ligament dissection', 'TMJ ligament MRI anatomy'],
  lig_esfeno: ['sphenomandibular ligament dissection', 'sphenomandibular ligament MRI'],
  capsula: ['TMJ capsule dissection', 'TMJ arthrography'],
  ganglio: ['trigeminal ganglion dissection', 'trigeminal nerve MRI anatomy'],
  v1: ['ophthalmic nerve dissection orbit', 'ophthalmic nerve MRI anatomy'],
  v2: ['maxillary nerve dissection', 'maxillary nerve MRI pterygopalatine fossa'],
  v3: ['mandibular nerve dissection infratemporal fossa', 'mandibular nerve MRI anatomy'],
  alveolar_inferior: ['inferior alveolar nerve block technique', 'inferior alveolar canal CBCT'],
  mentual_n: ['mental nerve block dental', 'mental foramen CBCT'],
  lingual: ['lingual nerve dissection', 'lingual nerve MRI anatomy'],
  bucal: ['long buccal nerve block', 'buccal nerve anatomy dissection'],
  digastrico: ['digastric muscle dissection', 'digastric muscle ultrasound'],
  estilo_hioideo: ['stylohyoid muscle dissection', 'stylohyoid ligament CT Eagle syndrome'],
  milo_hioideo: ['mylohyoid muscle dissection', 'mylohyoid muscle ultrasound'],
  genio_hioideo: ['geniohyoid muscle dissection', 'geniohyoid muscle ultrasound swallowing'],
  hioide: ['hyoid bone movement swallowing', 'videofluoroscopic swallow study hyoid'],
  art_carotida_comum: ['common carotid artery dissection', 'carotid artery doppler ultrasound'],
  art_carotida_externa: ['external carotid artery branches dissection', 'external carotid angiography'],
  art_carotida_interna: ['internal carotid artery dissection', 'internal carotid artery angiography'],
  art_faringea: ['ascending pharyngeal artery dissection', 'ascending pharyngeal artery angiography'],
  art_facial: ['facial artery dissection', 'facial artery doppler ultrasound'],
  art_occipital: ['occipital artery dissection', 'occipital artery angiography'],
  art_temporal_superficial: ['superficial temporal artery dissection', 'superficial temporal artery ultrasound'],
  art_maxilar: ['maxillary artery dissection infratemporal fossa', 'internal maxillary artery angiography'],
  art_alveolar_inferior: ['inferior alveolar artery dissection', 'inferior alveolar canal CBCT'],
  art_oftalmica: ['ophthalmic artery dissection', 'ophthalmic artery angiography'],
  suturas: ['cranial sutures real skull', 'cranial sutures CT 3D'],
  su_coronal: ['coronal suture skull', 'coronal suture CT'],
  su_sagital: ['sagittal suture skull', 'sagittal craniosynostosis CT'],
  su_lambdoide: ['lambdoid suture skull', 'lambdoid suture CT'],
  su_escamosa: ['squamous suture skull', 'squamous suture CT'],
  su_pterio: ['pterion skull anatomy', 'pterion CT middle meningeal artery'],
  su_occipitomastoide: ['occipitomastoid suture asterion skull', 'occipitomastoid suture CT'],
  su_frontozigomatica: ['frontozygomatic suture skull', 'zygomaticomaxillary complex fracture CT'],
  su_zigomaticomaxilar: ['zygomaticomaxillary suture skull', 'zygomaticomaxillary complex fracture CT'],
  su_temporozigomatica: ['zygomatic arch temporozygomatic suture', 'zygomatic arch fracture CT'],
  su_frontonasal: ['frontonasal suture nasion skull', 'nasion cephalometric radiograph'],
  su_internasal: ['nasal bones internasal suture', 'nasal bone fracture x-ray'],
  su_palatina_mediana: ['midpalatal suture rapid maxillary expansion', 'midpalatal suture CBCT maturation'],
  su_palatina_transversa: ['transverse palatine suture hard palate skull', 'hard palate CT anatomy'],
  lingua: ['tongue anatomy dissection', 'tongue ultrasound swallowing'],
  genioglosso: ['genioglossus muscle dissection', 'genioglossus MRI'],
  hioglosso: ['hyoglossus muscle dissection', 'hyoglossus muscle ultrasound'],
  estiloglosso: ['styloglossus muscle dissection', 'styloglossus muscle MRI'],
  palatoglosso: ['palatoglossus muscle dissection', 'palatoglossal arch endoscopy'],
  long_sup: ['intrinsic tongue muscles dissection', 'tongue MRI speech'],
  long_inf: ['intrinsic tongue muscles dissection', 'tongue MRI speech'],
  transverso: ['intrinsic tongue muscles dissection', 'tongue MRI speech'],
  vertical: ['intrinsic tongue muscles dissection', 'tongue MRI speech'],
  parotida: ['parotid gland dissection', 'parotid gland ultrasound'],
  ducto_parotideo: ['parotid duct cannulation', 'parotid sialography'],
  submandibular: ['submandibular gland dissection', 'submandibular gland ultrasound'],
  ducto_submandibular: ['submandibular duct stone removal', 'submandibular sialography'],
  sublingual: ['sublingual gland dissection', 'sublingual gland ultrasound ranula'],
  dente_partes: ['tooth anatomy extracted tooth crown root', 'dental radiograph anatomy periapical'],
  dente_inervacao: ['dental anesthesia injection techniques', 'inferior alveolar canal CBCT'],
  dente_ic_sup: ['maxillary central incisor extraction', 'maxillary central incisor periapical radiograph'],
  dente_il_sup: ['maxillary lateral incisor extraction', 'maxillary lateral incisor periapical radiograph'],
  dente_c_sup: ['impacted maxillary canine surgery', 'impacted maxillary canine CBCT'],
  dente_pm1_sup: ['maxillary first premolar extraction', 'maxillary first premolar periapical radiograph'],
  dente_pm2_sup: ['maxillary second premolar extraction', 'maxillary second premolar periapical radiograph'],
  dente_m1_sup: ['maxillary first molar extraction', 'maxillary first molar sinus CBCT'],
  dente_m2_sup: ['maxillary second molar extraction', 'maxillary second molar periapical radiograph'],
  dente_ic_inf: ['mandibular central incisor extraction', 'mandibular incisor periapical radiograph'],
  dente_il_inf: ['mandibular lateral incisor extraction', 'mandibular incisor periapical radiograph'],
  dente_c_inf: ['mandibular canine extraction', 'mandibular canine periapical radiograph'],
  dente_pm1_inf: ['mandibular first premolar extraction', 'mandibular premolar mental foramen radiograph'],
  dente_pm2_inf: ['mandibular second premolar extraction', 'mandibular premolar periapical radiograph'],
  dente_m1_inf: ['mandibular first molar extraction', 'mandibular first molar periapical radiograph'],
  dente_m2_inf: ['mandibular second molar extraction', 'mandibular second molar panoramic radiograph'],
};
Object.assign(YT, {
  cav_nasal: ['nasal cavity dissection', 'nasal endoscopy normal'], faringe: ['pharynx dissection', 'swallowing videofluoroscopy normal'],
  laringe_r: ['larynx dissection', 'laryngoscopy normal vocal cords'], traqueia: ['trachea dissection', 'bronchoscopy trachea carina'],
  bronquios: ['bronchial tree dissection', 'bronchoscopy normal'], pulmao_dir: ['right lung dissection lobes', 'chest x ray normal anatomy'],
  pulmao_esq: ['left lung dissection', 'lung ct anatomy'], diafragma: ['diaphragm dissection', 'diaphragm ultrasound breathing'],
  coracao: ['heart dissection human', 'echocardiogram normal heart'], atrio_dir: ['right atrium dissection', 'echocardiogram four chamber view'],
  atrio_esq: ['left atrium mitral valve dissection', 'transesophageal echocardiogram left atrium'], ventr_dir: ['right ventricle dissection', 'echocardiogram right ventricle'],
  ventr_esq: ['left ventricle dissection', 'echocardiogram parasternal long axis'], valva_aortica: ['aortic valve dissection', 'aortic valve echocardiogram'],
  coronarias: ['coronary arteries dissection', 'coronary angiography normal'], aorta: ['aortic arch dissection', 'aorta ct angiography'],
  tronco_pulm: ['pulmonary trunk dissection', 'pulmonary angiography'], veias_pulm: ['pulmonary veins dissection', 'pulmonary veins ct'],
  cavas: ['superior vena cava dissection', 'vena cava ultrasound'],
  encefalo: ['human brain dissection', 'brain mri anatomy'], lobo_frontal: ['frontal lobe brain dissection', 'frontal lobe mri'],
  lobo_parietal: ['parietal lobe dissection', 'parietal lobe mri'], lobo_temporal: ['temporal lobe dissection', 'temporal lobe mri'],
  lobo_occipital: ['occipital lobe dissection', 'occipital lobe mri'], insula: ['insula brain dissection', 'insula mri'],
  corpo_caloso: ['corpus callosum dissection', 'corpus callosum mri'], diencefalo: ['thalamus hypothalamus dissection', 'thalamus mri'],
  cerebelo: ['cerebellum dissection', 'cerebellum mri'], tronco_encef: ['brainstem dissection', 'brainstem mri'],
  medula: ['spinal cord dissection', 'spinal cord mri'], nervo_vago: ['vagus nerve dissection', 'vagus nerve ultrasound'],
  nervo_optico: ['optic nerve chiasm dissection', 'optic chiasm mri'], plexo_braq: ['brachial plexus dissection', 'brachial plexus ultrasound'],
  intercostais: ['intercostal nerve dissection', 'intercostal nerve block ultrasound'], simpatico: ['sympathetic trunk dissection', 'stellate ganglion ultrasound'],
  pelve: ['pelvis bones anatomy specimen', 'pelvis x ray anatomy'], testiculo: ['testis dissection', 'testicular ultrasound normal'],
  epididimo: ['epididymis dissection', 'epididymis ultrasound'], ducto_def: ['vas deferens dissection', 'vas deferens ultrasound'],
  gl_seminal: ['seminal vesicles dissection', 'seminal vesicles mri'], prostata: ['prostate dissection', 'prostate mri anatomy'],
  uretra: ['male urethra dissection', 'urethrogram'], penis: ['penis anatomy dissection', 'penile ultrasound anatomy'],
  bexiga: ['urinary bladder dissection', 'bladder ultrasound'], utero: ['uterus dissection', 'uterus ultrasound normal'],
  ovarios: ['ovary fallopian tube dissection', 'ovary ultrasound normal'], vagina: ['female pelvis dissection', 'female pelvis mri anatomy'],
});
const ytUrl = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
// ---------- Mais vídeos reais (Pexels e Pixabay, licenças livres) e fotos reais dos dentes ----------
Object.assign(CLIPS, {
  mastigacao: { credit: 'Close de uma pessoa mastigando. Vídeo do Pexels (licença Pexels, uso livre).', page: 'https://www.pexels.com/video/extreme-close-up-of-a-woman-eating-cereal-6144419/' },
  'tc-dentes': { credit: 'Tomografia computadorizada de feixe cônico (CBCT) dos dentes num monitor: panorâmica, cortes e reconstrução 3D. Vídeo do Pexels (licença Pexels, uso livre).', page: 'https://www.pexels.com/video/a-monitor-screen-with-x-ray-image-of-a-teeth-6502008/' },
  'dentes-cor': { credit: 'Afastador labial e escala de cor encostada nos dentes anteriores superiores, num consultório. Vídeo do Pexels (licença Pexels, uso livre).', page: 'https://www.pexels.com/video/a-man-with-his-mouth-open-6763401/' },
  sorriso: { credit: 'Close de lábios e dentes de uma pessoa falando e sorrindo. Vídeo do Pixabay (licença Pixabay, uso livre).', page: 'https://pixabay.com/videos/face-lips-smile-speaking-women-39025/' },
});
const TC = 'Tomografia real dos dentes (visão de raio X): na panorâmica, o esmalte é o mais claro, a polpa e o canal mandibular aparecem escuros, e as raízes ficam dentro do osso.';
const ANT = ['dentes-cor', 'Dentes anteriores superiores reais, com o afastador e a escala usada para escolher a cor de restaurações e próteses.'];
const SOR = ['sorriso', 'No sorriso aparecem os incisivos e caninos superiores; observe a borda incisal e o formato de cada um.'];
// Vídeos a mais por ficha (somam-se ao de VIDEOS).
const EXTRA = {
  masseter: [['mastigacao', 'Mastigação real: a mandíbula sobe e desce e a bochecha se move; o masseter é quem mais força faz para fechar a boca a cada mordida.']],
  temporal: [['mastigacao', 'Mastigação real: o temporal ajuda a fechar a boca e, com suas fibras de trás, recua a mandíbula; ele se palpa na têmpora quando se aperta os dentes.']],
  pterigoideo_medial: [['mastigacao', 'Mastigação real: o pterigóideo medial eleva a mandíbula com o masseter e ajuda nos movimentos laterais da moagem.']],
  bucinador: [['mastigacao', 'Mastigação real: o bucinador mantém a bochecha firme e devolve o alimento para entre os dentes.']],
  orbicular_boca: [['sorriso', 'Lábios reais falando e sorrindo: o orbicular da boca fecha, projeta e molda os lábios a cada som.']],
  zigomatico_maior: [['sorriso', 'Sorriso real de perto: os cantos da boca sobem e vão para fora, mostrando os dentes superiores.']],
  risorio: [['sorriso', 'Sorriso real de perto: os cantos da boca são puxados para os lados.']],
  levantador_angulo: [['sorriso', 'Sorriso real de perto: os cantos da boca sobem.']],
  alveolar_inferior: [['tc-dentes', TC + ' O canal por onde passa o nervo alveolar inferior é a faixa escura abaixo das raízes dos dentes inferiores.']],
  mentual_n: [['tc-dentes', TC + ' O canal mandibular termina no forame mentual, abaixo dos pré-molares inferiores.']],
  art_alveolar_inferior: [['tc-dentes', TC + ' A artéria alveolar inferior corre no canal mandibular, a faixa escura abaixo das raízes.']],
  dente_partes: [['tc-dentes', TC]],
  dente_inervacao: [['tc-dentes', TC + ' Os nervos alveolares entram pelos ápices das raízes.']],
  dente_ic_sup: [ANT, SOR, ['tc-dentes', TC]],
  dente_il_sup: [ANT, SOR, ['tc-dentes', TC]],
  dente_c_sup: [ANT, SOR, ['tc-dentes', TC]],
  dente_pm1_sup: [['tc-dentes', TC]], dente_pm2_sup: [['tc-dentes', TC]], dente_m1_sup: [['tc-dentes', TC]], dente_m2_sup: [['tc-dentes', TC]],
  dente_ic_inf: [['tc-dentes', TC]], dente_il_inf: [['tc-dentes', TC]], dente_c_inf: [['tc-dentes', TC]],
  dente_pm1_inf: [['tc-dentes', TC]], dente_pm2_inf: [['tc-dentes', TC]], dente_m1_inf: [['tc-dentes', TC]], dente_m2_inf: [['tc-dentes', TC]],
};
// ---------- Vídeos reais dos sistemas do corpo (Wikimedia Commons) ----------
const WM = 'https://commons.wikimedia.org/wiki/File:';
const NMR = 'Biomedizinische NMR Forschungs GmbH (Instituto Max Planck), Wikimedia Commons, CC BY-SA 3.0.';
Object.assign(CLIPS, {
  'rm-coracao': { credit: 'Ressonância magnética em tempo real de um coração humano batendo, vista de três câmaras. ' + NMR, page: WM + 'Real-time_mri_heart_3ch_30fps.ogv' },
  'rm-coracao-2c': { credit: 'Ressonância magnética em tempo real do coração, vista de duas câmaras (átrio e ventrículo esquerdos). Zhang, Uecker e colaboradores, Wikimedia Commons, CC BY 2.0.', page: WM + 'Real-time_MRI_of_a_human_heart_(2-chamber_view).ogv' },
  'rm-coracao-eixo': { credit: 'Ressonância magnética em tempo real do coração em eixo curto: os dois ventrículos cortados de través. ' + NMR, page: WM + 'Real-time_MRI_-_Human_Heart_(short-axis_view).ogv' },
  'rm-torax': { credit: 'Ressonância magnética em tempo real do tórax respirando, corte coronal. ' + NMR, page: WM + 'Real-time_MRI_-_Thorax.ogv' },
  'laringo-pregas': { credit: 'Videolaringoestroboscopia de pregas vocais femininas normais; tem som. James P. Thomas, MD (voicedoctor.net), Wikimedia Commons, CC BY 3.0.', page: WM + 'Stroboscopy_Normal_Female_Vocal_Cords.webm' },
  'us-feto': { credit: 'Ultrassom de um feto de 11 semanas, com o coração batendo. Ryuch, Wikimedia Commons, CC BY-SA 3.0.', page: WM + 'RyuJin_in_the_womb_(heart_beating).ogv' },
  'us-feto-3d': { credit: 'Ultrassom 3D de um feto se movendo dentro do útero. Wolfgang Moroder, Wikimedia Commons, CC BY-SA 3.0.', page: WM + 'Fetal_movements_3D_Ultrasound_Dr._Wolfgang_Moroder.theora.ogv' },
  broncoscopia: { sensitive: true, credit: 'Broncoscopia real da árvore brônquica direita. Serviço de pneumologia do Hospital Evangelismos (Atenas), Wikimedia Commons, CC BY-SA 3.0.', page: WM + 'Right_Bronchial_Tree.ogv' },
  'cir-mvd': { sensitive: true, credit: 'Descompressão microvascular por endoscopia: uma artéria é afastada da raiz de um nervo craniano junto ao tronco encefálico. Rhomberg e colaboradores, Wikimedia Commons, CC BY 4.0.', page: WM + 'Endoscope-assisted_microvascular_decompression_in_hemifacial_spasm_with_a_teflon_bridge.webm' },
});
const RMC = ['rm-coracao', 'Coração real batendo: as câmaras se enchem (diástole) e se esvaziam (sístole) a cada batimento.'];
const RM2 = ['rm-coracao-2c', 'Átrio esquerdo em cima e ventrículo esquerdo embaixo: observe a mitral abrindo e o ventrículo se contraindo.'];
const RME = ['rm-coracao-eixo', 'Os dois ventrículos cortados de través: o esquerdo, redondo e de parede grossa; o direito, em meia-lua e de parede fina.'];
const TOR = ['rm-torax', 'Tórax real respirando: observe o diafragma descendo na inspiração e os pulmões (escuros) se expandindo.'];
const BRO = ['broncoscopia', 'Câmera dentro dos brônquios: os anéis de cartilagem e as divisões em ramos cada vez menores.'];
const PRE = ['laringo-pregas', 'Pregas vocais reais vistas de cima: abrem para respirar e se fecham e vibram para produzir a voz.'];
const MVD = ['cir-mvd', 'Cirurgia real junto ao tronco encefálico: uma artéria é afastada da raiz do nervo, como no tratamento da neuralgia do trigêmeo.'];
const FET = ['us-feto', 'Ultrassom real de um feto de 11 semanas dentro do útero, com o coração já batendo.'];
const F3D = ['us-feto-3d', 'Ultrassom 3D de um feto se mexendo dentro do útero.'];
Object.assign(EXTRA, {
  cav_nasal: [TOR], faringe: [['rm-degluticao', 'Engolir real: o palato mole fecha a nasofaringe e a epiglote protege a laringe enquanto o líquido passa pela faringe.'], PRE],
  laringe_r: [PRE, ['rm-fala', 'Fala real em ressonância: a laringe sobe e desce e as cavidades acima dela moldam o som.']],
  traqueia: [BRO, TOR], bronquios: [BRO], pulmao_dir: [TOR, BRO], pulmao_esq: [TOR], diafragma: [TOR],
  coracao: [RMC, RM2, RME], atrio_dir: [RMC], atrio_esq: [RM2], ventr_dir: [RME, RMC], ventr_esq: [RME, RM2], valva_aortica: [RMC], coronarias: [RMC],
  aorta: [RMC], tronco_pulm: [RMC], veias_pulm: [RM2], cavas: [TOR],
  tronco_encef: [MVD], nervo_vago: [PRE], encefalo: [MVD], intercostais: [['rm-torax', 'Tórax real respirando: os músculos intercostais, inervados por estes nervos, ajudam o diafragma a expandir o tórax.']],
  utero: [FET, F3D], ovarios: [FET], vagina: [F3D],
});
// Lista de vídeos da ficha: o principal (VIDEOS) e os extras.
const videosFor = id => [...(VIDEOS[id] ? [VIDEOS[id]] : []), ...(EXTRA[id] || [])].filter(v => CLIPS[v[0]]);

// Fotos reais dos dentes: arcada com o dente circulado (os dois lados) e fotos do dente isolado, quando existem.
const PHOTO = {
  'arcada-sup': 'Arcada superior real vista de baixo, com o palato (os incisivos ficam embaixo na foto). Roquex, Wikimedia Commons, CC0.',
  'arcada-inf': 'Arcada inferior real vista de cima (os incisivos ficam em cima na foto). Roquex, Wikimedia Commons, CC0.',
  'ic-vestibular': 'Incisivo central superior extraído, face vestibular. Dozenist, Wikimedia Commons, CC BY-SA 3.0.',
  'ic-lingual': 'O mesmo dente, face palatina (lingual), com o cíngulo. Dozenist, Wikimedia Commons, CC BY-SA 3.0.',
  'ic-mesial': 'O mesmo dente, face mesial: coroa em forma de pá e raiz cônica. Dozenist, Wikimedia Commons, CC BY-SA 3.0.',
  'pm1-inf': '1º pré-molar inferior extraído. Challiyan, Wikimedia Commons, CC BY-SA 3.0.',
  'm1-inf': '1º molar inferior na boca, face oclusal com as cúspides e os sulcos. Dozenist, Wikimedia Commons, CC BY-SA 3.0.',
  'rx-premolar': 'Radiografia periapical real da região de pré-molares inferiores: coroas claras, raízes no osso e a polpa escura no centro. DRosenbach, Wikimedia Commons, domínio público.',
};
// Posição (em % da foto) de cada dente nas arcadas, dos dois lados.
const ARCH_POS = {
  sup: { ic: [[38, 94.4], [52, 94.4]], il: [[31, 89.6], [58, 87.5]], c: [[26, 81.9], [62, 79.2]], pm1: [[22.5, 72.9], [64.5, 66.7]], pm2: [[19.5, 66], [66, 57.6]], m1: [[16.5, 54.9], [68, 46.5]], m2: [[14, 42.4], [69, 33.3]] },
  inf: { ic: [[40.5, 13.4], [45, 13.4]], il: [[35.5, 15.7], [49.5, 14.2]], c: [[32, 23.1], [54.5, 20.9]], pm1: [[29, 32.8], [58, 30.6]], pm2: [[27, 42.5], [60, 41.8]], m1: [[25.5, 55.2], [62.5, 53.7]], m2: [[25, 71.6], [64, 70.1]] },
};
const TOOTH_SINGLE = { dente_ic_sup: ['ic-vestibular', 'ic-lingual', 'ic-mesial'], dente_pm1_inf: ['pm1-inf', 'rx-premolar'], dente_pm2_inf: ['rx-premolar'], dente_m1_inf: ['m1-inf'], dente_partes: ['ic-mesial', 'rx-premolar'] };
// Fotos da ficha: { arch, marks, singles } ou null.
function photosFor(id) {
  const m = /^dente_([a-z0-9]+)_(sup|inf)$/.exec(id);
  const singles = TOOTH_SINGLE[id] || [];
  if (!m && !singles.length) return null;
  return { arch: m ? 'arcada-' + m[2] : null, marks: m ? ARCH_POS[m[2]][m[1]] : [], singles };
}

// ---------- Fotos reais das outras abas: dissecações e crânios (Anatomist90) e fotos clínicas da boca (NIH) ----------
const A90 = ' Foto de dissecação real com legendas em inglês. Anatomist90, Wikimedia Commons, CC BY-SA 3.0.';
const A90C = ' Foto de crânio real com legendas em inglês. Anatomist90, Wikimedia Commons, CC BY-SA 3.0.';
const NIH = ' Foto clínica real. NIH/NIDCR, guia "Detecting Oral Cancer", domínio público.';
Object.assign(PHOTO, {
  masseter: 'Masseter (MASSETER MUSCLE) sobre o ramo da mandíbula, com o temporal acima, num crânio dissecado.' + A90,
  temporal: 'Temporal (TEMPORAL MUSCLE) em leque sobre a fossa temporal, descendo sob o arco zigomático; masseter abaixo.' + A90,
  'pterig-medial': 'Pterigóideo medial (MEDIAL PTERYGOID MUSCLE) num corte sagital do crânio, na face interna do ramo da mandíbula.' + A90,
  'pterig-medial-2': 'Pterigóideo medial visto por dentro, indo da fossa pterigóidea ao ângulo da mandíbula.' + A90,
  'atm-lateral': 'ATM vista de lado: processo condilar (CONDYLAR PROCESS) na fossa mandibular, tubérculo articular à frente, incisura e processo coronoide.' + A90C,
  'fossa-mand': 'Fossa mandibular (em verde) e tubérculo articular (ARTICULAR TUBERCLE) do temporal, com o processo estiloide e a fissura petrotimpânica.' + A90C,
  'base-cranio': 'Base do crânio vista de baixo: fossas mandibulares, processos mastoides, côndilos occipitais e forame magno.' + A90C,
  'arco-zigom': 'Base do crânio vista de baixo, com o arco zigomático (ZYGOMATIC ARCH) indicado.' + A90C,
  'ganglio-trig': 'Gânglio trigeminal (TRIGEMINAL GANGLION) na fossa média do crânio, com os nervos oftálmico (V1), maxilar (V2) e mandibular (V3), raízes motora e sensitiva.' + A90,
  'nervo-v2': 'Território do nervo maxilar (V2) desenhado sobre um crânio real.' + A90C,
  'nervo-v3': 'Território do nervo mandibular (V3) desenhado sobre um crânio real.' + A90C,
  'nervo-v1': 'Território do nervo oftálmico (V1) desenhado sobre um crânio real.' + A90C,
  'fossa-infratemp': 'Fossa infratemporal dissecada: nervos alveolar inferior, lingual e bucal, artéria maxilar e pterigóideo medial (INTERNAL PTERYGOIDIAN MUSCLE).' + A90,
  'nervos-alveolares': 'Nervo mandibular e ramos: alveolar inferior, lingual, bucal, milo-hióideo e auriculotemporal; acima, os nervos alveolares superiores e a artéria maxilar.' + A90,
  'nervo-facial': 'Nervo facial (FACIAL NERVE) saindo do forame estilomastóideo e se dividindo em troncos temporofacial e cervicofacial; ducto parotídeo e ventre posterior do digástrico.' + A90,
  'nervo-facial-2': 'Ramos do nervo facial afastados com ganchos dentro da região da parótida, com o ducto parotídeo (PAROTID DUCT).' + A90,
  'corda-timpano': 'Corda do tímpano (CHORDA TYMPANI) unindo-se ao nervo lingual, junto ao gânglio ótico e ao nervo alveolar inferior.' + A90,
  'carotida-comum': 'Artérias carótidas comuns (COMMON CAROTID ARTERY) dos dois lados da traqueia, abaixo da tireoide, com os nervos vagos.' + A90,
  'carotida-interna': 'Artéria carótida interna (INTERNAL CAROTID ARTERY) no pescoço, ao lado do nervo vago e do gânglio cervical superior.' + A90,
  'carotida-interna-cranio': 'Artérias carótidas internas dentro do crânio, junto aos nervos ópticos e oculomotores.' + A90,
  digastrico: 'Ventre anterior do digástrico (ANTERIOR BELLY OF DIGASTRIC MUSCLE) e glândula submandibular (SUBMANDIBULAR GLAND) no trígono submandibular.' + A90,
  'pescoco-supra': 'Região anterior do pescoço dissecada: (5) ventre anterior do digástrico, (6) milo-hióideo, (1) glândula submandibular, (2) carótida comum.' + A90,
  'sutura-coronal': 'Crânio de recém-nascido visto de cima: sutura coronal (CORONAL SUTURE), sutura frontal e fontanela anterior (em verde).' + A90C,
  'sutura-sagital': 'Crânio de recém-nascido: sutura sagital (SAGITTAL SUTURE) entre os parietais, chegando à fontanela anterior.' + A90C,
  'sutura-lambdoide': 'Sutura lambdoide (parieto-occipital) num crânio adulto, com suas interdigitações.' + A90C,
  'sutura-escamosa': 'Sutura escamosa (temporoparietal) na lateral do crânio, acima da orelha.' + A90C,
  'palato-duro': 'Palato duro visto de baixo: processos palatinos das maxilas com a sutura palatina mediana, fossa incisiva e forames palatinos maiores (GREATER PALATINE FORAMEN).' + A90C,
  'ossos-face': 'Ossos da face coloridos num crânio real: frontal, zigomáticos, maxila e temporais; as suturas ficam nos limites entre as cores.' + A90C,
  'cranio-lateral': 'Crânio real com cada osso colorido (frontal, parietal, temporal, esfenoide, zigomático, maxila, occipital e mandíbula); as suturas são os limites, e o ptério fica onde frontal, parietal, esfenoide e temporal se encontram.' + A90C,
  'ossos-nasal-zigom': 'Osso nasal, maxila e osso zigomático destacados; os limites entre eles são as suturas nasomaxilar e zigomaticomaxilar.' + A90C,
  'lacrimal-nasal': 'Osso nasal e frontal com a sutura frontonasal e, na órbita, o osso lacrimal.' + A90C,
  'nih-labio': 'Lábios reais: o vermelhão e a linha de transição para a pele, contornados pelo orbicular da boca.' + NIH,
  'nih-mucosa-jugal': 'Mucosa jugal (bochecha por dentro), com a papila do ducto parotídeo à altura dos molares superiores; por trás dela fica o bucinador.' + NIH,
  'nih-lingua-dorso': 'Dorso da língua real, com o sulco mediano e as papilas.' + NIH,
  'nih-lingua-borda': 'Borda lateral da língua puxada para o lado, um dos locais mais examinados no exame de câncer de boca.' + NIH,
  'nih-lingua-ventre': 'Ventre da língua com o frênulo e as veias linguais.' + NIH,
  'nih-soalho': 'Soalho da boca com a língua elevada: frênulo, carúnculas sublinguais (abertura dos ductos submandibulares) e pregas sublinguais (glândula sublingual).' + NIH,
  'nih-face': 'Palpação bilateral do pescoço e da região submandibular no exame clínico.' + NIH,
});
Object.assign(TOOTH_SINGLE, {
  masseter: ['masseter'], temporal: ['temporal'], pterigoideo_medial: ['pterig-medial', 'pterig-medial-2', 'fossa-infratemp'],
  pterigoideo_lateral: ['fossa-infratemp'],
  condilo: ['atm-lateral'], fossa: ['fossa-mand', 'base-cranio'], eminencia: ['fossa-mand', 'atm-lateral'], capsula: ['atm-lateral'], ligamento: ['atm-lateral'], lig_esfeno: ['fossa-infratemp'], disco: ['atm-lateral'],
  ganglio: ['ganglio-trig'], v1: ['ganglio-trig', 'nervo-v1'], v2: ['ganglio-trig', 'nervo-v2', 'nervos-alveolares'], v3: ['ganglio-trig', 'nervo-v3', 'nervos-alveolares'],
  alveolar_inferior: ['nervos-alveolares', 'fossa-infratemp'], lingual: ['fossa-infratemp', 'corda-timpano'], bucal: ['fossa-infratemp', 'nervos-alveolares'], mentual_n: ['nervos-alveolares'],
  facial: ['nervo-facial', 'nervo-facial-2'], orbicular_boca: ['nih-labio'], bucinador: ['nih-mucosa-jugal'],
  digastrico: ['digastrico', 'pescoco-supra', 'nervo-facial'], milo_hioideo: ['pescoco-supra', 'nih-soalho'], genio_hioideo: ['nih-soalho'], estilo_hioideo: ['nervo-facial'],
  art_carotida_comum: ['carotida-comum', 'pescoco-supra'], art_carotida_interna: ['carotida-interna', 'carotida-interna-cranio'], art_oftalmica: ['carotida-interna-cranio'],
  art_maxilar: ['fossa-infratemp', 'nervos-alveolares'], art_alveolar_inferior: ['nervos-alveolares'],
  suturas: ['cranio-lateral', 'sutura-coronal'], su_coronal: ['sutura-coronal', 'cranio-lateral'], su_sagital: ['sutura-sagital'], su_lambdoide: ['sutura-lambdoide'],
  su_escamosa: ['sutura-escamosa', 'cranio-lateral'], su_pterio: ['cranio-lateral'], su_occipitomastoide: ['base-cranio'],
  su_frontozigomatica: ['ossos-face', 'ossos-nasal-zigom'], su_zigomaticomaxilar: ['ossos-nasal-zigom', 'ossos-face'], su_temporozigomatica: ['arco-zigom', 'atm-lateral'],
  su_frontonasal: ['lacrimal-nasal', 'ossos-face'], su_internasal: ['lacrimal-nasal'], su_palatina_mediana: ['palato-duro'], su_palatina_transversa: ['palato-duro'],
  lingua: ['nih-lingua-dorso', 'nih-lingua-borda', 'nih-lingua-ventre'], genioglosso: ['nih-lingua-ventre', 'nih-soalho'], hioglosso: ['nih-lingua-borda'],
  long_sup: ['nih-lingua-dorso'], transverso: ['nih-lingua-dorso'], vertical: ['nih-lingua-borda'], long_inf: ['nih-lingua-ventre'],
  parotida: ['nervo-facial-2', 'nervo-facial'], ducto_parotideo: ['nervo-facial-2', 'nih-mucosa-jugal'],
  submandibular: ['digastrico', 'pescoco-supra', 'nih-face'], ducto_submandibular: ['nih-soalho'], sublingual: ['nih-soalho'],
});

// Fotos dos sistemas do corpo (Anatomist90).
Object.assign(PHOTO, {
  aorta: 'Coração no pericárdio com a aorta (AORTA), o tronco pulmonar e a veia cava superior.' + A90,
  atrios: 'Base do coração vista de cima: aorta e artéria pulmonar cortadas, com a valva pulmonar e as aurículas direita e esquerda.' + A90,
  'coracao-dissec': 'Coração (HEART) no tórax aberto, sobre o diafragma, entre os pulmões direito e esquerdo.' + A90,
  'coracao-pulmoes': 'Coração e pulmões retirados juntos: os pulmões, acinzentados, envolvem o coração.' + A90,
  'valva-mitral': 'Átrio esquerdo aberto, com a valva mitral (MITRAL VALVE) no fundo.' + A90,
  'valvas-aorticas': 'Valva aórtica vista de cima: as três válvulas semilunares (direita, esquerda e posterior).' + A90,
  'tronco-pulmonar': 'Aorta e artéria pulmonar (PULMONARY ARTERY) cortadas na saída do coração, com a valva pulmonar.' + A90,
  'pulmao-dir': 'Pulmão direito real com os lobos superior, médio e inferior e os segmentos broncopulmonares desenhados.' + A90,
  'pulmao-esq': 'Pulmão esquerdo real, face lateral, com os segmentos broncopulmonares e a língula.' + A90,
  traqueia: 'Traqueia (TRACHEA) no pescoço, entre as carótidas comuns e os nervos vagos, com o arco da aorta embaixo.' + A90,
  laringe: 'Laringe vista por trás, aberta: epiglote, ádito da laringe e cartilagem cricóidea; acima, a raiz da língua.' + A90,
  'laringe-aberta': 'Laringe aberta por trás, com a epiglote e os músculos da faringe afastados.' + A90,
  'pregas-vocais': 'Interior da laringe: pregas vestibulares e pregas vocais (VOCAL FOLD), com a cartilagem cricóidea.' + A90,
  'lobos-cerebro': 'Encéfalo visto de baixo com os lobos pintados: frontal (rosa), temporo-occipital (laranja), cerebelo (verde), ponte e bulbo.' + A90,
  cerebelo: 'Cerebelo (CEREBELLUM) e tronco encefálico vistos de trás, com a ponte, a medula e os nervos cranianos (VI a XI).' + A90,
  'ponte-bulbo': 'Face anterior do tronco encefálico: nervo e quiasma ópticos, ponte (PONS), pirâmides e olivas do bulbo.' + A90,
  'nucleos-base': 'Corte do cérebro: corpo caloso, ventrículos laterais, cápsula interna e núcleo lentiforme.' + A90,
  ventriculos: 'Cortes transversais do encéfalo de um feto: ventrículos laterais, tálamo, núcleo caudado e cerebelo.' + A90,
  medula: 'Medula espinal com a dura-máter aberta, os ligamentos denticulados e as raízes dos nervos espinais.' + A90,
  vago: 'Nervos vago (VAGUS NERVE) e glossofaríngeo na região parafaríngea, ao lado do palato mole e da carótida interna.' + A90,
  testiculo: 'Testículo (TESTIS) com o funículo: vasos espermáticos e ducto deferente.' + A90,
  'pelve-masc': 'Pelve masculina vista de cima: reto, bexiga, ductos deferentes e vesículas seminais (SEMINAL VESICLES).' + A90,
  'vesiculas-seminais': 'Pelve masculina com as vesículas seminais e os ductos deferentes atrás da bexiga.' + A90,
  'vasos-esperm': 'Parede posterior do abdome: rins, ureteres e os vasos testiculares descendo para a pelve.' + A90,
  utero: 'Útero (UTERUS) retirado com as tubas uterinas, os ovários e os ligamentos redondos, sobre a bexiga.' + A90,
  'pelve-fem': 'Pelve feminina vista de cima: útero, ovários, reto e bexiga.' + A90,
  vagina: 'Corte transversal da pelve feminina: bexiga e uretra na frente, vagina no meio e canal anal atrás.' + A90,
});
Object.assign(TOOTH_SINGLE, {
  cav_nasal: ['palato-duro'], faringe: ['vago', 'laringe'], laringe_r: ['laringe', 'pregas-vocais', 'laringe-aberta'], traqueia: ['traqueia', 'carotida-comum'],
  bronquios: ['pulmao-dir', 'traqueia'], pulmao_dir: ['pulmao-dir', 'coracao-pulmoes'], pulmao_esq: ['pulmao-esq', 'coracao-pulmoes'], diafragma: ['coracao-dissec'],
  coracao: ['coracao-dissec', 'coracao-pulmoes', 'aorta'], atrio_dir: ['atrios', 'aorta'], atrio_esq: ['valva-mitral', 'atrios'], ventr_dir: ['coracao-dissec'], ventr_esq: ['valva-mitral', 'coracao-dissec'],
  valva_aortica: ['valvas-aorticas', 'tronco-pulmonar'], coronarias: ['valvas-aorticas', 'coracao-dissec'], aorta: ['aorta', 'traqueia'], tronco_pulm: ['tronco-pulmonar', 'atrios'],
  veias_pulm: ['coracao-pulmoes'], cavas: ['aorta', 'coracao-dissec'],
  encefalo: ['lobos-cerebro', 'nucleos-base'], lobo_frontal: ['lobos-cerebro'], lobo_parietal: ['nucleos-base'], lobo_temporal: ['lobos-cerebro'], lobo_occipital: ['lobos-cerebro', 'ventriculos'],
  insula: ['nucleos-base'], corpo_caloso: ['nucleos-base', 'ventriculos'], diencefalo: ['ventriculos', 'ponte-bulbo'], cerebelo: ['cerebelo', 'lobos-cerebro'],
  tronco_encef: ['ponte-bulbo', 'cerebelo'], medula: ['medula'], nervo_vago: ['vago', 'traqueia', 'carotida-comum'], nervo_optico: ['ponte-bulbo', 'carotida-interna-cranio'],
  simpatico: ['carotida-interna'], intercostais: ['medula'], plexo_braq: ['medula'],
  pelve: ['pelve-masc', 'pelve-fem'], testiculo: ['testiculo'], epididimo: ['testiculo'], ducto_def: ['pelve-masc', 'testiculo'], gl_seminal: ['vesiculas-seminais', 'pelve-masc'],
  prostata: ['pelve-masc'], uretra: ['vagina'], bexiga: ['pelve-masc', 'pelve-fem'], penis: ['pelve-masc'],
  utero: ['utero', 'pelve-fem'], ovarios: ['utero', 'pelve-fem'], vagina: ['vagina', 'pelve-fem'],
});

// ---------- Pranchas do Gray (1918, domínio público): por estrutura, senão a da aba ----------
const PLATES = {
  Gray378: 'Músculos da cabeça, da face e do pescoço', Gray381: 'Músculos ao redor da boca', Gray382: 'Músculo temporal',
  Gray309: 'Articulação temporomandibular, vista lateral', Gray311: 'Corte sagital da articulação temporomandibular',
  Gray777: 'Nervos da órbita (nervo oftálmico), vista lateral', Gray778: 'Distribuição dos nervos maxilar e mandibular', Gray788: 'Esquema do nervo facial e suas comunicações',
  Gray385: 'Músculos do pescoço, vista lateral', Gray507: 'Artéria carótida externa e seus ramos', Gray508: 'Artérias da face e do couro cabeludo',
  Gray511: 'Esquema dos ramos da artéria maxilar', Gray513: 'Artérias carótida interna e vertebral, lado direito',
};
const PLATE_FOR = { orbicular_boca: 'Gray381', bucinador: 'Gray381', levantador_angulo: 'Gray381', depressor: 'Gray381', facial: 'Gray788', temporal: 'Gray382', disco: 'Gray311', pterigoideo_lateral: 'Gray311', v1: 'Gray777',
  art_facial: 'Gray508', art_temporal_superficial: 'Gray508', art_occipital: 'Gray508', art_maxilar: 'Gray511', art_alveolar_inferior: 'Gray511', art_carotida_interna: 'Gray513', art_oftalmica: 'Gray513' };
const PLATE_CAT = { face: 'Gray378', mast: 'Gray378', atm: 'Gray309', trig: 'Gray778', supra: 'Gray385', pescoco: 'Gray385', olhos: 'Gray777', art: 'Gray507' };
const plateFor = it => PLATE_FOR[it.id] || PLATE_CAT[it.cat] || null;

export { CLIPS, VIDEOS, EXTRA, videosFor, PHOTO, photosFor, YT, ytUrl, PLATES, plateFor };
