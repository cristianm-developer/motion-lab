# Revisão do anúncio

## Entrega medida

- MP4 H.264, 1080 × 1920, 30 fps, 8,0 s; 240 quadros.
- Áudio AAC estéreo, 48 kHz; quatro entradas sincronizadas no projeto: base de música/efeitos reduzida e três segmentos de locução PT-BR em faixas separadas.
- Tamanho do arquivo: 4.010.163 bytes (aprox. 3,8 MB).

## Revisão visual

Revisei capturas em 0,5 s, 2,9 s, 4,8 s e nos momentos do fecho entre 6,55 s e 7,8 s. O telefone vertical está inteiro no gancho; o telefone gira sozinho no plano e faz o corte para a tela horizontal; os rótulos ficam acima e abaixo do visor. No fecho, o telefone horizontal gira e se reduz até o logo extraído da capa do Google Play; um pulso de luz âmbar revela a pasta dourada, seguida pelo lockup “MINHA PASTA / DE DOCUMENTOS”. A imagem do close-up é um recorte da tela real e cruza o celular vertical por um instante para comunicar a aproximação da partitura.

O trecho mais delicado é o close-up em 1,4–2,2 s: a faixa ampliada passa sobre a tela vertical. O recorte é legível e preserva a captura do app, mas uma versão futura pode fazer esse zoom nascer da própria área da página se a continuidade precisar de mais suavidade.

## Verificação técnica

O HyperFrames check do anúncio passou sem erros de runtime, layout, movimento, contraste ou áudio. Há um aviso informativo de densidade porque o único timeline guarda as duas quadrículas e as duas luzes como camadas separadas e editáveis, além das outras cenas. O check completo da composição principal também passou sem erros; manteve os avisos de safe zone já presentes no vídeo existente de 18 segundos, que não foi alterado.

O render foi validado pelo HyperFrames e confirmado via `ffprobe`: H.264, 1080 × 1920, 30 fps, 8 s e faixa AAC estéreo a 48 kHz. A locução está presente em três segmentos independentes no projeto, sincronizados com as três frases; a base musical/efeitos fica em nível reduzido sob a voz. O check do anúncio passou sem erros. Os avisos restantes apontam densidade de camadas no timeline, safe zone do lockup perto do rodapé e leitura breve da marca no fecho de 8 s; as capturas do último frame mostram o lockup inteiro dentro da imagem. A revisão é técnica; não fiz uma escuta humana nesta revisão.
