import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const output = process.env.HIRAYAMA_BUILD_PREVIEW === '1' ? '.build-preview' : 'site';

async function articleSchema(slug) {
  const url = new URL(`../${output}/post/${slug}/index.html`, import.meta.url);
  const html = await readFile(url, 'utf8');
  const schemas = Array.from(html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g), match => JSON.parse(match[1]));
  const article = schemas.find(schema => schema['@type'] === 'BlogPosting');
  assert.ok(article, slug);
  return article;
}

test('legacy articles retain their publication day after the search metadata pass', async () => {
  const expected = {
    'saúde-mental-na-era-digital-como-proteger-a-sua-qualidade-de-vida': '2025-01-20',
    'qual-o-melhor-plano-de-saúde': '2024-09-18',
    'seguro-saúde-internacional-a-bola-da-vez-no-mercado-de-saúde': '2025-01-20',
    'carta-de-permanência-de-plano-de-saúde-o-que-é-e-para-que-serve': '2022-04-27',
    'consórcio-principais-dúvidas-e-como-funciona': '2024-10-26',
    'como-economizar-no-seguro-auto': '2021-08-12',
    'guia-da-portabilidade-de-planos-de-previdência-privada': '2022-04-27',
    'rede-d-or-descredencia-amil-em-hospitais-no-rio-entenda-o-impacto-para-os-beneficiários': '2024-08-28',
    'relatório-de-sinistralidade-o-que-é-e-por-que-é-importante-para-o-seu-negócio': '2022-04-27',
    'como-abrir-uma-reclamação-na-ans': '2024-11-23',
    'a-importância-da-saúde-mental-na-maternidade': '2024-11-08',
    'a-blindagem-do-profissional-moderno-por-que-o-seguro-de-responsabilidade-civil-é-mais-do-que-proteç': '2025-01-20'
  };
  for (const [slug, day] of Object.entries(expected)) {
    assert.equal((await articleSchema(slug)).datePublished, day, slug);
  }
});

test('explicit RSS and scheduled publication timestamps take precedence over visible dates', async () => {
  const rss = await articleSchema('como-os-planos-de-saúde-identificam-a-omissão-de-doenças-preexistentes');
  assert.equal(rss.datePublished, 'Fri, 28 Feb 2025 15:31:01 GMT');
  const scheduled = await articleSchema('plano-saude-empresarial-equipes-varias-cidades');
  assert.equal(scheduled.datePublished, '2026-12-09T12:02:26Z');
});
