import { garment, styles, fabrics, threads } from './garment.js'
import { swatch, tiles } from "./pages.js"
import { measures } from './data.js'
const CFG = window.SITE
const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const el = (tag, attrs = {}, text) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); if (text != null) n.textContent = text; return n }
const store = { get(k, d = {}) { try { return JSON.parse(localStorage.getItem(k)) || d } catch { return d } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* storage unavailable */ } }, del(k) { try { localStorage.removeItem(k) } catch { /* storage unavailable */ } } }
const bus = new EventTarget()
let draft = store.get('ara-order'), sheet = store.get('ara-sizes', { style: 'agbada', unit: 'cm', cm: {} }), saved = store.get('ara-looks', [])
let current = store.get('ara-current', { style: 'agbada', fabric: 'asooke', colour: 0, thread: 0 })
const patch = (p) => { Object.assign(draft, p); store.set('ara-order', draft); bus.dispatchEvent(new Event('order')) }
const styleOf = (id) => styles.find((s) => s.id === id)
const fix = (l) => { const s = styleOf(l.style) || styles[0]; const fabric = s.fabrics.includes(l.fabric) ? l.fabric : s.fabrics[0]; return { style: s.id, fabric, colour: fabric === l.fabric ? +l.colour || 0 : 0, thread: +l.thread || 0 } }
const words = (l) => `${styleOf(l.style).name} in ${fabrics[l.fabric].colours[l.colour][0].toLowerCase()} ${fabrics[l.fabric].name}, ${threads[l.thread][0].toLowerCase()} thread`
const parse = (s) => { const [style, fabric, colour, thread] = s.split(','); return fix({ style, fabric, colour, thread }) }
function dress(box, look, uid, label = true) { box.innerHTML = garment({ ...look, uid, label }); if (!calm) { box.classList.remove('drop'); void box.offsetWidth; box.classList.add('drop') } }
function setCurrent(l) { current = fix(l); store.set('ara-current', current); bus.dispatchEvent(new Event('look')) }
const orderLook = () => { patch({ look: words(current) }); store.set('ara-ordered', current) }

/* header */
const menu = $('.menu'), nav = $('#nav'), bar = $('header')
const setMenu = (o) => { nav.classList.toggle('open', o); bar.classList.toggle('open', o); document.documentElement.classList.toggle('lock', o); menu.setAttribute('aria-expanded', o); menu.textContent = o ? 'Close' : 'Menu' }
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')))
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false) })
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus() } })
$$('a', nav).forEach((a, i) => a.style.setProperty('--k', i))
const slide = $('.slide', nav), links = $$('[data-nav]', nav); let firstPlace = true
const place = (a) => {
  if (!slide) return
  if (!a || getComputedStyle(slide).display === 'none') { slide.style.opacity = 0; return }
  if (firstPlace) slide.style.transition = 'none'
  slide.style.width = a.offsetWidth + 'px'; slide.style.transform = `translateX(${a.offsetLeft}px)`; slide.style.opacity = 1
  if (firstPlace) { void slide.offsetWidth; slide.style.transition = ''; firstPlace = false }
}
const rest = () => place(links.find((a) => a.hasAttribute('aria-current')))
links.forEach((a) => { a.addEventListener('pointerenter', () => place(a)); a.addEventListener('focus', () => place(a)); a.addEventListener('blur', rest) })
nav.addEventListener('pointerleave', rest); addEventListener('resize', rest); addEventListener('hashchange', () => requestAnimationFrame(rest)); document.fonts?.ready.then(rest); rest()
document.addEventListener('click', (e) => { const a = e.target.closest('[data-look]'); if (a) setCurrent(parse(a.dataset.look)) })

$$('[data-widget=hero]').forEach((w) => $$('[data-pick]', w).forEach((b) => b.addEventListener('click', () => {
  const l = parse(b.dataset.pick); $$('[data-pick]', w).forEach((x) => x.setAttribute('aria-pressed', x === b)); dress($('[data-o=figure]', w), l, 'hero'); $('[data-o=tiles]', w).innerHTML = tiles(l.fabric, l.colour); $('[data-o=caption]', w).textContent = `${styleOf(l.style).name} in ${fabrics[l.fabric].colours[l.colour][0].toLowerCase()} ${fabrics[l.fabric].name}`; setCurrent(l)
})))

$$('[data-widget=room]').forEach((w) => {
  const group = (k) => $(`[data-c=${k}]`, w)
  const button = (v, on, name) => el('button', { type: 'button', 'data-v': v, 'aria-pressed': on }, name)
  function paint(animate = true) {
    const s = styleOf(current.style), f = fabrics[current.fabric]
    const focus = document.activeElement?.closest?.('[data-c]'), keep = focus && [focus.dataset.c, document.activeElement.dataset.v]
    group('fabric').replaceChildren(...s.fabrics.map((k) => { const b = button(k, k === current.fabric, ''); b.innerHTML = swatch(k, k === current.fabric ? current.colour : 0, `sw-${k}`) + `<span>${fabrics[k].name}</span>`; return b }))
    group('colour').replaceChildren(...f.colours.map(([name, a, , c], i) => { const b = button(i, i === current.colour, ''); const dot = el('i'); dot.style.background = `linear-gradient(135deg,${a} 62%,${c} 62%)`; b.append(dot, el('span', {}, name)); return b }))
    for (const k of ['style', 'thread']) $$('button', group(k)).forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === String(current[k])))
    if (keep) $(`[data-v="${keep[1]}"]`, group(keep[0]))?.focus({ preventScroll: true })
    const fig = $('[data-o=figure]', w); if (animate) dress(fig, current, 'room'); else fig.innerHTML = garment({ ...current, uid: 'room', label: true })
    $('[data-o=title]', w).textContent = words(current); $('[data-o=about]', w).textContent = `${s.blurb} ${f.about} Plan for roughly ${s.yards} yards.`
  }
  $$('[data-c]', w).forEach((g) => g.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const k = g.dataset.c, next = { ...current, [k]: b.dataset.v }; if (k === 'fabric') next.colour = 0; setCurrent(next) }))
  function rail() {
    $('[data-o=empty]', w).hidden = saved.length > 0
    $('[data-o=saved]', w).replaceChildren(...saved.map((l, i) => { const li = el('li'), fig = el('div', { class: 'plate small' }), p = el('p', {}, words(l)), wear = el('button', { type: 'button', class: 'btn' }, 'Wear'), drop = el('button', { type: 'button', class: 'link' }, 'Remove'); fig.innerHTML = garment({ ...l, uid: `saved${i}` }); wear.onclick = () => { setCurrent(l); $('.mirror', w).scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' }) }; drop.onclick = () => { saved.splice(i, 1); store.set('ara-looks', saved); rail() }; li.append(fig, p, wear, drop); return li }))
  }
  const save = $('[data-save]', w)
  save.addEventListener('click', () => { if (!saved.some((l) => words(l) === words(current))) saved = [{ ...current }, ...saved].slice(0, 4); store.set('ara-looks', saved); rail(); save.textContent = 'Saved'; setTimeout(() => { save.textContent = 'Save to compare' }, 1400) })
  $('[data-order]', w).addEventListener('click', orderLook)
  bus.addEventListener('look', () => paint()); paint(false); rail()
})

$$('[data-widget=filter]').forEach((w) => $$('[data-f]', w).forEach((b) => b.addEventListener('click', () => { $$('[data-f]', w).forEach((x) => x.setAttribute('aria-pressed', x === b)); $$('.look', w).forEach((c) => { c.hidden = b.dataset.f !== 'All' && c.dataset.who !== b.dataset.f }) })))

$$('[data-widget=planner]').forEach((w) => {
  let text = ''
  const calc = () => {
    let people = 0, yards = 0, bad = false; const parts = []
    for (const i of $$('input', w)) { const x = i.value === '' ? NaN : +i.value; const wrong = !(x >= +i.min && x <= +i.max) || (i.dataset.i === 'people' && !Number.isInteger(x)); i.setAttribute('aria-invalid', wrong); bad ||= wrong }
    for (const r of $$('[data-s]', w)) { const n = +$('[data-i=people]', r).value, y = +$('[data-i=yards]', r).value; people += n; yards += n * y; if (n) parts.push(`${n} × ${styleOf(r.dataset.s).name}`) }
    const total = Math.ceil(yards * (1 + +$('[data-i=spare]', w).value / 100))
    text = bad || !people ? '' : `Group of ${people} (${parts.join(', ')}), about ${total} yards including spare`
    $('[data-o=total]', w).textContent = bad ? 'Check the highlighted figures.' : !people ? 'Add the number of people.' : `About ${total} yards for ${people} ${people === 1 ? 'person' : 'people'}.`
  }
  w.addEventListener('input', calc); calc()
  $('[data-group]', w).addEventListener('click', () => { if (text) patch({ group: text }) })
})

$$('[data-widget=measure]').forEach((w) => {
  const pick = $('[data-i=style]', w), fields = $('[data-o=fields]', w), line = $('[data-o=line]', w)
  const show = (v) => sheet.unit === 'in' ? Math.round((v / 2.54) * 4) / 4 : Math.round(v * 10) / 10
  const keys = () => styleOf(sheet.style).measure
  const filled = () => keys().filter((k) => sheet.cm[k] > 0)
  const asText = () => `Measurements for ${styleOf(sheet.style).name} (${sheet.unit}): ` + filled().map((k) => `${measures[k][0]} ${show(sheet.cm[k])}`).join(', ')
  function status() { const n = filled().length, t = keys().length; $('[data-o=bar]', w).style.width = `${(n / t) * 100}%`; $('[data-o=count]', w).textContent = `${n} of ${t} filled in` }
  function keep() { store.set('ara-sizes', sheet); patch({ sizes: filled().length ? asText() : '' }); status(); $('[data-o=note]', w).textContent = ''; $('[data-o=text]', w).hidden = true }
  function flag(k, input, msg) { const [, , lo, hi] = measures[k], v = sheet.cm[k]; const odd = input.value !== '' && !(v >= lo && v <= hi); msg.textContent = odd ? `Check this figure. We expected ${show(lo)} to ${show(hi)} ${sheet.unit}.` : ''; input.setAttribute('aria-invalid', odd) }
  function point(k) { const [name, how, , , c] = measures[k]; ['x1', 'y1', 'x2', 'y2'].forEach((a, i) => line.setAttribute(a, c[i])); $('[data-o=name]', w).textContent = name; $('[data-o=how]', w).textContent = how }
  function build() {
    pick.value = sheet.style; $$('[data-u]', w).forEach((b) => b.setAttribute('aria-pressed', b.dataset.u === sheet.unit))
    fields.replaceChildren(...keys().map((k) => { const row = el('div', { class: 'm' }), label = el('label', { for: `m-${k}` }, measures[k][0]), input = el('input', { id: `m-${k}`, type: 'number', inputmode: 'decimal', min: 0, step: 'any', 'aria-describedby': `h-${k}` }), unit = el('span', {}, sheet.unit), msg = el('p', { id: `h-${k}`, class: 'warn' }); if (sheet.cm[k]) input.value = show(sheet.cm[k]); input.addEventListener('focus', () => point(k)); input.addEventListener('input', () => { const x = parseFloat(input.value); if (x > 0) sheet.cm[k] = sheet.unit === 'in' ? x * 2.54 : x; else delete sheet.cm[k]; msg.textContent = ''; keep() }); input.addEventListener('change', () => flag(k, input, msg)); row.append(label, input, unit, msg); if (sheet.cm[k]) flag(k, input, msg); return row }))
    status(); point(keys()[0])
  }
  pick.addEventListener('change', () => { sheet.style = pick.value; build(); keep() })
  $$('[data-u]', w).forEach((b) => b.addEventListener('click', () => { sheet.unit = b.dataset.u; build(); if (filled().length) keep(); else store.set('ara-sizes', sheet) }))
  $('[data-clear]', w).addEventListener('click', () => { sheet.cm = {}; build(); keep() })
  $('[data-copy]', w).addEventListener('click', async () => { const note = $('[data-o=note]', w), pre = $('[data-o=text]', w); if (!filled().length) { note.textContent = 'Fill in at least one measurement first.'; return } try { await navigator.clipboard.writeText(asText()); note.textContent = 'Copied.' } catch { pre.textContent = asText(); pre.hidden = false; note.textContent = 'Copying is blocked here. Select the text below.' } })
  bus.addEventListener('look', () => { if (!filled().length) { sheet.style = current.style; build() } })
  build()
})

$$('[data-widget=wizard]').forEach((form) => {
  const steps = $$('[data-step]', form), marks = $$('.progress li', form), last = steps.length - 1; let at = 0, sending = false
  const labels = { look: 'Look', group: 'Group order', cloth: 'Cloth', sizes: 'Measurements', occasion: 'Occasion', date: 'Needed by', budget: 'Budget', delivery: 'Collection or delivery', name: 'Name', email: 'Email', phone: 'Phone', contact: 'Preferred contact' }
  const date = form.elements.date, now = new Date(); date.min = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  const soon = () => { const days = (new Date(date.value) - new Date(date.min)) / 864e5; $('[data-o=soon]', form).textContent = date.value && days >= 0 && days < 21 ? 'That is under three weeks away. Please do not rely on it until we confirm.' : '' }
  const fill = () => { for (const k of Object.keys(labels)) { const f = form.elements[k]; if (f && draft[k] != null) f.value = draft[k] } soon() }
  const picture = () => { $('[data-o=chosen]', form.closest('.wrap')).innerHTML = garment({ ...fix(store.get('ara-ordered', current)), uid: 'ord' }) }
  const read = () => Object.fromEntries(Object.keys(labels).map((k) => [k, (form.elements[k].value || '').trim()]))
  fill(); picture(); bus.addEventListener('order', () => { fill(); picture() })
  form.addEventListener('input', () => { draft = read(); store.set('ara-order', draft); $('[data-o=result]', form).textContent = ''; soon() })
  function show(n, focus) {
    at = n; steps.forEach((s, i) => { s.hidden = i !== n }); marks.forEach((m, i) => { m.classList.toggle('done', i < n); i === n ? m.setAttribute('aria-current', 'step') : m.removeAttribute('aria-current') })
    const next = $('[data-next]', form); $('[data-back]', form).hidden = n === 0; next.hidden = false; next.textContent = n === last ? 'Send my request' : n === last - 1 ? 'Review' : 'Continue'
    if (n === last) { const dl = $('.review', steps[last]); dl.textContent = ''; $('[data-o=result]', form).textContent = ''; for (const [k, v] of Object.entries(read())) { if (!v) continue; const d = el('div'); d.append(el('dt', {}, labels[k]), el('dd', {}, v)); dl.append(d) } }
    if (focus) $('h2', steps[n]).focus()
  }
  function valid(n) {
    $$('.err', steps[n]).forEach((e) => e.remove()); const wrong = []
    $$('[data-req]', steps[n]).forEach((fs) => { if (!form.elements[fs.dataset.req].value) wrong.push([fs, $('input', fs), 'Choose one option.']) })
    $$('input[required],select[required],textarea[required]', steps[n]).forEach((f) => { f.removeAttribute('aria-invalid'); const empty = f.type === 'checkbox' ? !f.checked : !f.value.trim(); if (empty) wrong.push([f.closest('label'), f, f.type === 'checkbox' ? 'Tick the box to continue.' : 'This is needed.']); else if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim())) wrong.push([f.closest('label'), f, 'Enter a full email address, like name@example.com.']); else if (f === date && f.value < f.min) wrong.push([f.closest('label'), f, 'Choose today or a later date.']) })
    wrong.forEach(([box, f, msg], i) => { const e = el('span', { class: 'err', id: `err-${n}-${i}` }, msg); box.append(e); f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', e.id) })
    wrong[0]?.[1].focus(); return !wrong.length
  }
  const asText = () => `Order request for ${CFG.name}\n` + Object.entries(read()).filter(([, v]) => v).map(([k, v]) => `${labels[k]}: ${v}`).join('\n')
  const notice = (title, text, ...more) => { const box = el('div', { class: 'notice' }); box.append(el('strong', {}, title), el('p', {}, text), ...more); $('[data-o=result]', form).replaceChildren(box) }
  function notSent(why) {
    const acts = el('div', { class: 'acts' }), copy = el('button', { type: 'button', class: 'btn' }, 'Copy my request'), note = el('span', { role: 'status' })
    copy.onclick = async () => { try { await navigator.clipboard.writeText(asText()); note.textContent = 'Copied' } catch { note.textContent = 'Copying is blocked here. Select the text above instead.' } }
    acts.append(copy)
    for (const [ok, href, t] of [[CFG.whatsapp, `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(asText())}`, 'Send by WhatsApp'], [CFG.email, `mailto:${CFG.email}?subject=Order%20request&body=${encodeURIComponent(asText())}`, 'Send by email']]) if (ok) acts.append(el('a', { class: 'btn', href, target: '_blank', rel: 'noopener' }, t))
    acts.append(note); notice('Your request has not been sent.', why, el('pre', {}, asText()), acts)
  }
  async function send() {
    if (form.elements.company_site.value) return
    if (!CFG.formEndpoint) return notSent('Online delivery has not been connected yet. Copy your request so you do not lose it.')
    sending = true; const btn = $('[data-next]', form); btn.textContent = 'Sending…'; btn.disabled = true
    try {
      const r = await fetch(CFG.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ ...read(), subject: `Order request from ${read().name}`, ...(CFG.accessKey ? { access_key: CFG.accessKey } : {}) }), signal: AbortSignal.timeout(15000) })
      const body = await r.json().catch(() => ({})); if (!r.ok || body.success === false) throw new Error()
      notice('Your request was sent.', 'The form service accepted it. We will reply using your preferred contact method.'); store.del('ara-order'); draft = {}; btn.hidden = true; $('[data-back]', form).hidden = true
    } catch { notSent('The form service did not accept it. Check your connection and try again, or copy your request.'); btn.textContent = 'Try again' } finally { sending = false; btn.disabled = false }
  }
  form.addEventListener('submit', (e) => { e.preventDefault(); if (sending) return; if (at < last) { if (valid(at)) show(at + 1, true) } else if ([0, 1, 2].every((n) => { if (valid(n)) return true; show(n); valid(n); return false })) send() })
  $('[data-back]', form).addEventListener('click', () => show(at - 1, true))
  $('[data-clear]', form).addEventListener('click', () => { form.reset(); draft = {}; store.del('ara-order'); $$('.err', form).forEach((e) => e.remove()); $$('[aria-invalid]', form).forEach((e) => e.removeAttribute('aria-invalid')); soon(); show(0, true) })
  show(0)
})

/* motion */
const ruler = $('.ruler span')
if (!calm) {
  document.documentElement.classList.add('js')
  const list = $$('.page-head .wrap>*:not(.head-art), .split, .look, .bolt, .band .wrap>*, .stitch details, .narrow>h2, .two>*, .cols>*, .rail li, .step, .hero-text>*, .more, .total, .bar, .marquee')
  const set = new Set(list), seen = new Map()
  const keep = list.filter((e) => { for (let p = e.parentElement; p; p = p.parentElement) if (set.has(p)) return false; return true })
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })
  for (const e of keep) { const n = seen.get(e.parentElement) || 0; seen.set(e.parentElement, n + 1); e.classList.add('rv'); e.style.setProperty('--d', `${Math.min(n, 5) * 80}ms`); io.observe(e) }
}
$$('.story').forEach((s) => {
  const stage = $('.story-stage', s), steps = $$('.step', s)
  const so = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { stage.dataset.s = e.target.dataset.i; steps.forEach((x) => x.classList.toggle('on', x === e.target)) } }), { rootMargin: matchMedia('(max-width:54.99rem)').matches ? '-62% 0px -26% 0px' : '-42% 0px -42% 0px' })
  steps.forEach((x) => so.observe(x))
})
let tick = false
const onScroll = () => { if (tick) return; tick = true; requestAnimationFrame(() => {
  tick = false; const max = document.documentElement.scrollHeight - innerHeight
  bar.classList.toggle('scrolled', scrollY > 16)
  if (ruler) ruler.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`
  if (calm) return
  $$('[data-par]').forEach((e) => { const r = e.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return; const k = r.top + r.height / 2 - innerHeight / 2; e.style.setProperty('--py', `${(k * -0.07).toFixed(1)}px`); e.style.setProperty('--rot', `${(k * 0.025).toFixed(2)}deg`) })
  $$('.stitch').forEach((s) => { const r = s.getBoundingClientRect(); s.style.setProperty('--p', Math.min(1, Math.max(0, (innerHeight * 0.7 - r.top) / r.height)).toFixed(3)) })
}) }
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); addEventListener('hashchange', () => setTimeout(onScroll, 50)); onScroll()
/* 3D tilt */
if (!calm && !matchMedia('(hover:none)').matches) $$('[data-tilt]').forEach((el) => {
  const max = +el.dataset.tilt || 6
  el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; el.style.setProperty('--ry', `${(x * max * 2).toFixed(2)}deg`); el.style.setProperty('--rx', `${(-y * max * 2).toFixed(2)}deg`); el.style.setProperty('--mx', `${(x + 0.5) * 100}%`); el.style.setProperty('--my', `${(y + 0.5) * 100}%`) })
  el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg') })
})
/* 3D ring of looks */
$$('[data-widget=ring]').forEach((w) => {
  const cards = $$('.r-card', w), spin = $('.ring-spin', w), stage = $('.ring-stage', w), n = cards.length, step = 360 / n
  const name = $('[data-o=name]', w), desc = $('[data-o=desc]', w), go = $('.ring-info a', w); let idx = 0, r = 300
  const active = () => ((idx % n) + n) % n
  function apply() {
    spin.style.transform = `translateZ(${-r}px) rotateY(${-idx * step}deg)`; const a = active()
    cards.forEach((c, i) => { c.classList.toggle('front', i === a); c.setAttribute('aria-hidden', i !== a) })
    name.textContent = cards[a].dataset.name; desc.textContent = cards[a].dataset.desc; go.dataset.look = cards[a].dataset.l
  }
  function layout() { const cw = cards[0].offsetWidth; if (!cw) return; r = Math.round(cw / 2 / Math.tan(Math.PI / n) + cw * 0.14); cards.forEach((c, i) => { c.style.transform = `rotateY(${i * step}deg) translateZ(${r}px)` }); apply() }
  const move = (d) => { idx += d; apply() }
  $$('[data-dir]', w).forEach((b) => b.addEventListener('click', () => move(+b.dataset.dir)))
  w.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') move(-1); else if (e.key === 'ArrowRight') move(1) })
  let sx = null
  stage.addEventListener('pointerdown', (e) => { sx = e.clientX })
  stage.addEventListener('pointerup', (e) => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) move(dx < 0 ? 1 : -1); else { const c = e.target.closest('.r-card'); if (c) { const i = cards.indexOf(c); move(((i - active() + n + n / 2) % n) - n / 2) } } })
  stage.addEventListener('pointercancel', () => { sx = null })
  new ResizeObserver(layout).observe(stage); layout()
})

/* hero wash follows the chosen cloth */
$$('[data-widget=hero]').forEach((w) => { const paintWash = () => { const l = current; w.style.setProperty('--wash', fabrics[l.fabric].colours[l.colour][1]) }; paintWash(); bus.addEventListener('look', paintWash) })

/* single-file preview: plain #name routes */
if (CFG.preview) {
  const views = $$('[data-view]')
  const go = () => { const id = location.hash.slice(1) || 'home', view = views.find((v) => v.dataset.view === id); if (!view) return; views.forEach((v) => { v.hidden = v !== view }); document.title = view.dataset.title; $$('[data-nav]').forEach((a) => a.dataset.nav === id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); scrollTo(0, 0) }
  addEventListener('hashchange', go); go()
  $('[data-skip]').addEventListener('click', (e) => { e.preventDefault(); $('#content').setAttribute('tabindex', '-1'); $('#content').focus() })
}
