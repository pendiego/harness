# harness

Meu harness de IA para programar, publicado para quem quiser usar ou copiar partes.

Aqui ficam a configuração do [omp](https://omp.sh) (modelos por papel, agentes, extensões, tema e servidores MCP), mais as skills que eu uso no dia a dia. Também tem um `SETUP.md`: um roteiro para a sua própria IA instalar tudo com você, perguntando antes de mudar qualquer coisa.

## Como usar com a sua IA

Copie um dos prompts abaixo e cole no seu agente de código (omp, Claude Code, Codex, opencode, Cursor ou outro):

**Português**

```
Clone https://github.com/pendiego/harness numa pasta temporária, leia o SETUP.md e siga as instruções. Antes de instalar ou mudar qualquer coisa, me faça as perguntas que ele pede.
```

**English**

```
Clone https://github.com/pendiego/harness into a temporary folder, read SETUP.md and follow it. Before installing or changing anything, ask me the questions it lists.
```

A IA vai detectar o ambiente, perguntar o que você quer (instalar tudo, escolher partes ou montar um harness do zero), mostrar o plano e só então escrever arquivos. Qualquer arquivo existente é salvo antes como `<arquivo>.bak-<data>`.

## O que tem

- `omp/`: `config.yml`, `models.yml`, `mcp.json`, `agents/` (7 subagentes), `extensions/` (3), `themes/` (1).
- `skills/`: 137 skills, organizadas por categoria no `catalog.md` e no `manifest.json`. O manifest também registra a origem e as licenças de terceiros.
- `SETUP.md`: instruções para a IA.
- `catalog.md`: lista de tudo com uma linha de descrição e a categoria, para escolher o que instalar.

Os servidores MCP que dependem de ferramentas locais (craft-anything, rea, crawl4ai) têm caminhos e hosts como `<PLACEHOLDER>`. O `SETUP.md` explica cada um.

## Instalação manual

1. Faça backup de `~/.omp/agent/`.
2. Copie `omp/config.yml`, `omp/models.yml`, `omp/mcp.json`, `omp/agents/`, `omp/extensions/` e `omp/themes/` para `~/.omp/agent/`.
3. Copie as pastas de `skills/` que quiser para `~/.omp/agent/skills/`.
4. Troque os `<PLACEHOLDER>` em `mcp.json` e ajuste `models.yml` para os modelos a que você tem acesso (`omp models` lista quais).

## Aviso

Este é o harness de uma pessoa. Revise cada arquivo antes de usar, principalmente `config.yml`: ele tem opções que enviam relatórios a serviços externos e precisam ser escolhidas por você. Nenhum segredo está no repositório, e não coloque tokens em arquivos versionados.

Skills de terceiros mantêm a licença original (`LICENSE` ou `LICENSE.txt` dentro da pasta da skill).
