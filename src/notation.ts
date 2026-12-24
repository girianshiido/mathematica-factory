import { type V, type Q, str, samples } from './math';

// Numeric HTML is generated exclusively from reduced bigint pairs. Keep the
// plain-text representation for clipboard, serialization and nonvisual labels.
function entry([n, d]: Q) {
  const sign = n < 0n ? '−' : '';
  const mag = String(n < 0n ? -n : n);
  const number = d === 1n ? mag : '<span class="ratio"><span>' + mag + '</span><span>' + d + '</span></span>';
  return '<span class="coefficient">' + sign + number + '</span>';
}

export function arrayFrame(content: string, label?: string) {
  const paren =
    '<svg aria-hidden="true" viewBox="0 0 10 54" preserveAspectRatio="none"><path fill="currentColor" d="M10 0C3 5 0 15 0 27S3 49 10 54V52C5.4 47.6 3.2 39 3.2 27S5.4 6.4 10 2Z"/></svg>';
  return (
    '<span class="math-array"' +
    (label ? ' role="img" aria-label="' + label + '"' : '') +
    '>' +
    paren +
    '<span class="array-body">' +
    content +
    '</span>' +
    paren +
    '</span>'
  );
}
export function notation(v: V, expand = false) {
  if (v.k !== 'm' && v.k !== 'row') return str(v);
  const rows = v.k === 'm' ? 2 : 1;
  const cells = v.v.map(([n, d]) => String(n) + (d === 1n ? '' : '/' + d));
  const description =
    (rows === 2 ? 'Matrix. Row one, ' : 'Row vector, ') +
    cells.slice(0, 2).join(', ') +
    (rows === 2 ? '. Row two, ' + cells.slice(2).join(', ') : '');
  const content = arrayFrame(v.v.map(entry).join(''), description);
  if (!expand) return content;
  return (
    '<button class="view-array" data-a="magnify" title="Enlarge" aria-label="Enlarge ' +
    description +
    '">' +
    content +
    '</button>'
  );
}

// The vertical scale follows the output and always includes the origin.
export function plot(f?: V) {
  if (f?.k !== 'f') return '';
  const points = samples(f, 160);
  const low = Math.min(0, ...points),
    high = Math.max(0, ...points);
  if (!Number.isFinite(high - low) || high === low) return '';
  const y = (v: number) => 8 + (83 * (high - v)) / (high - low);
  const ticks = [0, 1, 2, 3, 4]
    .map((i) => '<path d="M' + (54 + 57 * i) + ' 8v83 M54 ' + (8 + 20.75 * i) + 'h228"/>')
    .join('');
  const curve = points.map((v, i) => (54 + (i * 228) / 160).toFixed(2) + ',' + y(v).toFixed(2)).join(' ');
  return (
    '<svg class="curve" role="img" aria-label="Function on minus one to one" viewBox="0 0 296 112">' +
    '<g stroke="#d3ddd7">' +
    ticks +
    '</g><path stroke="#76898b" d="M168 8v83M54 ' +
    y(0) +
    'h228"/>' +
    '<polyline points="' +
    curve +
    '" stroke="#108275" stroke-width="2.4" fill="none"/>' +
    '<circle cx="168" cy="' +
    y(points[80]) +
    '" r="3" fill="#db5c21"/>' +
    '<g fill="#364b4b" text-anchor="end"><text x="49" y="13">' +
    Number(high.toPrecision(3)) +
    '</text>' +
    '<text x="49" y="94">' +
    Number(low.toPrecision(3)) +
    '</text></g>' +
    '<g text-anchor="middle" fill="#364b4b"><text x="54" y="107">−1</text><text x="168" y="107">0</text><text x="282" y="107">1</text></g></svg>'
  );
}
