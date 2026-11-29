---
name: writing-and-copy-cleanup
description: "Use to strip AI-isms from English drafts (audit, rewrite, slop detection, eval checklist) and to write pt-BR social copy: legendas, CTAs, bios, highlights, ads for posts, reels, TikTok, LinkedIn, X."
---

# Writing cleanup and social copy

Merged from: ai-writing-cleanup legendas-copy-social. Each section below keeps one source skill in full.

## Source: ai-writing-cleanup


### AI Writing Cleanup

Merged from avoid-ai-writing and no-ai-slop. `eval.md` (this dir) is the post-edit checklist: answer each check pass/fail, fix failures, re-run.

#### Modes
- **Edit (default)**: minimum effective edit. Return the full edited draft plus **What changed** (meaningful changes only).
- **Audit + rewrite** ("remove AI-isms", "audit for tells"): list every AI-ism with quoted text, rewrite preserving structure and all technical detail, summarize changes, then do a second-pass audit on the rewrite and fix survivors.
- **Detect** ("is this AI slop?", "scan/flag"): name each pattern with a quoted line and a short fix. Do not rewrite, score, or claim AI authorship. Offer to edit after. Detectors guess; named patterns are checkable evidence.

Ask only if essential: the draft (if missing), audience/publication (one question), or the reader's intended takeaway (if unclear).

#### Principles
- **Preserve the writer's voice.** Keep vocabulary, cadence, bluntness, humor, uncertainty, digressions, personal asides, profanity, strong opinions, deliberate fragments. Do not make every paragraph equally tidy.
- **Minimum effective edit.** Leave strong human sentences alone. Over-editing is a failure. If the original is already strong, say so and cut only what is necessary.
- **Keep meaning.** Never invent claims, stats, examples, quotes, or sources. Weasel attributions ("experts agree", "studies show"): name the source or cut the claim; ask if the user has no source.
- **Concrete over abstract.** "Improved efficiency" → the number, mechanism, or outcome. Portability test: if a sentence fits unchanged in any other company or product, cut it or make it specific.
- **Active voice; verbs do the work.** "Made a decision" → "decided". "Has the ability to" → "can". Prefer "is"/"has" over "serves as", "features", "boasts", "represents", "presents".
- **Structure follows content.** Bullets only for real lists. Paragraph lengths vary. Reorder only when structure hurts; say why.
- Untangle hard sentences; keep clear long, spoken, or fragmented ones.

#### Words and phrases to replace or cut
Banned: delve, foster, leverage (verb), utilize, facilitate, empower, streamline, robust, cutting-edge, paradigm shift, game-changer, tapestry, realm, beacon, multifaceted, meticulous(ly), intricate, paramount, transformative, elevate, embark, supercharge, harness, ever-evolving, pivotal, testament to, underscores, navigate (metaphor), seamless(ly), unleash, commence, ascertain, endeavor, nestled, vibrant, thriving, landscape (metaphor), watershed moment.
Replacements: delve → explore/dig into; leverage → use; utilize → use; harness → use; foster → encourage/support; elevate → improve/raise; seamless → smooth/easy; streamline → simplify/speed up; empower → enable/let; robust → strong/reliable; comprehensive → thorough/complete; cutting-edge → latest; in order to → to; due to the fact that → because; in terms of → (rewrite); serves as → is; boasts → has; meticulous → careful/precise; navigate → work through/handle.
Often-empty adverbs (cut unless they carry emphasis, uncertainty, contrast, or voice): just, literally, honestly, simply, actually, truly, fundamentally, importantly, crucially, inherently, inevitably, genuine(ly), real (as in "a real improvement"), quite frankly, to be honest, let's be clear.
Hedges to cut: perhaps, could potentially, it's important to note, it's worth noting, to be clear. Keep "I think"/"maybe" when they express real uncertainty.
Often-empty phrases: at the end of the day, when it comes to, at its core, in today's world, in an era where, in the age of, the reality is, the truth is, with regard to, going forward, in this article, let's dive in, in conclusion, to summarize, that said (use but/yet/however sparingly).

#### Patterns to cut
**Structure and rhetoric**
- Binary contrasts: "It's not X, it's Y" / "This isn't about X, it's about Y" / "not just X but Y". State Y. Max one per piece, only if it serves the argument.
- Negative listing ("Not a X. Not a Y. A Z.") and rhetorical setups ("What if I told you", "Plot twist:", "Think about it:").
- Throat-clearing and faux-insight openers: "Here's the thing", "Let me be clear", "I'll be honest", "The uncomfortable truth is", "This is the part most people skip", "What most people get wrong", "The part everyone misses:". Cut and state the claim.
- Colon reveals ("The best part: it learns."). Rewrite as a plain sentence. Colons are for lists, labels, quotes; sentence case after colons.
- Dramatic fragmentation ("X. And Y. And Z.", "That's it. That's the whole thing.") and robotic rhythm (repeated sentence shapes, stacked punchy fragments).
- Compulsive rule of three: vary to two, four, or a full sentence. Max one "adj, adj, and adj" per piece.
- Synonym cycling ("developers... engineers... practitioners... builders"). Repeat the clearest word; keep it when three repetitions are right.
- Copula avoidance and fake-strong verbs (see above).
- Missing bridge sentences: paragraphs should connect; add connective tissue if they could be shuffled unnoticed.
- Transitions to cut or rewrite: Moreover, Furthermore, Additionally (use and/also/on top of that), Notably, It's worth noting, When it comes to, That being said, Nesse sentido. Restructure so the link is obvious.
- Formulaic openings: broad context first ("In the rapidly evolving world of..."). Lead with the news or insight.
- Interpretive metadiscourse: "That last part matters more than it sounds", "The key point is", "As you can see", "This distinction matters". Delete if the point is clear.
- Summary-recap endings and generic conclusions ("The future looks bright", "Only time will tell", "As we move forward"). End on the last concrete point, takeaway, or next action. Fake-profound kicker lines: delete them, don't rewrite into a better metaphor.

**Inflation and filler**
- Significance inflation ("marks a pivotal moment", "a watershed moment", "stands as a testament", "plays a vital role", "solidifies its position"). State what happened. If the sentence works without the inflation clause, delete the clause.
- Superficial -ing analyses ("highlighting", "underscoring", "reflecting", "showcasing", "symbolizing"). Replace with the specific fact or cut.
- Promotional/brochure prose ("nestled within", "a vibrant hub", "a thriving ecosystem"). Plain description; if you wouldn't say it in conversation, cut it.
- Formulaic challenges ("Despite challenges, X continues to thrive"). Name the actual challenge and response, or cut.
- False ranges ("from the Big Bang to dark matter"). List actual topics or pick the one that matters.
- Template slot-fills ("a [adj] step towards [adj] AI infrastructure", "a [adj] step forward for [noun]"). If a blank fits any noun, it is generic. Say what changed.
- Emotional flatline ("What surprised me most", "I was fascinated to discover", "What struck me was"). Show the surprise through content, or cut the announcement. Flag even in human writing.
- Notability name-dropping ("cited in NYT, BBC, FT"). One specific reference with context beats four name-drops.

**Chatbot and tool artifacts**
- "I hope this helps!", "Certainly!", "Great question!", "Feel free to reach out", "Let me know if you need anything else", "In this article, we will explore", "Let's dive in!". Remove.
- Cutoff disclaimers ("As of my last update", "While specific details are limited", "I don't have access to real-time data"). Find the info or remove the hedge. Never publish "I didn't look this up".

**Formatting**
- Emoji in headings; bold sprinkled mid-sentence; inline-header bullet lists where each item repeats a bold label ("**Performance:** Performance improved..."); bullets where two sentences of prose read better; headers over two-sentence sections.
- Title Case subheadings → sentence case. Title case only for the piece's main title.
- Em dashes: zero in short copy; at most 1–2 in long drafts when they clearly beat commas/periods/parentheses. Remove clusters. Hard max one per 1,000 words, headings included.
- Emoji: none in long text. Social hooks/CTAs: at most 1–2 at line end, never mid-sentence.

#### Workflow
1. Read the whole draft. Identify the core point and 3–5 voice signals to keep (internal note).
2. Detect: report findings, stop.
3. Edit or rewrite: make minimum effective changes.
4. Check the result against `eval.md`. Fix failures, re-check.
5. Output: full edited text, **What changed** (meaningful edits only). Audit mode: Issues found, Rewritten version, What changed, Second-pass audit (note fixes or "clean").

## Source: legendas-copy-social


### Legendas e copy para redes sociais (pt-BR)

Merged from legendas-descricoes and copywriting-social. Para o tom final, aplique `escrita-humanizada` (sempre ativa).

#### O que entregar
Legendas por plataforma, CTAs, bios, threads, copy de anúncio, textos de stories, descrições (highlights, YouTube, pins) e packs de legenda. Se o pedido não diz a plataforma, pergunte uma vez.

#### Tipos de legenda

**Curta (Reels/TikTok)**: 1–2 linhas que complementam o vídeo, sem repetir o que ele já diz. 50–100 caracteres. CTA rápido, hashtags separadas.

**Média (posts e carrossel)**:
```
[Hook: primeira frase que para o scroll]

[Corpo: 3–5 linhas de valor]

[CTA: ação específica]

.
.
.
#hashtags
```

**Longa (storytelling)**: hook emocional → história (começo, meio, virada) → reflexão/aprendizado → CTA emocional.

#### Estrutura por plataforma
- **Instagram feed/carrossel**: hook de 1 linha (o IG corta após 2 linhas). Corpo de 3–5 linhas. Máx. 2.200 caracteres; 150–300 para post rápido, 800–1.500 para educativo. Hashtags após 3 pontos (`.`), 5–15 relevantes.
- **Reels**: tela inicial (copy de até 2 linhas, minúsculas), legenda curta (até 5 linhas), 5–10 hashtags.
- **TikTok**: texto na tela (1–2 linhas, impactante), descrição até 300 caracteres, 3–5 hashtags fortes + 1–2 trending.
- **LinkedIn**: hook forte → história/insight em parágrafos curtos → reflexão/CTA → 3–5 hashtags profissionais. Tom profissional mas acessível; storytelling pessoal funciona.
- **X/Twitter**: tweet único até 280 caracteres, ou thread de 3–10 tweets com progressão lógica.
- **Stories highlights**: nome de até 10 caracteres, direto (ex.: "dicas", "bastidores", "clientes", "serviços").
- **Bio**: 3 linhas: o que faz + emoji; resultado ou prova social + emoji; CTA + "↓" ("link na bio").
- **YouTube**: resumo com keyword nos primeiros 150 caracteres → detalhamento → timestamps → links → tags.

#### Frameworks
- **Legenda em 4 passos**: HOOK (pergunta, contradição ou dado) → VALOR (dica, história, insight) → PROVA (exemplo, resultado, depoimento) → CTA (comentar, salvar, clicar).
- **AIDA** (atenção → interesse → desejo → ação): post de venda direta ou lançamento.
- **PAS** (problema → agitação → solução): educativo que leva à conversão.
- **BAB** (antes → depois → ponte): transformação e depoimento.
- **Hook → Story → Offer**: reels com CTA de venda.

#### Gatilhos mentais (escolha pelo objetivo)
| Gatilho | Quando | Exemplo |
|---|---|---|
| Escassez | lançamento, promoção | "últimas 24h" |
| Prova social | depoimento, resultado | "mais de 500 alunos" |
| Autoridade | educativo | "depois de 5 anos fazendo X" |
| Reciprocidade | conteúdo grátis | "salva esse post" |
| Curiosidade | hook de abertura | "ninguém te conta isso" |
| Urgência | venda, evento | "começa amanhã" |
| Pertencimento | comunidade | "se você é do tipo que..." |
| Contradição | viral | "pare de fazer X agora" |

Cada post tem um objetivo só: engajamento, venda ou awareness. Use pelo menos um gatilho.

#### Regras de qualidade
- A primeira frase é a mais importante. Ela precisa funcionar sem a imagem.
- Parágrafos de 1–3 linhas. Quebras de linha para respiro.
- Emojis como marcadores, no máximo 3–4 por post, nunca no meio da frase.
- CTA específico e acionável. Evite "clique no link" sem contexto.
- Minúsculas em Instagram/TikTok (padrão atual). Formal em LinkedIn.
- Tom: default informal e acessível. Se o tom da marca não foi dado, pergunte.
- Evite clichês ("venha fazer parte dessa jornada"), hashtags de spam e texto com cara de IA.
- Ofereça 2–3 variações quando couber.

#### Pack de legendas
Se pedido, 5–10 legendas com variação de tom (educativo, pessoal, venda), formatos (curto, médio, longo) e CTAs diferentes, prontas para adaptar.

#### Checklist
- [ ] O hook para o scroll nos primeiros 2 segundos (e funciona sem ver a imagem)?
- [ ] CTA claro e específico?
- [ ] Tom alinhado com a marca?
- [ ] Minúsculas se for Instagram/TikTok?
- [ ] Respeita os limites de caracteres da plataforma?
- [ ] Hashtags relevantes?
- [ ] Soa humano?
- [ ] Pelo menos um gatilho mental?

