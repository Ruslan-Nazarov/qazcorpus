# Building QazCorpus: How I Rebuilt a Language Corpus Interface Around Meaning

*An engineering case study in Kazakh language research, human–AI development, structured linguistic data, and a public read-only gateway.*

By Ruslan Nazarov · December 2026

I started learning Kazakh on my own. While building a language-learning application, I became interested in a different problem: why does a language offer multiple ways of expressing the same phenomenon, and what happens to meaning when we change the form?

A search box can retrieve sentences containing a word. A morphological analyser can propose analyses of a word form. A dictionary can explain a lexical meaning. These are valuable capabilities, but I wanted to connect them into a single investigation.

That is how QazCorpus began. It is an independent demonstration, not Kazakhstan's official National Corpus and not an attempt to replace it. Existing Kazakh corpus projects provide extensive scholarly resources. My experiment is about the organisation of the interface and the underlying knowledge.

[Open the demonstration](https://ruslan-nazarov.github.io/qazcorpus/) · [Source repository](https://github.com/Ruslan-Nazarov/qazcorpus)

## 1. Start with a research action, not a feature list

The central question became: what do you want to express?

Consider these two constructed examples:

**Мен сені сағынып жүрмін.** — I miss you.

**Мен сені сағындым.** — I miss you / I missed you (depending on context).

The first is presented in the demonstration as an ongoing experience, the second as foregrounding the feeling that has arisen. These are editorial interpretations, not a universal rule for all uses of these forms. The point is to expose the difference for investigation, not to offer an unquestionable automatic translation.

The next step is to examine the construction, its words and their forms. Clicking a word opens a card. Clicking a morpheme leads to its function and relevant grammatical concepts. The user can move to related corpus evidence and then return to the original expression.

![Two related ways of expressing an experience in QazCorpus](https://ruslan-nazarov.github.io/qazcorpus/about-assets/expression.png)

*Figure 1. A real capture of the expression research workspace. The interface is currently predominantly Russian.*

This gave me a product constraint: sentence analysis is not the product's ultimate purpose. It is one research operation within the broader investigation of how language expresses reality.

## 2. Rebuild the site around that constraint

The redesign was not simply a new visual theme. The challenge was to decide which operations should become primary and how they should relate.

The existing home page, design tokens, corpus search and additional tools were retained. A common site shell was extracted from the original page so the new research workspaces could preserve the existing visual identity.

The primary interface now connects several distinct modes of work:

- **Expression research:** prepared studies, alternative constructions, comparison, word and morpheme cards, and attestations.
- **Literacy:** explanations of selected grammatical patterns, rather than a claim to correct arbitrary text.
- **Language and culture:** readings of source texts that connect cultural interpretation with their linguistic expression.
- **Laboratory:** searches, observed forms, dependency relations, positional neighbours and explicitly scoped statistics.
- **Data and AI:** a catalogue of structured knowledge objects and programmatic access.

The important implementation choice was to preserve the existing functions. New primary routes lead to the new workspaces; additional tools remain accessible through the legacy interface.

In the repository, `gateway/site-shell.mjs` handles integration. `expression.html` and `research-workspace.html` hold the principal interactive workspaces. The build process generates the public pages from the shared design and copies the assets.

## 3. Make an investigation a structured object

A page of prose is difficult to reuse programmatically. I therefore organised the content into explicit data objects. I defined the research principles and reviewed the interaction model; AI assistants helped implement the code, prepare editorial materials and run tests. This division of labour is important: technically valid data are not necessarily linguistically validated knowledge.

The expression studies contain a starting question, a collection of prepared variants, descriptions of their relationships, relevant grammatical concepts and links to evidence. A study can be retrieved without scraping a rendered web page.

A simplified representation of the implemented data structures looks like this:

```js
{
  q: "Я скучаю по тебе",
  v: [
    {
      text: "Мен сені сағынып жүрмін.",
      relation: "base",
      note: "Продолжающееся переживание."
    },
    {
      text: "Мен сені сағындым.",
      relation: "near",
      note: "Акцент на возникшем чувстве."
    }
  ]
}
```

This excerpt illustrates the actual study format in `expression-data.mjs`, omitting additional fields. The relation label matters: a closely related expression is not necessarily interchangeable with the original one. The project also distinguishes variants that develop the content towards a related phenomenon.

The prepared word-form cards and grammatical concepts are separate from the original corpus annotations. Corpus evidence is linked by stable source record identifiers in `expression-evidence.mjs`. The build checks that the referred records exist and that the expected text occurs in them.

For the study about missing someone, the two displayed variants are stored as `base` and `near`; other expressions such as Сені көргім келеді (I want to see you) are classified as `related`. These labels are editorial hypotheses, not computed semantic similarity scores.

This is not yet a comprehensive semantic knowledge graph. It is a deliberately limited content model that can be expanded and tested.

## 4. Separate the sources instead of building one anonymous data lake

The prototype combines several types of linguistic material. They cannot be treated as though they were equivalent.

The core annotated sample is UD Kazakh-KTB r2.18. Its dependency and morphological features are useful for corpus retrieval, but a UD feature bundle is not a verified morpheme segmentation.

Other adapters provide parallel sentences from Tatoeba, dictionary entries from the Kaikki export of Wiktionary, named-entity annotations from KazNERD and possible morphological analyses through Apertium/HFST. The source registry documents coverage, provenance, licensing and integration status.

One practical example was Tatoeba. The initial live upstream approach returned a 502 error in the Worker. The implementation switched to a bounded snapshot of the published sentence and direct-link exports. The result retains source identifiers, author information and licensing instead of pretending the live integration works.

A dictionary entry is not an attestation. A finite-state analysis is not a contextual interpretation. An NER tag is not a grammatical rule. An editorial example is not a corpus quotation.

Keeping these distinctions in the data model is as important as retrieving the data.

The original National Corpus's holdings have not been imported. Links to official resources are not evidence of an available or authorised bulk API.

## 5. Design an interface for inspecting linguistic forms

In an agglutinative language such as Kazakh, the internal structure of a word offers a natural opportunity for interactive exploration.

Take сұрақтарым, “my questions”.

The demonstration displays сұрақ as the base, -тар as a plural marker and -ым as a first-person possessive marker. Each segment can be selected. The interface can then show related explanations, the formation sequence, grammatical systems and other observed examples.

![A morpheme card and related grammatical forms](https://ruslan-nazarov.github.io/qazcorpus/about-assets/word.png)

*Figure 2. The existing word card opens a selected morpheme and related grammatical material.*

The interface keeps several operations distinct: segmentation answers what the form consists of; formation shows the sequence of attaching markers; comparison shows what changes when another form is selected; corpus retrieval returns observed contexts. The underlying morphological and grammatical objects are reused rather than recreated as independent explanations in every card.

The card is not intended to become a second, isolated textbook. It remains connected to the utterance and the phenomenon that motivated the investigation.

The same principle applies to syntax. A graphical view can show selected editorial semantic relationships, but these must not be presented as an automatically produced dependency tree. Source UD relations and editorial relationships are kept distinguishable.

![Editorial semantic relationships](https://ruslan-nazarov.github.io/qazcorpus/about-assets/construction-links.png)

*Figure 3. Semantic links between components of a construction; the interface explicitly labels them as editorial.*

## 6. Build one knowledge service for people and AI

I wanted the same research material to be accessible to a human user and to an AI application.

The prototype uses static HTML and JavaScript for the user interface, a Node.js build process and a Cloudflare Worker for public service endpoints. GitHub Pages provides a static mirror. The Worker serves assets and implements read-only HTTP routes and a Model Context Protocol endpoint.

The architecture can be described as:

```text
Source datasets + editorial objects
                 |
         Validated build
                 |
     Search / knowledge / statistics
           /                 \
  Human-facing UI       HTTP API + MCP
```

The service exposes operations such as `get_context`, `get_grammar_concept`, `get_research_knowledge` and `analyze_corpus_sample`. A request to the public gateway can retrieve an individual prepared study as structured JSON:

```bash
curl -G \
  'https://qazcorpus.papanda-runaz.workers.dev/api/v1/research/knowledge' \
  --data-urlencode 'kind=expression' \
  --data-urlencode 'id=expression-3'
```

The service is also available through [MCP](https://qazcorpus.papanda-runaz.workers.dev/mcp).

Here `expression-3` is the prepared study about missing someone. The response includes the study, word entries, available segmentations and paradigms, linked records, related studies and an explicit `editorial_review_pending` status. It contains the relevant structured data and source information rather than a model-generated answer that silently invents evidence. The gateway is read-only: an external AI client cannot rewrite the curated material. No paid LLM is connected to the demonstration.

## 7. Treat statistical scope as part of the API contract

An apparently small interface decision can produce misleading conclusions. For example, a count of occurrences is meaningless without knowing what was searched and what the denominator represents.

The laboratory returns counts for the available sample, including the number of sentences, non-punctuation tokens, eligible tokens and relevant neighbour or dependency events. It does not label these as national frequencies.

Positional neighbours are not automatically statistically significant collocations. Distribution across source documents is not evidence of historical language change.

The same distinction applies to morphology: a finite-state analyser may return possible analyses of a form outside context. Its returned weights must not automatically be interpreted as calibrated probabilities.

These limitations are made explicit in the service response and interface.

## 8. Test the research journey, not just the endpoints

The acceptance report of 13 December records 15 prepared expression studies, 116 editorial word-form cards, 86 segmentations, 49 paradigms, 12 literacy cards and 12 cultural readings. The annotated UD sample contains 1,078 sentences and 8,440 non-punctuation tokens. The gateway catalogues 39 research objects and exposes 20 MCP tools.

The project uses Node.js tests for core behaviour, Playwright for browser interaction, a Worker dry run, and public smoke tests. Tests exercise the actual interaction sequence: select an expression, open a word, inspect a morpheme, move between variants, retrieve an attestation and navigate through the related workspaces.

The initial technical acceptance included 16 Node.js tests. Subsequent checks of the publications and gateway also passed: [latest gateway checks](https://github.com/Ruslan-Nazarov/qazcorpus/actions/runs/49157806776) and [public MCP smoke test](https://github.com/Ruslan-Nazarov/qazcorpus/actions/runs/49157806737).

The initial acceptance checks passed at viewport widths of 1,280 and 390 pixels. The latter is a simulated mobile viewport, not a claim that every physical phone has been tested.

The illustrated project description was itself built from real browser captures. The first screenshot job failed after seven captures because an ambiguous locator matched several nested summary elements. Narrowing it to the direct summary fixed the problem. A subsequent mobile test exposed an image decoding issue with lazy loading; the images were changed to eager loading, and both viewport checks passed.

This was a useful reminder: a working service, a successful build and a usable interface are different acceptance criteria.

[Technical acceptance report](https://github.com/Ruslan-Nazarov/qazcorpus/blob/main/STAGES_7_11_ACCEPTANCE.md) · [Screenshot workflow](https://github.com/Ruslan-Nazarov/qazcorpus/actions/runs/49151594138) · [Bilingual page checks](https://github.com/Ruslan-Nazarov/qazcorpus/actions/runs/49152839653)

## 9. What is still missing

The prototype is not a complete national corpus, a universal Kazakh parser, or an evaluated language-learning method.

The editorial examples and interpretations need independent linguistic review. The current UD sample is small. Arbitrary input does not automatically produce a scientifically verified study. The interface is not fully localised. Spoken and academic collections require separately authorised integration. Broader public deployment needs additional operational and rate-limiting work.

The next research task is to investigate whether the organisation of linguistic knowledge actually improves a user's ability to discover alternative expressions, understand a form's functions and transfer that understanding to unfamiliar language material.

That requires an evaluation programme, not simply more interface features.

## Closing thought

The most interesting result of this experiment is not that a corpus can have an API or that language analysis can be visualised.

It is the possibility of organising a digital system around a different unit of work: investigating the relation between a phenomenon and the diverse ways a language expresses it.

QazCorpus is one practical experiment in that direction. I would welcome collaboration with Kazakh linguists, corpus researchers and engineers working on national linguistic resources.

**Project:** [QazCorpus](https://ruslan-nazarov.github.io/qazcorpus/)

**Code:** [GitHub](https://github.com/Ruslan-Nazarov/qazcorpus)

**Context and attribution:** [Official National Corpus of the Kazakh Language](https://qazcorpus.kz/indexru.php); [UD Kazakh-KTB r2.18](https://github.com/UniversalDependencies/UD_Kazakh-KTB/tree/r2.18), CC BY-SA 4.0. Screenshots show the prototype's actual interface and editorial material. This is an independent engineering case study, not a peer-reviewed evaluation. The concept and product decisions are mine; AI tools assisted with implementation, editorial preparation and drafting.
