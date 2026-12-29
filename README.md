# Nossa Pequena Aventura ❤️

RPG de exploração em pixel art para Beatriz. A aventura inclui quatro regiões conectadas, uma história com capítulos, uma missão secundária, combate, equipamentos, poções, níveis e progresso salvo no navegador.

## Jogar

Abra index.html em um navegador moderno. Todos os recursos do jogo ficam nesta pasta e funcionam offline. O armazenamento em arquivos locais varia entre navegadores. Para uma origem estável, use o servidor opcional abaixo.

Com Node.js instalado, abra um terminal nesta pasta e execute

    node server.cjs

Acesse http://127.0.0.1:8080. A porta pode ser alterada pela variável de ambiente PORT.

Para jogar no celular na mesma rede Wi-Fi, execute

    node server.cjs --lan

Abra http://IP-DO-COMPUTADOR:8080 no celular, usando o endereço local do computador. O modo LAN expõe o servidor na rede local. Use uma rede confiável e encerre o servidor com Ctrl+C ao terminar. O firewall pode precisar permitir a conexão.

## Controles

- WASD ou setas para mover.
- Espaço para interagir com personagens, baús, flores e arcos próximos.
- Shift para correr, J para atacar e K para pular. O pulo evita golpes enquanto Bia está no ar.
- I abre a bolsa, Q abre o diário, M abre o mapa e Esc pausa.
- No celular, use o joystick e os botões na tela.
- Em Pausa → Configurações, ajuste o volume e as teclas de ação. O botão de áudio liga ou desliga os sons.

A missão principal começa com Dona Íris, perto da praça. O arco a leste leva à floresta. Recolha as três pétalas, enfrente o guardião e siga para o jardim. Lume também tem uma tarefa opcional na vila.

Depois da promessa no jardim, siga para a Clareira do Reencontro e converse com o personagem que espera lá. O pedido de casamento oferece dois desfechos. Ao aceitar, Bia e seu amor aparecem no altar com fogos de artifício. Ao recusar, o personagem morre em uma despedida mágica. A escolha fica salva. Para experimentar o outro desfecho, inicie uma nova aventura.

## Progresso

O jogo salva automaticamente em transições, recompensas e periodicamente durante a exploração. Pausa → Salvar grava manualmente. Continuar restaura a última partida na mesma origem do navegador. Uma nova aventura substitui o save após confirmação. Limpar os dados do navegador apaga o progresso. A posição dos inimigos vivos é reiniciada ao entrar novamente em uma região.

## Personalizar o presente

Edite js/personal.js para alterar a dedicatória, o nome do personagem em partnerName, o pedido de perdão em apology, a pergunta em proposal e o título do casamento em weddingTitle. Acrescente datas a importantDates e lembranças ao array memories. Elas aparecem em Ler os votos no casamento. As mensagens de flores estão em js/config.js, no objeto Echoes.

## Organização

- index.html e css/ cuidam da interface e da adaptação a telas pequenas.
- js/config.js reúne itens, personagens, controles, sprites e mensagens das flores.
- js/personal.js guarda os textos pessoais.
- js/art.js desenha tiles, objetos e personagens secundários em pixel art.
- js/world.js define regiões, objetos, caminhos e colisões.
- js/systems.js implementa missões, inventário, combate, progressão, áudio e saves.
- js/render.js cuida da câmera, animações, sprites e ordenação por profundidade.
- js/cinematics.js desenha o altar, os fogos e a despedida.
- js/input.js reúne teclado e toque.
- js/game.js integra estados, interface e loop de atualização.

O jogo usa scripts clássicos para permitir a abertura direta do HTML. Não há bibliotecas externas ou etapa de compilação.

## Adicionar sprites

assets/source/pixelbia.jpeg é a imagem fornecida. Os recortes transparentes usados pelo jogo estão em assets/characters/. O script opcional tools/prepare-bia.ps1 recria esses recortes no Windows usando System.Drawing. As coordenadas correspondem à imagem original de 1536 × 1024. Ao trocar a imagem, confira visualmente cada retângulo antes de gerar os arquivos.

assets/source/npc-sheet.png contém a ficha enviada do segundo personagem, de 1402 × 1122. O script tools/prepare-npc.ps1 recria seus recortes. Confira as coordenadas se substituir a ficha.

Em js/config.js, Sprites.files lista os arquivos PNG a carregar sem a extensão. SpriteClips define file, x, y, w, h e count. Para uma spritesheet horizontal, count é a quantidade de quadros contíguos a partir de x e y. Use flip: true para espelhar um quadro. Sprites.directions associa cada direção a uma lista de clips. Sprites.animation define a velocidade em quadros por segundo. Os recortes atuais foram verificados individualmente.

Para adicionar um mapa, inclua sua definição, terreno e objetos em js/world.js. Registre as ligações por portais em js/systems.js. Objetos têm posição em tiles e são convertidos para pixels. As colisões usam a base dos objetos.

## Testes

Os testes de navegador usam Node.js 22 ou posterior e Microsoft Edge instalado no Windows. Execute

    node tests/browser.cjs

Se o Edge estiver em outro local, defina EDGE_PATH com o caminho do executável. O teste abre um perfil isolado em modo headless, verifica carregamento, caminhos, movimento, colisões, interações, missões, combate, derrota, transições, save e toque. As capturas são gravadas em tests/. O teste não usa o perfil pessoal do navegador.

Para verificar a sintaxe de um arquivo JavaScript, use node --check seguido do caminho do arquivo.
