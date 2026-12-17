// Un solo ramo dibujado en coordenadas locales. La semilla fija mantiene los trazos al repetir.
const gardenPrint = {
  ink:'#24221e', yellow:'#ffda34', cream:'#ffedb6', wax:'#b87616',
  petal: height => 'M-6 -24 Q-27 -60 4 -'+height+' Q25 -62 7 -24Z'
};
(() => {
  let seed = 77;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const repeat = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('');
  const {ink}=gardenPrint;
  function flower(x,y,r,delay,cream=false) {
    const petals = repeat(19,i=>{
      const h = 87 + random()*15;
      const shape = gardenPrint.petal(h);
      const wax = repeat(13,()=> {
        const a=random()*16-8;
        return `M${a} -32 q${a*.65} -24 ${3-a*.7} -${32+random()*21}`;
      });
      return `<g transform="rotate(${i*360/19+random()*4})">
        <path d="${shape}" fill="${cream?gardenPrint.cream:gardenPrint.yellow}"/>
        <path d="${wax}" fill="none" stroke="#b87616" opacity=".32" stroke-width="1.7"/>
        <path d="M-4 -26 Q-12 -56 2 -80 M4 -32 Q12 -54 7 -66" fill="none" stroke-width=".9"/>
      </g>`;
    });
    const seeds = repeat(90,i=>{
      const d=Math.sqrt(i)*3.5;
      return `<circle cx="${Math.cos(i*2.4)*d}" cy="${Math.sin(i*2.4)*d}" r="${random()*1.4+.45}"/>`;
    });
    return `<g transform="translate(${x} ${y}) scale(${r/100})">
      <g class="bloom" style="--delay:${delay}s">${petals}<circle r="36" fill="${ink}"/>
      <g fill="#ffd54a" stroke="none">${seeds}</g></g></g>`;
  }
  const sprig = (x,y,angle,size) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">
    <path d="M0 0 Q-26 -104 0 -214" fill="none" stroke-width="4"/>
    ${repeat(16,i=>`<path transform="translate(${-13*Math.sin(i*.19)} ${-210+i*12}) scale(${i%2?1:-1} 1)" d="M0 0 Q-3 -21 23 -29 Q24 -9 0 0Z"/>`)}
  </g>`;
  const letters = {
    N:'M10 100V0L70 100V0', A:'M6 100L34 0H46L74 100M18 66H62',
    S:'M68 22C66 -11 7 -8 10 25C12 55 74 43 70 77C66 109 10 110 7 78',
    H:'M10 0V100M70 0V100M10 50H70', I:'M40 0V100M20 0H60M20 100H60',
    T:'M4 0H76M40 0V100', O:'M40 0C-2 0 -2 100 40 100S82 0 40 0Z',
    R:'M10 100V0H40C82 0 82 52 40 52H10M38 52L74 100',
    E:'M70 0H10V100H70M10 49H58'
  };
  function word(str,y,sx,sy) {
    return [...str].map((c,i)=>`<path transform="translate(${400+(i-str.length/2)*sx*110+15*sx} ${y+random()*4}) scale(${sx} ${sy}) rotate(${random()*5-2.5} 40 50)" d="${letters[c]}"/>`).join('');
  }
  const art = `<svg viewBox="0 0 800 680" stroke="${ink}" stroke-width="2" fill="${ink}" aria-hidden="true">
    ${sprig(474,242,37,1.32)}${sprig(250,387,-121,.98)}${sprig(535,431,128,.87)}
    <path fill="none" stroke-width="3" d="M400 302Q360 128 260 80M404 300Q403 169 440 65M396 294Q350 202 365 47M270 284Q148 169 62 166"/>
    ${flower(260,80,40,.1)}${flower(440,65,32,.6,true)}${flower(365,47,23,.3)}
    ${flower(62,166,36,.8)}${flower(396,256,115,.4,true)}
    ${flower(204,221,125,.2)}${flower(598,208,176,0)}
    ${flower(594,503,91,.7)}${flower(250,503,151,.35)}${flower(433,543,111,.55,true)}
    <g class="cutout" transform="rotate(-2 400 360)">
      <path d="M102 232L282 222 435 231 679 221 700 240 717 359 706 373 726 470 696 495 448 486 246 494 87 482 91 380 82 363 86 242Z"/>
      <g fill="none" stroke="#ffda39" stroke-width="24" stroke-linejoin="bevel" stroke-linecap="square">
        ${word('NASA',251,1.37,.98)}${word('HISTOIRES',395,.606,.72)}
      </g>
      <g class="wink"><path d="M354 372Q400 337 446 372Q400 409 354 372" fill="#fff3cb" stroke-width="6"/>
      <circle cx="400" cy="372" r="15" fill="#d55432"/><circle cx="400" cy="372" r="8"/>
      <circle cx="396" cy="368" r="3" fill="white" stroke="none"/></g>
    </g></svg>`;
  document.querySelectorAll('.bouquet').forEach(el=>el.innerHTML=art);
})();


