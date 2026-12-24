import { type V, type Q, str } from './math';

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
