// Las guías crecen desde el ramo central hasta las ilustraciones.
function growGarden(ctx,layout,w,h,elapsed,time){
  const size=Math.min(w,h);
  ctx.save();
  ctx.lineCap='round';
  // Una misma enredadera atraviesa las escenas de cada lado.
  const vertical=w/h>=1.2;
  const chains=vertical?[['rider','dragon','wind'],['forest','paper','flora']]:
    layout.dragon[0]>.7?[['forest','wind','paper'],['rider','dragon','flora']]:
    [['rider','dragon','forest'],['wind','flora','paper']];
  for(const [index,names] of chains.entries()){
    const [first,middle,last]=names.map(name=>layout[name]);
    const side=index?1:-1;
    const across=!vertical && layout.dragon[0]<.7;
    const length=elapsed<0 ? .68:Math.min(1,.68+elapsed/6500);
    ctx.beginPath();
    for(let i=0;i<=100*length;i++){
      const p=i/100,offset=side*size*.075*Math.sin(p*2*Math.PI);
      const x=w*((1-p)**2*first[0]+2*p*(1-p)*middle[0]+p*p*last[0]);
      const y=h*((1-p)**2*first[1]+2*p*(1-p)*middle[1]+p*p*last[1]);
      ctx.lineTo(x+(across?0:offset),y+(across?offset:0));
    }
    ctx.strokeStyle='#485932';ctx.lineWidth=size*.009;ctx.stroke();
    ctx.strokeStyle='#abad53';ctx.lineWidth=size*.003;ctx.stroke();
  }
  Object.entries(layout).forEach(([name,[u,v]],index)=>{
    const x=u*w,y=v*h,dx=x-w/2,dy=y-h/2;
    const bend=(index%2?1:-1)*.39;
    const end=elapsed<0 ? .78:Math.min(1,.78+elapsed/4500);
    const tint=Math.min(1,Math.max(0,(elapsed-index*150)/2200));
    const point=p=>[w/2+p*dx+Math.sin(p*Math.PI)*dy*bend,h/2+p*dy-Math.sin(p*Math.PI)*dx*bend];
    ctx.beginPath();
    for(let i=0;i<=50;i++)ctx.lineTo(...point(i/50*end));
    ctx.strokeStyle='#514029';ctx.lineWidth=size*.005;ctx.globalAlpha=.46+.4*tint;ctx.stroke();
    ctx.strokeStyle='#9b9344';ctx.lineWidth=size*.002;ctx.stroke();
    for(let i=5;i<=20*end;i++){
      const p=i/20,[a,b]=point(p),[c,d]=point(p+.01);
      const side=i%2?1:-1;
      ctx.save();ctx.translate(a,b);
      ctx.rotate(Math.atan2(d-b,c-a)+side*(.86+.15*Math.sin(time*1.6+i)));
      const r=size*(.034+.022*Math.sin(i*1.3+index)**2)*(.55+.45*tint);
      ctx.scale(r,r);
      ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(.38,-.48,1,0);ctx.quadraticCurveTo(.56,.37,0,0);
      ctx.fillStyle=['#475e37','#788034','#a89232','#395d49'][(i+index)%4];
      ctx.fill();ctx.lineWidth=.024;ctx.strokeStyle='#e4ca7e';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(.84,0);ctx.stroke();
      if(i%5===0){
        ctx.translate(1,0);ctx.fillStyle=index%2?'#bc394b':'#ef9f19';
        for(let k=0;k<5;k++){ctx.rotate(Math.PI*.4);ctx.beginPath();ctx.ellipse(.23,0,.23,.13,0,0,7);ctx.fill();}
      }
      ctx.restore();
    }
  });
  ctx.restore();
}

// Detalles en primer plano, anclados a la posición local de cada recorte.
function livingDetails(ctx,g,t){
  ctx.save();ctx.scale(g.w/400,g.h/400);
  const circle=(x,y,r,color)=>{
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
  };
  const loop=(t%1+1)%1;
  switch(g.name){
    case 'dragon':
      for(let i=0;i<9;i++){
        const p=(loop+i/9)%1;circle(230+p*94+12*Math.sin(i),171-p*94,7*(1-p),i%2?'#ffc638':'#ff6130');
      }break;
    case 'paper':
      ctx.globalAlpha=.28*(1+Math.sin(t*3));ctx.strokeStyle='#fff0ac';ctx.lineWidth=4;
      ctx.beginPath();ctx.arc(204,103,90+7*Math.sin(t*3),0,7);ctx.stroke();break;
    case 'whale':
      for(let i=0;i<6;i++){
        const p=(loop*.6+i*.17)%1;circle(340+22*Math.cos(i*3),142-115*p,4+p*6,'#fffdf4aa');
      }break;
    case 'traveler':
      ctx.strokeStyle='#4a7798';ctx.lineWidth=4;
      for(let i=0;i<3;i++){const r=55+(i+loop)*32;ctx.beginPath();ctx.ellipse(190,366,r,8+i*4,0,0,Math.PI);ctx.stroke();}
      break;
    case 'cactus':
      ctx.translate(295+35*Math.cos(t*2),59+18*Math.sin(t*3));
      ctx.scale(.25+.75*Math.abs(Math.cos(t*6)),1);
      for(const side of [-1,1]){circle(13*side,-7,13,'#ffb721');circle(10*side,7,8,'#ce6726');}
      break;
    default:
      for(let i=0;i<5;i++){
        const p=(t*.24+i*.2)%1;
        ctx.save();ctx.translate(43+i*75+24*Math.sin(p*6+i),30+p*344);
        ctx.rotate(p*7+i);ctx.globalAlpha=Math.sin(Math.PI*p);
        ctx.fillStyle=({forest:'#6c823a',rider:'#b665d5',wind:'#fb2965',flora:'#f99b13'})[g.name];
        ctx.beginPath();ctx.ellipse(0,0,5,12,0,0,7);ctx.fill();ctx.restore();
      }
  }
  ctx.restore();
}


