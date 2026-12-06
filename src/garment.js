// Original flat illustrations: one function draws any style in any cloth. Used at build time and in the browser.
export const styles = [
  { id: 'agbada', name: 'Agbádá', for: 'Men', blurb: 'The wide ceremonial robe, worn over a tunic and trousers, with embroidery down the chest.', fabrics: ['asooke', 'brocade', 'lace'], yards: 10, measure: ['neck', 'shoulder', 'chest', 'sleeve', 'robe', 'waist', 'hip', 'outseam', 'head'] },
  { id: 'senator', name: 'Senator suit', for: 'Men', blurb: 'A clean long tunic and trousers for office, church and evening.', fabrics: ['twill', 'brocade', 'adire'], yards: 4, measure: ['neck', 'shoulder', 'chest', 'sleeve', 'tunic', 'waist', 'hip', 'thigh', 'outseam'] },
  { id: 'iro', name: 'Ìró and bùbá', for: 'Women', blurb: 'Loose blouse, wrapper, shoulder sash and a sculpted gèlè.', fabrics: ['asooke', 'lace', 'ankara', 'adire'], yards: 6, measure: ['shoulder', 'bust', 'sleeve', 'blouse', 'waist', 'hip', 'wrapper', 'head'] },
  { id: 'gown', name: 'Flared gown', for: 'Women', blurb: 'Fitted through the body, opening into a wide hem, with raised sleeves.', fabrics: ['ankara', 'lace', 'adire', 'brocade'], yards: 6, measure: ['shoulder', 'bust', 'underbust', 'waist', 'hip', 'nape', 'gown'] },
]
export const fabrics = {
  asooke: { name: 'Aṣọ-òkè', about: 'Hand-loomed strip cloth with body and shine, joined edge to edge.', care: 'Dry clean. Store folded in cloth, away from damp.', colours: [['Wine', '#6d1330', '#a52c4c', '#e8c274'], ['Royal blue', '#16246e', '#2c43a8', '#cfd6f2'], ['Emerald', '#0d4a3b', '#17735a', '#ecd28a'], ['Champagne', '#c9a977', '#e3cda4', '#7c5a2c']] },
  adire: { name: 'Àdìrẹ', about: 'Resist-dyed cotton, where tied and painted areas hold back the dye.', care: 'Wash alone in cold water. Dry in shade.', colours: [['Indigo', '#171f5c', '#2f3f93', '#dfe6ff'], ['Plum', '#4a1650', '#7c2f80', '#f3dcf4'], ['Teal', '#0b4b55', '#15737f', '#d9f4f2'], ['Rust', '#7c2b14', '#ab4622', '#fbe3cd']] },
  ankara: { name: 'Ankara print', about: 'Printed cotton with large repeating motifs and strong colour.', care: 'Gentle wash, inside out. Iron on the reverse.', colours: [['Fuchsia and blue', '#b8155f', '#1b2a7a', '#ffc94a'], ['Green and gold', '#0f6b4a', '#f0b429', '#10231c'], ['Cobalt and orange', '#1740b0', '#ee6a1f', '#f6ecd9'], ['Black and red', '#191521', '#c8232c', '#f2e6d0']] },
  lace: { name: 'Lace', about: 'Openwork embroidered cloth, usually worn over a matching lining.', care: 'Hand wash or dry clean. Never wring.', colours: [['Ivory', '#e9e1cf', '#fffaf0', '#a8946a'], ['Rose', '#c86b86', '#eaa6b8', '#fff0f3'], ['Sky', '#5f8fc4', '#9dc0e6', '#f0f7ff'], ['Onyx', '#221d2b', '#463d55', '#b7aacb']] },
  brocade: { name: 'Guinea brocade', about: 'Polished cotton with a woven tone-on-tone figure.', care: 'Dry clean to keep the polish.', colours: [['Midnight', '#14163a', '#2b2e63', '#8d92d1'], ['White', '#e7e7ee', '#ffffff', '#a9a9bd'], ['Burgundy', '#551327', '#7e2440', '#d98aa0'], ['Olive', '#4a4a1c', '#6b6b2c', '#cfcf8c']] },
  twill: { name: 'Suiting twill', about: 'Smooth diagonal weave that falls cleanly and holds a crease.', care: 'Dry clean or gentle wash. Press with a cloth.', colours: [['Charcoal', '#2a2a33', '#3d3d49', '#777789'], ['Navy', '#121d45', '#1e2d66', '#6a7bbd'], ['Sand', '#a8916c', '#c2ad89', '#6f5b3b'], ['Forest', '#16352a', '#224d3d', '#6fa58e']] },
}
export const threads = [['Gold', '#e6b34a'], ['Silver', '#d6d9e4'], ['Ivory', '#f7eedb'], ['Tone on tone', null]]

export function pattern(id, key, ci) {
  const [, a, b, c] = fabrics[key].colours[ci]
  const wrap = (w, h, body, extra = '') => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"${extra}><rect width="${w}" height="${h}" fill="${a}"/>${body}</pattern>`
  const weft = (w, h) => Array.from({ length: h / 3 }, (_, i) => `<path d="M0 ${i * 3 + 1}H${w}" stroke="#000" stroke-opacity=".16" stroke-width="1"/>`).join('')
  if (key === 'asooke') return wrap(34, 12, `<rect width="11" height="12" fill="${b}"/><rect x="14" width="1.6" height="12" fill="${c}"/><rect x="18" width="6" height="12" fill="${b}" opacity=".6"/><rect x="27" width=".9" height="12" fill="${c}"/><rect x="30" width=".9" height="12" fill="${c}"/>${weft(34, 12)}`)
  if (key === 'adire') return wrap(44, 44, `<g fill="none" stroke="${c}" stroke-opacity=".85"><circle cx="22" cy="22" r="13" stroke-width="1.6" stroke-dasharray="2 3"/><circle cx="22" cy="22" r="7" stroke-width="2.4"/><path d="M0 -9L9 0L0 9L-9 0ZM44 -9L53 0L44 9L35 0ZM0 35L9 44L0 53L-9 44ZM44 35L53 44L44 53L35 44Z" stroke-width="1.4"/></g><circle cx="22" cy="22" r="2.4" fill="${c}"/><circle cx="22" cy="2" r="9" fill="${b}" opacity=".55"/><circle cx="2" cy="22" r="7" fill="${b}" opacity=".55"/>`)
  if (key === 'ankara') return wrap(64, 64, `<g><circle cx="32" cy="32" r="27" fill="${b}"/><circle cx="32" cy="32" r="19" fill="${c}"/><circle cx="32" cy="32" r="12" fill="${a}"/><circle cx="32" cy="32" r="5" fill="${b}"/>${Array.from({ length: 12 }, (_, i) => `<path d="M32 6L35 15H29Z" fill="${c}" transform="rotate(${i * 30} 32 32)"/>`).join('')}<g fill="${b}"><path d="M0 0Q18 2 0 20ZM64 0Q46 2 64 20ZM0 64Q18 62 0 44ZM64 64Q46 62 64 44Z"/></g></g>`)
  if (key === 'lace') return wrap(26, 26, `<g fill="${b}">${[0, 72, 144, 216, 288].map((r) => `<ellipse cx="13" cy="7.5" rx="3.4" ry="5" transform="rotate(${r} 13 13)"/>`).join('')}</g><circle cx="13" cy="13" r="2.6" fill="${c}"/><g fill="#000" fill-opacity=".3"><circle cx="0" cy="0" r="3"/><circle cx="26" cy="0" r="3"/><circle cx="0" cy="26" r="3"/><circle cx="26" cy="26" r="3"/></g><path d="M0 13H4M22 13H26M13 22V26M13 0V1" stroke="${b}"/>`)
  if (key === 'brocade') return wrap(30, 40, `<g fill="${b}"><path d="M15 2C24 10 24 18 15 20C6 18 6 10 15 2ZM0 22C9 30 9 38 0 40C-9 38 -9 30 0 22ZM30 22C39 30 39 38 30 40C21 38 21 30 30 22Z"/></g><g fill="${c}" fill-opacity=".45"><circle cx="15" cy="12" r="2"/><circle cx="15" cy="31" r="1.4"/></g>`)
  return wrap(6, 6, `<path d="M-1 7L7 -1M-1 1L1 -1M5 7L7 5" stroke="${b}" stroke-width="1.6"/>`)
}

const mirror = (d) => d // paths below are already drawn symmetrically
const shapes = {
  agbada: {
    back: ['M158 486L150 598H196L200 514L204 598H250L242 486Z'],
    cloth: ['M176 128C150 142 110 156 74 176C52 250 36 372 32 470C66 490 100 494 128 486L124 540C170 554 230 554 276 540L272 486C300 494 334 490 368 470C364 372 348 250 326 176C290 156 250 142 224 128C216 150 184 150 176 128Z'],
    folds: ['M128 486C132 380 126 270 150 166', 'M272 486C268 380 274 270 250 166', 'M84 190C82 290 66 390 54 466', 'M316 190C318 290 334 390 346 466', 'M108 176C112 280 96 380 92 478', 'M292 176C288 280 304 380 308 478', 'M200 330V548'],
    trim: ['M176 129C176 200 184 256 200 292C216 256 224 200 224 129', 'M164 135C162 215 178 286 200 318C222 286 238 215 236 135', 'M150 142C146 230 170 316 200 346C230 316 254 230 250 142', 'M200 160a11 11 0 1 0 .1 0', 'M200 198a8 8 0 1 0 .1 0', 'M200 230a6 6 0 1 0 .1 0', 'M128 540C170 553 230 553 272 540'],
    top: ['M168 76C165 44 194 34 222 40C246 46 240 62 235 76C214 62 190 64 168 76Z'], topFolds: ['M190 66C198 50 212 46 232 52'],
  },
  senator: {
    back: ['M154 440C156 500 158 550 160 600H193L200 474L207 600H240C242 550 244 500 246 440Z'],
    cloth: ['M178 130C166 142 150 144 136 154C122 202 112 290 105 362L130 368C138 310 147 252 156 212C158 282 149 366 145 452C180 463 220 463 255 452C251 366 242 282 244 212C253 252 262 310 270 368L295 362C288 290 278 202 264 154C250 144 234 142 222 130C214 143 186 143 178 130Z'],
    folds: ['M156 212C158 190 154 170 150 162', 'M244 212C242 190 246 170 250 162', 'M175 452V600', 'M225 452V600', 'M150 380C160 400 160 430 152 450', 'M107 348L132 354', 'M293 348L268 354'],
    trim: ['M178 131C186 144 214 144 222 131', 'M200 143V286', 'M174 142V300L184 312', 'M168 146V296', 'M214 208H236', 'M200 164h.1M200 188h.1M200 212h.1M200 236h.1'],
  },
  iro: {
    back: [],
    cloth: ['M151 312C140 390 137 490 146 592C180 603 222 603 258 590C263 490 260 390 249 312Z', 'M178 130C160 142 138 146 120 160C102 192 86 232 76 278L132 294C138 264 145 242 153 226L148 320C180 331 220 331 252 320L247 226C255 242 262 264 268 294L324 278C314 232 298 192 280 160C262 146 240 142 222 130C214 158 186 158 178 130Z', 'M236 142L272 154C262 230 262 320 276 412C262 420 248 418 238 410C232 320 234 226 226 146Z'],
    folds: ['M153 336C200 420 232 500 240 596', 'M170 400C168 470 164 530 160 592', 'M153 226C150 200 140 180 128 168', 'M100 240C112 238 124 244 134 254', 'M300 240C292 238 284 244 270 256', 'M250 160C246 250 250 330 256 410'],
    trim: ['M178 131C186 160 214 160 222 131', 'M172 134C180 174 220 174 228 134', 'M79 270L133 286', 'M321 270L268 286', 'M148 582C182 593 222 593 256 580', 'M240 405C252 412 262 413 274 408'],
    top: ['M166 82C138 66 124 34 154 28C156 4 190 -2 208 16C226 -4 268 6 262 34C292 42 278 76 237 82C222 60 184 60 166 82Z'], topFolds: ['M172 70C160 52 156 40 160 30', 'M190 62C184 40 188 24 206 17', 'M212 63C216 42 232 24 258 22', 'M228 72C246 56 262 50 278 54'],
  },
  gown: {
    back: [], arms: true,
    cloth: ['M178 132C167 144 153 148 146 155C151 180 159 196 163 214C169 248 173 268 171 288C158 320 150 350 154 382C159 430 172 460 176 482C160 520 120 570 88 598C146 624 254 624 312 598C280 570 240 520 224 482C228 460 241 430 246 382C250 350 242 320 229 288C227 268 231 248 237 214C241 196 249 180 254 155C247 148 233 144 222 132C213 172 187 172 178 132Z', 'M150 151C118 140 96 168 106 196C112 214 140 222 160 200Z', 'M250 151C282 140 304 168 294 196C288 214 260 222 240 200Z'],
    folds: ['M176 482C200 492 210 490 224 482', 'M186 488C176 530 150 580 138 612', 'M200 490V618', 'M214 488C224 530 250 580 262 612', 'M171 288C190 298 210 298 229 288', 'M150 154C130 166 122 190 126 210', 'M250 154C270 166 278 190 274 210', 'M180 220C184 250 182 270 180 288', 'M220 220C216 250 218 270 220 288'],
    trim: ['M178 133C187 172 213 172 222 133', 'M171 288C190 298 210 298 229 288', 'M171 281C190 291 210 291 229 281', 'M108 196C120 210 142 212 159 199', 'M292 196C280 210 258 212 241 199', 'M96 592C150 616 250 616 304 592'],
    top: ['M170 74C158 40 182 26 202 30C230 26 244 52 232 72C214 56 190 58 170 74Z', 'M200 34C186 12 210 2 222 14C234 26 222 40 200 34Z'], topFolds: ['M180 62C190 46 212 42 228 54'],
  },
}

let n = 0
export function garment({ style = 'agbada', fabric, colour = 0, thread = 0, label, uid }) {
  const s = styles.find((x) => x.id === style) || styles[0], g = shapes[s.id]
  const f = s.fabrics.includes(fabric) ? fabric : s.fabrics[0], col = fabrics[f].colours[colour] || fabrics[f].colours[0]
  const t = threads[thread]?.[1] ?? col[3], id = uid || `g${++n}`
  const p = (list, attrs) => list.map((d) => `<path d="${mirror(d)}" ${attrs}/>`).join('')
  const cloth = (list) => list.map((d) => `<path d="${d}" fill="url(#${id}p)"/><path d="${d}" fill="url(#${id}s)" stroke="#120c22" stroke-opacity=".55" stroke-width="1.2"/>`).join('')
  const alt = label ? `role="img" aria-label="${s.name} in ${col[0]} ${fabrics[f].name}"` : 'aria-hidden="true"'
  return `<svg class="garment" viewBox="20 -6 360 654" ${alt}><defs>${pattern(`${id}p`, f, colour)}<linearGradient id="${id}s" x1="0" x2="1"><stop offset="0" stop-color="#0b0618" stop-opacity=".45"/><stop offset=".22" stop-color="#0b0618" stop-opacity=".05"/><stop offset=".42" stop-color="#fff" stop-opacity=".16"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#0b0618" stop-opacity=".22"/><stop offset="1" stop-color="#0b0618" stop-opacity=".48"/></linearGradient></defs>
<ellipse cx="200" cy="622" rx="150" ry="14" fill="#0b0618" opacity=".18"/>
<g fill="#3a2b3f"><rect x="188" y="104" width="24" height="38" rx="9"/><ellipse cx="200" cy="82" rx="29" ry="38"/>${g.arms ? '<path d="M122 190C112 250 104 300 100 352C99 366 110 368 113 354C120 304 130 252 142 204ZM278 190C288 250 296 300 300 352C301 366 290 368 287 354C280 304 270 252 258 204Z"/>' : ''}${s.id === 'agbada' || s.id === 'senator' ? '<path d="M150 598H194V612H142ZM206 598H250L258 612H206Z" fill="#171020"/>' : ''}${s.id === 'senator' ? '<ellipse cx="116" cy="378" rx="8" ry="13"/><ellipse cx="284" cy="378" rx="8" ry="13"/>' : ''}</g>
<g class="cloth">${cloth(g.back)}${g.back.length ? p(g.back, 'fill="#0b0618" fill-opacity=".22"') : ''}${cloth(g.cloth)}${cloth(g.top || [])}
${p(g.folds, 'fill="none" stroke="#0b0618" stroke-opacity=".38" stroke-width="3" stroke-linecap="round"')}<g transform="translate(3 0)">${p(g.folds, 'fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="1.5" stroke-linecap="round"')}</g>${p(g.topFolds || [], 'fill="none" stroke="#0b0618" stroke-opacity=".45" stroke-width="2.5"')}
<g fill="none" stroke="${t}" stroke-linecap="round">${p(g.trim, 'stroke-width="2.6"')}<g stroke-width="5" stroke-dasharray="1 7" opacity=".85">${p(g.trim.slice(0, 3), '')}</g></g></g></svg>`
}
