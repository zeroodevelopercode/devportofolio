(()=>{
const dock=document.querySelector('.dock'),buttons=[...dock.querySelectorAll('button')];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas=document.querySelector('#water'),ctx=canvas.getContext('2d');
let busy=false,target=0,tilt=0,speed=0,energy=1,asked=false;

const show=button=>{
  for(const b of buttons){
    b.classList.toggle('on',b===button);
    b.toggleAttribute('aria-current',b===button);
    document.getElementById(b.dataset.view).classList.toggle('active',b===button);
  }
};

const burst=(x,y)=>{
  for(let i=0;i<18;i++){
    const s=document.createElement('i'),a=i/18*Math.PI*2,d=80+Math.random()*90;
    s.className='spark';
    s.style.left=x-5+'px';
    s.style.top=y-5+'px';
    document.body.append(s);
    s.animate([{transform:'none',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) scale(.2)`,opacity:0}],{duration:700,easing:'cubic-bezier(.1,.8,.3,1)'}).onfinish=()=>s.remove();
  }
};

const go=async button=>{
  if(busy||button.classList.contains('on'))return;
  energy=3;
  if(calm){show(button);return}
  busy=true;
  const from=button.getBoundingClientRect(),flyer=document.createElement('div');
  flyer.className='flyer';
  flyer.innerHTML=button.innerHTML;
  Object.assign(flyer.style,{left:from.left+'px',top:from.top+'px',width:from.width+'px'});
  document.body.append(flyer);
  button.style.visibility='hidden';
  const x=innerWidth/2,y=innerHeight/2;
  const move=`translate(${x-from.left-from.width/2}px,${y-from.top-from.height/2}px)`;
  await flyer.animate([{transform:'none'},{transform:move+' scale(1.8)'}],{duration:600,easing:'cubic-bezier(.6,0,.2,1)',fill:'forwards'}).finished;
  flyer.remove();
  burst(x,y);
  button.style.visibility='';
  show(button);
  await document.getElementById(button.dataset.view).animate([{clipPath:'circle(0% at 50% 50%)'},{clipPath:'circle(100% at 50% 50%)'}],{duration:650,easing:'cubic-bezier(.4,0,.2,1)'}).finished;
  busy=false;
};

const onTilt=e=>{if(e.gamma!==null)target=Math.max(-1,Math.min(1,e.gamma/45))};
const listen=()=>addEventListener('deviceorientation',onTilt);
const Orientation=window.DeviceOrientationEvent;
if(Orientation&&!Orientation.requestPermission)listen();

for(const b of buttons)b.addEventListener('click',()=>{
  if(!asked&&Orientation?.requestPermission){
    asked=true;
    Orientation.requestPermission().then(r=>{if(r==='granted')listen()}).catch(()=>{});
  }
  go(b);
});

const draw=t=>{
  const w=dock.clientWidth,h=dock.clientHeight;
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const before=tilt;
  speed=(speed+(target-tilt)*.02)*.94;
  tilt+=speed;
  energy=Math.min(4,energy*.97+Math.abs(tilt-before)*8+.03);
  ctx.clearRect(0,0,w,h);
  for(const [color,phase,level] of [['#2f7fb866',0,.48],['#4fb3d955',2.4,.56]]){
    ctx.beginPath();
    ctx.moveTo(0,h);
    for(let x=0;x<=w+6;x+=6)ctx.lineTo(x,h*level-(x/w-.5)*tilt*h*.9+Math.sin(x*.035+t*.003+phase)*(1.5+energy*1.6));
    ctx.lineTo(w,h);
    ctx.fillStyle=color;
    ctx.fill();
  }
  if(!calm)requestAnimationFrame(draw);
};
requestAnimationFrame(draw);
})();