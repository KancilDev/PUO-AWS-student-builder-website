(() => {
  const stage = document.querySelector('.chapter-story')
  const [prev,next,toggle] = stage.querySelectorAll('button')
  const scenes = ['Skyfall.mp4','Human-Duel.png','Sky-Duel.png','Fireball.mp4','AWS-PUO.mp4']
  let current = stage.querySelector('img'), index = 4, visible = false, timer, pending
  const motion = () => document.body.classList.contains('running')
  let enabled = motion()
  function show(n) {
    clearTimeout(timer)
    current.pause?.()
    index = (n + scenes.length) % scenes.length
    stage.querySelector('output').textContent = '0'+(index+1)+' / 05'
    const video = scenes[index].endsWith('.mp4')
    const item = pending = document.createElement(video ? 'video' : 'img')
    if (video) {
      item.muted = item.playsInline = true
      item.onended = () => show(index+1)
    } else item.alt = 'Two warriors in a celestial duel'
    item[video ? 'onloadeddata' : 'onload'] = () => {
      if (pending !== item) return
      pending = null
      const old = current
      current = item
      if (enabled) item.className = 'enter'
      old.after(item)
      setTimeout(() => old.remove(), enabled ? 550 : 0)
      sync()
    }
    item.onerror = () => {
      if (pending !== item) return
      pending = null
      enabled = false
      sync()
    }
    item.src = 'assets/story/'+scenes[index]
  }
  function sync() {
    clearTimeout(timer)
    toggle.textContent = enabled ? 'Ⅱ' : '▶'
    toggle.setAttribute('aria-label',enabled ? 'Pause animation' : 'Play animation')
    if (!enabled || !visible || document.hidden || pending) return current.pause?.()
    if (current.hasAttribute('loading')) return show(0)
    if (!current.play) timer = setTimeout(() => show(index+1),3200)
    else current.play().catch(error => {
      if (error.name !== 'AbortError') { enabled = false; sync() }
    })
  }
  prev.onclick = () => show(index-1)
  next.onclick = () => show(index+1)
  toggle.onclick = () => { enabled = !enabled; sync() }
  let globalMotion = motion()
  new MutationObserver(() => {
    if (globalMotion !== motion()) { enabled = globalMotion = motion(); sync() }
  }).observe(document.body,{attributes:true,attributeFilter:['class']})
  document.addEventListener('visibilitychange',sync)
  new IntersectionObserver(([entry]) => {visible = entry.isIntersecting; sync()}).observe(stage)
  sync()
})()
