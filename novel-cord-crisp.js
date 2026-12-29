(() => {
  const scene=document.querySelector('.novel-scene');
  const opening=document.querySelector('.novel-opening');
  const reaction=document.querySelector('.novel-reaction');
  const man=document.querySelector('.novel-man');
  const manCord=document.querySelector('#man-cord-trace');
  const womanCord=['white','black-bottom','black-top'].map(name=>document.querySelector(`#woman-${name}-trace`));
  const canvas=document.querySelector('#ink-overlay');
  const ctx=canvas.getContext('2d');
  const vectors={
    hello:document.querySelector('.greeting-left'),
    how:document.querySelector('.greeting-how'),
    kids:document.querySelector('.greeting-kids'),
    soldRight:document.querySelector('.sold-right'),
    question:document.querySelector('.man-question'),
    farewell:document.querySelector('.man-farewell'),
    whyLeft:document.querySelector('.why-left'),
    whyRight:document.querySelector('.why-right')
  };
  const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
  const fade=(p,a,b)=>{const x=clamp((p-a)/(b-a));return x*x*(3-2*x)};
  const set=(el,value)=>{el.style.opacity=String(clamp(value))};
  // Every image contains the original vector contours of one complete word.
  function split(element,name,count){
    return Array.from({length:count},(_,i)=>{
      const part=i===0?element:element.cloneNode();
      if(i){part.alt='';part.setAttribute('aria-hidden','true');element.parentElement.append(part)}
      part.src=`assets/novel/words/${name}-${i+1}.svg`;
      part.style.clipPath='none';
      return part;
    });
  }
  const words={
    hello:split(vectors.hello,'hello',2),
    how:split(vectors.how,'how',2),
    kids:split(vectors.kids,'kids',2),
    soldRight:split(vectors.soldRight,'sold',3),
    question:split(vectors.question,'question',5),
    farewell:split(vectors.farewell,'farewell',3),
    whyLeft:split(vectors.whyLeft,'why-left',2),
    whyRight:split(vectors.whyRight,'why-right',5)
  };
  function show(parts,p,starts,duration,multiplier=1){
    parts.forEach((part,i)=>set(part,fade(p,starts[i],starts[i]+duration)*multiplier));
  }
  const ink=new Map();
  let position=0,lastPaint=0,lastIndex=-1;
  function inkFrame(index){
    let frame=ink.get(index);
    if(frame && (!frame.failed || Date.now()<frame.retryAt)) return frame.image;
    const image=new Image();
    frame={image,failed:false,retryAt:0};
    image.onerror=()=>{frame.failed=true;frame.retryAt=Date.now()+3000};
    image.src=`assets/novel/ink-original/ink-${String(index+1).padStart(2,'0')}.png`;
    ink.set(index,frame);
    return image;
  }
  const speechImages=[...man.querySelectorAll('.speech-pose img')];
  Promise.all(speechImages.map(img=>img.decode().catch(()=>{}))).then(()=>man.classList.add('is-ready'));

  function update(){
    position=clamp((window.scrollY-scene.offsetTop)/Math.max(1,window.innerHeight),0,16.2);
    const firstWoman=position<3.4;
    const firstMan=position>=3.4&&position<5.2;
    const secondWoman=position>=5.2&&position<7;
    const secondMan=position>=7&&position<8.7;
    const finalWoman=position>=8.7;
    const womanCordProgress=clamp(position/1.7);
    const cordParts=[clamp(womanCordProgress/.38),clamp((womanCordProgress-.38)/.43),clamp((womanCordProgress-.81)/.19)];
    womanCord.forEach((part,i)=>{part.style.strokeDashoffset=String(1-cordParts[i])});
    const manCordProgress=fade(position,3.4,4.2);
    manCord.style.strokeDashoffset=String(1-manCordProgress);
    opening.classList.toggle('active',firstWoman);
    opening.classList.toggle('is-sold',position>=2);
    reaction.classList.toggle('active',secondWoman||finalWoman);
    reaction.classList.toggle('is-alt1',position>=5.75&&position<6.3);
    reaction.classList.toggle('is-alt2',(position>=6.3&&position<7)||(position>=8.7&&position<9.3));
    reaction.classList.toggle('is-sad',position>=9.3);
    man.classList.toggle('active',firstMan||secondMan);
    const greetingOut=1-fade(position,1.9,2.1);
    show(words.hello,position,[0,.2],.18);
    show(words.how,position,[.43,.65],.2,greetingOut);
    show(words.kids,position,[.9,1.13],.2,greetingOut);
    show(words.soldRight,position,[2.17,2.4,2.7],.2);
    show(words.question,position,[3.4,3.62,3.84,4.07,4.31],.2,firstMan?1:0);
    show(words.farewell,position,[7,7.37,7.74],.25,secondMan?1:0);
    const whyMultiplier=secondWoman||finalWoman?1:0;
    show(words.whyLeft,position,[5.2,5.4],.18,whyMultiplier);
    show(words.whyRight,position,[5.62,5.8,5.98,6.22,6.42],.18,whyMultiplier);
    canvas.style.opacity=position>=10?1:0;
  }
  function drawInk(time){
    if(position>=10&&position<=16.2&&time-lastPaint>125){
      lastPaint=time;
      const progress=clamp((position-10)/5.7);
      const base=Math.round(progress*40);
      // Draw a single original frame at full opacity, preserving the ink edge.
      // A neighbouring frame creates the hand-drawn shimmer without ghosting.
      const shimmer=Math.floor(time/300)%2;
      const index=Math.min(40,base+shimmer);
      const current=inkFrame(index);
      if(base<40) inkFrame(base+1);
      if(base>0) inkFrame(base-1);
      for(const key of ink.keys()) if(Math.abs(key-base)>3) ink.delete(key);
      if(current.complete&&current.naturalWidth){
        ctx.clearRect(0,0,1920,1080);
        ctx.globalCompositeOperation='source-over';
        ctx.globalAlpha=1;
        ctx.drawImage(current,0,0,1920,1080);
        lastIndex=index;
      }
    }
    requestAnimationFrame(drawInk);
  }
  update();
  addEventListener('scroll',update,{passive:true});
  addEventListener('resize',update);
  requestAnimationFrame(drawInk);
})();
