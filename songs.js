/* Músicas. Só entram com letra as que estão em domínio público (autor morto há mais de 70 anos, ou tradicional).
   Cada verso é uma lista de "sílaba:nota:tempos". [X] antes da sílaba muda o acorde.
   nota: c a b = oitava do Dó solto do ukulele, C a B = oitava de cima, # sustenido, - sem melodia-guia.
   sílaba terminada em - continua na próxima; _ prolonga a anterior; ~ é espaço. */
const SONGS = [
  { id: 'rua', lv: 'b', t: 'Se esta rua fosse minha', by: 'Tradicional brasileira', beats: 2, pickup: 0, bpm: 72, pat: 'D-DU',
    tip: 'Três acordes menores e bem lentos. Em alguns arranjos o E7 aparece como E.',
    lines: ['[Am](Se~esta)~rua,~se~esta:-:2 rua~fosse:-:2 [E7]minha,:-:2 eu~man-:-:2', 'dava,~eu~man-:-:2 dava~ladri-:-:2 [Am]lhar:-:2 com~pe-:-:2', 'drinhas,~com~pe-:-:2 drinhas~de~bri-:-:2 [Dm]lhantes:-:2 para~o:-:2', '[E7]meu,~para~o:-:2 meu~amor~pas-:-:2 [Am]sar.:-:2 Nesta:-:2',
      'rua,~nesta:-:2 rua~tem~um:-:2 [E7]bosque:-:2 que~se:-:2', 'chama,~que~se:-:2 chama~soli-:-:2 [Am]dão.:-:2 Dentro:-:2', 'dele,~dentro:-:2 dele~mora~um:-:2 [Dm]anjo:-:2 que~rou-:-:2', '[E7]bou,~que~rou-:-:2 bou~meu~cora-:-:2 [Am]ção.:-:4'] },
  { id: 'aloha', lv: 'b', t: 'Aloha ʻOe (refrão)', by: 'Rainha Liliʻuokalani, Havaí, 1878', beats: 4, pickup: 0, bpm: 84, pat: 'D-DU-UDU',
    tip: 'A canção mais famosa do Havaí, terra do ukulele. Cada linha do refrão ocupa quatro compassos calmos.',
    lines: ['[F]Aloha:-:4 ʻoe,:-:4 [C]aloha:-:4 ʻoe:-:4', '[G7]E~ke~onaona:-:4 noho~i~ka:-:4 [C]lipo:-:4 [C7]_:-:4', '[F]One~fond~em-:-:4 brace,:-:4 [C]a~hoʻi~aʻe:-:4 au:-:4', '[G7]Until~we:-:4 meet~a-:-:4 [C]gain.:-:8'] },
  { id: 'saints', lv: 'b', t: 'When the Saints Go Marching In', by: 'Tradicional americana', beats: 4, pickup: 3, bpm: 112, pat: 'D-DUD-DU',
    tip: 'Começa com três notas antes do primeiro acorde. Espere o “saints” para bater.',
    lines: ['Oh,:c:1 when:e:1 the:f:1 [C]saints:g:5', 'go:c:1 march-:e:1 ing:f:1 in,:g:5', 'oh,:c:1 when:e:1 the:f:1 saints:g:2 go:e:2 march-:c:2 ing:e:2 [G7]in,:d:5', 'oh,:e:1 Lord,:e:1 I:d:1 [C]want:c:3 to:c:1 [C7]be:e:2 in:g:1 that:g:1 [F]num-:g:1 ber,:f:5', 'when:e:1 the:f:1 [C]saints:g:2 go:e:2 [G7]march-:c:2 ing:d:2 [C]in.:c:5'] },
  { id: 'noite', lv: 'b', t: 'Noite feliz', by: 'Franz Gruber e Joseph Mohr, 1818. Versão de Pedro Sinzig', beats: 3, pickup: 0, bpm: 84, pat: 'D-D-D-',
    tip: 'Valsa lenta. Os acordes são fáceis; a melodia sobe até o traste 8, então comece só pelo acompanhamento.',
    lines: ['[C]Noi-:g:1.5 te:a:.5 fe-:g:1 liz!:e:3 Noi-:g:1.5 te:a:.5 fe-:g:1 liz!:e:3', '[G7]Ó:D:2 Se-:D:1 nhor,:b:3 [C]Deus:C:2 de~a-:C:1 mor,:g:3', '[F]po-:a:2 bre-:a:1 zi-:C:1.5 nho:b:.5 nas-:a:1 [C]ceu:g:1.5 em:a:.5 Be-:g:1 lém.:e:3', '[F]Eis:a:2 na:a:1 la-:C:1.5 pa:b:.5 Je-:a:1 [C]sus,:g:1.5 nos-:a:.5 so:g:1 bem.:e:3', '[G7]Dor-:D:2 me~em:D:1 paz,:F:1.5 ó:D:.5 Je-:b:1 [C]sus!:C:3 _:E:3', 'Dor-:C:1 me~em:g:1 paz,:e:1 [G7]ó:g:1.5 Je-:f:.5 _:d:1 [C]sus!:c:6'],
    more: ['Noite feliz! Noite feliz!\nEis que, no ar, vêm cantar\naos pastores os anjos dos céus,\nanunciando a chegada de Deus,\nde Jesus Salvador!'] },
  { id: 'susanna', lv: 'b', t: 'Oh! Susanna', by: 'Stephen Foster, 1848', beats: 4, pickup: 1, bpm: 168, pat: 'D---D-U-',
    tip: 'Fica animada depois que a troca de C para G7 estiver automática. Comece bem mais devagar.',
    lines: ['I:c:.5 _:d:.5 [C]came:e:1 from:g:1 Al-:g:1.5 a-:a:.5 ba-:g:1 ma:e:1 with:c:1.5 my:d:.5 ban-:e:1 jo:e:1 on:d:1 my:c:1 [G7]knee,:d:3', 'I’m:c:.5 _:d:.5 [C]goin’:e:1 to:g:1 Lou’-:g:1.5 si-:a:.5 a-:g:1 na,:e:1 my:c:1.5 true:d:.5 love:e:2 [G7]for:d:1 to:d:1 [C]see.:c:3', 'It:c:.5 _:d:.5 rained:e:1 all:g:1 night:g:1.5 the:a:.5 day:g:1 I:e:1 left,:c:1.5 the:d:.5 wea-:e:1 ther:e:1 it:d:1 was:c:1 [G7]dry,:d:3', 'the:c:.5 _:d:.5 [C]sun:e:1 so:g:1 hot:g:1.5 I:a:.5 froze:g:1 to:e:1 death,:c:1.5 Su-:d:.5 san-:e:1 na,:e:1 [G7]don’t:d:1 you:d:1 [C]cry.:c:4', '[F]Oh!:f:2 Su-:f:2 san-:a:1 na,:a:2 oh,:a:1 [C]don’t:g:1 you:g:1 cry:e:1 for:c:1 [G7]me,:d:3', 'I:c:.5 _:d:.5 [C]come:e:1 from:g:1 Al-:g:1.5 a-:a:.5 ba-:g:1 ma:e:1 with:c:1.5 my:d:.5 ban-:e:1 jo:e:1 [G7]on:d:1 my:d:1 [C]knee.:c:3'] },
  { id: 'jingle', lv: 'i', t: 'Jingle Bells (refrão)', by: 'James Pierpont, 1857', beats: 4, pickup: 0, bpm: 120, pat: 'D-DUD-DU',
    tip: 'O D7 passa rápido, por um compasso só. Prepare os dedos durante o “ride in a”.',
    lines: ['[C]Jin-:e:1 gle:e:1 bells,:e:2 jin-:e:1 gle:e:1 bells,:e:2', 'jin-:e:1 gle:g:1 all:c:1.5 the:d:.5 [C7]way!:e:4', '[F]Oh,:f:1 what:f:1 fun:f:1.5 it:f:.5 [C]is:f:1 to:e:1 ride:e:1 in:e:.5 a:e:.5 [D7]one-:e:1 horse:d:1 o-:d:1 pen:e:1 [G7]sleigh.:d:2 Hey!:g:2', '[C]Jin-:e:1 gle:e:1 bells,:e:2 jin-:e:1 gle:e:1 bells,:e:2', 'jin-:e:1 gle:g:1 all:c:1.5 the:d:.5 [C7]way!:e:4', '[F]Oh,:f:1 what:f:1 fun:f:1.5 it:f:.5 [C]is:f:1 to:e:1 ride:e:1 in:e:.5 a:e:.5 [G7]one-:g:1 horse:g:1 o-:f:1 pen:d:1 [C]sleigh.:c:4'] },
  { id: 'grace', lv: 'i', t: 'Amazing Grace', by: 'John Newton, 1779. Melodia New Britain', beats: 3, pickup: 1, bpm: 76, pat: 'D-D-DU',
    tip: 'Boa para treinar o Bb com calma. Deixe cada acorde soar até o próximo.',
    lines: ['A-:c:1 [F]ma-:f:2 zing:a:.5 _:f:.5 grace,:a:2 how:g:1 [Bb]sweet:f:2 the:d:1 [F]sound,:c:2', 'that:c:1 saved:f:2 a:a:.5 _:f:.5 wretch:a:2 like:g:1 [C7]me!:C:5', 'I:a:1 [F]once:C:2 was:a:.5 _:f:.5 lost,:a:2 but:g:1 [Bb]now:f:2 am:d:1 [F]found,:c:2', 'was:c:1 blind,:f:2 but:a:.5 _:f:.5 [C7]now:a:2 I:g:1 [F]see.:f:5'],
    more: ['’Twas grace that taught my heart to fear,\nand grace my fears relieved.\nHow precious did that grace appear\nthe hour I first believed!'] },
  { id: 'parabens', lv: 'i', t: 'Parabéns pra você', by: 'Melodia de Patty e Mildred Hill, 1893', beats: 3, pickup: 1, bpm: 92, pat: 'D-D-D-', nolyr: true,
    tip: 'A letra em português é de Berta Celeste e ainda tem direitos autorais, por isso não aparece aqui. A melodia é livre, e a letra você já sabe ou pode colar na etapa “Música inteira”.',
    lines: ['♪:c:.75 ♪:c:.25 [F]♪:d:1 ♪:c:1 ♪:f:1 [C7]♪:e:2', '♪:c:.75 ♪:c:.25 ♪:d:1 ♪:c:1 ♪:g:1 [F]♪:f:2', '♪:c:.75 ♪:c:.25 ♪:C:1 ♪:a:1 ♪:f:1 [Bb]♪:e:1 ♪:d:1', '♪:a#:.75 ♪:a#:.25 [F]♪:a:1 ♪:f:1 [C7]♪:g:1 [F]♪:f:2'] },
  { id: 'green', lv: 'a', t: 'Greensleeves', by: 'Tradicional inglesa, século 16', beats: 3, pickup: 1, bpm: 138, pat: 'D---U-',
    tip: 'O acorde muda em quase todo compasso. No refrão a melodia chega ao traste 10; em braço curto, toque só o acompanhamento.',
    lines: ['A-:a:1 [Am]las,:C:2 my:D:1 [C]love,:E:1.5 _:F:.5 you:E:1 [G]do:D:2 me:b:1 [Em]wrong:g:1.5 _:a:.5', 'to:b:1 [Am]cast:C:2 me:a:1 off:a:1.5 dis-:g#:.5 cour-:a:1 [E]teous-:b:2 ly,:g#:1 _:e:2', 'for:a:1 [Am]I:C:2 have:D:1 [C]loved:E:1.5 _:F:.5 you:E:1 [G]so:D:2 _:b:1 [Em]long,:g:1.5 _:a:.5', 'de-:b:1 [Am]light-:C:1.5 ing:b:.5 in:a:1 [E7]your:g#:1.5 _:f#:.5 com-:g#:1 [Am]pa-:a:3 ny.:a:3', '[C]Green-:G:3 sleeves:G:1.5 _:F#:.5 was:E:1 [G]all:D:2 my:b:1 [Em]joy,:g:1.5 _:a:.5', 'Green-:b:1 [Am]sleeves:C:2 was:a:1 my:a:1.5 _:g#:.5 de-:a:1 [E]light,:b:2 _:g#:1 _:e:3', '[C]Green-:G:3 sleeves:G:1.5 _:F#:.5 was:E:1 [G]my:D:1 heart:D:1 of:b:1 [Em]gold,:g:1.5 _:a:.5', 'and:b:1 [Am]who:C:1.5 but:b:.5 my:a:1 [E7]la-:g#:1.5 dy:f#:.5 Green-:g#:1 [Am]sleeves.:a:5'] }
];
// Sucessos ainda com direitos autorais: só a sequência de acordes, sem letra nem melodia.
// yt: vídeo do canal oficial; key: como acertar o tom com ele.
// br: música brasileira, que aparece num grupo próprio.
const HITS = [
  { id: 'babyshark', yt: 'XqZsoesa55w', key: 'O vídeo deve estar no mesmo tom dos acordes daqui. Mais para o fim ele sobe de tom.', lv: 'b', t: 'Baby Shark', by: 'Pinkfong', beats: 4, bpm: 115, pat: 'D-D-D-D-', tip: 'Para tocar com as crianças: quatro acordes que se repetem, uma batida por tempo. O gesto do tubarão fica com quem canta.', sec: [['A música toda', 'G C Em D']] },
  { id: 'tocando', br: 1, yt: 'CugYXgJ2SFI', key: 'Use um capotraste no terceiro traste para ficar no tom do vídeo.', lv: 'b', t: 'Tocando em Frente', by: 'Almir Sater e Renato Teixeira', beats: 2, bpm: 70, pat: 'D-DU', tip: 'Tranquila, como a letra pede. No refrão, C e Am trocam a cada dois tempos: treine essa troca antes.', sec: [['Estrofe', 'D D C C G G D D C C G G D D'], ['Refrão', 'C Am C Am G G C Am C Am C G G G']] },
  { id: 'belledejour', br: 1, yt: 'UxvTdW9CLfI', key: 'O vídeo deve estar no mesmo tom dos acordes daqui.', lv: 'b', t: 'La Belle de Jour', by: 'Alceu Valença', beats: 4, bpm: 103, pat: 'D-DU-UDU', tip: 'A troca de C para Em aparece o tempo todo. Quando ela sair fácil, a música sai junto.', sec: [['Estrofe', 'C Em C Em Am Em F G C Em C Em']] },
  { id: 'ohchuva', br: 1, yt: 'Veeu7KSsZ4c', key: 'Use um capotraste no quarto traste para ficar no tom do vídeo.', lv: 'b', t: 'Oh! Chuva', by: 'Falamansa', beats: 2, bpm: 136, pat: 'D-DU', tip: 'É um forró: marque forte o primeiro tempo. No refrão os acordes trocam mais rápido.', sec: [['Estrofe', 'Am Am Em Em Am Am Em Em F F C C F F E7 E7'], ['Refrão', 'Am Am F E7']] },
  { id: 'tever', br: 1, yt: 'NK88geNsUmQ', key: 'Use um capotraste no quarto traste para ficar no tom do vídeo. A duração dos acordes é aproximada: siga o vídeo.', lv: 'b', t: 'Te Ver', by: 'Skank', beats: 4, bpm: 90, pat: 'D-DU-UDU', tip: 'Só dois acordes do começo ao fim. Boa para prestar atenção na batida.', sec: [['A música toda', 'G Am']] },
  { id: 'countryroads', yt: '1vrEljMfXYo', key: 'Use um capotraste no segundo traste para ficar no tom do vídeo.', lv: 'b', t: 'Take Me Home, Country Roads', by: 'John Denver', beats: 2, bpm: 82, pat: 'D-DU', tip: 'Quatro acordes, e o refrão é ótimo para cantar em grupo. No fim da estrofe, C e G duram só dois tempos.', sec: [['Estrofe', 'G G Em Em D D C G'], ['Refrão', 'G G D D Em Em C C G G D D C C G G']] },
  { id: 'knockin', yt: 'rm9coqlk8fY', key: 'O vídeo deve estar no mesmo tom dos acordes daqui.', lv: 'b', t: 'Knockin’ on Heaven’s Door', by: 'Bob Dylan', beats: 2, bpm: 70, pat: 'D-DU', tip: 'A mesma volta serve para a estrofe e o refrão. Lenta, boa para trocar de acorde sem pressa.', sec: [['Estrofe e refrão', 'G D Am7 Am7 G D C C']] },
  { id: 'horse', yt: 'na47wMFfQCo', key: 'O vídeo deve estar no mesmo tom dos acordes daqui.', lv: 'b', t: 'A Horse with No Name', by: 'America', beats: 4, bpm: 122, pat: 'D-D-DUDU', tip: 'Só dois acordes. A gravação usa um D com notas a mais, mas o D comum combina.', sec: [['Estrofe e refrão', 'Em D']] },
  { id: 'wonderwall', yt: 'bx1Bh8ZvH84', key: 'Use um capotraste no segundo traste para ficar no tom do vídeo.', lv: 'b', t: 'Wonderwall', by: 'Oasis', beats: 2, bpm: 87, pat: 'D-DU', tip: 'Versão com acordes simples. Aqui está a volta da introdução e da estrofe; o refrão tem outra sequência.', sec: [['Introdução e estrofe', 'Em G D A']] },
  { id: 'hitroad', yt: 'sy6kbm_cEhA', key: 'Se o vídeo soar um pouco mais baixo, escolha a afinação “Meio tom abaixo” no Afinador.', lv: 'b', t: 'Hit the Road Jack', by: 'Ray Charles', beats: 2, bpm: 172, pat: 'D-D-', tip: 'Quatro acordes descendo, sempre na mesma ordem. Comece devagar e vá subindo a velocidade.', sec: [['A música toda', 'Am G F E7']] },
  { id: 'meuerro', br: 1, yt: 'Z1LMRPCbKAI', key: 'O vídeo deve estar no mesmo tom dos acordes daqui.', lv: 'i', t: 'Meu Erro', by: 'Os Paralamas do Sucesso', beats: 2, bpm: 120, pat: 'D-DU', tip: 'Repare no D que vira Dm: basta mudar um dedo de lugar e o clima muda todo. O C#m e o F#m pedem treino.', sec: [['Primeira parte', 'A A C#m C#m D D Dm Dm A A C#m C#m D D Dm Dm C#m C#m F#m F#m D D Dm Dm'], ['Final da parte', 'A E D D A E D Dm']] },
  { id: 'shotgun', yt: 'v_B3qkp4nO4', key: 'O vídeo deve estar no mesmo tom dos acordes daqui.', lv: 'i', t: 'Shotgun', by: 'George Ezra', beats: 4, bpm: 115, pat: 'D-DU-UDU', tip: 'Uma volta só, do começo ao fim. O Bb é o desafio: aprenda a troca de F para Bb e o resto é festa.', sec: [['A música toda', 'F Bb Dm C']] },
  { id: 'budapest', yt: 'VHrLPs3_1Fs', key: 'O vídeo deve estar no mesmo tom dos acordes daqui.', lv: 'i', t: 'Budapest', by: 'George Ezra', beats: 4, bpm: 130, pat: 'D-DU-UDU', tip: 'Três acordes, com bastante tempo no F. O Bb é o mais difícil.', sec: [['Estrofe', 'F F F F Bb Bb F F'], ['Refrão', 'C Bb F F']] },
  { id: 'felicidade', br: 1, yt: 's2IAZHAsoLI', key: 'O vídeo deve estar no mesmo tom dos acordes daqui.', lv: 'a', t: 'Felicidade', by: 'Marcelo Jeneci', beats: 4, bpm: 111, pat: 'D-DU-UDU', tip: 'A estrofe vai e volta entre D e G. O F# prepara a entrada do refrão, com Bm e F#m.', sec: [['Estrofe', 'D G D G D G D F#'], ['Refrão', 'Bm F#m Em A']] },
  { id: 'trembala', br: 1, yt: 'sWhy1VcvvgY', key: 'O vídeo deve estar no mesmo tom dos acordes daqui. Se soar mais alto, experimente um capotraste no segundo traste.', lv: 'i', t: 'Trem-Bala', by: 'Ana Vilela', beats: 3, bpm: 142, pat: 'D-D-DU', tip: 'Balanço de três tempos: conte 1, 2, 3. Cada acorde dura dois compassos, então dá tempo de preparar a troca.', sec: [['Estrofe', 'A A D D A A E E A A D D A A E E'], ['Refrão', 'D D E E A A D D E E A A']] },
  { id: 'eraumavez', br: 1, yt: 'xJNKT9HAXRc', key: 'Use um capotraste no terceiro traste para ficar no tom do vídeo.', lv: 'b', t: 'Era Uma Vez', by: 'Kell Smith', beats: 4, bpm: 94, pat: 'D-DU-UDU', tip: 'Só acordes básicos. Quase todos duram dois compassos, ótima para firmar a batida.', sec: [['Estrofe', 'C C F F C C F F G G Am Am G F C C'], ['Refrão', 'F G Am Am F G Am Am']] },
  { id: 'anunciacao', br: 1, yt: 'j42byy7G_Ow', key: 'O vídeo deve estar no mesmo tom dos acordes daqui. A duração de cada acorde é aproximada: siga o vídeo.', lv: 'b', t: 'Anunciação', by: 'Alceu Valença', beats: 2, bpm: 100, pat: 'D-DU', tip: 'Os compassos são curtos, de dois tempos. No refrão, treine antes a troca de F para C.', sec: [['Estrofe', 'Am Am C G Am Am C G'], ['Refrão', 'G G Em Em F C G G']] },
  { id: 'asabranca', br: 1, yt: 'zIy3EwyBBI0', key: 'O vídeo pode estar em outro tom: se não bater, experimente um capotraste.', lv: 'i', t: 'Asa Branca', by: 'Luiz Gonzaga e Humberto Teixeira', beats: 2, bpm: 100, pat: 'D-DU', tip: 'É um baião: marque forte o primeiro tempo. O D7 e o G7 avisam que o próximo acorde está chegando.', sec: [['Estrofe', 'G G C C G D7 G G G7 G7 C C D7 D7 G G']] },
  { id: 'leaozinho', br: 1, yt: '_F-UYqugVhA', key: 'O vídeo deve estar no mesmo tom dos acordes daqui. Se não bater, experimente um capotraste.', lv: 'i', t: 'O Leãozinho', by: 'Caetano Veloso', beats: 4, bpm: 136, pat: 'D-D-D-DU', tip: 'Aqui está a parte principal, que vai e volta na música. A parte do meio tem outros acordes. O Bb é o mais difícil: treine a troca de F para Bb.', sec: [['Parte principal', 'C C C G7 Am Em F Bb']] },
  { id: 'velhainfancia', br: 1, yt: 'zwqrmEMB0wc', key: 'O vídeo deve estar no mesmo tom dos acordes daqui.', lv: 'i', t: 'Velha Infância', by: 'Tribalistas', beats: 4, bpm: 166, pat: 'D---D-D-', tip: 'Três acordes em volta sem parar. Aqui está a sequência da estrofe; no refrão entra também o A.', sec: [['Estrofe', 'F#m F#m Bm E']] },
  { id: 'letitbe', yt: 'CGj85pVzRJs', key: 'O vídeo deve estar no mesmo tom dos acordes daqui.', lv: 'b', t: 'Let It Be', by: 'The Beatles', beats: 2, bpm: 72, pat: 'D-DU', tip: 'Quatro acordes básicos. Cada um dura só dois tempos: comece bem devagar.', sec: [['Estrofe', 'C G Am F C G F C'], ['Refrão', 'Am G F C C G F C']] },
  { id: 'countonme', yt: '6k8cpUkKK4c', key: 'O vídeo deve estar no mesmo tom dos acordes daqui.', lv: 'b', t: 'Count On Me', by: 'Bruno Mars', beats: 2, bpm: 88, pat: 'D-DU', tip: 'Boa para cantar com crianças. A passagem Am, G, F é a mais rápida: treine só ela primeiro.', sec: [['Estrofe', 'C C Em Em Am G F F'], ['Preparação', 'Dm Dm Em Em F F G G'], ['Refrão', 'C C Em Em Am G F F']] },
  { id: 'labamba', yt: 'ceZfF84V6UY', key: 'O vídeo deve estar no mesmo tom dos acordes daqui.', lv: 'b', t: 'La Bamba', by: 'Na versão de Los Lobos', beats: 2, bpm: 150, pat: 'D-DU', tip: 'Três acordes do começo ao fim. O C e o F são rápidos, e o G dura o dobro.', sec: [['A música toda', 'C F G G']] },
  { id: 'soulsister', yt: 'kVpv8-5XWOI', key: 'Use um capotraste no quarto traste para ficar no tom do vídeo.', lv: 'b', t: 'Hey, Soul Sister', by: 'Train', beats: 4, bpm: 97, pat: 'D-DU-UDU', tip: 'Tem ukulele na gravação original. Os quatro acordes são os mesmos de I’m Yours.', sec: [['Estrofe', 'C G Am F'], ['Refrão', 'F G C G']] },
  { id: 'standbyme', yt: 'z5i9vT8wGY8', key: 'O vídeo deve estar no mesmo tom dos acordes daqui.', lv: 'i', t: 'Stand By Me', by: 'Ben E. King', beats: 4, bpm: 118, pat: 'D-DU-UDU', tip: 'A mesma sequência do começo ao fim. Se o E for difícil, treine primeiro a troca de D para E.', sec: [['A música toda', 'A A F#m F#m D E A A']] },
  { id: 'threebirds', yt: 'HNBCVM4KbUM', key: 'O vídeo deve estar no mesmo tom dos acordes daqui.', lv: 'i', t: 'Three Little Birds', by: 'Bob Marley', beats: 4, bpm: 76, pat: '-D-D-D-D', tip: 'No reggae a mão toca entre os tempos: bata o pé no tempo e toque quando o pé sobe.', sec: [['Refrão', 'A A D A'], ['Estrofe', 'A E A D A E D A']] },
  { id: 'wonderful', yt: 'rBrd_3VMC3c', key: 'Use um capotraste no quinto traste para ficar no tom do vídeo.', lv: 'a', t: 'What a Wonderful World', by: 'Na voz de Louis Armstrong', beats: 2, bpm: 72, pat: 'D-DU', tip: 'Toque lento e suave, com o polegar. O Ab é o acorde especial da música: decore a posição antes.', sec: [['Estrofe', 'C Em F Em Dm C E7 Am Ab Ab Dm G C C'], ['Ponte', 'G G C C G G C C Am Em Am Em F Em Dm G']] },
  { id: 'hallelujah', yt: 'y8AWFf7EAc4', key: 'O vídeo deve estar no mesmo tom dos acordes daqui. Se não bater, experimente um capotraste.', lv: 'i', t: 'Hallelujah', by: 'Leonard Cohen, na voz de Jeff Buckley', beats: 3, bpm: 168, pat: 'D---D-', tip: 'Fica linda dedilhada, uma corda por tempo. Conte 1, 2, 3 e troque de acorde sempre no 1.', sec: [['Estrofe', 'C C Am Am C C Am Am F F G G C C G G C C F G Am Am F F G G Em Em Am Am'], ['Refrão', 'F F Am Am F F C G C C G G']] },
  { id: 'sunshine', yt: '6-Gji-v0yI4', key: 'Se os acordes não baterem com o vídeo, ele está em outro tom: experimente um capotraste.', lv: 'b', t: 'You Are My Sunshine', by: 'Jimmie Davis', beats: 4, bpm: 100, pat: 'D-DUD-DU', tip: 'Quase tudo é C e F. O C7 avisa que o F vem a seguir.', sec: [['Refrão', 'C C C C7 F F C C7 F F C C C G7 C C']] },
  { id: 'yours', yt: 'EkHTsc9PU2A', key: 'O vídeo está meio tom abaixo dos acordes daqui. Para tocar junto, escolha a afinação “Meio tom abaixo” no Afinador.', lv: 'b', t: 'I’m Yours', by: 'Jason Mraz', beats: 4, bpm: 76, pat: 'D-DU-UDU', tip: 'Quatro acordes que se repetem. Troque sem pressa: cada acorde dura um compasso.', sec: [['Estrofe e refrão', 'C G Am F']] },
  { id: 'riptide', yt: 'uJ_1HMAGb4k', key: 'Use um capotraste no primeiro traste para ficar no tom do vídeo.', lv: 'b', t: 'Riptide', by: 'Vance Joy', beats: 4, bpm: 100, pat: 'D-DU-UDU', tip: 'Três acordes do começo ao fim da estrofe, com a batida mais usada no ukulele.', sec: [['Estrofe', 'Am G C C']] },
  { id: 'rainbow', yt: 'V1bFr2SWP1I', key: 'O vídeo está no mesmo tom dos acordes daqui.', lv: 'b', t: 'Somewhere Over the Rainbow', by: 'Na versão de Israel Kamakawiwoʻole', beats: 4, bpm: 84, pat: 'D-DU-UDU', tip: 'A gravação de ukulele mais conhecida do mundo. O tempo de cada acorde varia um pouco: use o vídeo como guia.', sec: [['Introdução', 'C Em F C F E7 Am F'], ['Estrofe', 'C Em F C F C G Am F F'], ['Ponte', 'C Em Am F']] },
  { id: 'fools', yt: 'vGJTaP6anOU', key: 'Se os acordes não baterem com o vídeo, experimente um capotraste no segundo traste.', lv: 'i', t: 'Can’t Help Falling in Love', by: 'Na voz de Elvis Presley', beats: 3, bpm: 100, pat: 'D-D-DU', tip: 'Fica linda dedilhada: troque a batida pelas cordas 4, 3, 2, 1, 2, 3.', sec: [['Estrofe', 'C Em Am Am F C G G F G Am F C G C C'], ['Ponte', 'Em B7 Em B7 Em A7 Dm G']] }
];
// Transforma os versos em eventos: {k, line, syl, midi|null, t, d, ch}
const SEMI = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
function parseSong(s) {
  let t = 0, ch = null, k = 0; const tk = [], chords = [];
  s.lines.forEach((l, line) => l.split(' ').forEach(w => {
    const [, c, syl, n, d] = w.match(/^(?:\[(.+?)\])?(.*):(.+?):(.+)$/);
    if (c) { ch = c; chords.push([t, c]); }
    tk.push({ k: k++, line, syl: syl.replace(/~/g, ' '), mark: c, midi: n === '-' ? null : (n[0] < 'a' ? 72 : 60) + SEMI[n[0].toLowerCase()] + (n[1] ? 1 : 0), t, d: +d, ch });
    t += +d;
  }));
  return { tk, chords, len: t };
}
// Tablatura colada pela pessoa. O espaço entre os números vira o ritmo: 4 colunas são um tempo.
// Com a linha "1 tempo = 6 espaços, 110 bpm" no texto, as pausas valem exatamente como escritas, inclusive no começo e no fim do bloco.
// Devolve { rows: [{ notes: [{ t, d, st: [[corda, traste]], tec }], len }], bad } com cada bloco de 4 linhas numa entrada.
function parseTab(txt) {
  const hd = txt.match(/^\s*1\s+tempo\s*=\s*(\d+)(?:.*?(\d+)\s*bpm)?/im), exact = !!hd && +hd[1] > 0 && +hd[1] <= 48, per = exact ? +hd[1] : 4, bpm = exact && hd[2] ? Math.min(200, Math.max(40, +hd[2])) : 0;
  const rows = []; let group = [], bad = 0;
  const flush = () => {
    if (!group.length) return; const g = group; group = [];
    if (g.length !== 4) { bad++; return; }
    // Sem os nomes das cordas, a linha de cima é a corda 1 (A)
    const names = g.map(l => l.n).join(''), at = names === 'GCEA' ? [4, 3, 2, 1] : [1, 2, 3, 4]; if (names && names !== 'GCEA' && names !== 'AECG') { bad++; return; }
    const n = Math.max(...g.map(l => l.s.length)), L = g.map(l => l.s.padEnd(n, '-')), notes = []; let col = 0, skip = [0, 0, 0, 0];
    for (let c = 0; c < n; c++) {
      if (L.every(l => l[c] === '|')) continue; // barra de compasso não ocupa tempo
      const st = []; let tec = '';
      L.forEach((l, k) => {
        if (skip[k]) { skip[k]--; return; }
        const m = l.slice(c).match(/^(1\d|2[0-4]|\d)/); if (!m) return;
        skip[k] = m[1].length - 1; st.push([at[k], +m[1]]); const p = l[c - 1]; if (/[hps/\\]/i.test(p || '')) tec = p.toLowerCase();
      });
      if (st.length) notes.push({ t: col / per, st: st.sort((a, b) => b[0] - a[0]), tec });
      col++;
    }
    if (!notes.length) return;
    const lead = exact ? 0 : notes[0].t, len = exact ? col / per : Math.max(1, Math.ceil(col / 4 - lead)); // o traço do começo é só margem
    notes.forEach((x, i) => { x.t -= lead; x.d = (notes[i + 1] ? notes[i + 1].t - lead : len) - x.t; });
    rows.push({ notes, len });
  };
  for (const raw of txt.replace(/—/g, '--').replace(/[–−‐‑]/g, '-').split(/\r?\n/)) {
    const m = raw.trim().match(/^([A-Ga-g]?)\s*[|:]?\s*([-0-9hpsbrxHPSX/\\~|().*]*)$/);
    if (m && /-/.test(m[2]) && m[2].length > 1) { group.push({ n: m[1].toUpperCase(), s: m[2] }); if (group.length === 4) flush(); } else flush();
  }
  flush(); return { rows, bad, exact, bpm };
}
if (typeof module !== 'undefined') module.exports = { SONGS, HITS, parseSong, parseTab };
