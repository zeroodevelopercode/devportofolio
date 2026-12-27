(()=>{
const html=document.documentElement,intro=document.querySelector('#intro');
if(!html.classList.contains('intro')){intro.remove();return}
history.scrollRestoration='manual';
const canvas=document.querySelector('#stars'),ctx=canvas.getContext('2d');
const size=()=>{canvas.width=innerWidth;canvas.height=innerHeight};
size();
addEventListener('resize',size);
const stars=Array.from({length:130},()=>({x:Math.random(),y:Math.random(),s:Math.random()*2+.5}));
let speed=1,frame,last=performance.now();
const draw=now=>{
  const dt=Math.min(now-last,50)/1000;
  last=now;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle='#fff';
  for(const s of stars){
    s.y=(s.y+dt*s.s*.22*speed)%1;
    ctx.globalAlpha=s.s/2.5;
    ctx.fillRect(s.x*canvas.width,s.y*canvas.height,s.s,s.s*5);
  }
  frame=requestAnimationFrame(draw);
};
frame=requestAnimationFrame(draw);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const loaded=new Promise(r=>document.readyState==='complete'?r():addEventListener('load',r,{once:true}));
(async()=>{
  await Promise.all([wait(3200),Promise.race([loaded,wait(8000)])]);
  intro.classList.add('fly');
  speed=5;
  await wait(1100);
  intro.classList.add('leave');
  await wait(600);
  html.classList.add('mid');
  await wait(1500);
  cancelAnimationFrame(frame);
  removeEventListener('resize',size);
  intro.remove();
  html.classList.remove('intro','mid');
})();
})();