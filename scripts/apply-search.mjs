import fs from 'node:fs';
import { syncSearchNavigation } from './search-navigation.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const copy = JSON.parse(fs.readFileSync(new URL('./search-copy.json', import.meta.url), 'utf8'));
const esc = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
export function applySearch(root) {
  const sitemap = path.join(root,'sitemap.xml');
  let xml = fs.readFileSync(sitemap,'utf8');
  const active = new Set([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>decodeURI(new URL(m[1]).pathname)));
  for (const [route, {title, description, heading}] of Object.entries(copy)) {
    if (!active.has(route)) continue;
    const file = path.join(root,route,'index.html');
    const h1 = heading || title.split(' | ')[0];
    let html = fs.readFileSync(file,'utf8');
    html = html.replace(/<title>[^<]*<\/title>/i, '<title>'+esc(title)+'</title>')
      .replace(/<meta\s+[^>]+>/gi, tag => {
        const key = tag.match(/(?:name|property)="((?:og:|twitter:)?(?:title|description))"/i)?.[1];
        return key ? tag.replace(/content="[^"]*"/,'content="'+esc(key.endsWith('title')?title:description)+'"') : tag;
      })
      .replace(/(<h1\b[^>]*>)[\s\S]*?<\/h1>/i, '$1'+h1+'</h1>')
      .replace(/(<\/h1>\s*<p\b[^>]*>)(?:[^<]|<\/?strong>)*<\/p>/i, '$1'+description+'</p>')
      .replace(/(<script[^>]*type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/g, (all,start,raw,end)=>{
        const data = JSON.parse(raw);
        for (const node of data['@graph'] || (Array.isArray(data)?data:[data])) {
          if (['BlogPosting','Article','NewsArticle'].includes(node['@type'])) {
            node.headline=h1.replace(/<[^>]*>/g,'');
            node.description=description;
            node.dateModified='2026-12-14';
          }
          if(node['@type']==='WebPage') {node.name=title;node.description=description;}
        }
        return start+JSON.stringify(data).replaceAll('<','\\u003c')+end;
      });
    if(!html.includes('<title>'+esc(title)+'</title>') || !html.includes('content="'+esc(description)+'"')) throw Error(route);
    if (!html.includes('/behavior-v1.js')) html=html.replace('</head>','<script defer src="/behavior-v1.js"></script></head>');
    fs.writeFileSync(file,html);
  }
  xml=xml.replace(/<url>[\s\S]*?<\/url>/g,block=>{
    const loc=block.match(/<loc>(.*?)<\/loc>/)?.[1];
    if(!loc || !copy[decodeURI(new URL(loc).pathname)]) return block;
    const stamp='<lastmod>2026-12-14</lastmod>';
    return block.includes('<lastmod>')?block.replace(/<lastmod>([^<]+)<\/lastmod>/, (old,d)=>d.slice(0,10)>'2026-12-14'?old:stamp):block.replace('</loc>','</loc>'+stamp);
  });
  fs.writeFileSync(sitemap,xml);
}

// Keep the archived React app aligned with the static first response.
export function syncReact(dist) {
  const bundle=path.join(dist,'assets/index-YhZInFLV-lead-hub.js');
  let js=fs.readFileSync(bundle,'utf8');
  const solutions=['seguro-de-credito','consulta-de-dados-empresariais','cobranca-de-divida'];
  const titles=['Seguro de Crédito para vender','Consulta de Dados Empresariais para','Empresa de Cobrança B2B'];
  for(const [i,slug] of solutions.entries()){
    const page=copy['/solucoes/'+slug];
    const start=js.indexOf('heroTitle:"'+titles[i]);
    const end=js.indexOf('seoDescription:"',start);
    if(start<0 || end<start || end-start>2400) throw Error('Review bundled copy for '+slug);
    const after=js.indexOf('"',end+16);
    const part=js.slice(start,after+1);
    const updated=part.replace(/(heroTitle|heroDescription|seoTitle|seoDescription):"[^"]*"/g,(_,key)=>key+':'+JSON.stringify(key==='heroTitle'?page.heading:key==='seoTitle'?page.title:page.description));
    js=js.slice(0,start)+updated+js.slice(after+1);
  }
  js=js.replace('children:"Empresarial"})]}),v.jsx("p"','children:"para vendas entre empresas"})]}),v.jsx("p"')
    .replace(/children:"Experiência Hirayama: relacionamento com mais de 124 CNPJs\.[^"]*"/,'children:'+JSON.stringify(copy['/'].description));
  fs.writeFileSync(bundle,syncSearchNavigation(js));
}
