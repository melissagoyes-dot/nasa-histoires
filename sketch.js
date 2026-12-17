// Recortes independientes de la lámina PNG. Las coordenadas evitan los márgenes vecinos.
const CrayonSketch=(()=>{
  const clamp=v=>Math.max(0,Math.min(1,v));
  const atlas=new Image();
  atlas.src='personajes.png';
  const names=['rider','dragon','wind','forest','paper','flora','whale','traveler','cactus'];
  const starts=[600,1650,3050,4050,2290,3370,950,4660,1920];
  function create(){
    return names.map((name,i)=>({name,sx:418*(i%3),sy:418*Math.floor(i/3),w:418,h:418,start:starts[i]}));
  }
  // Las alturas siguen las ramas y las dos orillas de ribera.png.
  const wide={
    rider:[.127,.273,.163,.243],forest:[.79,.187,.146,.215],
    whale:[.244,.187,.097,.132],
    dragon:[.124,.66,.21,.293],cactus:[.05,.759,.094,.153],
    paper:[.239,.811,.112,.178],
    wind:[.855,.623,.2,.265],flora:[.935,.706,.12,.171],
    traveler:[.72,.829,.125,.185]
  };
  const tall={
    rider:[.124,.317,.236,.153],forest:[.802,.199,.244,.177],
    whale:[.306,.23,.146,.11],
    dragon:[.124,.677,.244,.156],cactus:[.054,.756,.108,.085],
    paper:[.266,.767,.143,.1],
    wind:[.855,.666,.248,.16],flora:[.93,.74,.137,.098],
    traveler:[.82,.864,.182,.12]
  };
  const ring={
    forest:[.18,.139,.31,.25],rider:[.82,.135,.29,.25],
    wind:[.142,.494,.28,.32],dragon:[.854,.5,.28,.325],
    paper:[.182,.834,.24,.309],flora:[.766,.845,.436,.257],
    whale:[.5,.079,.228,.14],traveler:[.436,.887,.16,.16],cactus:[.50,.222,.12,.116]
  };
  function render(ctx,groups,w,h,elapsed=-1,reduce=false,tick=0,hero=false,pointer=null){
    ctx.clearRect(0,0,w,h);
    const layout=hero?ring:w/h<1.05?tall:wide;
    const clock=reduce || elapsed<0 ? 0 : hero ? tick*.1 : elapsed/1000;
    if(hero)growGarden(ctx,layout,w,h,elapsed,clock);
    for(const g of groups){
      if(!layout[g.name])continue;
      const [x,y,mw,mh]=layout[g.name];
      const s=Math.min(w*mw/g.w,h*mh/g.h);
      const t=hero?clock:Math.max(0,clock-g.start/1000);
      const wave=Math.sin(t*2.1);
      let dx=0,dy=0,angle=0,wing=1;
      switch(g.name){
        case 'forest':angle=.068*Math.sin(t*1.65);dx=-14*Math.sin(t*1.65);break;
        case 'rider':dy=8*wave;angle=.055*Math.sin(t*2.1+.7);break;
        case 'dragon':angle=.07*Math.sin(t*1.7);dy=6*Math.sin(t*3.4);break;
        case 'wind':dx=9*Math.sin(t*1.35);angle=-.055*wave;break;
        case 'paper':dy=9*Math.sin(t*1.4);angle=.04*wave;break;
        case 'whale': dx=12*Math.sin(t*1.3);dy=15*wave;angle=.085*wave;break;
        case 'traveler':dy=7*wave;angle=.09*Math.sin(t*2.1+.6);break;


        default:angle=.038*wave;
      }
      ctx.save();
      const drift=hero?1:.32;
      angle*=drift;
      ctx.translate(w*x+dx*s*drift,h*y+dy*s*drift);
      ctx.scale(s*wing,s);
      const pivot=g.name==="forest"?-.36:.35;
      ctx.translate(0,g.h*pivot);ctx.rotate(angle);ctx.translate(-g.w/2,-g.h*(.5+pivot));
      // El recorte se levanta y vuelve a caer por pasos al activar la música.
      const phase=clamp((elapsed-g.start)/1150);
      const near=pointer && Math.abs(pointer.x-x)*w < g.w*s*.49 &&
        Math.abs(pointer.y-y)*h < g.h*s*.48;
      const key=hero?'heroHover':'introHover';
      const target=near && !reduce ? 1 : 0;
      g[key]=(g[key]||0)*.38+target*.62;
      const lift=reduce?0:Math.sin(phase*Math.PI)+g[key]*1.25;
      ctx.translate(g.w/2,g.h/2-lift*9);
      ctx.rotate(lift*(x<.5?-.12:.12));
      ctx.scale(1+lift*.07,1+lift*.07);
      ctx.translate(-g.w/2,-g.h/2);
      ctx.save();
      ctx.shadowColor='#44211735';ctx.shadowOffsetX=2+lift*3;ctx.shadowOffsetY=3+lift*4;
      ctx.shadowBlur=7+lift*3;
      const ink=clamp((elapsed-g.start)/1350);
      const stamp=()=>ctx.drawImage(atlas,g.sx,g.sy,g.w,g.h,0,0,g.w,g.h);
      if(atlas.naturalWidth){
        if(ink<1){
          ctx.save();
          ctx.shadowColor='transparent';
          ctx.filter='grayscale(1) contrast(1.25)';
          ctx.globalAlpha=.54;
          ctx.beginPath();ctx.moveTo(0,0);
          for(let col=0;col<=g.w+10;col+=10){
            ctx.lineTo(col,g.h*(.69+.085*Math.cos(col*.044)+.03*Math.sin(col*.39)));
          }
          ctx.lineTo(g.w,0);ctx.clip();stamp();ctx.restore();
        }
        if(ink>0){
          if(ink<1){
            ctx.beginPath();ctx.moveTo(0,0);
            for(let col=0;col<=g.w+10;col+=8){
              ctx.lineTo(col,g.h*(ink*1.3-.15+.09*Math.cos(col*.045)+.035*Math.sin(col*.39)));
            }
            ctx.lineTo(g.w,0);ctx.clip();
          }
          stamp();
          if(!reduce && ink>.75 && (hero || near || (t<2.7 && t>0))){
            ctx.shadowColor='transparent';ctx.globalAlpha=(4*ink-3)*(hero || near ? 1 : clamp((2.7-t)*2));
            livingDetails(ctx,g,t);
          }
        }
      }
      ctx.restore();

      ctx.restore();
    }
  }
  return {create,render,atlas};
})();




