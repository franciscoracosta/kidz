---
name: novo-jogo
description: Criar um jogo novo para a app kidz a partir de um pedido (do Salvador ou do Francisco). Usar sempre que pedirem um jogo novo ou uma mudança grande num jogo.
---

# Criar um jogo novo para o kidz

Método adaptado do [OpenGame](https://github.com/leigest519/OpenGame) (CUHK MMLab, Apache-2.0):
o agente não escreve o jogo "do zero". Primeiro classifica o pedido num **tipo de jogo**,
parte de um **jogo que já existe e funciona**, escreve um **plano curto (GDD)**, e no fim
passa por um **protocolo de erros** que vai crescendo com o que já correu mal.
Diferença para o OpenGame: aqui não há Phaser, Vite nem npm. É HTML/CSS/JS puro,
para iPad, sem internet depois da 1.ª visita, e para crianças pequenas.

## 1. Perceber o pedido

- O pedido chega muitas vezes por voz e mal transcrito ("setas diferentes" era "7 diferenças").
  Se uma palavra não faz sentido, procura o jogo conhecido com som parecido e diz qual escolheste.
- Personagens com direitos de autor (Patrulha Pata, Spidey, Pokémon, Disney...) **não se desenham**.
  Faz personagens originais inspiradas no tema e, se fizer sentido, a opção de usar uma foto do iPad.
- Também não se recria um jogo comercial concreto (nome, níveis, aspeto). O género pode ser o mesmo.

## 2. Classificar o tipo de jogo e escolher o modelo

| Tipo | Quando | Começar a partir de |
|------|--------|---------------------|
| **grelha** (tabuleiro, peças em casas) | galo, 4/5 em linha, sudoku, canos, labirintos | `games/sudoku`, `games/canos`, `games/cinco` |
| **cartas / escolher** (tocar na resposta certa) | memória, sons, sequências, quiz | `games/memoria`, `games/animais`, `games/sequencias` |
| **palavras / voz** (ler, dizer, ouvir) | letras, palavras, adivinhar | `games/palavras`, `games/adivinha` |
| **desenhar / arrastar** (dedo livre, drag) | pintar, escrever, puzzle, esconder | `games/pintar`, `games/letras`, `games/puzzle`, `games/esconde` |
| **programar / passos** (montar instruções e correr) | robô, caminhos | `games/robo` |
| **procurar** (tocar em zonas de uma imagem) | diferenças, onde está | `games/diferencas` |

Lê o `<id>.js` e o `logic.js` do modelo antes de escrever. Reaproveita o que está em `js/ui.js`
(`sound`, `celebrate`, `chooseMode`, `scoreboard`, `el`) em vez de inventar outro.

## 3. Escrever o plano (GDD curto) antes do código

Escreve-o na descrição do PR, com estas 5 partes e **números concretos** (nunca "alguns" ou "vários"):

0. **Tipo e modelo**: tipo da tabela acima e jogo de onde partes. Id da pasta (`games/<id>/`).
1. **Aspeto**: uma frase de estilo + lista dos desenhos (emoji ou SVG feito à mão no código; sem imagens da internet).
2. **Regras e números**: tamanho da grelha, nº de níveis, quando sobe de nível, quantas estrelas, tempo (se houver).
3. **Ecrãs e toques**: o que aparece, o que a criança toca/arrasta, o que acontece quando acerta e quando erra
   (errar nunca castiga: volta a tentar, com ajuda).
4. **Ajuda e voz**: o que diz a voz do iPad (`speechSynthesis`, pt-PT) e o que faz o botão de ajuda.
5. **Lista de ficheiros**: `games/<id>/<id>.js`, `games/<id>/logic.js`, `tests/<id>.test.js`, entrada em `js/games.js`,
   ficheiros em `sw.js`, linha no `README.md`.

## 4. Regras da casa (para crianças e iPad)

- Alvos de toque grandes (≥ 64 px), texto mínimo, tudo o que é preciso ler também é dito pela voz.
- Funciona deitado e de pé (1180×820 e 820×1180) sem barra de deslocar de lado.
- Usa `pointer` events (dedo e rato). Nada de `hover` como única forma de ver alguma coisa.
- As regras ficam em `logic.js`, sem DOM, com testes em `tests/<id>.test.js` (`node --test`).
- `mount(root, ctx)` devolve uma função de limpeza que pára temporizadores, voz e listeners.
- Sem dependências, sem pedidos à internet. Se usar microfone ou câmara, tem sempre alternativa por botão.
- Texto da app em português europeu.

## 5. Protocolo de erros (ver antes de dizer que está pronto)

Corre isto e corrige até passar:

```bash
npm test                               # regras + tests/estrutura.test.js
node scripts/verificar-jogos.js <id>   # abre no "iPad" sem ecrã; precisa de playwright
```

O `verificar-jogos` mede o que o OpenGame-Bench mede: **abre sem erros**, **desenha e cabe no ecrã**,
e guarda fotografias em `verificacao/` para **comparar com o pedido**. Olha mesmo para as fotografias.

Erros que já apareceram ou são fáceis de cometer neste projeto (acrescenta aqui os novos, com a correção):

- **Ficheiro novo fora do `sw.js`** → o jogo não abre offline no iPad. Acrescentar à lista e subir `VERSION`.
- **`VERSION` do `sw.js` igual ou abaixo da do main** quando vários PRs andam ao mesmo tempo → os iPads não atualizam.
  Antes do merge, pôr acima da do main.
- **Cor repetida em `js/games.js`** → dois cartões iguais no ecrã inicial. O teste de estrutura apanha.
- **Temporizador ou voz que continua depois de sair do jogo** → limpar tudo na função devolvida por `mount`.
- **`speechSynthesis` sem voz pt-PT carregada à primeira** → esperar por `voiceschanged` e cair para qualquer voz `pt`.
- **Arrastar no iPad faz deslocar a página** → `touch-action: none` na zona de arrastar.
- **`replaceChildren(..., null)` escreve "null" no ecrã** (só o `el()` ignora `null`) → filtrar antes. Apareceu no jogo Contas.
- **Emoji recente (ex.: 🍽️) aparece como quadrado** em alguns aparelhos → usar emoji antigos ou desenhar em CSS/SVG.
- **Sombra/guia de uma peça escondida por baixo de outra peça já posta** (janela da torre debaixo da torre) → desenhar as guias numa camada por cima das peças postas e esconder cada guia quando o sítio fica cheio. Apareceu no Monta Outra Vez.
- **Botão a pulsar (`animation: pulse`) faz o Playwright esperar para sempre por "estável"** → nos testes usar `click({ force: true })`.
- **Classe genérica de outro jogo apanha o jogo novo** (o `.contado` do Contas pintou de bege os blocos do Contar até 1000) → começar todas as classes do jogo pelo seu prefixo (`ml-contado`, `ml-luz`...).
- **Imagens da foto do iPad em formatos raros** (.heic, .webp, .avif) → aceitar `image/*` e avisar se não abrir.

## 6. Entregar

Segue as regras do projeto: PR no ramo da thread, atualizar com o main, resolver conflitos
(normalmente `sw.js` e `js/games.js`), `npm test` verde, merge para o main. O Vercel publica sozinho
em https://kidz-jade.vercel.app.
