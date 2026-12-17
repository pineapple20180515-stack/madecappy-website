// Each pair of views is encoded on the same timeline. Changing the crop must
// never seek the player or introduce drift between the two views.
function mount(root) {
  const stories = JSON.parse(root.dataset.scenes);
  let index = Number(root.dataset.index);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const videos = [...root.querySelectorAll('video[data-reel]')];
  const visible = new Set();
  const stopped = new Set();
  const manual = new Set();
  const local = root.dataset.base;

  function showPlaybackState(v) {
    const button = v.parentElement.querySelector('.dc-pause');
    button.setAttribute('aria-label', v.paused ? root.dataset.playLabel : root.dataset.pauseLabel);
    button.classList.toggle('playing', !v.paused);
    button.hidden = !!v.error;
  }
  function start(v) {
    v.muted = true;
    v.play().catch(() => showPlaybackState(v));
  }
  function updateMotion() {
    for (const video of videos) {
      if (document.hidden || !visible.has(video) || (motion.matches && !manual.has(video)) || stopped.has(video)) video.pause();
      else if (video.paused) start(video);
    }
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const v = entry.target.querySelector('video');
      if (entry.isIntersecting && entry.intersectionRatio >= 0.28) visible.add(v);
      else visible.delete(v);
    }
    updateMotion();
  }, {threshold:[0,0.28]});
  for (const v of videos) {
    for (const event of ['play','pause','error','emptied']) v.addEventListener(event,()=>showPlaybackState(v));
    v.parentElement.querySelector('.dc-pause').addEventListener('click',()=>{
      if (v.paused) {stopped.delete(v); manual.add(v); start(v);}
      else {stopped.add(v); manual.delete(v); v.pause();}
    });
    observer.observe(v.parentElement);
  }
  motion.addEventListener('change',()=>{manual.clear(); updateMotion();});
  document.addEventListener('visibilitychange',updateMotion);

  function setStory(delta) {
    const length = stories.length;
    index = (index + delta + length) % length;
    const story = stories[index];
    root.querySelectorAll('[data-caption]').forEach(tag => tag.textContent = story.title);
    root.querySelector('[data-story-line]').textContent = story.line;
    for (const img of root.querySelectorAll('.back-card img')) {
      const offset = Number(img.parentElement.dataset.shift);
      img.src = local + stories[(index+length+offset)%length].id + '.jpg';
    }
    // The guide always demonstrates the UI in the current page language.
    for (const v of videos.filter(v => !v.closest('#guide'))) {
      v.pause();
      v.src = local + story.id + '-' + v.dataset.reel + '.mp4';
      v.poster = local + story.id + '-' + v.dataset.reel + '.jpg';
      if (v.closest('.dc-deck')) v.setAttribute('aria-label',story.title);
      v.load();
      stopped.delete(v);
      manual.delete(v);
      showPlaybackState(v);
    }
    updateMotion();
  }
  function select(btn) {
    for (const item of btn.parentElement.querySelectorAll('button')) item.setAttribute('aria-pressed',String(btn===item));
  }
  root.addEventListener('click',event=>{
    const btn=event.target.closest('button');
    if(!btn) return;
    if(btn.dataset.shift) setStory(Number(btn.dataset.shift));
    if(btn.dataset.camera) {
      select(btn);
      root.querySelector('.dc-focus').classList.toggle('show-rear',btn.dataset.camera==='rear');
    }
    if(btn.dataset.layoutChoice!==undefined) {
      select(btn);
      const split=btn.dataset.layoutChoice==='1';
      root.querySelector('.dc-layout').classList.toggle('split',split);
      root.querySelectorAll('.dc-hint span').forEach((e,i)=>e.hidden=i!==Number(split));
    }
    if(btn.dataset.step!==undefined){
      for(const other of root.querySelectorAll('[data-step]')){
        other.setAttribute('aria-expanded',String(other===btn));
        document.getElementById(other.getAttribute('aria-controls')).hidden=other!==btn;
      }
      for(const frame of root.querySelectorAll('[data-shot]')){
        frame.hidden = frame.dataset.shot !== btn.dataset.step;
        if(frame.hidden) frame.querySelector('video')?.pause();
      }
    }
  });
  root.querySelectorAll('.dc-steps li:not(:first-child) p').forEach(p=>p.hidden=true);
  root.classList.add('enhanced');
}

const experience = document.querySelector('[data-experience]');
if(experience) mount(experience);
