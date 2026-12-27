(()=>{
const svg=document.querySelector('.rings'),planets=[...document.querySelectorAll('.planets li')];
const radii=[70,108,146,180],tilt=-18*Math.PI/180,flat=.42;
for(const r of radii){
  for(const [extra,opacity] of [[0,1],[7,.4]]){
    const e=document.createElementNS('http://www.w3.org/2000/svg','ellipse');
    for(const [k,v] of Object.entries({cx:200,cy:200,rx:r+extra,ry:(r+extra)*flat,transform:'rotate(-18 200 200)',opacity}))e.setAttribute(k,v);
    svg.append(e);
  }
}
const place=time=>{
  planets.forEach((p,i)=>{
    const ring=i%4,r=radii[ring];
    const a=time/1000*(.55-ring*.1)+ring*1.4+Math.floor(i/4)*Math.PI;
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