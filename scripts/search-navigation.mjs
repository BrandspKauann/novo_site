// The production build serves an archived React bundle. Match only known
// navigation controls, and stop the build if the archived markup changes.
export function syncSearchNavigation(bundle) {
  let js = bundle;
  function once(before, after) {
    if (js.split(before).length !== 2) throw Error('Revisar navegação arquivada: ' + before.slice(0, 60));
    js = js.replace(before, () => after);
  }

  once('onClick:()=>t(`/solucoes/${a.slug}`),children:"Saiba mais"',
    'asChild:!0,children:v.jsx("a",{href:`/solucoes/${a.slug}`,children:"Saiba mais"})');
  once('onClick:()=>t("/solucoes/seguro-de-credito"),children:["Ver exemplo de solução",v.jsx(Un,{className:"ml-2 h-4 w-4"})]',
    'asChild:!0,children:v.jsxs("a",{href:"/solucoes/seguro-de-credito",children:["Ver exemplo de solução",v.jsx(Un,{className:"ml-2 h-4 w-4"})]})');
  once('v.jsx("button",{onClick:()=>r(`/solucoes/${i.slug}`),',
    'v.jsx("a",{href:`/solucoes/${i.slug}`,');
  once('v.jsxs("button",{onClick:()=>t(`/solucoes/${d.slug}`),style:{width:',
    'v.jsxs("a",{href:`/solucoes/${d.slug}`,style:{display:"block",width:');
  once('v.jsxs("button",{onClick:()=>t("/conteudo"),',
    'v.jsxs("a",{href:"/conteudo",');
  once('v.jsx(Vt,{variant:"outline",size:"lg",onClick:()=>n("/conteudo"),className:',
    'v.jsx(Vt,{variant:"outline",size:"lg",asChild:!0,className:');
  once('children:"Ver todos os conteúdos"', 'children:v.jsx("a",{href:"/conteudo",children:"Ver todos os conteúdos"})');
  once('bie.map(t=>v.jsxs("button",{type:"button",onClick:()=>e(t.href),className:"w-full text-left group"',
    'bie.map(t=>v.jsxs("a",{href:t.href,className:"block w-full text-left group"');
  once('onClick:()=>e(t.href),className:"group/btn",children:[t.cta,v.jsx(Un,{className:"ml-2 h-4 w-4 transition-transform group-hover/btn:translate-x-1"})]',
    'asChild:!0,className:"group/btn",children:v.jsxs("a",{href:t.href,children:[t.cta,v.jsx(Un,{className:"ml-2 h-4 w-4 transition-transform group-hover/btn:translate-x-1"})]})');
  once('title:n?`${n.seoTitle} | Hirayama Seguros`:', 'title:n?n.seoTitle:');
  return js;
}
