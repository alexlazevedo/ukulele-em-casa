// Trastes e dedos na ordem das cordas 4-3-2-1 (G C E A). 0 = corda solta.
const PC = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const NOTE_PT = ['Dó', 'Dó#', 'Ré', 'Mi♭', 'Mi', 'Fá', 'Fá#', 'Sol', 'Lá♭', 'Lá', 'Si♭', 'Si'];
const ROOT = { C: 0, 'C#': 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, Ab: 8, A: 9, Bb: 10, B: 11 };
// sufixo: [nome, intervalos, intervalos que o ukulele pode omitir]
const QUAL = {
  '': ['maior', [0, 4, 7], []], m: ['menor', [0, 3, 7], []], '7': ['com sétima', [0, 4, 7, 10], [7]],
  maj7: ['com sétima maior', [0, 4, 7, 11], []], m7: ['menor com sétima', [0, 3, 7, 10], []],
  sus4: ['com quarta suspensa', [0, 5, 7], []], '7sus4': ['com sétima e quarta', [0, 5, 7, 10], []],
  add9: ['com nona adicionada', [0, 2, 4, 7], []], '9': ['com nona', [0, 2, 4, 7, 10], [0, 7]],
  dim7: ['diminuto', [0, 3, 6, 9], []], aug: ['aumentado', [0, 4, 8], []],
  m7b5: ['meio-diminuto', [0, 3, 6, 10], []], m6: ['menor com sexta', [0, 3, 7, 9], []]
};
const LEVELS = { b: 'Básico', i: 'Intermediário', a: 'Avançado' };
const CHORDS = {
  b: `C 0003 0003|Am 2000 2000|F 2010 2010|C7 0001 0001|Am7 0000 0000|A 2100 2100|A7 0100 0100|G7 0212 0213|G 0232 0132|Em 0432 0321|Dm 2210 2310|D 2220 1230|E7 1202 1203|Cmaj7 0002 0002|Em7 0202 0102`,
  i: `Bb 3211 3211|Gm 0231 0231|Bm 4222 3111|Cm 0333 0111|E 4442 2341|Fm 1013 1024|F#m 2120 2130|C#m 1104 1204|Eb 0331 0231|B 4322 3211|D7 2223 1112|B7 2322 1211|F7 2310 2310|Bb7 1211 1211|Dm7 2213 2314|Gm7 0211 0211|Fmaj7 2413 2413|Gmaj7 0222 0111|Amaj7 1100 1200|Bbmaj7 3210 3210|Csus4 0013 0013|Dsus4 0230 0120|Gsus4 0233 0123|Asus4 2200 1200|Cadd9 0203 0102|Fadd9 0010 0010`,
  a: `Ab 5343 3121|C# 1114 1114|F# 3121 3121|Bbm 3111 3111|Ebm 3321 3421|G#m 4342 3241|Bm7 2222 1111|Cm7 3333 1111|C#m7 4444 1111|Fm7 1313 1314|F#m7 2424 1314|Dmaj7 2224 1113|Ebmaj7 3335 1113|C9 0201 0201|D9 2423 1312|F9 2333 1234|G9 2212 2314|A9 0102 0102|Cdim7 2323 1324|C#dim7 0101 0102|Ddim7 1212 1324|Caug 1003 1003|Gaug 0332 0231|Bm7b5 2212 2314|Dm7b5 1213 1213|Cm6 2333 1234|A7sus4 0200 0100|C7sus4 0011 0011|D7sus4 2233 1123|E7sus4 2202 1203|G7sus4 0213 0213`
};
const CH = {};
for (const lv in CHORDS) for (const s of CHORDS[lv].split('|')) {
  const [name, fr, fg] = s.split(' '), root = name.match(/^[A-G][#b]?/)[0], q = name.slice(root.length);
  CH[name] = { name, lv, root, q, frets: [...fr].map(Number), fingers: [...fg].map(Number), pt: NOTE_PT[ROOT[root]].replace('Lá♭', root === 'G#' ? 'Sol#' : 'Lá♭') + ' ' + QUAL[q][0] };
}

const TUNINGS = {
  gcea: ['Padrão, G C E A', [67, 60, 64, 69]],
  adfb: ['Em Ré, A D F# B (ukulele pequeno)', [69, 62, 66, 71]],
  picc: ['Piccolo, D G B E agudo', [74, 67, 71, 76]],
  half: ['Meio tom abaixo, F# B D# G#', [66, 59, 63, 68]],
  lowg: ['G grave, G C E A', [55, 60, 64, 69]],
  bari: ['Barítono, D G B E', [50, 55, 59, 64]]
};

/* Exercícios
   strum: um acorde por compasso; pat tem 2 casas por tempo: D baixo, U cima, x abafado, - passa sem tocar
   pick:  pat é uma lista de casas, cada uma com os números das cordas tocadas
   mel:   notas "corda:traste:tempos" */
const ISLAND = 'D-DU-UDU';
const LESSONS = [
  { id: 'b1', lv: 'b', t: 'Conhecer o ukulele', min: 5, goal: 'Segurar sem esforço e saber o nome das quatro cordas.',
    steps: ['Encoste o ukulele no peito e prenda-o de leve com o antebraço direito. A mão esquerda só apoia o braço.', 'As cordas são contadas de baixo para cima: 1 é Lá (A), 2 é Mi (E), 3 é Dó (C) e 4 é Sol (G), a mais perto do seu rosto.', 'Os dedos da mão esquerda também têm número: indicador 1, médio 2, anelar 3 e mínimo 4. Os desenhos de acordes usam esses números.', 'Toque cada corda solta com o polegar, dizendo o nome dela em voz alta.'],
    pass: 'Você toca a corda certa quando alguém diz o número.',
    ex: [{ type: 'mel', t: 'Cordas soltas, da 4 à 1', bpm: 60, beats: 4, notes: '4:0:1 3:0:1 2:0:1 1:0:1 1:0:1 2:0:1 3:0:1 4:0:1' }] },
  { id: 'b2', lv: 'b', t: 'O primeiro acorde: C', min: 8, goal: 'Tocar o Dó maior limpo, com pulso firme.',
    steps: ['Ponha o anelar (3) na corda 1, terceiro traste. Fique perto do ferrinho, sem ficar em cima dele.', 'Toque corda por corda. Se uma soar abafada, curve mais o dedo.', 'Passe a unha do indicador para baixo, por todas as cordas, onde o braço encontra o corpo.', 'Conte 1, 2, 3, 4 em voz alta e dê uma batida por número.'],
    pass: 'Quatro compassos seguidos sem parar e sem corda abafada.',
    ex: [{ type: 'strum', t: 'Dó, uma batida por tempo', bpm: 60, beats: 4, chords: 'C C C C', pat: 'D-D-D-D-' }] },
  { id: 'b3', lv: 'b', t: 'Trocar entre Am e F', min: 10, goal: 'Mudar de acorde sem perder o tempo.',
    steps: ['No Am, só o médio (2) aperta: corda 4, segundo traste.', 'Para o F, deixe o médio onde está e ponha o indicador (1) na corda 2, primeiro traste. Esse dedo que não sai do lugar é o seu guia.', 'Troque em silêncio dez vezes, só com a mão esquerda.', 'Depois toque com o exercício. Se atrasar, baixe a velocidade e não pare a mão direita.'],
    pass: 'Oito compassos sem buraco entre os acordes.',
    ex: [{ type: 'strum', t: 'Am e F', bpm: 60, beats: 4, chords: 'Am F Am F', pat: 'D-D-D-D-' }, { type: 'strum', t: 'C e Am', bpm: 60, beats: 4, chords: 'C Am C Am', pat: 'D-D-D-D-' }] },
  { id: 'b4', lv: 'b', t: 'Quatro acordes de muitas músicas', min: 12, goal: 'Juntar C, Am, F e G7 em uma volta completa.',
    steps: ['Monte o G7: indicador na corda 2, traste 1; médio na corda 3, traste 2; anelar na corda 1, traste 2. Forma um triângulo.', 'Treine só a passagem de F para G7, que é a mais difícil. O indicador já está no lugar certo nos dois.', 'Faça a volta inteira devagar: C, Am, F, G7 e de novo C.'],
    pass: 'Quatro voltas seguidas a 70 batidas por minuto.',
    ex: [{ type: 'strum', t: 'A volta completa', bpm: 64, beats: 4, chords: 'C Am F G7', pat: 'D-D-D-D-' }] },
  { id: 'b5', lv: 'b', t: 'Primeira música: Marcha soldado', min: 10, goal: 'Cantar e tocar ao mesmo tempo com dois acordes.',
    steps: ['A música inteira usa só C e G7.', 'Toque primeiro sem cantar, até a mão direita andar sozinha.', 'Depois cante a letra que aparece embaixo de cada compasso. Uma pessoa pode tocar e a outra cantar.'],
    pass: 'A música do começo ao fim, cantando.',
    ex: [{ type: 'strum', t: 'Marcha soldado', bpm: 76, beats: 4, chords: 'C G7 G7 C', pat: 'D-D-D-D-', lyr: ['Marcha soldado', 'cabeça de papel', 'quem não marchar direito', 'vai preso pro quartel'] }] },
  { id: 'b6', lv: 'b', t: 'Batida para baixo e para cima', min: 10, goal: 'Pôr o movimento de subida entre os tempos.',
    steps: ['Conte “1 e 2 e 3 e 4 e”. O número é para baixo e o “e” é para cima.', 'Na subida, pegue só duas ou três cordas, de leve, com a ponta do dedo.', 'A mão nunca para: ela sobe e desce como um pêndulo mesmo quando não toca.'],
    pass: 'O pulso continua igual quando você troca de acorde.',
    ex: [{ type: 'strum', t: 'Baixo e cima', bpm: 60, beats: 4, chords: 'C C F F', pat: 'DUDUDUDU' }, { type: 'strum', t: 'Atirei o pau no gato', bpm: 66, beats: 2, chords: 'C G7 G7 C F C G7 C', pat: 'D-DU', lyr: ['(ati)rei o pau no', 'gato-to, mas o', 'gato-to não mor-', 'reu-reu-reu, dona', 'Chica-ca admi-', 'rou-se-se do', 'berro, do berro que o gato', 'deu'] }] },
  { id: 'b7', lv: 'b', t: 'Primeira melodia: Brilha, brilha', min: 12, goal: 'Ler a tablatura e tocar uma nota por vez.',
    steps: ['Na tablatura, cada linha é uma corda. A de cima é a corda 1 (A) e a de baixo é a corda 4 (G).', 'O número diz o traste, e 0 é a corda solta.', 'Use um dedo por traste: 1 no primeiro, 2 no segundo, 3 no terceiro.', 'Toque com o polegar. As notas mais compridas valem dois tempos.'],
    pass: 'A melodia inteira sem olhar para a mão direita.',
    ex: [{ type: 'mel', t: 'Brilha, brilha, estrelinha', bpm: 72, beats: 4, notes: '3:0:1 3:0:1 2:3:1 2:3:1 1:0:1 1:0:1 2:3:2 2:1:1 2:1:1 2:0:1 2:0:1 3:2:1 3:2:1 3:0:2' }] },

  { id: 'i1', lv: 'i', t: 'A batida mais usada no ukulele', min: 12, goal: 'Tocar baixo, baixo-cima, cima-baixo-cima sem travar.',
    steps: ['Fale o ritmo antes de tocar: “baixo, baixo-cima, cima-baixo-cima”.', 'No tempo 3 a mão desce no ar, sem tocar. É esse silêncio que dá o balanço.', 'Pratique com um acorde só. Troque de acorde quando a mão direita não precisar mais de atenção.'],
    pass: 'Dois minutos seguidos a 90 batidas por minuto.',
    ex: [{ type: 'strum', t: 'Um acorde só', bpm: 66, beats: 4, chords: 'C C C C', pat: ISLAND }, { type: 'strum', t: 'Com a volta de quatro acordes', bpm: 72, beats: 4, chords: 'C Am F G7', pat: ISLAND }] },
  { id: 'i2', lv: 'i', t: 'Tom de Sol: G, D, Em e C', min: 15, goal: 'Trocar entre acordes que usam três dedos.',
    steps: ['No D, tente pôr os três dedos juntos no traste 2. Se ficar apertado, use só o médio e o anelar, com um deles cobrindo duas cordas.', 'De G para Em, pense no movimento inteiro da mão, não em cada dedo.', 'Treine cada par por um minuto no treino de trocas, no fim da página de lições.'],
    pass: 'A sequência com a batida da lição anterior, a 80 batidas por minuto.',
    ex: [{ type: 'strum', t: 'G, D, Em, C', bpm: 60, beats: 4, chords: 'G D Em C', pat: 'D-D-D-DU' }, { type: 'strum', t: 'Com a batida completa', bpm: 72, beats: 4, chords: 'G D Em C', pat: ISLAND }] },
  { id: 'i3', lv: 'i', t: 'Valsa em três tempos', min: 10, goal: 'Sentir o compasso 3/4.',
    steps: ['Conte “1, 2, 3”, com o 1 mais forte.', 'No tempo 1, toque a corda 4 com o polegar. Nos tempos 2 e 3, passe o indicador nas outras três cordas.', 'Depois experimente a versão batida, com uma subida no fim.'],
    pass: 'O acento cai sempre no 1.',
    ex: [{ type: 'pick', t: 'Polegar e acorde', bpm: 84, beats: 3, chords: 'C Am F G7', pat: '4 321 321' }, { type: 'strum', t: 'Valsa batida', bpm: 84, beats: 3, chords: 'C Am F G7', pat: 'D-D-DU' }] },
  { id: 'i4', lv: 'i', t: 'Dedilhado', min: 15, goal: 'Tocar os acordes corda por corda, com som parelho.',
    steps: ['Polegar nas cordas 4 e 3, indicador na 2 e médio na 1.', 'Deixe o acorde montado o compasso inteiro, para as notas soarem juntas.', 'Procure o mesmo volume em todas as cordas antes de aumentar a velocidade.'],
    pass: 'Quatro voltas sem errar de corda.',
    ex: [{ type: 'pick', t: 'Sobe: 4, 3, 2, 1', bpm: 60, beats: 4, chords: 'C Am F G7', pat: '4 3 2 1 4 3 2 1' }, { type: 'pick', t: 'Sobe e desce', bpm: 60, beats: 4, chords: 'C Am F G7', pat: '4 3 2 1 2 3 2 1' }] },
  { id: 'i5', lv: 'i', t: 'Meia pestana: o acorde Bb', min: 15, goal: 'Apertar duas cordas com um dedo só.',
    steps: ['Deite o indicador nas cordas 1 e 2, no primeiro traste. Vire um pouco o dedo para usar a lateral, que é mais firme.', 'Some o médio na corda 3, traste 2, e o anelar na corda 4, traste 3.', 'Se cansar, solte e descanse. Em ukulele pequeno o espaço é curto, então aproxime o cotovelo do corpo.'],
    pass: 'As quatro cordas do Bb soam limpas.',
    ex: [{ type: 'strum', t: 'F, Bb, C7', bpm: 60, beats: 4, chords: 'F Bb C7 F', pat: 'D-D-D-D-' }, { type: 'strum', t: 'Gm, C7, F, Dm', bpm: 66, beats: 4, chords: 'Gm C7 F Dm', pat: ISLAND }] },
  { id: 'i6', lv: 'i', t: 'Melodia: Ode à alegria', min: 12, goal: 'Tocar uma melodia de Beethoven em duas frases.',
    steps: ['Use um dedo por traste, como na lição da estrelinha.', 'Alterne indicador e médio na mão direita.', 'Repare no fim de cada frase: uma nota longa, uma curta e outra longa.'],
    pass: 'As duas frases ligadas, sem pausa no meio.',
    ex: [{ type: 'mel', t: 'Ode à alegria', bpm: 88, beats: 4, notes: '2:0:1 2:0:1 2:1:1 2:3:1 2:3:1 2:1:1 2:0:1 3:2:1 3:0:1 3:0:1 3:2:1 2:0:1 2:0:1.5 3:2:.5 3:2:2 2:0:1 2:0:1 2:1:1 2:3:1 2:3:1 2:1:1 2:0:1 3:2:1 3:0:1 3:0:1 3:2:1 2:0:1 3:2:1.5 3:0:.5 3:0:2' }] },

  { id: 'a1', lv: 'a', t: 'Batida abafada (chunk)', min: 15, goal: 'Usar a mão direita como percussão.',
    steps: ['Desça com o indicador e, no mesmo gesto, encoste a lateral da palma nas cordas. O som é um estalo seco, sem nota.', 'Treine só o estalo nos tempos 2 e 4.', 'Encaixe as subidas em volta dele, sempre com a mão solta.'],
    pass: 'O estalo tem o mesmo volume das outras batidas.',
    ex: [{ type: 'strum', t: 'Estalo no 2 e no 4', bpm: 72, beats: 4, chords: 'Am Am F F', pat: 'D-x-D-x-' }, { type: 'strum', t: 'Com subidas', bpm: 80, beats: 4, chords: 'Am F C G', pat: 'D-xU-UxU' }] },
  { id: 'a2', lv: 'a', t: 'Acordes que andam pelo braço', min: 15, goal: 'Usar uma forma só para vários acordes.',
    steps: ['Com o indicador nas quatro cordas do traste 2, você tem Bm7.', 'Suba a mesma forma um traste e vira Cm7. Mais um traste e vira C#m7.', 'Alivie a pressão ao deslizar, sem tirar o dedo das cordas.', 'A forma do Bb também anda: dois trastes acima ela vira C.'],
    pass: 'O deslize não faz ruído e o acorde chega no tempo.',
    ex: [{ type: 'strum', t: 'A mesma forma subindo', bpm: 66, beats: 4, chords: 'Bm7 Cm7 C#m7 Cm7', pat: 'D-D-D-DU' }, { type: 'strum', t: 'Bm7, E7, Amaj7', bpm: 76, beats: 4, chords: 'Bm7 E7 Amaj7 F#m7', pat: ISLAND }] },
  { id: 'a3', lv: 'a', t: 'Balanço de bossa', min: 15, goal: 'Tocar um ritmo sincopado com acordes de sétima.',
    steps: ['Bata o pé nos quatro tempos. O segundo toque do compasso cai fora dele, no “e” do 2.', 'Puxe as quatro cordas ao mesmo tempo, com polegar, indicador, médio e anelar, em vez de bater.', 'Abafe um pouco com a mão esquerda logo depois de cada toque.'],
    pass: 'O pé continua regular enquanto a mão toca fora do tempo.',
    ex: [{ type: 'pick', t: 'Dm7, G7, Cmaj7, A7', bpm: 100, beats: 4, chords: 'Dm7 G7 Cmaj7 A7', pat: '4321 - - 4321 - - 4321 -' }] },
  { id: 'a4', lv: 'a', t: 'Harmonia de jazz: ii, V, I', min: 20, goal: 'Reconhecer e tocar a cadência mais comum do jazz.',
    steps: ['Em Dó, a cadência é Dm7, G9 e Cmaj7. O primeiro acorde prepara, o segundo cria tensão e o terceiro resolve.', 'O G9 daqui não tem a nota Sol. O ouvido completa, porque os outros sons já dizem qual é o acorde.', 'O A9 no fim serve para voltar ao Dm7.', 'Depois toque a mesma ideia em Fá: Gm7, C9, Fmaj7.'],
    pass: 'Você toca nos dois tons sem olhar os desenhos.',
    ex: [{ type: 'strum', t: 'Em Dó', bpm: 84, beats: 4, chords: 'Dm7 G9 Cmaj7 A9', pat: 'D-xUD-x-' }, { type: 'strum', t: 'Em Fá', bpm: 84, beats: 4, chords: 'Gm7 C9 Fmaj7 D9', pat: 'D-xUD-x-' }] },
  { id: 'a5', lv: 'a', t: 'Polegar alternado', min: 20, goal: 'Manter um baixo constante enquanto os dedos fazem a melodia.',
    steps: ['O polegar toca as cordas 4 e 3 em todos os tempos e nunca para.', 'O indicador e o médio entram entre os tempos, nas cordas 2 e 1.', 'Aprenda primeiro só o polegar. Acrescente um dedo por vez.'],
    pass: 'O polegar segue regular a 80 batidas por minuto.',
    ex: [{ type: 'pick', t: 'Só o polegar', bpm: 66, beats: 4, chords: 'C Am F G7', pat: '4 - 3 - 4 - 3 -' }, { type: 'pick', t: 'Padrão completo', bpm: 60, beats: 4, chords: 'C Am F G7', pat: '41 - 3 2 4 1 3 2' }] },
  { id: 'a6', lv: 'a', t: 'Greensleeves', min: 20, goal: 'Subir até o traste 8 em uma melodia em compasso de seis.',
    steps: ['Sinta dois grupos de três em cada compasso.', 'No trecho que passa do traste 5, leve a mão toda para cima e use o mínimo no traste 8.', 'Quando a melodia estiver firme, acrescente Am, G e E7 no começo dos compassos.'],
    pass: 'A frase inteira com as mudanças de posição sem interrupção.',
    ex: [{ type: 'mel', t: 'Greensleeves, primeira parte', bpm: 126, beats: 3, pickup: 1, notes: '1:0:1 1:3:2 1:5:1 1:7:1.5 1:8:.5 1:7:1 1:5:2 1:2:1 2:3:1.5 1:0:.5 1:2:1 1:3:2 1:0:1 1:0:1.5 2:4:.5 1:0:1 1:2:2 2:4:1 2:0:2' }] }
];
if (typeof module !== 'undefined') module.exports = { CH, QUAL, ROOT, LESSONS, TUNINGS };
