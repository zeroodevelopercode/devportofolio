(()=>{
const dock=document.querySelector('.dock'),buttons=[...dock.querySelectorAll('button')];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas=document.querySelector('#water'),ctx=canvas.getContext('2d');
const view=b=>document.getElementById(b.dataset.view);
let busy=false;

const mark=button=>{
  for(const b of buttons){
    b.classList.toggle('on',b===button);
    b.toggleAttribute('aria-current',b===button);
  }
};

const count=64,height=new Float32Array(count),velocity=new Float32Array(count);
let target=0,slope=0,spin=0,last=0,stored=0,drops=[];

const splash=(position,force)=>{
  const center=Math.round(position*(count-1));
  for(let i=-4;i<=4;i++){
    const j=center+i;
    if(j>=0&&j<count)velocity[j]+=force*(1-Math.abs(i)/5);
  }
};

const go=async button=>{
  if(busy||button.classList.contains('on'))return;
  const box=dock.getBoundingClientRect(),from=button.getBoundingClientRect();
  splash((from.left+from.width/2-box.left)/box.width,3);
  const old=view(buttons.find(b=>b.classList.contains('on'))),next=view(button);
  mark(button);
  if(calm){old.classList.remove('active');next.classList.add('active');return}
  busy=true;
  const flyer=document.createElement('div');
  flyer.className='flyer';
  flyer.innerHTML=button.querySelector('svg').outerHTML;
  const left=from.left+from.width/2-32,top=from.top+from.height/2-32;
  Object.assign(flyer.style,{left:left+'px',top:top+'px'});
  document.body.append(flyer);
  const move=`translate(${innerWidth/2-32-left}px,${innerHeight/2-32-top}px)`;
  await flyer.animate([{transform:'scale(.75)'},{transform:move+' scale(1.25)'}],{duration:550,easing:'cubic-bezier(.65,0,.25,1)',fill:'forwards'}).finished;
  old.classList.remove('active');
  old.classList.add('leaving');
  next.classList.add('active');
  const timing={duration:750,easing:'cubic-bezier(.6,0,.2,1)'};
  flyer.animate([{transform:move+' scale(1.25)',opacity:1},{transform:move+' scale(5)',opacity:0}],{duration:420,easing:'ease-out',fill:'forwards'});
  await next.animate([{clipPath:'circle(40px at 50% 50%)'},{clipPath:`circle(${Math.hypot(innerWidth,innerHeight)/2+20}px at 50% 50%)`}],timing).finished;
  old.classList.remove('leaving');
  flyer.remove();
  busy=false;
};
for(const b of buttons)b.addEventListener('click',()=>go(b));

addEventListener('deviceorientation',e=>{
  if(e.gamma!==null)target=Math.max(-.9,Math.min(.9,e.gamma*Math.PI/180));
});
addEventListener('devicemotion',e=>{
  const x=e.acceleration?.x;
  if(x&&Math.abs(x)>1.2){splash(x>0?.08:.92,Math.min(Math.abs(x),8)*.25)}
});
document.addEventListener('gesturestart',e=>e.preventDefault());
dock.addEventListener('pointermove',e=>{
  const box=dock.getBoundingClientRect();
  splash((e.clientX-box.left)/box.width,.25);
});

const step=()=>{
  spin=(spin+(target-slope)*.018)*.955;
  slope+=spin;
  if(Math.abs(spin)>.004){splash(.04,-spin*5);splash(.96,spin*5)}
  for(let i=0;i<count;i++){
    const l=height[i-1]??height[i],r=height[i+1]??height[i];
    velocity[i]=(velocity[i]+(l+r-2*height[i])*.22-height[i]*.008)*.982;
  }
  let mean=0;
  for(let i=0;i<count;i++){height[i]+=velocity[i];mean+=height[i]}
  mean/=count;
  for(let i=0;i<count;i++)height[i]-=mean;
  if(Math.random()<.025)splash(Math.random(),(Math.random()-.5)*.9);
};

const surface=(w,h,x,i,time,offset)=>h*.52-(x-w/2)*Math.tan(slope)*.45+height[i]*1.6+Math.sin(x*.045+time*.0022+offset)*1.2+Math.sin(x*.091-time*.0031+offset)*.7;

const draw=time=>{
  const w=dock.clientWidth,h=dock.clientHeight,ratio=devicePixelRatio||1;
  if(canvas.width!==Math.round(w*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)}
  ctx.setTransform(ratio,0,0,ratio,0,0);
  stored+=Math.min(time-last,50);
  last=time;
  while(stored>=16){step();stored-=16}
  ctx.clearRect(0,0,w,h);
  const points=[];
  for(const [fill,lift,offset] of [['#1d5c8a99',-4,2.6],['#2e8fc099',0,0]]){
    points.length=0;
    for(let i=0;i<count;i++){
      const x=i/(count-1)*w;
      points.push([x,Math.max(5,Math.min(h-5,surface(w,h,x,i,time,offset)+lift))]);
    }
    ctx.beginPath();
    ctx.moveTo(0,h);
    for(const p of points)ctx.lineTo(...p);
    ctx.lineTo(w,h);
    ctx.fillStyle=fill;
    ctx.fill();
  }
  ctx.beginPath();
  for(const p of points)ctx.lineTo(...p);
  ctx.strokeStyle='#bdeaffcc';
  ctx.lineWidth=1.4;
  ctx.stroke();
  if(drops.length<9&&Math.random()<.04)drops.push({x:Math.random()*w,y:h,r:Math.random()*2+.8});
  ctx.strokeStyle='#d8f3ff88';
  ctx.lineWidth=.8;
  drops=drops.filter(d=>{
    d.y-=.25+d.r*.12;
    d.x+=Math.sin(d.y*.2)*.25-slope*.3;
    const i=Math.max(0,Math.min(count-1,Math.round(d.x/w*(count-1))));
    if(d.y<=points[i][1]+d.r){splash(i/(count-1),.35);return false}
    ctx.beginPath();
    ctx.arc(d.x,d.y,d.r,0,Math.PI*2);
    ctx.stroke();
    return true;
  });
  if(!calm)requestAnimationFrame(draw);
};
requestAnimationFrame(draw);
})();
