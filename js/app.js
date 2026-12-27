const projects = [
  {name:"VpsX", description:"Dashboard pengelolaan VPS dan terminal.", url:"https://github.com/zeroodevelopercode/LuaGen", tag:"VPS / Web"},
  {name:"ZousiX", description:"Eksperimen antarmuka AI dengan berbagai provider.", url:"https://github.com/zeroodevelopercode/ZousiX", tag:"AI / Web"},
  {name:"YourStudios", description:"Editor model 3D dengan integrasi MCP.", url:"https://github.com/zeroodevelopercode/YourStudios", tag:"3D / MCP"}
];
const root=document.querySelector('#projects');
for(const p of projects){
  const a=document.createElement('a'); a.className='project'; a.href=p.url; a.target='_blank'; a.rel='noopener noreferrer';
  for(const [tag,cls,txt] of [['span','tag',p.tag],['h3','',''+p.name+' ↗'],['p','',p.description]]){
    const el=document.createElement(tag); el.className=cls; el.textContent=txt; a.append(el);
  } root.append(a);
}
document.querySelector('#year').textContent=new Date().getFullYear();
if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.1});
  document.querySelectorAll('main section:not(.hero)').forEach(el=>{el.classList.add('reveal');observer.observe(el)});
}