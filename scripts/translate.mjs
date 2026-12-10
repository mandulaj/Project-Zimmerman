#!/usr/bin/env node
/**
 * One-off translation of the Czech articles into English with Claude.
 *
 *   npm run translate              # translate new / changed articles only
 *   npm run translate -- --dry-run # list what would be translated, no API calls
 *   npm run translate -- --only cerna-duse-sachalinu
 *   npm run translate -- --force   # retranslate everything
 *
 * Reads  src/content/articles/<slug>.md      (Czech originals)
 * Writes src/content/articles-en/<en-slug>.md (English, with `translationOf` + `sourceHash`)
 *
 * A translation is up to date when its `sourceHash` matches the SHA-256 of the Czech file,
 * so re-running only costs money for articles that changed. Review the output and commit it.
 * Needs ANTHROPIC_API_KEY (or another credential the Anthropic SDK can find).
 */
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { z } from 'zod';
import YAML from 'yaml';

const MODEL = 'claude-opus-5-5';
const SRC = 'src/content/articles';
const DST = 'src/content/articles-en';

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const force = args.includes('--force');
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : undefined;

const Translation = z.object({
  title: z.string().describe('English title. Use sentence or title case, not ALL CAPS.'),
  excerpt: z.string().describe('English teaser, 1–3 sentences, translated from the Czech excerpt.'),
  slug: z.string().describe('Short English URL slug: lowercase ASCII words joined by hyphens, max ~6 words.'),
  body: z.string().describe('The full article body translated into English Markdown.'),
});

const SYSTEM = `You translate articles by Kateřina Mandulová – a Czech mountaineer, hitchhiker and writer – from Czech into natural, literary British English for her personal website.

Rules:
- Preserve her voice: personal, witty, vivid, sometimes ironic. Translate meaning and tone, not word for word.
- Keep the Markdown structure exactly: headings, paragraphs, emphasis (** and __), lists, blockquotes, line breaks.
- Keep every image and link exactly as written, including the URL/path in parentheses. You may translate alt text and link text.
- Use standard English names for places and peaks (e.g. Pik Komunismu → Peak Communism, Chan Tengri → Khan Tengri, Sachalin → Sakhalin, Čadar → Chadar). Keep Czech personal names, Czech place names and book titles (Vladivostop, Jasanové básně) as they are; you may add a short English gloss in parentheses on first mention of a Czech book or term when helpful.
- Interviews: keep the question/answer formatting.
- Fix obvious typesetting artefacts (e.g. words split by a stray hyphen and space like "malin- kého").
- Do not add commentary, notes or anything that is not in the original.`;

const split = (raw) => {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error('missing frontmatter');
  return { data: YAML.parse(m[1]) ?? {}, body: m[2] };
};
const sha = (s) => createHash('sha256').update(s).digest('hex');
const slugify = (s) =>
  s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function existingTranslations() {
  const map = new Map(); // czech id -> { file, sourceHash }
  for (const f of (await readdir(DST)).filter((f) => f.endsWith('.md'))) {
    const { data } = split(await readFile(path.join(DST, f), 'utf8'));
    if (data.translationOf) map.set(data.translationOf, { file: f, sourceHash: data.sourceHash });
  }
  return map;
}

async function main() {
  const files = (await readdir(SRC)).filter((f) => f.endsWith('.md')).sort();
  const existing = await existingTranslations();
  const todo = [];
  for (const f of files) {
    const id = f.replace(/\.md$/, '');
    if (only && id !== only) continue;
    const raw = await readFile(path.join(SRC, f), 'utf8');
    const prev = existing.get(id);
    if (!force && prev && prev.sourceHash === sha(raw)) continue;
    todo.push({ id, raw, prev });
  }

  if (!todo.length) return console.log('All translations are up to date.');
  console.log(`${todo.length} article(s) to translate${dryRun ? ' (dry run)' : ''}:`);
  todo.forEach((t) => console.log(`  - ${t.id}${t.prev ? ' (changed)' : ''}`));
  if (dryRun) return;

  const client = new Anthropic();
  const usedSlugs = new Set([...existing.values()].map((e) => e.file.replace(/\.md$/, '')));
  let inTok = 0, outTok = 0;

  for (const { id, raw, prev } of todo) {
    const { data, body } = split(raw);
    process.stdout.write(`→ ${id} … `);
    const response = await client.messages.parse({
      model: MODEL,
      max_tokens: 32000,
      output_config: { effort: 'medium', format: zodOutputFormat(Translation) },
      system: SYSTEM,
      messages: [
        {
          role: 'user',
          content: `Translate this article.\n\n<title>${data.title}</title>\n<excerpt>${data.excerpt ?? ''}</excerpt>\n<body>\n${body}\n</body>`,
        },
      ],
    });
    inTok += response.usage.input_tokens;
    outTok += response.usage.output_tokens;

    if (response.stop_reason === 'refusal') { console.log(`refused (${response.stop_details?.category ?? 'no category'}), skipped`); continue; }
    if (response.stop_reason === 'max_tokens') { console.log('output truncated (max_tokens), skipped'); continue; }
    const out = response.parsed_output;
    if (!out) { console.log('could not parse output, skipped'); continue; }

    // Keep an existing file name (stable URLs); otherwise use the suggested slug, made unique.
    let slug = prev ? prev.file.replace(/\.md$/, '') : slugify(out.slug) || id;
    if (!prev) { const base = slug; let n = 2; while (usedSlugs.has(slug)) slug = `${base}-${n++}`; }
    usedSlugs.add(slug);

    const fm = {
      title: out.title,
      excerpt: out.excerpt || undefined,
      cover: data.cover,
      date: data.date,
      year: data.year,
      order: data.order,
      tags: data.tags,
      source: data.source,
      translationOf: id,
      sourceHash: sha(raw),
      translatedBy: MODEL,
    };
    for (const k of Object.keys(fm)) if (fm[k] === undefined) delete fm[k];
    const doc = `---\n${YAML.stringify(fm).trim()}\n---\n\n${out.body.trim()}\n`;
    await writeFile(path.join(DST, `${slug}.md`), doc);
    console.log(`ok → ${DST}/${slug}.md`);
  }

  // Opus 5.5 list price: $4 / MTok input, $20 / MTok output.
  const cost = (inTok * 4 + outTok * 20) / 1e6;
  console.log(`\nTokens: ${inTok} in / ${outTok} out ≈ $${cost.toFixed(2)}. Review the files, then commit them.`);
}

main().catch((err) => {
  if (err instanceof Anthropic.AuthenticationError) console.error('Authentication failed – set ANTHROPIC_API_KEY.');
  else if (err instanceof Anthropic.RateLimitError) console.error('Rate limited – wait a bit and re-run (finished articles are kept).');
  else if (err instanceof Anthropic.APIError) console.error(`API error ${err.status}: ${err.message}`);
  else console.error(err);
  process.exit(1);
});
