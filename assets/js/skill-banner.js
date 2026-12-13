(() => {
  const strip=document.querySelector('.skill-strip');
  if(!strip)return;
  const track=strip.querySelector('.chapter-marquee');
  const group=track.querySelector('.chapter-group');
  const button=strip.querySelector('.skill-pause');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const speed=70; // Pixels per second, consistent across screen sizes.
  let distance=0,loopWidth=0,velocity=0,frame=0,lastTime=0;
  let drag=null,hovered=false,focused=false,visible=true;
  const wrap=n=>loopWidth?((n%loopWidth)+loopWidth)%loopWidth:0;
  const paused=()=>strip.classList.contains('is-paused');
  function paint(){track.style.transform=`translate3d(${-wrap(distance)}px,0,0)`}
  function request(){if(!frame&&!motion.matches&&visible&&!document.hidden)frame=requestAnimationFrame(tick)}
  function tick(now){
    frame=0;
    if(motion.matches||!visible||document.hidden){lastTime=0;return}
    const dt=lastTime?Math.min((now-lastTime)/1000,.05):0;
    lastTime=now;
    const autoplay=!drag&&!paused()&&!hovered&&!focused;
    if(autoplay)distance+=speed*dt;
    if(!drag&&!paused()&&Math.abs(velocity)>1){distance+=velocity*dt;velocity*=Math.exp(-7*dt)}
    else if(!drag)velocity=0;
    distance=wrap(distance);paint();
    if(autoplay||!drag&&Math.abs(velocity)>1)request();else lastTime=0;
  }
  function measure(){loopWidth=group.offsetWidth;distance=wrap(distance);if(!motion.matches){paint();request()}}
  function stop(event){
    if(!drag||event&&event.pointerId!==drag.id)return;
    const id=drag.id;
    if(event?.type==='pointercancel'||!event||!drag.moved||event.timeStamp-drag.time>100)velocity=0;
    if(drag.type==='touch')hovered=false;
    drag=null;strip.classList.remove('is-dragging');
    if(strip.hasPointerCapture(id))strip.releasePointerCapture(id);
    lastTime=0;request();
  }
  function update(){
    const isPaused=paused();
    button?.setAttribute('aria-pressed',String(isPaused));
    const label=isPaused?'Play skill banner':'Pause skill banner';
    if(button){button.setAttribute('aria-label',label);button.title=label;button.hidden=motion.matches;}
    strip.classList.toggle('is-draggable',!motion.matches);
    strip.tabIndex=motion.matches?-1:0;
    if(motion.matches){stop();cancelAnimationFrame(frame);frame=0;velocity=0;lastTime=0;track.style.removeProperty('transform')}
    else{if(isPaused)velocity=0;measure();request()}
  }
  strip.setAttribute('aria-description','Drag horizontally to browse skills. Use Left and Right arrow keys when focused; Space pauses or plays.');
  button?.addEventListener('click',()=>{strip.classList.toggle('is-paused');update()});
  strip.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch'){hovered=true;velocity=0;request()}});
  strip.addEventListener('pointerleave',()=>{hovered=false;lastTime=0;request()});
  strip.addEventListener('pointerdown',event=>{
    if(motion.matches||event.button!==0||drag||event.target.closest('button'))return;
    drag={id:event.pointerId,type:event.pointerType,startX:event.clientX,startY:event.clientY,x:event.clientX,time:event.timeStamp,moved:false};
    velocity=0;strip.setPointerCapture(event.pointerId);
    if(event.pointerType==='mouse')event.preventDefault();
  });
  strip.addEventListener('pointermove',event=>{
    if(!drag||event.pointerId!==drag.id)return;
    const dx=event.clientX-drag.startX,dy=event.clientY-drag.startY;
    if(!drag.moved){
      if(Math.abs(dx)<5||drag.type==='touch'&&Math.abs(dy)>Math.abs(dx))return;
      drag.moved=true;strip.classList.add('is-dragging');
    }
    const movement=event.clientX-drag.x;
    distance=wrap(distance-movement);
    velocity=Math.max(-1200,Math.min(1200,-movement/Math.max(.008,(event.timeStamp-drag.time)/1000)));
    drag.x=event.clientX;drag.time=event.timeStamp;request();
  });
  strip.addEventListener('pointerup',stop);
  strip.addEventListener('pointercancel',stop);
  strip.addEventListener('lostpointercapture',stop);
  strip.addEventListener('dragstart',event=>event.preventDefault());
  strip.addEventListener('focusin',event=>{focused=event.target===strip;request()});
  strip.addEventListener('focusout',()=>{focused=false;lastTime=0;request()});
  strip.addEventListener('keydown',event=>{
    if(event.target===strip&&!motion.matches&&event.key===' '){event.preventDefault();strip.classList.toggle('is-paused');update();return;}
    if(event.target!==strip||motion.matches||!['ArrowLeft','ArrowRight','Home'].includes(event.key))return;
    event.preventDefault();velocity=0;
    distance=event.key==='Home'?0:wrap(distance+(event.key==='ArrowRight'?120:-120));
    paint();
  });
  motion.addEventListener('change',update);
  new ResizeObserver(measure).observe(group);
  const observer=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;lastTime=0;
    if(visible)request();else{stop();cancelAnimationFrame(frame);frame=0}
  },{rootMargin:'100px 0px'});
  observer.observe(strip);
  document.addEventListener('visibilitychange',()=>{
    lastTime=0;if(document.hidden){stop();cancelAnimationFrame(frame);frame=0}else request();
  });
  update();
})();
