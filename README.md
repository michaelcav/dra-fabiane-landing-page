# Dra. Fabiane Kwiecinski — Landing page

Versão local baseada no briefing da cliente. HTML, CSS e JavaScript, sem instalação.

Abra `index.html` ou acesse `http://localhost/destistaFabi/` com o Apache do Laragon ativo.
Execute `./build.ps1` para atualizar `dist/`.

- Branco, verde sálvia e dourado discreto, com fontes locais.
- GSAP 3.13.0 e ScrollTrigger em `assets/vendor`, sem dependência de CDN.
- Revelações na rolagem, entrada em sequência e parallax suave, com respeito à preferência de movimento reduzido. O conteúdo continua acessível se o GSAP não carregar.
- Botões de WhatsApp com mensagem pronta, telefone, Instagram, mapa e dúvidas frequentes.
- Áreas cinza para logo, retrato, foto da doutora, sala e recepção. Substitua pelos arquivos definitivos preservando proporções e textos alternativos.

Dados e formação vieram do briefing. Nenhum depoimento ou resultado foi inventado. O WhatsApp abre uma conversa; a consulta depende de confirmação do consultório. A mensagem padrão foi proposta para esta versão, pois não foi preenchida no briefing.

## Direção visual v.02 e mídia kit

A versão atual usa as referências fornecidas para a composição: abertura em verde profundo, alternância de seções, molduras em arco, cartões com áreas de fotografia e chamadas intermediárias. As fontes e a paleta originais foram preservadas. Os ajustes visuais estão em `design.css`.

- `media-kit.html`: guia visual editável com essência, paleta, tipografia, componentes, fotografia, modelos sociais e contatos.
- `media-kit.pdf`: versão do guia em PDF A4.
- `media-kit.css`: estilos de tela e impressão do guia.
- `assets/brand/`: contorno decorativo e modelo vetorial de fotografia, ambos editáveis em SVG.

Os modelos sociais são composições de referência em HTML. Logo e fotografias definitivas continuam pendentes. O kit não é apresentado como uma identidade de marca final aprovada.

Verificação da v.02: Chrome headless em 1440, 1024, 768, 390 e 320 px, sem overflow horizontal. Menu, FAQ, links de WhatsApp, carregamento local do GSAP e preferência de movimento reduzido verificados. Capturas em `.qa/fabiane-v2-*.png`.

## Revisão v.03

Tipografia atual: Lora Regular nos títulos e Inter Regular no corpo, ambas locais em `assets/`, com licenças OFL incluídas. Esta revisão substitui a orientação anterior de preservar as fontes.

A página usa base clara, fotos retangulares, tratamentos em linhas alternadas e textos mais objetivos. Foram retiradas estrelas, curvas decorativas, faixas de slogans e molduras em arco. GSAP permanece com movimentos discretos. O mídia kit HTML e PDF foi atualizado para acompanhar a revisão.

Verificações em `.qa/verify-v3.cjs`: cinco larguras, menu, FAQ, WhatsApp, GSAP e movimento reduzido. Capturas em `.qa/fabiane-v3-*.png`.

## Hero com imagens em camadas

A abertura tem três áreas de fotografia atrás da profissional e um retrato em primeiro plano. As camadas estão em `index.html`, identificadas por `data-image-slot`: `ambiente`, `atendimento`, `detalhe` e `expert`.

Para inserir fotos de fundo, troque o elemento `.scene-placeholder` de cada camada por `<img src="assets/sua-foto.jpg" alt="Descrição da fotografia">` e remova a etiqueta `.scene-label`. É possível remover uma ou duas `.hero-image-layer` para trabalhar com menos fotos. Para o retrato, substitua `assets/brand/expert-placeholder.svg` por um PNG ou WebP com fundo transparente, preservando a tag e atualizando o texto alternativo. Remova `.expert-label` quando a fotografia definitiva entrar.

O fundo usa degradês suaves animados com GSAP, com acabamento na largura total da seção para evitar uma borda retangular atrás da profissional. O CTA da abertura tem formato arredondado, ícone e animação discreta. Movimento reduzido desativa as animações. Verificação em `.qa/verify-layered-hero.cjs`.

## Padrão de largura

A landing page usa `--content-max: 1300px` para os containers de conteúdo. Manter esse limite nas próximas seções, com margens responsivas. Fundos, faixas e acabamentos decorativos podem ocupar a largura da tela. Os cartões de avaliação usam aparência inspirada no Google; nomes, notas e depoimentos continuam identificados como pendentes até o fornecimento de conteúdo real.
