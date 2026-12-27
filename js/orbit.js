(()=>{
const svg=document.querySelector('.rings'),planets=[...document.querySelectorAll('.planets li')];
const radii=[76,112,148,182],tilt=-16*Math.PI/180,flat=.56;
for(const r of radii){
  const e=document.createElementNS('http://www.w3.org/2000/svg','ellipse');
  for(const [k,v] of Object.entries({cx:200,cy:200,rx:r,ry:r*flat,transform:'rotate(-16 200 200)'}))e.setAttribute(k,v);
  svg.append(e);
}
const spots=[[0,.4],[0,3.9],[1,2.1],[1,5.2],[2,.9],[2,3.3],[3,2.6],[3,5.7]];
const place=time=>{
  planets.forEach((p,i)=>{
    const [ring,start]=spots[i],r=radii[ring];
    const a=start+time/1000*(.3-ring*.045);
    const x=Math.cos(a)*r,y=Math.sin(a)*r*flat;
    p.style.left=(200+x*Math.cos(tilt)-y*Math.sin(tilt))/4+'%';
    p.style.top=(200+x*Math.sin(tilt)+y*Math.cos(tilt))/4+'%';
    p.style.zIndex=Math.sin(a)>0?11:9;
  });
};
place(0);
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const loop=t=>{place(t);requestAnimationFrame(loop)};
  requestAnimationFrame(loop);
}
})();
