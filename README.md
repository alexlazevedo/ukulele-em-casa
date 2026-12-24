# Ukulele em casa

Afinador, biblioteca de acordes e lições de ukulele em português. Funciona no navegador do celular, sem instalar nada.

- **Afinador:** microfone ou som de referência, cinco afinações, Lá ajustável.
- **Acordes:** 72, em três níveis, com desenho, dedos, notas e som.
- **Lições:** 19, em três níveis, com exercícios que tocam junto e metrônomo.

O som do microfone é analisado no próprio aparelho e não é gravado nem enviado.

## Publicar

Em *Settings > Pages*, escolha *Deploy from a branch*, `main`, pasta `/ (root)`.

## Mexer no código

Sem etapa de build. `data.js` tem os acordes e as lições, `tuner.js` a detecção de nota, `app.js` a interface. `node test.js` confere a precisão do afinador e as notas de cada acorde.
