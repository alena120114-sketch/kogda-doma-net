(()=>{
 const scene=document.querySelector('.prologue'), cover=scene.querySelector('.prologue-cover'), talk=scene.querySelector('.prologue-talk');
 const word=(selector)=>scene.querySelector(selector);const q=['.q1','.q2','.q3'].map(word), f=['.f1','.f2','.f3'].map(word);
 const clamp=x=>Math.max(0,Math.min(1,x));const smooth=(x,a,b)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
 function update(){let p=(window.scrollY-scene.offsetTop)/Math.max(1,window.innerHeight);let zoom=smooth(p,.55,2.2);cover.style.opacity=String(1-smooth(p,.7,1.8));cover.style.transform=`scale(${1+zoom*.18})`;talk.style.opacity=String(smooth(p,2.25,2.75));let out=1-smooth(p,4.8,5.15);q.forEach((e,i)=>e.style.opacity=String(smooth(p,2.85+i*.55,3.10+i*.55)*out));f.forEach((e,i)=>e.style.opacity=String(smooth(p,5.25+i*.3,5.47+i*.3)));}
 update();addEventListener('scroll',update,{passive:true});addEventListener('resize',update);
})();

