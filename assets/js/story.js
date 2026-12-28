(() => {
  const stage = document.querySelector('.chapter-story')
  const scenes = ['AWS-PUO.mp4','Skyfall.mp4','Human-Duel.png','Sky-Duel.png','Fireball.mp4']
  let current = stage.querySelector('img'), index = -1, visible = false, timer, pending
  const active = () => visible && !document.hidden && document.body.classList.contains('running')

  function advance() {
    if (!active() || pending) return
    index = (index + 1) % scenes.length
    const video = scenes[index].endsWith('.mp4')
    const item = pending = document.createElement(video ? 'video' : 'img')
    if (video) {
      item.muted = item.playsInline = true
      item.playbackRate = .75
      item.onended = advance
    } else item.alt = ''
    item[video ? 'onloadeddata' : 'onload'] = () => {
      pending = null
      if (!active()) { index--; return }
      const old = current
      current = item
      item.className = 'enter'
      old.after(item)
      setTimeout(() => old.remove(), 1450)
      sync()
    }
    item.onerror = () => {
      pending = null
      if (active()) timer = setTimeout(advance, 3200)
    }
    item.src = 'assets/story/' + scenes[index]
  }

  function sync() {
    clearTimeout(timer)
    if (!active()) return current.pause?.()
    if (pending) return
    if (index < 0 || current.ended) return advance()
    if (!current.play) timer = setTimeout(advance, 5500)
    else current.play().catch(() => {
      if (active()) timer = setTimeout(advance, 3200)
    })
  }
  let running = document.body.classList.contains('running')
  new MutationObserver(() => {
    const next = document.body.classList.contains('running')
    if (running !== next) { running = next; sync() }
  }).observe(document.body,{attributes:true,attributeFilter:['class']})
  document.addEventListener('visibilitychange',sync)
  new IntersectionObserver(([entry]) => {visible = entry.isIntersecting; sync()}).observe(stage)
})()
