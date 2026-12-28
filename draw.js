'use strict';
// Drawings of the packaging, 200 x 200. seal: where the closing tape goes [x, y, width].
const Draw = (() => {
  const ART = {
    paper: { seal: [48, 42, 104], svg: '<path class="kraft" d="M46 40H154V184H46Z"/><path class="fold" d="M46 60H154M62 60V184M138 60V184"/>' },
    envelope: { seal: [72, 48, 56], svg: '<path class="kraft" d="M22 50H178V160H22Z"/><path class="fold" d="M22 50L100 112L178 50"/>' },
    fold: { seal: [72, 40, 56], svg: '<path class="kraft" d="M22 42H178V152H22Z"/><path class="fold" d="M22 42L100 98L178 42"/><path class="white" d="M66 104H134V178H66Z"/><path class="fold" d="M66 126H134M66 156H134M84 126V156M116 126V156"/>' },
    box: { seal: [60, 78, 80], svg: '<path class="kraft" d="M24 80H176V174H24Z"/><path class="kraft light" d="M24 80L48 44H152L176 80Z"/><path class="fold" d="M100 44V80"/>' },
    rigid: { seal: [56, 44, 88], fill: [54, 62, 92, 116], svg: '<path class="clear" d="M50 60H150L144 180H56Z"/><rect class="lid" x="44" y="36" width="112" height="26" rx="3"/>' },
    plastic: { seal: [44, 40, 112], svg: '<path class="clear" d="M40 38H160V180H40Z"/><path class="fold" d="M40 56H160M40 62H160"/><path class="glint" d="M58 80V150M70 80V110"/>' },
    can: { seal: [70, 36, 60], fill: [66, 66, 68, 104], svg: '<path class="metal" d="M42 46V172C42 188 158 188 158 172V46Z"/><ellipse class="metal light" cx="100" cy="46" rx="58" ry="15"/><path class="fold" d="M42 92C8 40 60 14 100 14S192 40 158 92"/>' },
    nylon: { seal: [44, 34, 112], svg: '<path class="clear" d="M52 34H148L160 60V160L148 184H52L40 160V60Z"/><path class="fold heavy" d="M52 40H148M52 178H148"/><path class="glint" d="M60 84L76 104L62 128M136 92L122 112L138 142"/>' },
    jar: { seal: [62, 34, 76], fill: [56, 74, 88, 104], svg: '<path class="clear" d="M64 56C64 68 50 68 50 82V176Q50 184 58 184H142Q150 184 150 176V82C150 68 136 68 136 56Z"/><rect class="metal" x="60" y="30" width="80" height="26" rx="3"/><path class="glint" d="M62 92V160"/>' },
    sharps: { seal: [58, 38, 84], svg: '<path class="sharp" d="M56 60H144L138 184H62Z"/><path class="lid" d="M50 38H150V60H50Z"/><path class="fold" d="M84 38V28H116V38"/><path class="needle" d="M100 86V146M92 86H108M94 100H106V126H94Z"/>' },
    faraday: { seal: [44, 40, 112], svg: '<path class="dark" d="M40 38H160V182H40Z"/><path class="wave" d="M40 62H160"/><path class="wave" d="M100 134V122M84 112A22 22 0 0 1 116 112M72 100A40 40 0 0 1 128 100M66 146L134 90"/>' },
  };
  const small = (pack) => `<svg viewBox="0 0 200 200" aria-hidden="true">${ART[pack].svg}</svg>`;
  // A closed package: with proper tape, tape without initials, or staples. level: share that is filled (only for containers with a lid).
  function closed(pack, { seal, by, date, level = null, bio = false }) {
    const a = ART[pack], [x, y, w] = a.seal, h = 24;
    let s = a.svg;
    if (level !== null && a.fill) { const [fx, fy, fw, fh] = a.fill, top = fy + fh * (1 - level); s += `<rect class="window" x="${fx}" y="${fy}" width="${fw}" height="${fh}"/><rect class="debris" x="${fx}" y="${top}" width="${fw}" height="${fh * level}"/>`; }
    if (seal === 'staple') s += [0.15, 0.5, 0.85].map((k) => `<path class="staple" d="M${x + w * k - 8} ${y + 14}V${y + 8}H${x + w * k + 8}V${y + 14}"/>`).join('');
    else s += `<rect class="tape" x="${x - 8}" y="${y - h / 2}" width="${w + 16}" height="${h}"/>${seal === 'good' ? `<text class="ink" x="${x + w / 2}" y="${y + 4}">${by} ${date.slice(0, 5)}</text>` : ''}`;
    if (bio) s += '<g transform="translate(152 148)"><path class="hazard" d="M0 -24L24 18H-24Z"/><text class="hazardText" y="13">BIO</text></g>';
    return `<svg viewBox="0 0 200 200" aria-hidden="true">${s}</svg>`;
  }
  return { ART, small, closed };
})();
if (typeof module !== 'undefined') globalThis.Draw = Draw;
