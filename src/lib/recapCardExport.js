const CARD_W = 750
const CARD_H = 1050

const loadImage = (src) =>
  new Promise((resolve) => {
    if (!src) {
      resolve(null)
      return
    }
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })

const roundRect = (ctx, x, y, w, h, r) => {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

const fillBackground = (ctx, backgroundId) => {
  const g = ctx.createLinearGradient(0, 0, CARD_W, CARD_H)
  const palettes = {
    'eagle-flame': ['#7c2d12', '#ea580c', '#fdba74'],
    'night-stadium': ['#020617', '#1e3a8a', '#0f172a'],
    'gold-champion': ['#78350f', '#f59e0b', '#fde68a'],
    'rainy-away': ['#0c4a6e', '#0369a1', '#7dd3fc'],
    'daejeon-sunset': ['#9a3412', '#fb7185', '#fdba74'],
    'holo-rainbow': ['#6d28d9', '#db2777', '#22d3ee'],
    'dark-spy': ['#111827', '#4c1d95', '#1f2937'],
    'ice-blue': ['#082f49', '#38bdf8', '#e0f2fe'],
    'forest-green': ['#14532d', '#16a34a', '#bbf7d0'],
    'cosmic-purple': ['#2e1065', '#7c3aed', '#c4b5fd'],
    'cherry-spring': ['#9d174d', '#fb7185', '#fce7f3'],
    'retro-scoreboard': ['#111827', '#f97316', '#facc15'],
  }
  const colors = palettes[backgroundId] || palettes['eagle-flame']
  g.addColorStop(0, colors[0])
  g.addColorStop(0.55, colors[1])
  g.addColorStop(1, colors[2])
  ctx.fillStyle = g
  ctx.fillRect(0, 0, CARD_W, CARD_H)

  ctx.globalAlpha = 0.18
  ctx.fillStyle = '#ffffff'
  for (let i = 0; i < 18; i += 1) {
    ctx.beginPath()
    ctx.arc((i * 97) % CARD_W, (i * 151) % CARD_H, 40 + (i % 5) * 12, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

export async function renderRecapCardCanvas(card, extras = {}) {
  const canvas = document.createElement('canvas')
  canvas.width = CARD_W
  canvas.height = CARD_H
  const ctx = canvas.getContext('2d')
  fillBackground(ctx, card.background.id)

  ctx.fillStyle = 'rgba(255,255,255,0.92)'
  roundRect(ctx, 28, 28, CARD_W - 56, CARD_H - 56, 36)
  ctx.fill()

  ctx.strokeStyle = '#f59e0b'
  ctx.lineWidth = 10
  roundRect(ctx, 40, 40, CARD_W - 80, CARD_H - 80, 28)
  ctx.stroke()

  ctx.fillStyle = '#111827'
  ctx.font = '700 28px Pretendard, sans-serif'
  ctx.fillText(card.attribute.emoji + ' ' + card.attribute.type, 70, 100)

  ctx.font = '800 42px Do Hyeon, Pretendard, sans-serif'
  ctx.fillText(card.name, 70, 156)

  ctx.textAlign = 'right'
  ctx.fillStyle = '#b45309'
  ctx.font = '800 36px Pretendard, sans-serif'
  ctx.fillText(`HP ${card.hp}`, CARD_W - 70, 108)
  ctx.fillStyle = '#9a3412'
  ctx.font = '700 24px Pretendard, sans-serif'
  ctx.fillText(`SCORE ${card.score}`, CARD_W - 70, 148)
  ctx.textAlign = 'left'

  const photo = await loadImage(extras.playerPhotoUrl)
  roundRect(ctx, 70, 180, CARD_W - 140, 430, 24)
  ctx.save()
  ctx.clip()
  ctx.fillStyle = '#fff7ed'
  ctx.fillRect(70, 180, CARD_W - 140, 430)
  if (photo) {
    const scale = Math.max((CARD_W - 140) / photo.width, 430 / photo.height)
    const dw = photo.width * scale
    const dh = photo.height * scale
    ctx.drawImage(photo, 70 + (CARD_W - 140 - dw) / 2, 180 + (430 - dh) / 2, dw, dh)
  } else {
    ctx.fillStyle = '#ea580c'
    ctx.font = '800 64px Pretendard, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(card.trainer?.slice(0, 1) || '승', CARD_W / 2, 410)
    ctx.textAlign = 'left'
  }
  ctx.restore()

  ctx.fillStyle = '#1f2937'
  ctx.font = '700 26px Pretendard, sans-serif'
  ctx.fillText(`${card.trainer}  ·  ${card.wins}승 ${card.losses}패`, 70, 660)
  ctx.font = '600 22px Pretendard, sans-serif'
  ctx.fillStyle = '#4b5563'
  ctx.fillText(`직관 ${card.games}경기   승률 ${card.winRate}%`, 70, 696)

  const stats = [
    ['공격', card.attack],
    ['수비', card.defense],
    ['스피드', card.speed],
    ['행운', card.luck],
  ]
  stats.forEach((row, i) => {
    const y = 740 + i * 48
    ctx.fillStyle = '#111827'
    ctx.font = '700 22px Pretendard, sans-serif'
    ctx.fillText(row[0], 70, y)
    ctx.fillStyle = '#fed7aa'
    roundRect(ctx, 180, y - 20, 420, 22, 11)
    ctx.fill()
    ctx.fillStyle = '#ea580c'
    roundRect(ctx, 180, y - 20, Math.max(12, 420 * (row[1] / 100)), 22, 11)
    ctx.fill()
    ctx.fillStyle = '#9a3412'
    ctx.fillText(String(row[1]), 616, y)
  })

  ctx.fillStyle = '#6b7280'
  ctx.font = '500 20px Pretendard, sans-serif'
  wrapText(ctx, card.flavor, 70, 950, CARD_W - 140, 28)

  ctx.fillStyle = '#9a3412'
  ctx.font = '700 18px Pretendard, sans-serif'
  ctx.fillText('승리요정  ·  WIN FAIRY RECAP', 70, 1000)

  return canvas
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const chars = String(text || '').split('')
  let line = ''
  let yy = y
  for (const ch of chars) {
    const test = line + ch
    if (ctx.measureText(test).width > maxWidth) {
      ctx.fillText(line, x, yy)
      line = ch
      yy += lineHeight
    } else {
      line = test
    }
  }
  if (line) ctx.fillText(line, x, yy)
}

export async function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('카드 이미지를 만들지 못했습니다.'))
    }, 'image/png')
  })
}

export async function copyCanvasPng(canvas) {
  const blob = await canvasToBlob(canvas)
  if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
    throw new Error('이 브라우저에서는 이미지 복사를 지원하지 않습니다.')
  }
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
}

export async function downloadCanvasPng(canvas, filename) {
  const blob = await canvasToBlob(canvas)
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
