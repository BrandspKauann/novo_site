import { readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { seoPages } from './generate-seo-shells.mjs';

// Production serves the versioned SPA captured in site/assets. Connect only its
// form delivery call in the generated artifact, leaving the archived bundle intact.
const originalName = 'index-YhZInFLV.js';
const connectedName = 'index-YhZInFLV-lead-hub.js';
const originalRequest = 'fetch(Ine,{method:"POST",headers:{Accept:"application/json","Content-Type":"application/json"},body:JSON.stringify(e)})';
const oldDestination = ',Ine="https://formspree.io/f/xjgppnby"';

export async function connectSpecialistForm(distDir) {
  const original = await readFile(path.join(distDir, 'assets', originalName), 'utf8');
  if (original.split(originalRequest).length !== 2 || original.split(oldDestination).length !== 2) {
    throw new Error('Identifique a chamada de formulário da versão atual do SPA.');
  }

  const adapter = 'import{sendSpecialistOrNewsletter as sendHirayamaForm}from"./lead-submission.js";\n';
  await writeFile(
    path.join(distDir, 'assets', connectedName),
    adapter + original.replace(oldDestination, '').replace(originalRequest, 'sendHirayamaForm(e)'),
  );

  for (const page of seoPages.filter((entry) => entry.path !== 'solucoes/cobranca-de-divida/')) {
    const file = path.join(distDir, page.path, 'index.html');
    const html = await readFile(file, 'utf8');
    const originalSrc = `src="/assets/${originalName}?`;
    if (html.split(originalSrc).length !== 2) {
      throw new Error(`Não foi possível localizar o SPA em ${page.path || '/'}`);
    }
    await writeFile(file, html.replace(originalSrc, `src="/assets/${connectedName}?`));
  }
  await unlink(path.join(distDir, 'assets', originalName));
}
