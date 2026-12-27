const $=s=>document.querySelector(s);
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const toca=v=>{const p=v.play();if(p)p.catch(()=>{})};

/* abertura: acrescentar "de pano" troca o filme */
const abre=$('.abre'),cera=$('#cera'),pano=$('#pano'),mais=$('#mais'),troca=$('#troca'),moral=$('#moral');
let certo=false,digita=0,naTela=true;
const atual=()=>certo?pano:cera;
troca.onclick=()=>{
  certo=!certo;clearInterval(digita);
  if(certo){
    const t=' de pano';let i=0;
    if(!pano.src)pano.src='v/pano.mp4';
    pano.currentTime=0;if(!calmo)toca(pano);
    const vira=()=>{abre.classList.add('certo');troca.textContent='Voltar ao pedido errado';moral.textContent='Duas palavras a mais. Outro filme.'};
    if(calmo){mais.textContent=t;vira()}
    else{mais.textContent='';digita=setInterval(()=>{mais.textContent=t.slice(0,++i);if(i>=t.length){clearInterval(digita);vira()}},55)}
  }else{
    mais.textContent='';abre.classList.remove('certo');if(!calmo)toca(cera);
    troca.textContent='Acrescentar “de pano”';moral.textContent='Ela fez o que eu escrevi. Não o que eu pensei.';
  }
};
if(calmo)cera.pause();

/* o fundo em volta do filme pega as cores do próprio filme */
const amb=$('#ambiente').getContext('2d'),largo=matchMedia('(min-width:821px)');
setInterval(()=>{const v=atual();if(naTela&&largo.matches&&v.readyState>1)amb.drawImage(v,0,v.videoHeight*.1,v.videoWidth,v.videoHeight*.6,0,0,48,27)},120);

new IntersectionObserver(([e])=>{
  naTela=e.isIntersecting;
  if(!naTela){cera.pause();pano.pause()}else if(!calmo)toca(atual());
}).observe(abre);

/* casa: a rolagem escolhe o quadro */
const TOTAL=117,obra=$('#obra'),tela=$('#casa').getContext('2d'),ambC=$('#ambCasa').getContext('2d'),
  frases=[...document.querySelectorAll('.etapas p')],quadros=[];
let pedido=false,ultimo=-1,agendado=false;
const carrega=()=>{
  if(pedido)return;pedido=true;
  /* primeiro um a cada oito, para já dar para rolar; depois o resto */
  const ordem=[];for(const passo of [8,4,2,1])for(let i=0;i<TOTAL;i+=passo)if(!ordem.includes(i))ordem.push(i);
  ordem.push(...[TOTAL-1].filter(i=>!ordem.includes(i)));
  let n=0;const vai=()=>{if(n>=ordem.length)return;const i=ordem[n++],m=new Image();
    m.onload=()=>{quadros[i]=m;ultimo=-1;pinta();vai()};m.onerror=vai;m.src=`casa/c${String(i).padStart(3,'0')}.webp`};
  for(let k=0;k<6;k++)vai();
};
const pinta=()=>{
  if(agendado)return;agendado=true;
  requestAnimationFrame(()=>{
    agendado=false;
    const r=obra.getBoundingClientRect(),p=Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)));
    frases.forEach(f=>f.classList.toggle('vale',p>=+f.dataset.de&&p<+f.dataset.ate));
    const alvo=Math.round(p*(TOTAL-1));let i=-1;
    for(let d=0;d<TOTAL&&i<0;d++)i=quadros[alvo-d]?alvo-d:quadros[alvo+d]?alvo+d:-1;
    if(i<0||i===ultimo)return;ultimo=i;
    tela.drawImage(quadros[i],0,0,720,1280);
    ambC.drawImage(quadros[i],0,300,720,800,0,0,48,27);
  });
};
new IntersectionObserver(([e],o)=>{if(e.isIntersecting){carrega();o.disconnect()}},{rootMargin:'120% 0px'}).observe(obra);
addEventListener('scroll',pinta,{passive:true});addEventListener('resize',pinta);pinta();

/* fita: cada filme só toca quando aparece */
const olho=new IntersectionObserver(es=>es.forEach(({target:v,isIntersecting:s})=>{
  if(s){if(!v.src)v.src=v.dataset.src;if(!calmo)toca(v)}else v.pause();
}),{threshold:.25});
document.querySelectorAll('.fita video').forEach(v=>olho.observe(v));
