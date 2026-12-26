import { toCanvas } from 'html-to-image'
import { getLocalHanwhaEmblemUrl, getLocalTeamEmblemUrl, getRecapBadgeUrl, getRecapFxUrl } from './recapBadges'
import { getWinRateTheme } from './recapWinRateTheme'
import { TEAM_EMBLEM_FILES } from './teamLogos'

const CARD_W = 820
const CARD_H = 1380
export const RECAP_CARD_FRAME_SELECTOR =
  '.recap-page--finale .fut-card-frame, .recap-card-only .fut-card-frame'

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

const shieldPath = (ctx, x, y, w, h) => {
  const cut = Math.round(w * 0.08)
  const tip = Math.round(h * 0.08)
  ctx.beginPath()
  ctx.moveTo(x + cut, y)
  ctx.lineTo(x + w - cut, y)
  ctx.lineTo(x + w, y + cut)
  ctx.lineTo(x + w, y + h - tip * 1.6)
  ctx.lineTo(x + w / 2, y + h)
  ctx.lineTo(x, y + h - tip * 1.6)
  ctx.lineTo(x, y + cut)
  ctx.closePath()
}

const metalStops = (theme) => theme?.cut || ['#ffd0a8', '#ff7a1a', '#c2410c', '#ffb070']

const drawCover = (ctx, img, x, y, w, h) => {
  const scale = Math.max(w / img.width, h / img.height)
  const dw = img.width * scale
  const dh = img.height * scale
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh)
}

const drawContain = (ctx, img, x, y, w, h) => {
  const scale = Math.min(w / img.width, h / img.height)
  const dw = img.width * scale
  const dh = img.height * scale
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh)
}

const drawBallpark = (ctx, cx, bottom, width) => {
  const height = width * 0.58
  const top = bottom - height
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(cx, bottom)
  ctx.quadraticCurveTo(cx - width * 0.62, top + height * 0.42, cx - width * 0.48, top + height * 0.28)
  ctx.quadraticCurveTo(cx, top - height * 0.08, cx + width * 0.48, top + height * 0.28)
  ctx.quadraticCurveTo(cx + width * 0.62, top + height * 0.42, cx, bottom)
  ctx.closePath()
  ctx.clip()

  ctx.fillStyle = '#2f7a32'
  ctx.fillRect(cx - width / 2, top, width, height)
  for (let i = 0; i < 9; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'
    ctx.fillRect(cx - width / 2 + i * (width / 9), top, width / 18, height)
  }

  ctx.fillStyle = '#c99562'
  ctx.beginPath()
  ctx.moveTo(cx, bottom - 10)
  ctx.lineTo(cx - width * 0.28, top + height * 0.48)
  ctx.quadraticCurveTo(cx, top + height * 0.18, cx + width * 0.28, top + height * 0.48)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = '#3d8a38'
  ctx.beginPath()
  ctx.moveTo(cx, bottom - 22)
  ctx.lineTo(cx - width * 0.14, top + height * 0.58)
  ctx.lineTo(cx, top + height * 0.38)
  ctx.lineTo(cx + width * 0.14, top + height * 0.58)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = '#c99562'
  ctx.beginPath()
  ctx.arc(cx, top + height * 0.6, 12, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = '#f4efe2'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(cx, bottom - 10)
  ctx.lineTo(cx - width * 0.28, top + height * 0.48)
  ctx.moveTo(cx, bottom - 10)
  ctx.lineTo(cx + width * 0.28, top + height * 0.48)
  ctx.stroke()

  ctx.fillStyle = '#f4efe2'
  const bases = [
    [cx, top + height * 0.38],
    [cx - width * 0.14, top + height * 0.58],
    [cx + width * 0.14, top + height * 0.58],
  ]
  bases.forEach(([x, y]) => {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(Math.PI / 4)
    ctx.fillRect(-5, -5, 10, 10)
    ctx.restore()
  })
  ctx.beginPath()
  ctx.moveTo(cx, bottom - 4)
  ctx.lineTo(cx - 8, bottom - 12)
  ctx.lineTo(cx - 8, bottom - 18)
  ctx.lineTo(cx + 8, bottom - 18)
  ctx.lineTo(cx + 8, bottom - 12)
  ctx.closePath()
  ctx.fill()
  ctx.restore()

  ctx.strokeStyle = '#c99562'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.moveTo(cx, bottom)
  ctx.quadraticCurveTo(cx - width * 0.62, top + height * 0.42, cx - width * 0.48, top + height * 0.28)
  ctx.quadraticCurveTo(cx, top - height * 0.08, cx + width * 0.48, top + height * 0.28)
  ctx.quadraticCurveTo(cx + width * 0.62, top + height * 0.42, cx, bottom)
  ctx.stroke()
}

export async function renderRecapCardCanvas(card, extras = {}) {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready
    } catch {
      /* ignore */
    }
  }

  const canvas = document.createElement('canvas')
  canvas.width = CARD_W
  canvas.height = CARD_H
  const ctx = canvas.getContext('2d')
  const theme = getWinRateTheme(card.winRate ?? extras.winRate ?? 0)

  ctx.fillStyle = theme.frameBg || '#0B0F19'
  ctx.fillRect(0, 0, CARD_W, CARD_H)

  const fx = await loadImage(extras.fxUrl || getRecapFxUrl(card.fxIndex ?? 0))
  if (fx) {
    ctx.save()
    ctx.globalAlpha = 0.42
    ctx.filter = 'blur(8px) saturate(1.15)'
    drawCover(ctx, fx, -20, -20, CARD_W + 40, CARD_H + 40)
    ctx.restore()
  }
  ctx.fillStyle = 'rgba(8, 12, 20, 0.38)'
  ctx.fillRect(0, 0, CARD_W, CARD_H)

  ctx.strokeStyle = theme.border
  ctx.lineWidth = 6
  ctx.strokeRect(10, 10, CARD_W - 20, CARD_H - 20)

  const metal = metalStops(theme)
  const frame = ctx.createLinearGradient(70, 50, CARD_W - 70, CARD_H - 90)
  metal.forEach((color, i) => frame.addColorStop(i / Math.max(metal.length - 1, 1), color))

  ctx.save()
  shieldPath(ctx, 58, 48, CARD_W - 116, CARD_H - 210)
  ctx.fillStyle = frame
  ctx.fill()
  ctx.restore()

  ctx.save()
  shieldPath(ctx, 74, 64, CARD_W - 148, CARD_H - 242)
  ctx.fillStyle = '#101624'
  ctx.fill()
  ctx.clip()

  ctx.fillStyle = theme.accent || metal[0]
  ctx.font = '700 84px "Bebas Neue", Oswald, sans-serif'
  ctx.fillText(String(card.ovr ?? ''), 108, 168)
  ctx.font = '600 26px Oswald, sans-serif'
  ctx.fillStyle = '#d6deea'
  ctx.fillText(card.position || 'FAN', 112, 200)

  const emblem = await loadImage(extras.emblemUrl || getLocalHanwhaEmblemUrl())
  if (emblem) drawContain(ctx, emblem, 108, 214, 64, 64)

  const photoUrls = extras.playerPhotoUrls?.length
    ? extras.playerPhotoUrls
    : [extras.playerPhotoUrl].filter(Boolean)
  const pair = photoUrls.length > 1
  const photoW = pair ? 92 : 112
  const photoH = pair ? 112 : 136
  for (let i = 0; i < Math.max(photoUrls.length, 1); i += 1) {
    const photo = await loadImage(photoUrls[i])
    const x = CARD_W - 118 - (pair ? (photoUrls.length - 1 - i) * (photoW + 10) : 0) - photoW
    const y = 92
    ctx.save()
    ctx.beginPath()
    ctx.rect(x, y, photoW, photoH)
    ctx.clip()
    ctx.fillStyle = '#0a0e16'
    ctx.fillRect(x, y, photoW, photoH)
    if (photo) {
      drawContain(ctx, photo, x, y, photoW, photoH)
    } else {
      ctx.fillStyle = theme.accent || '#c9a227'
      ctx.font = '700 42px Oswald, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(card.trainer?.slice(0, 1) || '승', x + photoW / 2, y + photoH / 2 + 12)
      ctx.textAlign = 'left'
    }
    ctx.restore()
    ctx.strokeStyle = theme.border
    ctx.lineWidth = 2
    ctx.strokeRect(x, y, photoW, photoH)
  }

  ctx.fillStyle = '#f4efe2'
  ctx.font = '700 40px Oswald, "Do Hyeon", sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(card.name, CARD_W / 2, 318)
  ctx.font = '500 22px Oswald, sans-serif'
  ctx.fillStyle = '#c5cedb'
  const sub =
    card.kind === 'fan'
      ? `${card.trainer}  ·  ${card.wins}승 ${card.losses}패`
      : card.trainer
  ctx.fillText(sub, CARD_W / 2, 352)
  ctx.textAlign = 'left'

  const stats = card.stats || []
  const cols = card.kind === 'player' ? 3 : 2
  const gridX = 108
  const gridY = 378
  const gap = 12
  const cellW = cols === 3 ? 190 : 292
  const cellH = cols === 3 ? 70 : 78
  for (let i = 0; i < stats.length; i += 1) {
    const row = stats[i]
    const col = i % cols
    const line = Math.floor(i / cols)
    const x = gridX + col * (cellW + gap)
    const y = gridY + line * (cellH + 10)
    ctx.fillStyle = 'rgba(255,255,255,0.05)'
    ctx.fillRect(x, y, cellW, cellH)
    ctx.strokeStyle = theme.border
    ctx.globalAlpha = 0.35
    ctx.lineWidth = 1
    ctx.strokeRect(x, y, cellW, cellH)
    ctx.globalAlpha = 1
    ctx.fillStyle = '#d6deea'
    ctx.font = '600 18px Oswald, sans-serif'
    ctx.fillText(row.label, x + 12, y + 26)
    ctx.fillStyle = theme.accent || '#ffd0a8'
    ctx.font = '700 26px "Bebas Neue", Oswald, sans-serif'
    let valueX = x + 12
    if (row.emblemTeam) {
      const code = TEAM_EMBLEM_FILES[row.emblemTeam]
      const teamEmblem = await loadImage(getLocalTeamEmblemUrl(code))
      if (teamEmblem) {
        drawContain(ctx, teamEmblem, x + 12, y + 38, 24, 24)
        valueX = x + 42
      }
    }
    ctx.fillText(String(row.value), valueX, y + 58)
  }

  drawBallpark(ctx, CARD_W / 2, CARD_H - 258, 430)
  ctx.restore()

  const badges = (card.playstyles || []).slice(0, 6)
  const badgeSize = 64
  const badgePos = [
    [22, 22],
    [CARD_W - 22 - badgeSize, 22],
    [22, CARD_H - 22 - badgeSize],
    [22 + badgeSize + 8, CARD_H - 22 - badgeSize],
    [CARD_W - 22 - badgeSize * 2 - 8, CARD_H - 22 - badgeSize],
    [CARD_W - 22 - badgeSize, CARD_H - 22 - badgeSize],
  ]
  for (let i = 0; i < badges.length; i += 1) {
    const badge = await loadImage(getRecapBadgeUrl(badges[i].icon))
    const [x, y] = badgePos[i]
    if (badge) ctx.drawImage(badge, x, y, badgeSize, badgeSize)
  }

  return canvas
}

const waitForFramePaint = () =>
  new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(resolve))
  })

export async function captureRecapCardFrame(frame) {
  if (!frame) {
    throw new Error('카드 화면을 찾지 못했습니다.')
  }
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready
    } catch {
      /* ignore */
    }
  }

  const fitInner = frame.closest('.recap-finale-fit-inner')
  const previousTransform = fitInner?.style.transform ?? ''
  if (fitInner) fitInner.style.transform = 'none'
  await waitForFramePaint()

  try {
    return await toCanvas(frame, {
      pixelRatio: 2,
      cacheBust: true,
      backgroundColor: '#0b0f19',
    })
  } finally {
    if (fitInner) fitInner.style.transform = previousTransform
  }
}

export async function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('카드 이미지를 만들지 못했습니다.'))
    }, 'image/png')
  })
}

const escapeHtml = (value) =>
  String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

/** 카카오톡 인앱·안드로이드 WebView는 blob 다운로드를 처리하지 못합니다. */
export function needsLongPressImageSave(userAgent = typeof navigator === 'undefined' ? '' : navigator.userAgent) {
  const ua = String(userAgent || '')
  return /KAKAOTALK|KAKAOSTORY/i.test(ua) || /; wv\)/i.test(ua)
}

export function canvasToPngDataUrl(canvas) {
  return canvas.toDataURL('image/png')
}

export function openPngDataUrlWindow(dataUrl, title = 'winfairy-recap.png') {
  if (!dataUrl || typeof window === 'undefined') return false
  const win = window.open('', '_blank')
  if (!win) return false
  const safeTitle = escapeHtml(title)
  win.document.open()
  win.document.write(`<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${safeTitle}</title>
  <style>
    html, body { margin: 0; background: #0b0f19; color: #f4efe2; font-family: sans-serif; }
    p { margin: 0; padding: 16px; text-align: center; font-size: 16px; line-height: 1.45; }
    img { display: block; width: 100%; height: auto; -webkit-touch-callout: default; }
  </style>
</head>
<body>
  <p>오류가 나서 새 창으로 띄웠습니다.<br />이미지를 길게 눌러 저장해 주세요.</p>
  <img src="${dataUrl}" alt="승리요정 카드" />
</body>
</html>`)
  win.document.close()
  return true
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
