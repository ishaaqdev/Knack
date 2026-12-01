// Builds docs/Knack_IEEE_Paper.docx from the content in paper.cjs.
//
//   set NODE_PATH=<folder containing node_modules/docx>   (docx@9.5.1)
//   node docs/ieee-paper/render-figures.mjs
//   node docs/ieee-paper/build.cjs
//
// Layout follows the reference IEEE conference paper (A4, Times New Roman):
// text block 42.5-562.7 pt, columns 249 pt and 258.6 pt with a 12.6 pt gap,
// body 10 pt single-spaced and justified, a blank line between paragraphs,
// section headings in centred small capitals with roman numerals, 8 pt
// captions and references. Citations are written [@key] and numbered in order
// of first use; the build fails on a key with no entry or an entry never cited.
const fs = require('fs')
const path = require('path')
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell,
  AlignmentType, WidthType, BorderStyle, SectionType, Column, LevelFormat,
  VerticalAlign, Math: OMath, MathRun, MathFraction, MathSubScript, MathFunction,
  MathRoundBrackets, MathSquareBrackets,
} = require('docx')
const paper = require('./paper.cjs')

const here = __dirname
const OUT = path.join(here, '..', 'Knack_IEEE_Paper.docx')

/* ------------------------------------------------------------- geometry -- */
const PT = 20 // twips per point
const PAGE = { width: 11906, height: 16838 } // A4
const MARGIN = { top: 1240, bottom: 1440, left: 850, right: 652, header: 600, footer: 600 }
const COL1 = 4980, GAP = 252, COL2 = 5172 // 249 pt, 12.6 pt, 258.6 pt
const TEXT_W = COL1 + GAP + COL2 // 10404
const FONT = 'Times New Roman'
const BODY = 20, SMALL = 16, AUTHOR = 18 // half-points: 10, 8, 9 pt
const PARA_AFTER = 230 // one 11.5 pt line

/* ------------------------------------------------------------ citations -- */
const order = []
const errors = []
function cite(list) {
  const nums = list.split(';').map((s) => s.trim().replace(/^@/, '')).map((k) => {
    if (!paper.references[k]) { errors.push(`cited but not defined: ${k}`); return 0 }
    if (!order.includes(k)) order.push(k)
    return order.indexOf(k) + 1
  })
  const sorted = [...new Set(nums)].sort((a, b) => a - b)
  const parts = []
  for (let i = 0; i < sorted.length;) {
    let j = i
    while (j + 1 < sorted.length && sorted[j + 1] === sorted[j] + 1) j++
    if (j - i >= 2) parts.push(`[${sorted[i]}]–[${sorted[j]}]`)
    else for (let k = i; k <= j; k++) parts.push(`[${sorted[k]}]`)
    i = j + 1
  }
  return parts.join(', ')
}
const withCites = (s) => s.replace(/\[(@[\w-]+(?:\s*;\s*@[\w-]+)*)\]/g, (_, l) => cite(l))

/* ----------------------------------------------------------- inline text -- */
// **bold**, *italic*, _{sub}, ^{sup}; everything else is plain.
function runs(text, base = {}) {
  const out = []
  const src = withCites(text)
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*|_\{[^}]+\}|\^\{[^}]+\})/g
  let last = 0, m
  const push = (t, extra = {}) => { if (t) out.push(new TextRun({ text: t, font: FONT, size: BODY, ...base, ...extra })) }
  while ((m = re.exec(src))) {
    push(src.slice(last, m.index))
    const tok = m[0]
    if (tok.startsWith('**')) push(tok.slice(2, -2), { bold: true })
    else if (tok.startsWith('*')) push(tok.slice(1, -1), { italics: true })
    else if (tok.startsWith('_{')) push(tok.slice(2, -1), { subScript: true })
    else push(tok.slice(2, -1), { superScript: true })
    last = m.index + tok.length
  }
  push(src.slice(last))
  return out
}

/* -------------------------------------------------------------- blocks -- */
let afterHeading = true
const roman = (n) => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][n]

function heading(n, title) {
  afterHeading = true
  return new Paragraph({
    alignment: AlignmentType.CENTER, keepNext: true, keepLines: true,
    spacing: { before: 12 * PT, after: 5 * PT },
    children: [new TextRun({ text: n ? `${roman(n)}. ${title}` : title, font: FONT, size: BODY, smallCaps: true })],
  })
}
function subheading(text) {
  afterHeading = true
  return new Paragraph({
    keepNext: true, keepLines: true, spacing: { before: 0, after: 3 * PT },
    children: [new TextRun({ text, font: FONT, size: BODY })],
  })
}
function para(text, { tight = false, indent } = {}) {
  const first = indent ?? (afterHeading ? 10 * PT : 0)
  afterHeading = false
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    indent: { firstLine: first },
    spacing: { after: tight ? 3 * PT : PARA_AFTER },
    children: runs(text),
  })
}
function bullets(items) {
  afterHeading = false
  return items.map((t, i) => new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    numbering: { reference: 'bullets', level: 0 },
    spacing: { after: i === items.length - 1 ? PARA_AFTER : 0 },
    children: runs(t),
  }))
}
function figure(file, widthPt, caption) {
  afterHeading = false
  const png = fs.readFileSync(path.join(here, 'figures', file))
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20)
  const px = Math.round(widthPt * 96 / 72)
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 2 * PT, after: 3 * PT },
      children: [new ImageRun({ type: 'png', data: png, transformation: { width: px, height: Math.round(px * h / w) } })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER, spacing: { after: PARA_AFTER },
      children: runs(caption, { size: SMALL }),
    }),
  ]
}

const NONE = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }
const LINE = { style: BorderStyle.SINGLE, size: 4, color: '000000' }
const noBorders = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE }

// Equation: a borderless two-cell table (equation centred, number right), so it
// sits correctly in either column whatever its width.
let eqNo = 0
const mr = (t) => new MathRun(t)
const sub = (b, s) => new MathSubScript({ children: [mr(b)], subScript: [mr(s)] })
const frac = (n, d) => new MathFraction({ numerator: n, denominator: d })
const fn = (name, args) => new MathFunction({ name: [mr(name)], children: [new MathRoundBrackets({ children: args })] })
const M = { mr, sub, frac, fn, MathRoundBrackets, MathSquareBrackets, MathSubScript }
function equation(build) {
  afterHeading = false
  eqNo++
  const cell = (children, align, pct) => new TableCell({
    borders: { top: NONE, bottom: NONE, left: NONE, right: NONE },
    width: { size: pct, type: WidthType.PERCENTAGE }, verticalAlign: VerticalAlign.CENTER,
    margins: { top: 0, bottom: 0, left: 0, right: 0 },
    children: [new Paragraph({ alignment: align, spacing: { before: 2 * PT, after: 2 * PT }, children })],
  })
  return [
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE }, borders: noBorders,
      rows: [new TableRow({ children: [
        cell([new OMath({ children: build(M) })], AlignmentType.CENTER, 90),
        cell([new TextRun({ text: `(${eqNo})`, font: FONT, size: BODY })], AlignmentType.RIGHT, 10),
      ] })],
    }),
  ]
}

let tabNo = 0
function table(title, head, rows, { widths, align = [] } = {}) {
  afterHeading = false
  tabNo++
  const txt = (t, opts = {}) => new Paragraph({
    alignment: opts.align ?? AlignmentType.LEFT, spacing: { before: 10, after: 10 },
    children: runs(String(t), { size: SMALL, ...(opts.bold ? { bold: true } : {}) }),
  })
  const mk = (cells, isHead) => new TableRow({
    tableHeader: isHead, cantSplit: true,
    children: cells.map((c, i) => new TableCell({
      width: { size: widths[i], type: WidthType.PERCENTAGE },
      verticalAlign: VerticalAlign.CENTER,
      margins: { top: 15, bottom: 15, left: 70, right: 70 },
      children: [txt(c, { bold: isHead, align: isHead ? AlignmentType.CENTER : (align[i] ?? AlignmentType.LEFT) })],
    })),
  })
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 2 * PT, after: 0 },
      children: [new TextRun({ text: `TABLE ${roman(tabNo)}`, font: FONT, size: SMALL })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { after: 3 * PT },
      children: [new TextRun({ text: title, font: FONT, size: SMALL, smallCaps: true })] }),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: { top: LINE, bottom: LINE, left: LINE, right: LINE, insideHorizontal: LINE, insideVertical: LINE },
      rows: [mk(head, true), ...rows.map((r) => mk(r, false))],
    }),
    new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: '', size: 14 })] }),
  ]
}

/* ------------------------------------------------------------- content -- */
const ctx = { heading, subheading, para, bullets, figure, equation, table, AlignmentType }
const body = paper.body(ctx)

const refs = order.map((k, i) => new Paragraph({
  alignment: AlignmentType.JUSTIFIED, spacing: { after: 3 * PT },
  children: runs(`[${i + 1}] ${paper.references[k]}`, { size: SMALL }),
}))
for (const k of Object.keys(paper.references)) if (!order.includes(k)) errors.push(`defined but never cited: ${k}`)
if (errors.length) { console.error(errors.join('\n')); process.exit(1) }

/* --------------------------------------------------------- title block -- */
const title = new Paragraph({
  alignment: AlignmentType.CENTER, spacing: { before: 0, after: 30 * PT },
  children: [new TextRun({ text: paper.title, font: FONT, size: 48 })],
})
function authorCell(a) {
  const line = (t, extra = {}) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 0 },
    children: [new TextRun({ text: t, font: FONT, size: AUTHOR, ...extra })] })
  return new TableCell({
    borders: { top: NONE, bottom: NONE, left: NONE, right: NONE },
    width: { size: Math.round(TEXT_W / 3), type: WidthType.DXA },
    margins: { top: 0, bottom: 0, left: 40, right: 40 },
    children: a ? [
      line(a.name),
      ...a.affiliation.map((t, i) => line(t, i === a.affiliation.length - 2 ? { italics: true } : {})),
      ...(a.email ? [line(a.email)] : []),
    ] : [line('')],
  })
}
const authorRows = []
for (let i = 0; i < paper.authors.length; i += 3) {
  const row = [0, 1, 2].map((j) => paper.authors[i + j] ?? null)
  authorRows.push(new TableRow({ children: row.map(authorCell) }))
  if (i + 3 < paper.authors.length) authorRows.push(new TableRow({ height: { value: 22 * PT, rule: 'exact' }, children: [0, 1, 2].map(() => authorCell(null)) }))
}
const authors = new Table({
  width: { size: TEXT_W, type: WidthType.DXA }, columnWidths: [3468, 3468, 3468],
  borders: noBorders, rows: authorRows,
})
const gapAfterAuthors = new Paragraph({ spacing: { before: 0, after: 0, line: 32 * PT, lineRule: 'exact' }, children: [new TextRun({ text: '', size: 2 })] })

const abstract = new Paragraph({
  alignment: AlignmentType.JUSTIFIED, indent: { firstLine: 288 }, spacing: { after: 6 * PT },
  children: [new TextRun({ text: 'Abstract', font: FONT, size: BODY, bold: true, italics: true }),
    new TextRun({ text: '—', font: FONT, size: BODY, bold: true, italics: true }),
    ...runs(paper.abstract, { bold: true })],
})
const keywords = new Paragraph({
  alignment: AlignmentType.JUSTIFIED, indent: { firstLine: 288 }, spacing: { after: 4 * PT },
  children: [new TextRun({ text: 'Keywords—', font: FONT, size: BODY, bold: true, italics: true }),
    ...runs(paper.keywords, { bold: true, italics: true })],
})

/* ------------------------------------------------------------ document -- */
const page = { size: PAGE, margin: MARGIN }
const doc = new Document({
  creator: 'D Karthik Raj, Kiranraj, Mohammed Ishaaq, Ullas M, Chaitra Naveen',
  title: paper.title,
  description: 'Knack research paper (IEEE conference format)',
  styles: { default: { document: { run: { font: FONT, size: BODY }, paragraph: { spacing: { line: 240, before: 0, after: 0 } } } } },
  numbering: { config: [{ reference: 'bullets', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT,
    style: { paragraph: { indent: { left: 780, hanging: 360 } }, run: { font: FONT } } }] }] },
  sections: [
    { properties: { page }, children: [title, authors, gapAfterAuthors] },
    {
      properties: {
        type: SectionType.CONTINUOUS, page,
        column: { count: 2, space: GAP, equalWidth: false, children: [new Column({ width: COL1, space: GAP }), new Column({ width: COL2 })] },
      },
      children: [abstract, keywords, ...body, heading(0, 'References'), ...refs],
    },
    // A continuous break after the references makes Word balance the columns
    // of the last page, as in the reference paper.
    { properties: { type: SectionType.CONTINUOUS, page }, children: [new Paragraph({ children: [new TextRun({ text: '', size: 2 })] })] },
  ],
})

// Function names and text subscripts in equations are set upright (m:sty p).
const UPRIGHT = ['max', 'min', 'conf', 'comm']
async function upright(buf) {
  const JSZip = require('jszip')
  const zip = await JSZip.loadAsync(buf)
  let xml = await zip.file('word/document.xml').async('string')
  for (const w of UPRIGHT) xml = xml.split(`<m:r><m:t>${w}</m:t></m:r>`).join(`<m:r><m:rPr><m:sty m:val="p"/></m:rPr><m:t>${w}</m:t></m:r>`)
  zip.file('word/document.xml', xml)
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' })
}

Packer.toBuffer(doc).then(upright).then((buf) => {
  fs.writeFileSync(OUT, buf)
  console.log(`docx: ${OUT}\n${order.length} references, ${tabNo} tables, ${eqNo} equations`)
})
