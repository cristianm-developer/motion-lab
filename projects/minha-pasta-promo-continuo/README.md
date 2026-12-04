# Minha Pasta — seus documentos, sempre à mão

Anúncio vertical de 18 segundos, editável no HyperFrames e construído como uma única composição contínua.

## Direção visual e movimento

O storyboard de referência guia a paleta verde-esmeralda, o dourado quente, a tipografia serifada clara, a fatura, a interface do celular e o piso escuro polido com reflexos. Os seis textos marcam momentos sucessivos da mesma cena. Um único celular muda de posição e inclinação; a tela acompanha cada etapa do produto.

A montagem combina entradas e saídas com blur, fades, escalas, leve squash-and-stretch no movimento do celular, linha dourada desenhada, etiquetas em cascata, progresso da IA, brilhos de tela, reflexos no piso, varreduras de luz, flare dourado da biblioteca Opus e pulsação discreta do CTA. O fundo usa o asset shader seekable local do Flair com movimento sutil.

## Conteúdo do projeto

- `index.html` e `assets/css/ad.css`: composição 1080 × 1920, timeline pausado e estilos.
- `assets/generated/flair/flair-asset-0779ee44/`: asset de fundo animado Flair e licença MIT.
- `assets/library/opus-motion-library/hyperframes/`: player local e adaptador seek para `star-glint`.
- `assets/library/ported-motion-effects/`: adaptações locais seekable de `light-sweep` e avisos/licenças.
- `assets/audio/tema.wav`: trilha fornecida pelo usuário.
- `assets/audio/sfx/`: efeitos CC0 do pacote Interface Sounds de Kenney; a licença acompanha os arquivos.
- `assets/audio/credits.json`: proveniência, licença e posicionamento de áudio e efeitos.
- `assets/vendor/gsap.min.js`: bundle local GSAP incluído com HyperFrames.
- `renders/minha-pasta-promo-continuo.mp4`: render final verificado; a renderização anterior foi mantida como `renders/minha-pasta-promo-continuo_before-reference.mp4`.

Fontes, imagens, vídeo e scripts externos não são necessários durante a renderização.

## Verificação e renderização

No diretório do projeto, use a versão fixada do CLI:

```powershell
corepack pnpm run check
corepack pnpm exec hyperframes snapshot --at 1,4,7,10,13,16,17.5
corepack pnpm run render
```

A trilha toca a 0,88x para acompanhar os 18 segundos, com volume reduzido e fades. Os efeitos sonoros entram junto às ações visíveis.
