# Ukulele em casa

Afinador, biblioteca de acordes e lições de ukulele em português. Funciona no navegador do celular, sem instalar nada.

- **Afinador:** microfone ou som de referência, seis afinações, Lá ajustável.
- **Acordes:** 72, em três níveis, com desenho, dedos, notas e som.
- **Lições:** 19, em três níveis, com exercícios que tocam junto e metrônomo.
- **Músicas:** 42, ensinadas por etapas. Letra e melodia só nas de domínio público; nas outras, só os acordes.
- **Minhas tablaturas:** cada pessoa cola uma tablatura e o app mostra e toca, por partes ou inteira. Fica guardada só no aparelho.
- **Crianças:** dez brincadeiras para 2 a 6 anos, com bichos, cores e voz, sem leitura. Quatro delas ligam cada bicho à sua nota e uma treina o ritmo.

O som do microfone é analisado no próprio aparelho e não é gravado nem enviado.

## Publicar

Em *Settings > Pages*, escolha *Deploy from a branch*, `main`, pasta `/ (root)`.

## Mexer no código

Sem etapa de build. `data.js` tem os acordes e as lições, `songs.js` as músicas, `kids.js` o modo criança, `tuner.js` a detecção de nota, `app.js` a interface. `node test.js` confere a precisão do afinador e as notas de cada acorde; `node test-ear.js` a escuta do modo criança; `node test-songs.js` confere a melodia das músicas com os acordes.
