const $=i=>document.getElementById(i),T=window.THREE,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
