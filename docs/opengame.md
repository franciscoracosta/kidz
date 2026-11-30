# OpenGame e o kidz

[OpenGame](https://github.com/leigest519/OpenGame) (CUHK MMLab, licença Apache-2.0) é um agente de IA
de linha de comandos que transforma um pedido escrito num jogo web.

## Porque não está "instalado" aqui

- É um programa à parte (derivado do Qwen Code / Gemini CLI), corre no computador com Node 20+.
- Precisa de uma chave de API de um modelo compatível com OpenAI (`OPENAI_API_KEY`) e, para gerar
  imagens, sons e vídeo, de mais chaves de outros fornecedores. Cada jogo gasta créditos dessas contas.
- Os jogos que faz são projetos Phaser + Vite + TypeScript com `npm install`. O kidz é HTML/CSS/JS
  sem dependências, para o iPad funcionar offline, por isso um jogo do OpenGame não entra tal como sai.
- Os exemplos deles usam personagens com direitos de autor (Marvel, Star Wars...), o que aqui não se faz.

## O que trouxemos para o kidz

As ideias que fazem o OpenGame funcionar, adaptadas ao nosso formato:

| OpenGame | No kidz |
|----------|---------|
| *Template Skill*: partir de esqueletos que já funcionam | Tabela de tipos de jogo → jogo modelo, em `.claude/skills/novo-jogo/SKILL.md` |
| GDD: plano técnico com números antes do código | Plano em 5 partes na descrição de cada PR |
| *Debug Skill*: protocolo de erros que cresce | Lista de erros conhecidos na mesma skill + `tests/estrutura.test.js` |
| OpenGame-Bench: abrir no browser e avaliar | `node scripts/verificar-jogos.js` (iPad deitado e de pé, erros, fotografias) |

O Claude usa a skill `novo-jogo` sozinho quando se pede um jogo novo neste repositório.

## Se quiseres mesmo correr o OpenGame

No Mac, com Node 20+:

```bash
git clone https://github.com/leigest519/OpenGame.git
cd OpenGame && npm install && npm run build && npm link
export OPENAI_API_KEY="..."          # a tua chave
cd agent-test && mkdir -p games/teste && cd games/teste
opengame -p "Um jogo de apanhar frutas para crianças de 5 anos" --yolo
npm install && npm run dev            # abre em http://localhost:5173
```

Depois, se gostares de um jogo, pede ao Claude para o refazer no formato do kidz.
