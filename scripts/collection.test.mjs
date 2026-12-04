import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {sendLead} from '../site/assets/collection-lead.js';
import {sendSpecialistOrNewsletter} from '../site/assets/lead-submission.js';
test('lead delivery succeeds only after receiver accepts and preserves failures',async()=>{
 const requestIds=[];
 const mock=async(url,opts)=>{
  const data=JSON.parse(opts.body);
  assert.match(url,/\/api\/leads\/formspree\/seguro-credito$/);
  assert.equal(opts.method,'POST');
  assert.equal(data.formId,'diagnostico_cobranca_b2b');
  assert.deepEqual(data.fields,{company:'Empresa de exemplo'});
  requestIds.push(data.submissionId);
  return Response.json({accepted:requestIds.length>1});
 };
 await assert.rejects(sendLead({company:'Empresa de exemplo'},mock),/não confirmado/);
 assert.equal(await sendLead({company:'Empresa de exemplo'},mock),true);
 assert.equal(requestIds[0],requestIds[1]);
 await assert.rejects(sendLead({},async()=>{throw Error('offline')}),/offline/);
});
test('specialist contact uses the Hub, while newsletter stays at Formspree',async()=>{
 const provider='https://formspree.io/f/xjgppnby';
 await sendSpecialistOrNewsletter(provider,{interest:'avaliando'},async(url,opts)=>{
  assert.match(url,/\/api\/leads\/formspree\/seguro-credito$/);
  assert.equal(JSON.parse(opts.body).formId,'contato_seguro_credito');
  return Response.json({accepted:true});
 });
 await sendSpecialistOrNewsletter(provider,{interest:'newsletter'},async(url,opts)=>{
  assert.equal(url,provider);
  assert.deepEqual(JSON.parse(opts.body),{interest:'newsletter'});
  return Response.json({ok:true});
 });
});
test('collection landing is independent, indexable and honest about its dashboard',async()=>{
 const html=await fs.readFile(new URL('../site/solucoes/cobranca-de-divida/index.html',import.meta.url),'utf8');
 assert.equal((html.match(/<h1>/g)||[]).length,1);assert.match(html,/data-collection-landing/);assert.doesNotMatch(html,/index-YhZInFLV/);assert.match(html,/remuneração somente após êxito/i);assert.match(html,/Sem cobrança antecipada/i);assert.match(html,/Exemplo ilustrativo, sem dados reais/);assert.match(html,/formspree.io\/f\/xjgppnby/);assert.match(html,/type="checkbox"[^>]*required/);
 const js=await fs.readFile(new URL('../site/assets/collection-lead.js',import.meta.url),'utf8');assert.ok(js.indexOf("await sendLead(leadPayload")<js.indexOf("event('generate_lead')"));assert.doesNotMatch(js,/gtag\([^\n]*(?:email|phone|company|full_name)/);
});
