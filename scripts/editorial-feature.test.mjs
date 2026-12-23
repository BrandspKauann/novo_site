import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';

const slug = 'qual-cnpj-analisar-compra-grupo-empresarial';
const base = 'https://www.segurosdecredito.com.br';
const path = '/conteudo/' + slug;
const read = (name) => readFile(new URL('..' + name, import.meta.url), 'utf8');

test('CNPJ article renders the approved feature, CTA, sources and crawlable metadata', async () => {
  const article = JSON.parse(await read('/content/article-source/' + slug + '.json'));
  const html = await read('/site' + path + '/index.html');
  assert.equal((html.match(/<h1>/g) || []).length, 1);
  assert.ok(html.includes('<title>' + article.seo_title + '</title>'));
  assert.ok(html.includes('rel="canonical" href="' + base + path + '"'));
  assert.ok(html.includes('property="og:image" content="' + base + article.image_url + '"'));
  assert.ok(html.includes('alt="' + article.image_alt + '"'));
  assert.ok((await stat(new URL('../site' + article.image_url, import.meta.url))).size < 150000);
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1]);
  assert.equal(schema['@type'], 'Article');
  assert.equal(schema.headline, article.title);
  assert.equal(schema.mainEntityOfPage, base + path);
  assert.ok(html.includes('<table>'));
  const { sources, related, cta } = article.editorial;
  for (const { url } of [...sources, ...related, cta]) assert.ok(html.includes('href="' + url + '"'));
  assert.ok((await read('/site/conteudo/index.html')).includes('href="' + path + '"'));
  const sitemap = await read('/site/sitemap.xml');
  assert.ok(sitemap.includes('<loc>' + base + path + '</loc>'));
});
