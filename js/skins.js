// スキン（イベントのガチャでゲット。歴史イベント＝偉人、冬イベント＝お正月・冬）
// スキンをつけると、キャラの絵そのものが偉人のイラストにかわる。どれもオリジナルの絵。
// Skins.render(id) で、キャラと同じ大きさ（200×200）の SVG を返す。
(function () {
  const INK = '#3a2a5e';
  const SK = `stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"`;
  const SK2 = `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"`;
  const SKIN = '#ffe1c8';
  const BLACK = '#2e2436';

  // ---- 共通のパーツ ----
  const cloth = (fill, wide) => `<path d="M${wide ? 14 : 26} 204 C${wide ? 18 : 30} 168 ${wide ? 56 : 62} 154 100 154 C${wide ? 144 : 138} 154 ${wide ? 182 : 170} 168 ${wide ? 186 : 174} 204Z" fill="${fill}" ${SK}/>`;
  const head = (skin) => `<circle cx="46" cy="116" r="11" fill="${skin || SKIN}" ${SK}/><circle cx="154" cy="116" r="11" fill="${skin || SKIN}" ${SK}/><circle cx="100" cy="110" r="54" fill="${skin || SKIN}" ${SK}/>`;
  const cheeks = '<ellipse cx="70" cy="128" rx="9" ry="5.5" fill="#ff7fa0" opacity=".4"/><ellipse cx="130" cy="128" rx="9" ry="5.5" fill="#ff7fa0" opacity=".4"/>';
  const EYES = {
    dot: `<circle cx="80" cy="112" r="6.5" fill="${INK}"/><circle cx="120" cy="112" r="6.5" fill="${INK}"/><circle cx="82" cy="110" r="2.2" fill="#fff"/><circle cx="122" cy="110" r="2.2" fill="#fff"/><circle cx="78" cy="115" r="1.1" fill="#fff"/><circle cx="118" cy="115" r="1.1" fill="#fff"/>`,
    lady: `<circle cx="80" cy="112" r="6.5" fill="${INK}"/><circle cx="120" cy="112" r="6.5" fill="${INK}"/><circle cx="82" cy="110" r="2.2" fill="#fff"/><circle cx="122" cy="110" r="2.2" fill="#fff"/><path d="M73 108 L68 104 M127 108 L132 104" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`,
    up: `<circle cx="80" cy="110" r="6.5" fill="${INK}"/><circle cx="120" cy="110" r="6.5" fill="${INK}"/><circle cx="81" cy="107" r="2.4" fill="#fff"/><circle cx="121" cy="107" r="2.4" fill="#fff"/><circle cx="78" cy="113" r="1.1" fill="#fff"/><circle cx="118" cy="113" r="1.1" fill="#fff"/>`,
    smile: `<path d="M72 114 Q80 105 88 114 M112 114 Q120 105 128 114" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`,
    sharp: `<ellipse cx="80" cy="113" rx="7" ry="5" fill="${INK}" transform="rotate(10 80 113)"/><ellipse cx="120" cy="113" rx="7" ry="5" fill="${INK}" transform="rotate(-10 120 113)"/><circle cx="82" cy="111" r="1.8" fill="#fff"/><circle cx="122" cy="111" r="1.8" fill="#fff"/>`,
  };
  const BROWS = {
    soft: `<path d="M70 98 Q80 93 90 98 M110 98 Q120 93 130 98" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`,
    stern: `<path d="M68 94 L91 101 M132 94 L109 101" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
    gray: `<path d="M68 96 Q80 90 92 97 M108 97 Q120 90 132 96" fill="none" stroke="#8f8fa0" stroke-width="6" stroke-linecap="round"/>`,
  };
  const MOUTH = {
    smile: `<path d="M88 136 Q100 147 112 136" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
    line: `<path d="M90 140 L110 140" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
    open: `<path d="M86 134 L114 134 Q112 152 100 152 Q88 152 86 134Z" fill="#8a2346" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
  };
  const nose = `<path d="M97 124 Q100 128 103 124" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" opacity=".6"/>`;
  const face = (o) => (o.cheeks === false ? '' : cheeks) + BROWS[o.brows || 'soft'] + EYES[o.eyes || 'dot'] + nose + MOUTH[o.mouth || 'smile'];
  // ちょんまげ（そった頭のてっぺん＋よこの髪＋まげ）
  const chonmage = (hair) => `<path d="M48 120 C40 90 50 70 68 62 C64 80 62 98 64 118Z" fill="${hair}" ${SK}/><path d="M152 120 C160 90 150 70 132 62 C136 80 138 98 136 118Z" fill="${hair}" ${SK}/><ellipse cx="100" cy="68" rx="32" ry="12" fill="#6a8fb5" opacity=".18"/><path d="M93 60 L93 38 Q100 30 107 38 L107 60Z" fill="${hair}" ${SK}/><path d="M91 50 L109 50" stroke="#fff" stroke-width="3" opacity=".6"/>`;
  // スーパーレアのうしろの光
  const glow = '<circle cx="100" cy="100" r="100" fill="url(#skglow)"/><g fill="#fff6c9" opacity=".9"><path d="M30 40 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z"/><path d="M168 54 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z"/><path d="M160 150 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z"/></g>';
  const glowDef = '<defs><radialGradient id="skglow"><stop offset="0" stop-color="#fff3b0"/><stop offset=".7" stop-color="#ffd65c"/><stop offset="1" stop-color="#f5b82e"/></radialGradient></defs>';
  // 平安時代の長いかみ（うしろ）と前がみ
  const heianBack = `<path d="M28 204 C16 122 34 50 100 46 C166 50 184 122 172 204Z" fill="${BLACK}" ${SK}/>`;
  const heianFront = `<path d="M46 110 C44 64 70 48 100 48 C130 48 156 64 154 110 C146 84 122 70 100 66 C78 70 54 84 46 110Z" fill="${BLACK}" ${SK}/>`;

  // ---- 作りこみ用のパーツ ----
  // かみや ぼうしの つや
  const shine = (d) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/>`;
  // 着物のえり（外がわの色と、内がわの白）
  const eri = (outer, inner) => `<path d="M70 157 L100 198 L130 157 L121 155 L100 184 L79 155Z" fill="${outer}" ${SK2}/><path d="M79 155 L100 184 L121 155 L113 154 L100 172 L87 154Z" fill="${inner || '#fff'}" ${SK2}/>`;
  // そでの しわ
  const folds = `<path d="M46 188 Q54 180 58 194 M154 188 Q146 180 142 194" fill="none" stroke="${INK}" stroke-width="2" opacity=".3" stroke-linecap="round"/>`;
  // 光のすじ（うしろ）
  const rays = (color, op) => {
    let d = '';
    for (let i = 0; i < 12; i++) {
      const a1 = (i * 30 - 6) * Math.PI / 180;
      const a2 = (i * 30 + 6) * Math.PI / 180;
      d += `M100 110 L${(100 + 150 * Math.cos(a1)).toFixed(1)} ${(110 + 150 * Math.sin(a1)).toFixed(1)} L${(100 + 150 * Math.cos(a2)).toFixed(1)} ${(110 + 150 * Math.sin(a2)).toFixed(1)}Z `;
    }
    return `<path d="${d}" fill="${color}" opacity="${op}"/>`;
  };
  // 家紋
  const MON = {
    // 葵（とくがわ）
    aoi: (fill) => `<circle r="12" fill="#fff" ${SK2}/><g fill="${fill}"><path d="M0 0 C-6 -4 -6 -11 0 -12 C6 -11 6 -4 0 0Z"/><path d="M0 0 C-4 6 -11 6 -11 1 C-10 -4 -4 -4 0 0Z"/><path d="M0 0 C4 6 11 6 11 1 C10 -4 4 -4 0 0Z"/></g>`,
    // 木瓜（おだ）
    mokko: (fill) => `<g fill="${fill}" stroke="${INK}" stroke-width="1.8"><circle cx="0" cy="-6" r="6"/><circle cx="6" cy="0" r="6"/><circle cx="0" cy="6" r="6"/><circle cx="-6" cy="0" r="6"/></g><circle r="4" fill="${INK}"/><circle r="1.6" fill="${fill}"/>`,
    // 笹竜胆（みなもと）
    rindo: (fill) => `<g fill="${fill}" stroke="${INK}" stroke-width="1.5"><ellipse cx="0" cy="-7" rx="3" ry="6"/><ellipse cx="0" cy="-7" rx="3" ry="6" transform="rotate(-38)"/><ellipse cx="0" cy="-7" rx="3" ry="6" transform="rotate(38)"/><path d="M0 1 Q-11 2 -13 9 Q-4 9 0 1Z"/><path d="M0 1 Q11 2 13 9 Q4 9 0 1Z"/></g>`,
  };
  // 桔梗（さかもと）
  MON.kikyo = (fill) => `<g fill="${fill}" stroke="${INK}" stroke-width="1.5">` + [0, 72, 144, 216, 288].map((a) => `<path d="M0 0 C-6 -4 -6 -10 0 -14 C6 -10 6 -4 0 0Z" transform="rotate(${a})"/>`).join('') + `</g><circle r="2.6" fill="${INK}"/>`;
  const mon = (kind, x, y, sc, fill) => `<g transform="translate(${x} ${y}) scale(${sc})">${MON[kind](fill)}</g>`;
  // ほのお
  const flame = (x, y, h, outer, inner) => {
    const f = (hh, w) => `M${x} ${y} C${x - w} ${y - 4} ${x - w * 0.8} ${y - hh * 0.55} ${x} ${y - hh} C${x + w * 0.15} ${y - hh * 0.6} ${x + w} ${y - hh * 0.45} ${x + w * 0.6} ${y - hh * 0.2} C${x + w * 0.9} ${y - 4} ${x + w * 0.4} ${y} ${x} ${y}Z`;
    return `<path d="${f(h, h * 0.28)}" fill="${outer}"/><path d="${f(h * 0.55, h * 0.16)}" fill="${inner}"/>`;
  };
  // ひょうたん
  const gourd = (x, y, sc) => `<g transform="translate(${x} ${y}) scale(${sc})" stroke="#b7811c" stroke-width="2"><circle cx="0" cy="0" r="8" fill="#f2c14e"/><circle cx="0" cy="-11" r="5.5" fill="#f2c14e"/><path d="M-3 -10 Q0 -7 3 -10" fill="none" stroke="#e0503f" stroke-width="2.5"/><path d="M0 -16 L0 -20" stroke="#9a6334" stroke-width="3" stroke-linecap="round"/></g>`;
  // 小さなキラキラ
  const twinkle = (x, y, r, fill) => `<path d="M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3}Z" fill="${fill}"/>`;

  // ---- 冬・お正月スキン用のパーツ ----
  // 雪のつぶ [x, y, r]
  const snow = (pts) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#b9d3ee" stroke-width="1.5"/>`).join('');
  // 雪の結晶
  const flake = (x, y, r, color) => {
    let d = '';
    for (let i = 0; i < 3; i++) {
      const a = (i * 60) * Math.PI / 180;
      const dx = (r * Math.cos(a)).toFixed(1), dy = (r * Math.sin(a)).toFixed(1);
      d += `M${x - dx} ${y - dy} L${x + +dx} ${y + +dy} `;
    }
    for (let i = 0; i < 6; i++) {
      const a = (i * 60) * Math.PI / 180;
      const bx = x + r * 0.6 * Math.cos(a), by = y + r * 0.6 * Math.sin(a);
      const l = r * 0.32;
      const a1 = a + 0.7, a2 = a - 0.7;
      d += `M${bx.toFixed(1)} ${by.toFixed(1)} L${(bx + l * Math.cos(a1)).toFixed(1)} ${(by + l * Math.sin(a1)).toFixed(1)} M${bx.toFixed(1)} ${by.toFixed(1)} L${(bx + l * Math.cos(a2)).toFixed(1)} ${(by + l * Math.sin(a2)).toFixed(1)} `;
    }
    return `<path d="${d}" fill="none" stroke="${color || '#fff'}" stroke-width="2.5" stroke-linecap="round"/>`;
  };
  // 雪をかぶったもみの木
  const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="4" width="8" height="12" fill="#9a6334" stroke="#7a4b2a" stroke-width="1.5"/>` +
    `<path d="M0 -44 L16 -18 L8 -18 L24 6 L-24 6 L-8 -18 L-16 -18Z" fill="#3f9d6b" stroke="#2e7a52" stroke-width="2" stroke-linejoin="round"/>` +
    `<path d="M-7 -33 L0 -44 L7 -33 Q0 -29 -7 -33Z M-14 -18 L-8 -18 L-4 -14 L4 -16 L8 -18 L14 -18 L10 -13 Q0 -9 -10 -13Z M-24 6 L-17 -4 Q0 2 17 -4 L24 6Z" fill="#fff"/></g>`;
  // 梅の花
  const ume = (x, y, r) => {
    let g = '';
    for (let i = 0; i < 5; i++) {
      const a = (i * 72 - 90) * Math.PI / 180;
      g += `<circle cx="${(x + r * 0.62 * Math.cos(a)).toFixed(1)}" cy="${(y + r * 0.62 * Math.sin(a)).toFixed(1)}" r="${(r * 0.5).toFixed(1)}"/>`;
    }
    return `<g fill="#ff9ec4" stroke="#e86a9a" stroke-width="1.5">${g}</g><circle cx="${x}" cy="${y}" r="${(r * 0.28).toFixed(1)}" fill="#ffd23f"/>`;
  };
  // 扇（金の扇に 赤い日の丸）
  const sensu = (x, y, s, rot) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    `<path d="M0 0 L-30 -30 A42 42 0 0 1 30 -30Z" fill="#ffd65c" stroke="#c9962a" stroke-width="2" stroke-linejoin="round"/>` +
    `<path d="M0 0 L-20 -37 M0 0 L-8 -41 M0 0 L8 -41 M0 0 L20 -37" stroke="#c9962a" stroke-width="1.5" opacity=".7"/>` +
    `<circle cx="0" cy="-28" r="8" fill="#e0503f"/><circle cx="0" cy="0" r="3" fill="#c9962a"/></g>`;
  // 小判
  const koban = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse rx="10" ry="14" fill="#ffd23f" stroke="#b7811c" stroke-width="2"/><path d="M-5 -6 H5 M-5 0 H5 M-5 6 H5" stroke="#b7811c" stroke-width="1.5"/><path d="M-6 -9 Q-7 -2 -6 4" fill="none" stroke="#fff" stroke-width="2" opacity=".7" stroke-linecap="round"/></g>`;
  // 青海波（なみの もよう）
  const seigaiha = (y0, color) => {
    let g = '';
    for (let row = 0; row < 3; row++) {
      for (let i = -1; i < 11; i++) {
        const cx = i * 22 + (row % 2 ? 11 : 0);
        const cy = y0 + row * 12;
        g += `<path d="M${cx - 14} ${cy} A14 14 0 0 1 ${cx + 14} ${cy}" fill="${color}" stroke="#fff" stroke-width="2"/><path d="M${cx - 8} ${cy} A8 8 0 0 1 ${cx + 8} ${cy}" fill="none" stroke="#fff" stroke-width="2"/>`;
      }
    }
    return g + `<rect x="0" y="${y0 + 34}" width="200" height="${200 - y0}" fill="${color}"/>`;
  };
  // 唐草もよう（獅子舞の布）
  const karakusa = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-14 6 C-14 -8 4 -12 8 -2 C11 6 2 10 -2 5 C-5 1 0 -3 3 0 M8 -2 C14 -10 22 -8 22 -2" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>`;
  // もこもこ（ふちどりのある 雲の形。円をならべて、中の線を消す）
  const fluffy = (pts, fill) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${SK}/>`).join('') +
    pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r - 2}" fill="${fill}"/>`).join('');
  // 太い線にふちどり（つの・えだ など）
  const stroke2 = (d, color, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // 左右を入れかえる
  const mirror = (svg) => `<g transform="translate(200 0) scale(-1 1)">${svg}</g>`;

  // ---- うしろの けしき（キャラの円の中に見える） ----
  const SCENE = {
    // ---- 限定 ----
    // 朝日の海と 帆船・かもめ
    g_ryoma: () => rays('#fff', 0.4) + `<g opacity=".9">${seigaiha(126, '#4d9dff')}</g>` +
      `<g transform="translate(24 100)" ${SK2}><path d="M-18 8 H18 L12 20 H-12Z" fill="#7a4b2a"/><path d="M0 8 V-26" fill="none"/><path d="M3 -24 L17 4 H3Z" fill="#fff"/><path d="M-3 -18 L-14 4 H-3Z" fill="#fff"/><path d="M0 -26 l9 -3 -9 -4Z" fill="#e0503f"/></g>` +
      `<path d="M150 40 q7 -7 13 0 q6 -7 13 0 M166 66 q5 -5 10 0 q5 -5 10 0" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`,
    // ---- 冬・お正月 ----
    // 雪の野原と 結晶
    yuki: () => flake(30, 40, 13) + flake(172, 34, 10) + flake(22, 108, 8) + flake(182, 100, 12) + snow([[52, 22, 3], [150, 60, 3.5], [16, 72, 2.5], [188, 140, 3], [12, 140, 3]]) +
      `<path d="M0 166 Q50 148 100 158 Q150 148 200 164 V200 H0Z" fill="#fff" stroke="#b9d3ee" stroke-width="2.5"/>`,
    // 夜空の 月と 星・家のやね
    santa: () => `<path d="M0 0 H200 V200 H0Z" fill="#2b3a7a" opacity=".16"/><path d="M38 24 A18 18 0 1 0 56 54 A14 14 0 1 1 38 24Z" fill="#ffd65c" stroke="#e8a90c" stroke-width="2"/>` +
      twinkle(170, 30, 6, '#ffd65c') + twinkle(184, 62, 4, '#ffd65c') + twinkle(150, 18, 3.5, '#fff') + twinkle(20, 84, 4, '#fff') +
      snow([[70, 16, 2.5], [130, 14, 3], [12, 120, 3], [190, 110, 3]]) +
      `<path d="M-4 168 L22 146 L48 168 V200 H-4Z" fill="#c0504a" stroke="${INK}" stroke-width="2"/><path d="M-4 168 L22 146 L48 168 L42 172 L22 154 L2 172Z" fill="#fff" stroke="${INK}" stroke-width="2"/><rect x="10" y="176" width="12" height="12" fill="#ffd65c" stroke="${INK}" stroke-width="2"/>`,
    // 雪のもみの木
    tonakai: () => snow([[30, 26, 3], [170, 22, 3], [100, 14, 2.5], [60, 50, 2.5], [142, 46, 2.5], [14, 80, 3], [188, 76, 3]]) +
      tree(40, 112, 0.75) + tree(162, 106, 0.75) + tree(22, 156, 1.15) + tree(180, 158, 1.15) +
      `<path d="M0 176 Q50 166 100 172 Q150 166 200 176 V200 H0Z" fill="#fff" stroke="#d6e4f0" stroke-width="2"/>`,
    // オーロラと 氷
    pengin: () => `<path d="M-10 46 Q40 18 90 42 T200 30" fill="none" stroke="#7de0b8" stroke-width="16" opacity=".5" stroke-linecap="round"/><path d="M-10 66 Q50 40 110 62 T210 54" fill="none" stroke="#b49cff" stroke-width="12" opacity=".4" stroke-linecap="round"/>` +
      twinkle(30, 22, 4, '#fff') + twinkle(176, 74, 4, '#fff') + snow([[150, 100, 3], [20, 96, 3], [184, 120, 2.5]]) +
      `<path d="M0 166 q12 -6 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 V200 H0Z" fill="#9fd0f5"/>` +
      `<path d="M-4 150 L26 142 L46 156 L40 200 L-4 200Z M204 146 L176 140 L156 154 L162 200 L204 200Z" fill="#fff" stroke="#a9cdee" stroke-width="2.5" stroke-linejoin="round"/><path d="M8 156 L26 150 M180 150 L192 154" stroke="#cfe6fb" stroke-width="3" stroke-linecap="round"/>`,
    // 雪の見えるまど
    kotaneko: () => `<rect x="12" y="18" width="58" height="52" rx="4" fill="#cfe6fb" stroke="#b58a5a" stroke-width="5"/><path d="M41 18 V70 M12 44 H70" stroke="#b58a5a" stroke-width="3.5"/>` +
      snow([[24, 30, 2.5], [56, 28, 2.5], [30, 58, 2.5], [60, 56, 2.5], [48, 38, 2]]) +
      `<path d="M140 28 h12 l-12 12 h12 M162 14 h9 l-9 9 h9" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>`,
    // 紅白まく
    shishi: () => {
      let g = '';
      for (let i = 0; i < 10; i++) g += `<rect x="${i * 20}" y="0" width="20" height="36" fill="${i % 2 ? '#fff' : '#e0503f'}"/>`;
      return g + `<path d="M0 36 Q25 44 50 36 Q75 44 100 36 Q125 44 150 36 Q175 44 200 36" fill="none" stroke="#c9962a" stroke-width="4"/>` +
        twinkle(20, 70, 6, '#ffc93c') + twinkle(182, 76, 5, '#ffc93c') + twinkle(176, 120, 3.5, '#fff');
    },
    // 金の扇
    kagami: () => sensu(30, 74, 0.9, -24) + sensu(170, 74, 0.9, 24) + twinkle(100, 22, 6, '#ffc93c') + twinkle(20, 120, 4, '#ffc93c') + twinkle(180, 122, 4, '#ffc93c'),
    // 梅の花
    hagoita: () => `<path d="M200 10 Q176 26 160 24 M178 18 Q180 40 190 52 M10 196 Q24 172 22 150 M18 168 Q36 176 46 186" fill="none" stroke="#7a4b2a" stroke-width="3.5" stroke-linecap="round"/>` +
      ume(162, 24, 10) + ume(190, 52, 9) + ume(22, 150, 10) + ume(46, 186, 9) + ume(184, 18, 6),
    // 初日の出と 山
    hitsuji: () => rays('#ffd98a', 0.45) + `<circle cx="100" cy="110" r="60" fill="#ffcf6b" opacity=".35"/>` +
      `<path d="M-6 172 L36 128 L48 136 L76 160 L-6 200Z" fill="#9fb4d8" stroke="#8098c4" stroke-width="2" stroke-linejoin="round"/><path d="M28 136 L36 128 L48 136 L42 142 L36 137 L32 142Z" fill="#fff"/>` +
      `<path d="M206 172 L164 128 L152 136 L124 160 L206 200Z" fill="#9fb4d8" stroke="#8098c4" stroke-width="2" stroke-linejoin="round"/><path d="M172 136 L164 128 L152 136 L158 142 L164 137 L168 142Z" fill="#fff"/>` +
      `<path d="M14 44 Q30 36 46 44 M150 40 Q166 32 184 42" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>`,
    // 青海波（えびす）
    ebisu: () => `<g opacity=".8">${seigaiha(160, '#4d9dff')}</g>` + twinkle(26, 48, 5, '#fff'),
    // 小判（だいこく）
    daikoku: () => koban(26, 44, -20) + koban(176, 40, 16) + koban(18, 100, 10) + koban(184, 96, -14) + koban(160, 150, 24),
    // 水の輪と はすの花（べんてん）
    benten: () => `<ellipse cx="100" cy="190" rx="96" ry="16" fill="#7fc8f0" opacity=".55"/><ellipse cx="100" cy="190" rx="70" ry="10" fill="none" stroke="#fff" stroke-width="2.5" opacity=".8"/>` +
      `<g stroke="#e86a9a" stroke-width="1.8" stroke-linejoin="round"><path d="M22 170 C14 160 16 146 22 140 C28 146 30 160 22 170Z" fill="#ffc0da"/><path d="M22 170 C10 168 4 158 4 150 C14 152 20 160 22 170Z M22 170 C34 168 40 158 40 150 C30 152 24 160 22 170Z" fill="#ff9ec4"/>` +
      `<path d="M178 168 C170 158 172 144 178 138 C184 144 186 158 178 168Z" fill="#ffc0da"/><path d="M178 168 C166 166 160 156 160 148 C170 150 176 158 178 168Z M178 168 C190 166 196 156 196 148 C186 150 180 158 178 168Z" fill="#ff9ec4"/></g>` +
      `<path d="M30 60 v-18 l10 -3 v16 M30 60 a4 3 0 1 1 -1 -1 M40 55 a4 3 0 1 1 -1 -1" fill="none" stroke="#c9962a" stroke-width="2.5" stroke-linecap="round"/><path d="M168 74 v-16 M168 74 a4 3 0 1 1 -1 -1 M168 58 q6 2 8 8" fill="none" stroke="#c9962a" stroke-width="2.5" stroke-linecap="round"/>`,
    // ---- 偉人 ----
    // 太陽の光
    himiko: () => rays('#ffc95c', 0.45) + twinkle(28, 60, 6, '#fff') + twinkle(172, 62, 6, '#fff'),
    // 五重塔（法隆寺）
    shotoku: () => {
      let g = `<path d="M27 20 L27 44" stroke="#9fb4d8" stroke-width="3"/><g fill="#c9d8ef" stroke="#9fb4d8" stroke-width="2" stroke-linejoin="round"><rect x="20" y="44" width="14" height="110"/>`;
      for (let i = 0; i < 5; i++) {
        const hw = 11 + i * 3;
        const y = 50 + i * 22;
        g += `<path d="M${27 - hw} ${y} L${27 + hw} ${y} L${27 + hw - 6} ${y - 8} L${27 - hw + 6} ${y - 8}Z"/>`;
      }
      return g + `</g><path d="M150 30 Q170 24 186 34 M156 46 Q172 40 190 50" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>`;
    },
    // 藤の花
    murasaki: () => {
      const fuji = (x, y) => `<path d="M${x - 8} ${y - 6} Q${x} ${y - 12} ${x + 8} ${y - 6}" fill="none" stroke="#6bb36b" stroke-width="4" stroke-linecap="round"/>` +
        `<g stroke="#9c7ae0" stroke-width="1.5"><circle cx="${x - 5}" cy="${y}" r="5.5" fill="#c7a6ff"/><circle cx="${x + 5}" cy="${y}" r="5.5" fill="#b38cff"/><circle cx="${x}" cy="${y + 9}" r="5" fill="#c7a6ff"/><circle cx="${x - 3}" cy="${y + 17}" r="4.5" fill="#b38cff"/><circle cx="${x + 2}" cy="${y + 24}" r="3.8" fill="#c7a6ff"/><circle cx="${x}" cy="${y + 30}" r="3" fill="#b38cff"/></g>`;
      return fuji(32, 40) + fuji(56, 20) + fuji(144, 20) + fuji(168, 40);
    },
    // 春は あけぼの（山と むらさきの雲）
    seisho: () => `<path d="M0 0 H200 V120 H0Z" fill="#ffd9c4" opacity=".6"/><path d="M6 54 Q40 40 74 52 M128 42 Q162 30 196 46 M12 78 Q30 70 48 76" fill="none" stroke="#cdb4f0" stroke-width="10" stroke-linecap="round"/>` +
      `<path d="M0 150 L30 112 L52 130 L74 104 L100 140 L126 100 L150 128 L172 108 L200 146 L200 200 L0 200Z" fill="#d9c2e8" stroke="#bfa3d6" stroke-width="2"/>`,
    // 帆船と 海（ザビエル）
    ino: () => `<path d="M0 168 q12.5 -8 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 V200 H0Z" fill="#b8d8f5"/>` +
      `<path d="M32 42 L32 86" stroke="${INK}" stroke-width="2.5"/><path d="M32 46 L52 54 L50 80 L32 82Z" fill="#fff" ${SK2}/><path d="M42 58 L42 76 M35 65 L49 65" stroke="#e0503f" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M12 86 L54 86 L47 98 L18 98Z" fill="#9a6334" ${SK2}/><path d="M6 102 q8 -5 16 0 t16 0 t16 0" fill="none" stroke="#7fb3e6" stroke-width="2.5" stroke-linecap="round"/>` +
      twinkle(166, 46, 7, '#fff') + twinkle(182, 76, 4.5, '#fff') + twinkle(150, 28, 4, '#fff'),
    // 鎌倉の山
    yoritomo: () => `<path d="M0 136 Q30 106 60 128 Q80 116 100 128 Q120 116 140 128 Q170 106 200 136 L200 200 L0 200Z" fill="#c7e0bb" stroke="#a8cc98" stroke-width="2"/>` +
      `<g opacity=".5">${mon('rindo', 30, 66, 1.3, '#a8cc98')}${mon('rindo', 170, 66, 1.3, '#a8cc98')}</g>`,
    // 金閣と 池
    yoshimitsu: () => {
      const x = 172;
      const tier = (y, rw, fw, fh) => `<path d="M${x - rw} ${y + 6} L${x + rw} ${y + 6} L${x + rw - 5} ${y} L${x - rw + 5} ${y}Z" fill="#e8b23a"/><rect x="${x - fw}" y="${y + 6}" width="${fw * 2}" height="${fh}" fill="#f8d66d"/>`;
      return `<g stroke="#b7811c" stroke-width="1.8" stroke-linejoin="round">` + tier(42, 12, 8, 12) + tier(60, 15, 11, 14) + tier(80, 17, 13, 16) + `</g>` +
        `<path d="M${x} 42 L${x} 34" stroke="#b7811c" stroke-width="2.5"/>${twinkle(x, 31, 4, '#f2c14e')}` +
        `<path d="M150 108 H196 M154 116 H190 M160 124 H186" stroke="#7fb3e6" stroke-width="3" stroke-linecap="round" opacity=".8"/>` +
        `<g fill="#6bb36b" opacity=".5"><circle cx="24" cy="80" r="14"/><circle cx="36" cy="64" r="12"/><circle cx="18" cy="104" r="10"/></g>`;
    },
    // 黒船
    perry: () => `<g fill="#9aa3b8" opacity=".75"><circle cx="30" cy="70" r="6"/><circle cx="37" cy="58" r="7.5"/><circle cx="31" cy="45" r="6.5"/></g>` +
      `<path d="M16 100 L16 60" stroke="${INK}" stroke-width="2"/><rect x="26" y="76" width="7" height="24" fill="${BLACK}"/>` +
      `<path d="M8 100 L48 100 L42 114 L14 114Z" fill="${BLACK}" ${SK2}/><path d="M22 100 A8 8 0 0 1 38 100Z" fill="#5b5770" ${SK2}/><path d="M14 106 H44" stroke="#ffc93c" stroke-width="2"/>` +
      `<path d="M4 120 q8 -5 16 0 t16 0 t16 0" fill="none" stroke="#7fb3e6" stroke-width="2.5" stroke-linecap="round"/>` +
      `<path d="M150 40 Q166 30 186 40 M156 58 Q170 52 190 60" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>`,
    // 本と 洋館のまど
    fukuzawa: () => `<g ${SK2}><rect x="10" y="66" width="34" height="10" rx="2" fill="#3f7d4f"/><rect x="14" y="76" width="28" height="10" rx="2" fill="#e0503f"/><rect x="11" y="86" width="33" height="10" rx="2" fill="#4d9dff"/></g><path d="M16 71 H38 M20 81 H36 M17 91 H38" stroke="#fff" stroke-width="1.5" opacity=".7"/>` +
      `<path d="M158 98 L158 64 A12 12 0 0 1 182 64 L182 98Z" fill="#cfe3f5" stroke="#b59a6a" stroke-width="3"/><path d="M170 54 V98 M158 76 H182" stroke="#b59a6a" stroke-width="2.5"/>`,
    // ほのお（スーパーレアは光のあとに重ねる）
    nobunaga: () => flame(22, 154, 64, '#ff6b3d', '#ffd23f') + flame(178, 154, 64, '#ff6b3d', '#ffd23f') + flame(36, 96, 34, '#ff8a3d', '#ffe27a') + flame(164, 96, 34, '#ff8a3d', '#ffe27a'),
    // 千成びょうたん
    hideyoshi: () => gourd(28, 80, 1) + gourd(20, 124, 0.9) + gourd(172, 80, 1) + gourd(180, 124, 0.9),
    // 葵の紋
    ieyasu: () => `<g opacity=".45">${mon('aoi', 28, 70, 1.1, '#3f7d4f')}${mon('aoi', 172, 70, 1.1, '#3f7d4f')}</g>`,
  };

  const SKINS = [
    // ---- ふつう ----
    { id: 'himiko', name: '卑弥呼', rarity: 'n', bg: '#fff0c9',
      svg: () => `<path d="M36 200 C24 120 40 52 100 48 C160 52 176 120 164 200Z" fill="${BLACK}" ${SK}/>` + cloth('#fffaf0') +
        `<path d="M54 196 l8 -8 8 8 8 -8 8 8 8 -8 8 8 8 -8 8 8 8 -8 8 8 8 -8 8 8" fill="none" stroke="#e0503f" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<path d="M82 156 L100 180 L118 156" fill="none" stroke="#e0503f" stroke-width="6" stroke-linejoin="round"/>` + head() + face({ eyes: 'lady' }) +
        `<path d="M46 104 C44 62 70 48 100 48 C130 48 156 62 154 104 L150 86 L50 86Z" fill="${BLACK}" ${SK}/>` + shine('M66 64 Q80 56 94 56') +
        `<path d="M50 80 Q100 64 150 80" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M50 80 Q100 64 150 80" fill="none" stroke="#ffc93c" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="70" r="6" fill="#ff4f4f" ${SK2}/><circle cx="74" cy="76" r="3" fill="#2ec4a6"/><circle cx="126" cy="76" r="3" fill="#2ec4a6"/>` +
        `<g fill="#2ec4a6" ${SK2}><path d="M44 128 a5 5 0 1 1 5 5 q-3 3 -7 2z"/><path d="M152 128 a5 5 0 1 1 5 5 q-3 3 -7 2z"/></g>` +
        `<path d="M70 164 Q100 184 130 164" fill="none" stroke="${INK}" stroke-width="2"/><g fill="#2ec4a6" ${SK2}><path d="M78 168 a6 6 0 1 1 6 6 q-4 4 -8 2z"/><path d="M96 176 a6 6 0 1 1 6 6 q-4 4 -8 2z"/><path d="M114 168 a6 6 0 1 1 6 6 q-4 4 -8 2z"/></g>` +
        `<circle cx="152" cy="182" r="15" fill="#f2c14e" ${SK}/><circle cx="152" cy="182" r="9" fill="none" stroke="#c78f1e" stroke-width="2"/><circle cx="152" cy="182" r="3" fill="#c78f1e"/><path d="M144 174 Q148 171 152 172" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>` },
    { id: 'shotoku', name: '聖徳太子', rarity: 'n', bg: '#e4eefc',
      svg: () => cloth('#e9a64a') + folds + `<path d="M76 155 Q100 172 124 155 L118 153 Q100 164 82 153Z" fill="#fff" ${SK2}/><path d="M74 158 Q100 178 126 158" fill="none" stroke="${INK}" stroke-width="3"/>` +
        `<path d="M64 194 L136 194" stroke="#c97c22" stroke-width="5" opacity=".6"/>` + head() + face({ mouth: 'line' }) +
        `<path d="M86 131 Q93 126 100 130 Q107 126 114 131" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M96 152 Q100 160 104 152" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M48 118 C44 96 52 80 64 74 L64 112Z M152 118 C156 96 148 80 136 74 L136 112Z" fill="${BLACK}" ${SK}/>` +
        `<path d="M100 42 C104 24 118 16 130 22" fill="none" stroke="${BLACK}" stroke-width="8" stroke-linecap="round"/><path d="M64 76 C64 52 80 40 100 40 C120 40 136 52 136 76Z" fill="${BLACK}" ${SK}/><rect x="60" y="70" width="80" height="12" rx="5" fill="${BLACK}" ${SK}/>` + shine('M76 56 Q86 46 98 45') +
        `<rect x="140" y="138" width="13" height="58" rx="5" fill="#e8c98a" ${SK} transform="rotate(12 146 166)"/><circle cx="144" cy="180" r="8" fill="${SKIN}" ${SK2}/>` },
    { id: 'murasaki', name: '紫式部', rarity: 'n', bg: '#f3ecff',
      svg: () => heianBack + cloth('#8c6bff') + `<g fill="#b9a2ff" opacity=".7"><circle cx="50" cy="186" r="3"/><circle cx="62" cy="196" r="3"/><circle cx="150" cy="186" r="3"/><circle cx="138" cy="196" r="3"/></g>` +
        `<path d="M52 204 L100 152 L148 204Z" fill="#6bb36b" ${SK}/><path d="M58 204 L100 156 L142 204Z" fill="#ff8fbc" ${SK}/><path d="M72 204 L100 168 L128 204Z" fill="#fff" ${SK}/><path d="M84 204 L100 180 L116 204Z" fill="#8c6bff" ${SK}/>` +
        head() + face({ eyes: 'smile' }) + heianFront + shine('M62 66 Q78 54 96 52') +
        `<g transform="rotate(-10 46 182)"><rect x="26" y="170" width="40" height="26" rx="3" fill="#fffaf0" ${SK2}/><path d="M34 178 V190 M42 178 V190 M50 178 V188 M58 178 V186" stroke="${INK}" stroke-width="1.8" opacity=".45"/></g>` +
        `<path d="M148 176 L170 132" stroke="#9a6334" stroke-width="6" stroke-linecap="round"/><path d="M170 132 L175 122" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>` },
    { id: 'seisho', name: '清少納言', rarity: 'n', bg: '#ffeadd',
      svg: () => heianBack + cloth('#e0503f') + `<g fill="#ff9a8a" opacity=".7"><circle cx="50" cy="186" r="3"/><circle cx="62" cy="196" r="3"/><circle cx="150" cy="186" r="3"/><circle cx="138" cy="196" r="3"/></g>` +
        `<path d="M52 204 L100 152 L148 204Z" fill="#4d9dff" ${SK}/><path d="M58 204 L100 156 L142 204Z" fill="#ff8a3d" ${SK}/><path d="M72 204 L100 168 L128 204Z" fill="#ffd23f" ${SK}/><path d="M84 204 L100 180 L116 204Z" fill="#e0503f" ${SK}/>` +
        head() + face({ mouth: 'open', eyes: 'lady' }) + heianFront + shine('M62 66 Q78 54 96 52') +
        `<path d="M134 186 L160 140 Q184 156 180 188 Z" fill="#ffd23f" ${SK}/><path d="M134 186 L166 148 M134 186 L174 160 M134 186 L178 174" stroke="#e8a90c" stroke-width="2.5"/><path d="M160 140 Q184 156 180 188" fill="none" stroke="#e0503f" stroke-width="3"/><circle cx="134" cy="186" r="4" fill="${INK}"/><path d="M134 190 Q128 198 132 204" fill="none" stroke="#ff8fbc" stroke-width="3" stroke-linecap="round"/>` },
    // もとは伊能忠敬。すでに持っている子の記録をそのまま使えるように、id は ino のまま
    { id: 'ino', name: 'ザビエル', rarity: 'n', bg: '#e3f1ff',
      svg: () => cloth('#2b2436') + folds + `<path d="M80 154 Q100 166 120 154" fill="none" stroke="#4a4060" stroke-width="7" stroke-linecap="round"/>` +
        `<path d="M84 158 Q100 174 116 158" fill="none" stroke="#f2c14e" stroke-width="2.5"/><path d="M100 172 L100 196 M91 181 L109 181" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M100 172 L100 196 M91 181 L109 181" stroke="#f2c14e" stroke-width="4" stroke-linecap="round"/>` +
        head() +
        `<path d="M56 126 C58 158 80 174 100 174 C120 174 142 158 144 126 C136 148 120 158 100 158 C80 158 64 148 56 126Z" fill="#5a3a26" ${SK}/>` +
        face({ eyes: 'up', mouth: 'smile', cheeks: false }) + `<ellipse cx="70" cy="126" rx="8" ry="5" fill="#ff7fa0" opacity=".3"/><ellipse cx="130" cy="126" rx="8" ry="5" fill="#ff7fa0" opacity=".3"/>` +
        `<path d="M85 134 Q93 128 100 133 Q107 128 115 134" fill="none" stroke="#5a3a26" stroke-width="4.5" stroke-linecap="round"/>` +
        `<path d="M48 122 C42 100 46 84 60 76 L66 84 C62 96 62 108 64 120Z M152 122 C158 100 154 84 140 76 L134 84 C138 96 138 108 136 120Z" fill="#5a3a26" ${SK}/>` +
        `<path d="M58 84 Q100 64 142 84" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M58 84 Q100 64 142 84" fill="none" stroke="#5a3a26" stroke-width="9" stroke-linecap="round"/>` +
        `<ellipse cx="92" cy="64" rx="14" ry="5" fill="#fff" opacity=".55"/>` },
    // ---- レア ----
    { id: 'yoritomo', name: '源頼朝', rarity: 'r', bg: '#e7f2e1',
      svg: () => cloth('#3b3473', true) + folds + eri('#2b2463') + mon('rindo', 50, 182, 0.9, '#ffc93c') + mon('rindo', 150, 182, 0.9, '#ffc93c') + head() + face({ brows: 'stern', eyes: 'sharp', mouth: 'line' }) +
        `<path d="M84 132 Q92 127 100 131 Q108 127 116 132" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M95 150 Q100 162 105 150" fill="${INK}"/>` +
        `<path d="M50 116 C46 94 54 80 66 74 L66 112Z M150 116 C154 94 146 80 134 74 L134 112Z" fill="${BLACK}" ${SK}/>` +
        `<path d="M68 76 C62 44 72 12 100 6 C124 2 132 30 132 76Z" fill="${BLACK}" ${SK}/><path d="M66 70 Q100 62 134 70 L134 80 Q100 72 66 80Z" fill="${BLACK}" ${SK}/>` + shine('M80 50 Q84 26 98 16') +
        `<rect x="140" y="146" width="12" height="54" rx="4" fill="#e8c98a" ${SK} transform="rotate(10 146 172)"/>` },
    { id: 'yoshimitsu', name: '足利義満', rarity: 'r', bg: '#fff3d4',
      svg: () => cloth('#5b5770') + folds + `<path d="M84 154 L100 176 L116 154" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>` +
        `<path d="M52 176 L156 204 L132 204 L44 188Z" fill="#ffc93c" ${SK}/><path d="M60 182 L140 204" stroke="#e8a90c" stroke-width="2.5" stroke-dasharray="6 5"/><circle cx="62" cy="182" r="7" fill="#fff" stroke="#e8a90c" stroke-width="3"/>` +
        head() + face({ eyes: 'smile' }) +
        `<ellipse cx="100" cy="70" rx="34" ry="13" fill="#6a8fb5" opacity=".18"/><path d="M74 66 Q86 58 100 58" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>` +
        `<g fill="#9a6334" ${SK2}><circle cx="140" cy="160" r="5"/><circle cx="148" cy="170" r="5"/><circle cx="152" cy="182" r="5"/><circle cx="150" cy="194" r="5"/></g><circle cx="146" cy="200" r="4" fill="#e0503f" ${SK2}/>` },
    { id: 'perry', name: 'ペリー', rarity: 'r', bg: '#dbe8f5',
      svg: () => cloth('#1f2a5c', true) + `<path d="M84 154 L100 172 L116 154Z" fill="#fff" ${SK}/><path d="M96 162 L104 162 L106 176 L94 176Z" fill="${BLACK}"/><path d="M76 156 L84 154 L100 172 L90 174Z M124 156 L116 154 L100 172 L110 174Z" fill="#ffc93c" opacity=".85"/>` +
        `<rect x="20" y="166" width="40" height="12" rx="5" fill="#ffc93c" ${SK} transform="rotate(-18 40 172)"/><rect x="140" y="166" width="40" height="12" rx="5" fill="#ffc93c" ${SK} transform="rotate(18 160 172)"/><g stroke="#e8a90c" stroke-width="2"><path d="M26 178 l-2 10 M34 176 l-1 10 M42 174 l0 10 M174 178 l2 10 M166 176 l1 10 M158 174 l0 10"/></g>` +
        `<g fill="#ffc93c" ${SK2}><circle cx="100" cy="186" r="4"/><circle cx="100" cy="198" r="4"/></g><g ${SK2}><rect x="60" y="182" width="14" height="6" rx="2" fill="#e0503f"/><rect x="60" y="190" width="14" height="6" rx="2" fill="#4d9dff"/></g>` +
        head('#ffe9d8') + face({ brows: 'gray', eyes: 'sharp', mouth: 'line', cheeks: false }) +
        `<path d="M46 98 C40 126 50 150 70 152 C66 134 64 118 64 100Z" fill="#e9e9ef" ${SK}/><path d="M154 98 C160 126 150 150 130 152 C134 134 136 118 136 100Z" fill="#e9e9ef" ${SK}/>` +
        `<path d="M52 90 C54 66 72 56 84 58 C78 66 76 74 76 82 C70 82 60 86 52 90Z M148 90 C146 66 128 56 116 58 C122 66 124 74 124 82 C130 82 140 86 148 90Z" fill="#e9e9ef" ${SK}/><path d="M84 60 Q100 54 116 60" fill="none" stroke="#c9c9d6" stroke-width="5" stroke-linecap="round"/>` },
    { id: 'fukuzawa', name: '福沢諭吉', rarity: 'r', bg: '#f4ecdb',
      svg: () => cloth('#2e2436') + folds + `<path d="M80 154 L100 182 L120 154" fill="#8f8fa0" ${SK}/><path d="M86 154 L100 174 L114 154" fill="none" stroke="#fff" stroke-width="4"/>` +
        `<circle cx="66" cy="176" r="6" fill="#fff" ${SK2}/><circle cx="66" cy="176" r="2.5" fill="#2e2436"/><path d="M94 186 Q100 180 106 186 Q100 192 94 186Z M100 186 L96 198 M100 186 L104 198" fill="#fff" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>` +
        head() + face({}) +
        `<path d="M46 108 C42 66 66 50 100 50 C134 50 158 66 154 108 C150 92 140 80 124 76 C108 80 80 82 60 74 C52 84 48 96 46 108Z" fill="${BLACK}" ${SK}/>` + shine('M68 62 Q86 52 104 54') +
        `<rect x="132" y="160" width="34" height="40" rx="3" fill="#4d9dff" ${SK} transform="rotate(-8 149 180)"/><path d="M140 170 L160 168 M140 178 L160 176" stroke="#fff" stroke-width="2.5" transform="rotate(-8 149 180)"/>` },
    // ---- スーパーレア（光の上に けしきを重ねる） ----
    { id: 'nobunaga', name: '織田信長', rarity: 'sr',
      svg: () => glowDef + glow + SCENE.nobunaga() + `<path d="M10 204 C14 160 52 146 100 146 C148 146 186 160 190 204Z" fill="#e0503f" ${SK}/><path d="M10 204 C14 160 52 146 100 146 C148 146 186 160 190 204" fill="none" stroke="#ffc93c" stroke-width="5"/>` +
        cloth(BLACK) + eri('#e0503f') + mon('mokko', 66, 184, 0.85, '#ffc93c') + mon('mokko', 134, 184, 0.85, '#ffc93c') +
        head() + face({ brows: 'stern', eyes: 'sharp', mouth: 'line', cheeks: false }) +
        `<path d="M80 133 Q90 126 100 131 Q110 126 120 133 Q126 128 128 122 M80 133 Q74 128 72 122" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>` + chonmage(BLACK) +
        `<g transform="rotate(-35 160 172)"><path d="M112 168 L152 166 L156 178 L118 182Z" fill="#9a6334" ${SK2}/><rect x="150" y="166" width="54" height="6" rx="2" fill="#3a3a44" ${SK2}/><rect x="160" y="164" width="5" height="10" fill="#c9962a"/></g>` },
    { id: 'hideyoshi', name: '豊臣秀吉', rarity: 'sr',
      svg: () => glowDef + glow + SCENE.hideyoshi() + cloth('#ffc93c', true) + `<g fill="none" stroke="#e8a90c" stroke-width="3"><circle cx="58" cy="186" r="7"/><circle cx="142" cy="186" r="7"/><circle cx="40" cy="198" r="5"/><circle cx="160" cy="198" r="5"/></g>` + eri('#e0503f') +
        head() + face({ eyes: 'smile', mouth: 'open' }) +
        `<path d="M84 127 Q92 123 100 126 Q108 123 116 127" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/><path d="M96 156 L100 166 L104 156" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>` +
        `<path d="M132 58 L178 44 L180 58 L134 70Z M68 58 L22 44 L20 58 L66 70Z" fill="${BLACK}" ${SK}/><path d="M64 78 C64 48 80 36 100 36 C120 36 136 48 136 78Z" fill="${BLACK}" ${SK}/><rect x="60" y="70" width="80" height="12" rx="5" fill="${BLACK}" ${SK}/>` + shine('M76 56 Q86 44 98 42') +
        `<path d="M140 52 L172 47 M60 52 L28 47" stroke="#ffc93c" stroke-width="2.5" stroke-linecap="round"/>` },
    { id: 'ieyasu', name: '徳川家康', rarity: 'sr',
      svg: () => glowDef + glow + SCENE.ieyasu() + cloth('#3f7d4f', true) + folds + eri('#2c5e3a') +
        `<path d="M14 204 C18 168 56 154 100 154" fill="none" stroke="#ffc93c" stroke-width="3" opacity=".8"/><path d="M186 204 C182 168 144 154 100 154" fill="none" stroke="#ffc93c" stroke-width="3" opacity=".8"/>` +
        mon('aoi', 56, 184, 0.9, '#3f7d4f') + mon('aoi', 144, 184, 0.9, '#3f7d4f') +
        `<circle cx="46" cy="116" r="11" fill="${SKIN}" ${SK}/><circle cx="154" cy="116" r="11" fill="${SKIN}" ${SK}/><ellipse cx="100" cy="112" rx="58" ry="54" fill="${SKIN}" ${SK}/>` + face({ eyes: 'smile' }) +
        `<path d="M92 152 Q100 160 108 152" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` + chonmage(BLACK) +
        `<path d="M150 196 L170 150 Q192 162 190 196Z" fill="#fff" ${SK}/><circle cx="174" cy="176" r="7" fill="#e0503f"/><path d="M150 196 L176 154 M150 196 L184 162 M150 196 L189 178" stroke="#d8d2c4" stroke-width="2"/><circle cx="150" cy="196" r="4" fill="${INK}"/>` },

    // ================= 冬・お正月（set: 'fuyu'） =================
    // ---- ふつう ----
    { id: 'yuki', set: 'fuyu', name: '雪だるま', rarity: 'n', bg: '#e3f1ff',
      svg: () => stroke2('M52 168 L20 146 M32 154 L24 140 M30 152 L14 156', '#9a6334', 5) + stroke2('M148 168 L180 146 M168 154 L176 140 M170 152 L186 156', '#9a6334', 5) +
        `<circle cx="20" cy="146" r="8" fill="#e0503f" ${SK2}/><circle cx="180" cy="146" r="8" fill="#e0503f" ${SK2}/>` +
        `<ellipse cx="100" cy="184" rx="60" ry="44" fill="#fff" ${SK}/><path d="M60 196 Q100 214 140 196" fill="none" stroke="#cfe0f2" stroke-width="6" stroke-linecap="round"/>` +
        `<circle cx="100" cy="180" r="5" fill="${INK}"/><circle cx="100" cy="196" r="5" fill="${INK}"/>` +
        `<circle cx="100" cy="106" r="48" fill="#fff" ${SK}/><path d="M62 128 Q72 146 92 150" fill="none" stroke="#cfe0f2" stroke-width="6" stroke-linecap="round"/>` + shine('M70 88 Q78 72 94 68') +
        // マフラー
        `<path d="M56 144 Q100 166 144 144 L146 158 Q100 180 54 158Z" fill="#e0503f" ${SK}/><path d="M118 160 L132 196 L116 198 L106 164Z" fill="#e0503f" ${SK}/>` +
        `<path d="M70 152 L72 166 M86 158 L86 172 M114 158 L114 172 M130 152 L128 166 M114 178 L126 176 M118 188 L129 186" stroke="#fff" stroke-width="3" opacity=".75" stroke-linecap="round"/>` +
        // 顔（炭の目・にんじんの鼻）
        `<ellipse cx="68" cy="122" rx="9" ry="5.5" fill="#ff7fa0" opacity=".45"/><ellipse cx="132" cy="122" rx="9" ry="5.5" fill="#ff7fa0" opacity=".45"/>` +
        `<circle cx="82" cy="104" r="7" fill="${INK}"/><circle cx="118" cy="104" r="7" fill="${INK}"/><circle cx="84" cy="101" r="2.4" fill="#fff"/><circle cx="120" cy="101" r="2.4" fill="#fff"/>` +
        `<path d="M98 112 L130 120 L98 126Z" fill="#ff8a3d" ${SK2}/><path d="M108 116 L110 122 M118 118 L119 122" stroke="#d9661c" stroke-width="2" stroke-linecap="round"/>` +
        `<g fill="${INK}"><circle cx="86" cy="134" r="2.6"/><circle cx="94" cy="138" r="2.6"/><circle cx="102" cy="139" r="2.6"/><circle cx="110" cy="137" r="2.6"/></g>` +
        // バケツのぼうし（上に雪）
        `<path d="M66 70 L76 30 Q100 24 124 30 L134 70 Q100 80 66 70Z" fill="#4d9dff" ${SK}/><path d="M66 70 Q100 80 134 70" fill="none" stroke="${INK}" stroke-width="3.5"/><path d="M80 34 L72 66" stroke="#fff" stroke-width="5" opacity=".4" stroke-linecap="round"/>` +
        `<path d="M70 50 Q60 34 76 28" fill="none" stroke="${INK}" stroke-width="2.5"/>` +
        fluffy([[86, 28, 8], [100, 24, 10], [114, 28, 8]], '#fff') },
    { id: 'santa', set: 'fuyu', name: 'サンタ', rarity: 'n', bg: '#dfe6ff',
      svg: () => `<path d="M4 204 C0 168 20 146 46 150 C70 154 74 182 66 204Z" fill="#c99a5e" ${SK}/><path d="M28 152 Q40 140 52 150" fill="none" stroke="#9a6334" stroke-width="4" stroke-linecap="round"/><path d="M18 172 Q30 168 36 182" fill="none" stroke="#9a6334" stroke-width="2.5" opacity=".6"/>` +
        `<rect x="40" y="132" width="18" height="18" fill="#2ec4a6" ${SK2} transform="rotate(-12 49 141)"/><path d="M49 132 V150 M40 141 H58" stroke="#ffd23f" stroke-width="3" transform="rotate(-12 49 141)"/>` +
        cloth('#e0503f') + `<path d="M100 156 V204" stroke="#fff" stroke-width="10"/><path d="M100 156 V204" stroke="${INK}" stroke-width="1.5" opacity=".2"/>` +
        `<rect x="28" y="182" width="144" height="12" fill="${BLACK}" ${SK2}/><rect x="88" y="179" width="24" height="18" rx="3" fill="none" stroke="#ffd23f" stroke-width="4"/>` +
        head() + cheeks + `<path d="M70 98 Q80 92 90 98 M110 98 Q120 92 130 98" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M70 98 Q80 92 90 98 M110 98 Q120 92 130 98" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" opacity=".35"/>` + EYES.smile +
        // ひげ
        fluffy([[60, 136, 14], [70, 154, 16], [86, 166, 17], [100, 170, 18], [114, 166, 17], [130, 154, 16], [140, 136, 14]], '#fff') +
        `<path d="M100 132 C90 124 74 128 70 138 C82 140 92 138 100 134 C108 138 118 140 130 138 C126 128 110 124 100 132Z" fill="#fff" ${SK2}/>` +
        `<circle cx="100" cy="126" r="7" fill="#ff9a8a" ${SK2}/><circle cx="98" cy="124" r="2" fill="#fff" opacity=".7"/><path d="M92 146 Q100 152 108 146" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` +
        // ぼうし
        `<path d="M50 88 C52 52 80 36 108 38 C140 40 164 56 172 82 L150 90Z" fill="#e0503f" ${SK}/><path d="M118 44 C140 48 156 58 164 72" fill="none" stroke="#fff" stroke-width="4" opacity=".35" stroke-linecap="round"/>` +
        `<rect x="44" y="80" width="114" height="20" rx="10" fill="#fff" ${SK}/><circle cx="172" cy="86" r="12" fill="#fff" ${SK}/>` },
    { id: 'tonakai', set: 'fuyu', name: 'トナカイ', rarity: 'n', bg: '#e6f3ea',
      svg: () => stroke2('M78 66 C70 46 60 34 44 26 M64 44 L46 46 M56 34 L58 16', '#e9c08a', 7) + stroke2('M122 66 C130 46 140 34 156 26 M136 44 L154 46 M144 34 L142 16', '#e9c08a', 7) +
        cloth('#a8693a') + folds + `<path d="M64 158 Q100 174 136 158" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M64 158 Q100 174 136 158" fill="none" stroke="#e0503f" stroke-width="7" stroke-linecap="round"/>` +
        `<circle cx="100" cy="178" r="11" fill="#ffd23f" ${SK}/><path d="M92 180 H108" stroke="#c9962a" stroke-width="2.5"/><circle cx="100" cy="184" r="2.5" fill="${INK}"/><path d="M94 172 Q98 168 102 170" fill="none" stroke="#fff" stroke-width="2.5" opacity=".7" stroke-linecap="round"/>` +
        `<ellipse cx="42" cy="92" rx="20" ry="9" fill="#b87a48" ${SK} transform="rotate(-28 42 92)"/><ellipse cx="44" cy="92" rx="11" ry="4" fill="#ffb7a8" transform="rotate(-28 42 92)"/>` +
        `<ellipse cx="158" cy="92" rx="20" ry="9" fill="#b87a48" ${SK} transform="rotate(28 158 92)"/><ellipse cx="156" cy="92" rx="11" ry="4" fill="#ffb7a8" transform="rotate(28 158 92)"/>` +
        `<circle cx="100" cy="110" r="54" fill="#b87a48" ${SK}/>` + shine('M66 84 Q76 66 96 62') + `<path d="M88 60 Q96 70 100 58 Q104 70 112 60" fill="none" stroke="#8c5530" stroke-width="3.5" stroke-linecap="round"/>` +
        `<ellipse cx="100" cy="138" rx="32" ry="22" fill="#f2d6b6" ${SK2}/>` + BROWS.soft + EYES.dot +
        `<ellipse cx="68" cy="128" rx="8" ry="5" fill="#ff7fa0" opacity=".45"/><ellipse cx="132" cy="128" rx="8" ry="5" fill="#ff7fa0" opacity=".45"/>` +
        `<circle cx="100" cy="128" r="12" fill="#ff3b4f" ${SK}/><circle cx="96" cy="124" r="3.5" fill="#fff" opacity=".8"/><path d="M90 146 Q100 154 110 146" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` },
    { id: 'pengin', set: 'fuyu', name: 'ペンギン', rarity: 'n', bg: '#e0f2ff',
      svg: () => `<path d="M38 116 C16 130 12 160 20 176 C34 166 42 148 44 130Z" fill="#34466e" ${SK}/><path d="M162 116 C184 130 188 160 180 176 C166 166 158 148 156 130Z" fill="#34466e" ${SK}/>` +
        `<path d="M100 40 C150 40 170 92 168 142 C166 180 152 204 152 204 L48 204 C48 204 34 180 32 142 C30 92 50 40 100 40Z" fill="#34466e" ${SK}/>` + shine('M58 92 Q62 64 84 52') +
        `<ellipse cx="100" cy="184" rx="44" ry="38" fill="#fff" ${SK2}/>` +
        `<path d="M100 80 C78 64 52 80 54 108 C56 136 76 152 100 152 C124 152 144 136 146 108 C148 80 122 64 100 80Z" fill="#fff" ${SK2}/>` +
        `<path d="M60 160 Q100 176 140 160" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M60 160 Q100 176 140 160" fill="none" stroke="#ffd23f" stroke-width="7" stroke-linecap="round"/><path d="M122 164 L130 196 L116 196 L112 168Z" fill="#ffd23f" ${SK2}/><path d="M118 176 H126 M120 186 H128" stroke="#e8a90c" stroke-width="2.5"/>` +
        cheeks + EYES.dot + `<path d="M86 124 L114 124 L100 140Z" fill="#ffb02e" ${SK2}/><path d="M90 126 L110 126" stroke="#e88a1a" stroke-width="2" stroke-linecap="round"/>` +
        // ニットぼう
        `<path d="M58 74 C58 44 78 30 100 30 C122 30 142 44 142 74Z" fill="#2ec4a6" ${SK}/><path d="M76 40 L76 70 M100 32 L100 70 M124 40 L124 70" stroke="#1d9c82" stroke-width="3" stroke-linecap="round"/>` +
        `<rect x="52" y="66" width="96" height="18" rx="9" fill="#fff" ${SK}/><path d="M62 75 H138" stroke="#2ec4a6" stroke-width="3" stroke-dasharray="4 6" stroke-linecap="round"/>` +
        fluffy([[100, 26, 11]], '#ff8fbc') },
    { id: 'kotaneko', set: 'fuyu', name: 'こたつねこ', rarity: 'n', bg: '#fff1dc',
      svg: () => `<path d="M52 86 L46 34 L90 56Z" fill="#ffb45c" ${SK}/><path d="M58 74 L56 46 L80 58Z" fill="#ffb7c4"/><path d="M148 86 L154 34 L110 56Z" fill="#ffb45c" ${SK}/><path d="M142 74 L144 46 L120 58Z" fill="#ffb7c4"/>` +
        `<ellipse cx="100" cy="104" rx="58" ry="52" fill="#ffb45c" ${SK}/>` + shine('M64 82 Q72 64 92 58') +
        `<path d="M88 54 L91 68 M100 52 L100 66 M112 54 L109 68" stroke="#e8892e" stroke-width="5" stroke-linecap="round"/><path d="M42 104 L54 106 M44 116 L54 114 M158 104 L146 106 M156 116 L146 114" stroke="#e8892e" stroke-width="4" stroke-linecap="round"/>` +
        `<ellipse cx="100" cy="126" rx="24" ry="16" fill="#fff4e4"/>` +
        `<ellipse cx="70" cy="124" rx="9" ry="5.5" fill="#ff7fa0" opacity=".5"/><ellipse cx="130" cy="124" rx="9" ry="5.5" fill="#ff7fa0" opacity=".5"/>` +
        `<path d="M70 108 Q80 116 90 108 M110 108 Q120 116 130 108" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>` +
        `<path d="M95 118 L105 118 L100 124Z" fill="#ff7f9a" ${SK2}/><path d="M88 128 Q94 134 100 126 Q106 134 112 128" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M58 124 L28 118 M58 130 L30 134 M142 124 L172 118 M142 130 L170 134" stroke="${INK}" stroke-width="2" stroke-linecap="round" opacity=".6"/>` +
        // こたつ（ふとん・天板・みかん）
        `<path d="M-4 160 Q100 146 204 160 V204 H-4Z" fill="#e8667e" ${SK}/>` +
        `<g fill="#ffb0c0" opacity=".9"><circle cx="24" cy="180" r="5"/><circle cx="60" cy="172" r="5"/><circle cx="44" cy="196" r="5"/><circle cx="96" cy="186" r="5"/><circle cx="140" cy="172" r="5"/><circle cx="176" cy="180" r="5"/><circle cx="156" cy="196" r="5"/><circle cx="120" cy="200" r="4"/></g>` +
        `<rect x="-6" y="144" width="212" height="16" rx="4" fill="#c9965e" ${SK}/><path d="M10 150 H190" stroke="#e8c08a" stroke-width="3" opacity=".7" stroke-linecap="round"/>` +
        `<ellipse cx="78" cy="146" rx="15" ry="10" fill="#ffb45c" ${SK2}/><ellipse cx="122" cy="146" rx="15" ry="10" fill="#ffb45c" ${SK2}/><path d="M73 150 V154 M80 150 V154 M117 150 V154 M124 150 V154" stroke="${INK}" stroke-width="2" stroke-linecap="round" opacity=".6"/>` +
        `<circle cx="164" cy="132" r="13" fill="#ff9a2e" ${SK}/><circle cx="184" cy="136" r="10" fill="#ff9a2e" ${SK}/><path d="M164 119 Q172 112 178 116 Q172 124 164 119Z" fill="#3f9d6b" ${SK2}/><circle cx="160" cy="128" r="3" fill="#fff" opacity=".6"/><circle cx="182" cy="133" r="2.4" fill="#fff" opacity=".6"/>` },
    // ---- レア ----
    { id: 'shishi', set: 'fuyu', name: '獅子舞', rarity: 'r', bg: '#fff0d0',
      svg: () => cloth('#3f9d6b', true) + karakusa(44, 186, 1) + karakusa(100, 180, 1.1) + karakusa(156, 188, 1) + karakusa(72, 200, 0.8) + karakusa(130, 202, 0.8) +
        `<path d="M58 138 C60 172 140 172 142 138Z" fill="#e0503f" ${SK}/><ellipse cx="100" cy="142" rx="40" ry="14" fill="#8a2346"/><path d="M90 148 Q100 156 110 148" fill="#ff7f9a"/>` +
        `<path d="M68 152 L74 144 L80 154 L86 146 L92 156 L100 148 L108 156 L114 146 L120 154 L126 144 L132 152 Q100 168 68 152Z" fill="#ffd23f" ${SK2}/>` +
        fluffy([[70, 44, 12], [86, 34, 14], [100, 30, 15], [114, 34, 14], [130, 44, 12]], BLACK) +
        `<ellipse cx="42" cy="66" rx="16" ry="11" fill="#e0503f" ${SK} transform="rotate(-30 42 66)"/><ellipse cx="158" cy="66" rx="16" ry="11" fill="#e0503f" ${SK} transform="rotate(30 158 66)"/>` +
        `<path d="M32 104 C32 58 62 38 100 38 C138 38 168 58 168 104 C168 128 154 138 140 138 Q100 128 60 138 C46 138 32 128 32 104Z" fill="#e0503f" ${SK}/>` + shine('M56 70 Q68 50 92 46') +
        `<path d="M48 116 C40 110 44 98 54 102 C60 106 54 114 50 110 M152 116 C160 110 156 98 146 102 C140 106 146 114 150 110" fill="none" stroke="#ffd23f" stroke-width="3.5" stroke-linecap="round"/>` +
        `<path d="M60 134 Q100 126 140 134 L136 144 Q100 136 64 144Z" fill="#fff" ${SK2}/>` +
        // まゆ・目・はな
        `<path d="M56 86 Q66 66 90 80" fill="none" stroke="${BLACK}" stroke-width="10" stroke-linecap="round"/><path d="M144 86 Q134 66 110 80" fill="none" stroke="${BLACK}" stroke-width="10" stroke-linecap="round"/>` +
        `<path d="M56 86 Q52 80 56 76 M144 86 Q148 80 144 76" fill="none" stroke="${BLACK}" stroke-width="6" stroke-linecap="round"/>` +
        `<circle cx="76" cy="98" r="13" fill="#ffd23f" ${SK2}/><circle cx="124" cy="98" r="13" fill="#ffd23f" ${SK2}/><circle cx="78" cy="99" r="6.5" fill="${INK}"/><circle cx="122" cy="99" r="6.5" fill="${INK}"/><circle cx="80" cy="96" r="2.2" fill="#fff"/><circle cx="124" cy="96" r="2.2" fill="#fff"/>` +
        `<ellipse cx="100" cy="116" rx="18" ry="11" fill="#c23a2e" ${SK2}/><ellipse cx="92" cy="118" rx="4" ry="3" fill="${INK}"/><ellipse cx="108" cy="118" rx="4" ry="3" fill="${INK}"/><circle cx="96" cy="111" r="2.5" fill="#fff" opacity=".6"/>` +
        // すず
        `<path d="M170 204 L170 150" stroke="#9a6334" stroke-width="5" stroke-linecap="round"/><g fill="#ffd23f" ${SK2}><circle cx="170" cy="146" r="7"/><circle cx="160" cy="156" r="7"/><circle cx="180" cy="156" r="7"/><circle cx="164" cy="168" r="7"/><circle cx="176" cy="168" r="7"/></g>` +
        `<path d="M170 176 Q160 186 162 198 M170 176 Q178 188 184 194" fill="none" stroke="#e0503f" stroke-width="3" stroke-linecap="round"/>` },
    { id: 'kagami', set: 'fuyu', name: '鏡もち', rarity: 'r', bg: '#fff6dd',
      svg: () => `<path d="M48 172 L152 172 L144 204 L56 204Z" fill="#e8c98a" ${SK}/><path d="M86 204 L86 192 Q100 180 114 192 L114 204Z" fill="#c9a46a" ${SK2}/>` +
        `<rect x="30" y="160" width="140" height="14" rx="3" fill="#f2d9a6" ${SK}/>` +
        `<path d="M48 150 C28 144 14 130 8 114 C26 116 42 128 52 142Z" fill="#6bb36b" ${SK2}/><path d="M46 146 L14 118 M38 140 L34 126 M30 132 L22 128" stroke="#3f8a50" stroke-width="2" stroke-linecap="round"/>` +
        `<path d="M152 150 C172 144 186 130 192 114 C174 116 158 128 148 142Z" fill="#6bb36b" ${SK2}/><path d="M154 146 L186 118 M162 140 L166 126 M170 132 L178 128" stroke="#3f8a50" stroke-width="2" stroke-linecap="round"/>` +
        `<path d="M40 162 L56 148 L144 148 L160 162Z" fill="#fff" stroke="#e0503f" stroke-width="3" stroke-linejoin="round"/>` +
        `<ellipse cx="100" cy="146" rx="66" ry="24" fill="#fffaf0" ${SK}/><path d="M50 146 Q100 166 150 146" fill="none" stroke="#efe4cf" stroke-width="5" stroke-linecap="round"/>` +
        `<ellipse cx="100" cy="106" rx="54" ry="34" fill="#fffaf0" ${SK}/>` + shine('M60 96 Q66 80 86 76') +
        `<g transform="translate(0 -4)">${cheeks}${EYES.smile}${MOUTH.open}</g>` +
        `<path d="M100 76 C92 64 92 54 100 48" fill="none" stroke="#3f9d6b" stroke-width="3"/>` +
        `<circle cx="100" cy="62" r="18" fill="#ff9a2e" ${SK}/><circle cx="94" cy="56" r="4" fill="#fff" opacity=".6"/><g fill="#e8801a"><circle cx="104" cy="64" r="1.3"/><circle cx="110" cy="58" r="1.3"/><circle cx="98" cy="70" r="1.3"/></g>` +
        `<path d="M100 46 Q114 32 128 38 Q118 52 100 46Z" fill="#3f9d6b" ${SK2}/><path d="M100 46 Q88 34 76 40 Q86 52 100 46Z" fill="#3f9d6b" ${SK2}/><rect x="97" y="40" width="6" height="8" rx="2" fill="#7a4b2a"/>` },
    { id: 'hagoita', set: 'fuyu', name: '羽子板の子', rarity: 'r', bg: '#ffeef4',
      svg: () => `<path d="M40 152 C30 102 46 54 100 52 C154 54 170 102 160 152Z" fill="${BLACK}" ${SK}/>` +
        cloth('#e0507a') + `<g opacity=".95">${ume(46, 188, 7)}${ume(150, 186, 7)}${ume(132, 200, 5)}${ume(66, 202, 5)}</g>` +
        `<path d="M36 182 Q100 172 164 182 L166 198 Q100 188 34 198Z" fill="#ffd23f" ${SK}/><path d="M36 190 Q100 180 164 190" fill="none" stroke="#e0503f" stroke-width="3"/>` + eri('#fff', '#e0503f') +
        `<circle cx="100" cy="42" r="17" fill="${BLACK}" ${SK}/><path d="M86 42 Q100 34 114 42" fill="none" stroke="#e0503f" stroke-width="4" stroke-linecap="round"/>` +
        head() + face({ eyes: 'up', mouth: 'open' }) +
        `<path d="M46 108 C44 66 70 50 100 50 C130 50 156 66 154 108 L150 92 Q100 82 50 92Z" fill="${BLACK}" ${SK}/>` + shine('M64 66 Q80 56 98 56') +
        // かんざし
        `<path d="M146 70 L150 92 M152 68 L160 88" stroke="#ffd23f" stroke-width="2.5" stroke-linecap="round"/><circle cx="150" cy="94" r="3" fill="#ff8fbc"/><circle cx="160" cy="90" r="3" fill="#ffd23f"/>` +
        ume(144, 64, 11) + ume(126, 58, 7) +
        // 羽子板
        `<g transform="translate(166 150) rotate(16)"><rect x="-5" y="8" width="10" height="38" rx="3" fill="#c9965e" ${SK2}/><path d="M-20 -58 Q0 -70 20 -58 L22 10 Q0 16 -22 10Z" fill="#fff8e8" ${SK}/>` +
        `<path d="M-20 -58 Q0 -70 20 -58 L21 -40 Q0 -50 -21 -40Z" fill="#e0503f"/><circle cx="0" cy="-16" r="11" fill="#ffd23f" ${SK2}/><circle cx="0" cy="-16" r="5" fill="#e0503f"/><path d="M-14 2 Q0 -6 14 2" fill="none" stroke="#4d9dff" stroke-width="3" stroke-linecap="round"/></g>` +
        // 羽根
        `<g transform="translate(34 46) rotate(-20)"><ellipse cx="-8" cy="-14" rx="5" ry="13" fill="#e0503f" ${SK2} transform="rotate(-24 -8 -14)"/><ellipse cx="0" cy="-16" rx="5" ry="14" fill="#ffd23f" ${SK2}/><ellipse cx="8" cy="-14" rx="5" ry="13" fill="#2ec4a6" ${SK2} transform="rotate(24 8 -14)"/><circle cx="0" cy="0" r="6.5" fill="${BLACK}" ${SK2}/><circle cx="-2" cy="-2" r="2" fill="#fff" opacity=".6"/></g>` },
    { id: 'hitsuji', set: 'fuyu', name: 'ひつじ', rarity: 'r', bg: '#fff3e0',
      svg: () => fluffy([[30, 196, 22], [62, 182, 24], [100, 178, 26], [138, 182, 24], [170, 196, 22]], '#fffaf0') +
        fluffy(Array.from({ length: 12 }, (_, i) => { const a = i * 30 * Math.PI / 180; return [+(100 + 56 * Math.cos(a)).toFixed(1), +(110 + 52 * Math.sin(a)).toFixed(1), 18]; }), '#fffaf0') +
        stroke2('M72 72 C54 56 32 66 34 86 C36 102 56 102 58 90 C60 80 50 76 46 84', '#e9c08a', 8) + stroke2('M128 72 C146 56 168 66 166 86 C164 102 144 102 142 90 C140 80 150 76 154 84', '#e9c08a', 8) +
        `<ellipse cx="50" cy="116" rx="18" ry="9" fill="#ffdcc0" ${SK} transform="rotate(24 50 116)"/><ellipse cx="52" cy="116" rx="10" ry="4" fill="#ffb7a8" transform="rotate(24 50 116)"/>` +
        `<ellipse cx="150" cy="116" rx="18" ry="9" fill="#ffdcc0" ${SK} transform="rotate(-24 150 116)"/><ellipse cx="148" cy="116" rx="10" ry="4" fill="#ffb7a8" transform="rotate(-24 150 116)"/>` +
        `<ellipse cx="100" cy="120" rx="40" ry="42" fill="#ffe6cf" ${SK}/>` +
        `<g transform="translate(0 4)">${EYES.smile}</g><ellipse cx="74" cy="132" rx="8" ry="5" fill="#ff7fa0" opacity=".45"/><ellipse cx="126" cy="132" rx="8" ry="5" fill="#ff7fa0" opacity=".45"/>` +
        `<path d="M94 132 Q100 128 106 132 Q100 138 94 132Z" fill="#c98a7a"/><path d="M100 136 L100 142 M90 142 Q95 148 100 142 Q105 148 110 142" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` +
        fluffy([[80, 82, 13], [100, 76, 15], [120, 82, 13]], '#fffaf0') + ume(146, 72, 9) +
        // すずと リボン
        `<path d="M84 166 L70 158 L72 176Z M116 166 L130 158 L128 176Z" fill="#e0503f" ${SK2}/><circle cx="100" cy="174" r="12" fill="#ffd23f" ${SK}/><path d="M90 176 H110" stroke="#c9962a" stroke-width="2.5"/><circle cx="100" cy="181" r="2.5" fill="${INK}"/><path d="M94 168 Q98 164 103 166" fill="none" stroke="#fff" stroke-width="2.5" opacity=".7" stroke-linecap="round"/>` },
    // ---- スーパーレア（七福神） ----
    { id: 'ebisu', set: 'fuyu', name: 'えびす', rarity: 'sr',
      svg: () => glowDef + glow + SCENE.ebisu() +
        stroke2('M44 204 L16 36', '#c9965e', 5) + `<path d="M16 36 Q8 70 22 96" fill="none" stroke="${INK}" stroke-width="1.5" opacity=".6"/>` +
        cloth('#3f7dd0', true) + folds + eri('#ffd23f', '#fff') + `<path d="M14 204 C18 168 56 154 100 154 M186 204 C182 168 144 154 100 154" fill="none" stroke="#ffd23f" stroke-width="3" opacity=".8"/>` +
        `<ellipse cx="44" cy="120" rx="13" ry="18" fill="${SKIN}" ${SK}/><ellipse cx="156" cy="120" rx="13" ry="18" fill="${SKIN}" ${SK}/><circle cx="100" cy="110" r="54" fill="${SKIN}" ${SK}/>` +
        face({ eyes: 'smile', mouth: 'open' }) + `<ellipse cx="70" cy="128" rx="11" ry="7" fill="#ff7fa0" opacity=".35"/><ellipse cx="130" cy="128" rx="11" ry="7" fill="#ff7fa0" opacity=".35"/>` +
        `<path d="M94 158 Q100 164 106 158" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` +
        // 烏帽子（先が折れている）
        `<path d="M58 80 C54 50 74 28 102 28 C126 28 142 42 144 62 L162 54 C166 70 156 82 142 84Z" fill="${BLACK}" ${SK}/><path d="M58 78 Q100 70 142 82" fill="none" stroke="#5a4a6a" stroke-width="3"/>` + shine('M72 56 Q80 38 98 34') +
        // 鯛
        `<g transform="translate(148 176) rotate(-18)"><path d="M28 0 L50 -18 L46 0 L50 18Z" fill="#ff6b5c" ${SK}/><path d="M-12 -18 Q4 -32 20 -16Z" fill="#ff6b5c" ${SK2}/>` +
        `<ellipse cx="0" cy="0" rx="34" ry="20" fill="#ff6b5c" ${SK}/><path d="M-18 -10 Q-14 0 -18 10" fill="none" stroke="#c23a2e" stroke-width="2.5"/>` +
        `<g fill="none" stroke="#ffb0a0" stroke-width="2"><path d="M-6 -8 a4 4 0 0 1 8 0 M6 -8 a4 4 0 0 1 8 0 M0 2 a4 4 0 0 1 8 0 M12 2 a4 4 0 0 1 8 0"/></g>` +
        `<circle cx="-24" cy="-4" r="4" fill="#fff" ${SK2}/><circle cx="-24" cy="-4" r="1.8" fill="${INK}"/><path d="M-34 4 Q-30 8 -26 6" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>` +
        `<ellipse cx="128" cy="178" rx="10" ry="8" fill="${SKIN}" ${SK2}/>` },
    { id: 'daikoku', set: 'fuyu', name: 'だいこく', rarity: 'sr',
      svg: () => glowDef + glow + SCENE.daikoku() +
        `<path d="M12 132 C0 96 22 58 52 60 C76 62 82 96 70 132Z" fill="#fff2d6" ${SK}/><path d="M38 64 Q52 54 64 64" fill="none" stroke="#e0503f" stroke-width="5" stroke-linecap="round"/><path d="M24 92 Q34 86 40 98" fill="none" stroke="#e8d2a6" stroke-width="3" stroke-linecap="round"/>` +
        cloth('#5b4fbf', true) + eri('#ffd23f', '#fff') + `<path d="M14 204 C18 168 56 154 100 154 M186 204 C182 168 144 154 100 154" fill="none" stroke="#ffd23f" stroke-width="3" opacity=".8"/>` +
        `<ellipse cx="44" cy="120" rx="13" ry="18" fill="${SKIN}" ${SK}/><ellipse cx="156" cy="120" rx="13" ry="18" fill="${SKIN}" ${SK}/><circle cx="100" cy="112" r="54" fill="${SKIN}" ${SK}/>` +
        face({ eyes: 'smile', mouth: 'open' }) + `<ellipse cx="70" cy="128" rx="11" ry="7" fill="#ff7fa0" opacity=".35"/><ellipse cx="130" cy="128" rx="11" ry="7" fill="#ff7fa0" opacity=".35"/>` +
        // 大黒ずきん
        `<path d="M42 90 C30 58 64 34 104 36 C146 38 172 62 158 90 Q100 74 42 90Z" fill="#2b2463" ${SK}/><path d="M44 88 Q100 72 156 88" fill="none" stroke="#ffd23f" stroke-width="3"/>` + shine('M62 60 Q78 44 100 42') +
        // 米だわら
        `<g ${SK}><rect x="10" y="172" width="86" height="40" rx="18" fill="#f2d58a"/><rect x="104" y="172" width="86" height="40" rx="18" fill="#f2d58a"/></g>` +
        `<path d="M34 172 V212 M72 172 V212 M128 172 V212 M166 172 V212" stroke="#c98a2e" stroke-width="5"/><path d="M20 186 Q40 182 54 188 M116 186 Q136 182 150 188" fill="none" stroke="#fff" stroke-width="2.5" opacity=".6" stroke-linecap="round"/>` +
        // 打ち出の小づち
        `<g transform="translate(176 144) rotate(22) scale(.9)"><rect x="-4" y="0" width="8" height="44" rx="3" fill="#c9965e" ${SK2}/><rect x="-24" y="-30" width="48" height="30" rx="9" fill="#ffd23f" ${SK}/>` +
        `<rect x="-24" y="-30" width="9" height="30" rx="4" fill="#e0503f" ${SK2}/><rect x="15" y="-30" width="9" height="30" rx="4" fill="#e0503f" ${SK2}/><path d="M0 -24 C-7 -16 -5 -8 0 -6 C5 -8 7 -16 0 -24Z" fill="#fff" stroke="#c9962a" stroke-width="2"/></g>` +
        `<circle cx="162" cy="180" r="10" fill="${SKIN}" ${SK2}/>` },
    { id: 'benten', set: 'fuyu', name: 'べんてん', rarity: 'sr',
      svg: () => glowDef + glow + SCENE.benten() +
        stroke2('M4 176 C20 136 46 132 60 150 M196 176 C180 136 154 132 140 150', '#ffc0da', 9) +
        heianBack + cloth('#ff8fbc') + `<g fill="#fff" opacity=".6"><circle cx="50" cy="186" r="3"/><circle cx="62" cy="196" r="3"/><circle cx="150" cy="186" r="3"/><circle cx="138" cy="196" r="3"/></g>` +
        `<path d="M52 204 L100 152 L148 204Z" fill="#ffd23f" ${SK}/><path d="M58 204 L100 156 L142 204Z" fill="#4d9dff" ${SK}/><path d="M72 204 L100 168 L128 204Z" fill="#fff" ${SK}/><path d="M84 204 L100 180 L116 204Z" fill="#ff8fbc" ${SK}/>` +
        `<circle cx="78" cy="40" r="15" fill="${BLACK}" ${SK}/><circle cx="122" cy="40" r="15" fill="${BLACK}" ${SK}/>` +
        head() + face({ eyes: 'lady' }) + heianFront + shine('M62 66 Q78 54 96 52') +
        // 宝冠
        `<path d="M60 70 L66 46 L82 60 L100 34 L118 60 L134 46 L140 70 Q100 60 60 70Z" fill="#ffd23f" ${SK}/><circle cx="100" cy="56" r="5" fill="#e0503f" ${SK2}/><circle cx="76" cy="62" r="3" fill="#4d9dff"/><circle cx="124" cy="62" r="3" fill="#4d9dff"/>` +
        `<path d="M62 70 L58 90 M138 70 L142 90" stroke="#ffd23f" stroke-width="2.5" stroke-linecap="round"/><circle cx="58" cy="92" r="3" fill="#e0503f"/><circle cx="142" cy="92" r="3" fill="#e0503f"/>` +
        // びわ
        `<g transform="translate(152 184) rotate(24) scale(.82)"><rect x="-5" y="-78" width="10" height="50" rx="3" fill="#9a6334" ${SK2}/><path d="M-5 -78 L-12 -92 L4 -94 L5 -78Z" fill="#7a4b2a" ${SK2}/><path d="M-8 -86 H-14 M-6 -80 H-12" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>` +
        `<path d="M0 -36 C24 -36 30 -6 28 12 C26 30 14 38 0 38 C-14 38 -26 30 -28 12 C-30 -6 -24 -36 0 -36Z" fill="#c9864a" ${SK}/>` +
        `<path d="M-10 -8 a5 3 0 0 0 0 6 M10 -8 a5 3 0 0 1 0 6" fill="none" stroke="${INK}" stroke-width="2"/><rect x="-12" y="18" width="24" height="5" rx="2" fill="#7a4b2a"/><path d="M-3 -78 V20 M1 -78 V20" stroke="#fff6dd" stroke-width="1.2"/></g>` +
        `<ellipse cx="134" cy="190" rx="10" ry="8" fill="${SKIN}" ${SK2}/>` },
    // ================= 限定（set: 'gentei'）ガチャでは出ない。先生が わたす =================
    // id は g_ で始める（データベースのルールで、g_ のスキンは先生だけが わたせる）
    { id: 'g_ryoma', set: 'gentei', name: '坂本龍馬', rarity: 'sr',
      svg: () => glowDef + glow + SCENE.g_ryoma() + cloth('#27375f', true) + folds + eri('#17203c', '#fff') +
        `<path d="M14 204 C18 168 56 154 100 154 M186 204 C182 168 144 154 100 154" fill="none" stroke="#8fb4ff" stroke-width="3" opacity=".7"/>` +
        mon('kikyo', 54, 186, 0.8, '#fff') + mon('kikyo', 146, 186, 0.8, '#fff') +
        // うしろで むすんだ髪（まげ）
        `<path d="M90 50 C80 30 92 12 106 16 C120 20 122 38 112 50Z" fill="${BLACK}" ${SK}/>` +
        head() + face({ brows: 'stern', eyes: 'up' }) +
        // くせのある 前がみ
        `<path d="M50 72 l-14 -4 7 14Z M150 72 l14 -4 -7 14Z" fill="${BLACK}" ${SK2}/>` +
        `<path d="M44 114 C36 62 66 44 100 44 C134 44 164 62 156 114 C153 96 146 84 134 76 C127 86 114 82 108 70 C100 84 84 86 72 74 C60 80 49 96 44 114Z" fill="${BLACK}" ${SK}/>` + shine('M64 66 Q80 52 98 50') +
        `<path d="M90 47 Q101 41 113 47" fill="none" stroke="#f1e7d0" stroke-width="4.5" stroke-linecap="round"/>` +
        // 望遠鏡
        `<g transform="rotate(-30 150 176)"><rect x="120" y="170" width="30" height="13" rx="3" fill="#c9962a" ${SK2}/><rect x="148" y="167" width="26" height="19" rx="3" fill="#ecc05a" ${SK2}/><rect x="172" y="164" width="11" height="25" rx="3" fill="#c9962a" ${SK2}/><path d="M152 171 H170" stroke="#fff" stroke-width="2.5" opacity=".6" stroke-linecap="round"/></g>` +
        `<ellipse cx="132" cy="186" rx="10" ry="8" fill="${SKIN}" ${SK2}/>` },
  ];

  const RARITY = {
    n: { label: 'ふつう', weight: 60 },
    r: { label: 'レア', weight: 30 },
    sr: { label: 'スーパーレア', weight: 10 },
  };

  function get(id) { return SKINS.find((x) => x.id === id) || null; }

  function render(id, title) {
    const x = get(id);
    if (!x) return '';
    const label = title ? ' role="img" aria-label="' + String(title).replace(/[&<>"]/g, '') + '"' : ' aria-hidden="true"';
    // ふつう・レアは うしろに けしき。スーパーレアは svg() の中で光のあとに重ねる
    const scene = x.rarity !== 'sr' && SCENE[x.id] ? SCENE[x.id]() : '';
    return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"${label}><rect width="200" height="200" fill="${x.bg || '#fff6dd'}"/>${scene}${x.svg()}</svg>`;
  }

  // スキンのグループ（偉人＝'ijin'、冬・お正月＝'fuyu'、限定＝'gentei'）
  const setOf = (s) => s.set || 'ijin';
  function inSet(set) { return set ? SKINS.filter((s) => setOf(s) === set) : SKINS; }

  // ガチャを1回引く（minRarity が 'r' ならレア以上だけ。set をわたすと そのグループからだけ）
  function draw(minRarity, set) {
    const keys = minRarity === 'r' ? ['r', 'sr'] : ['n', 'r', 'sr'];
    const total = keys.reduce((s, k) => s + RARITY[k].weight, 0);
    let x = Math.random() * total;
    let rarity = keys[keys.length - 1];
    for (const k of keys) {
      if (x < RARITY[k].weight) { rarity = k; break; }
      x -= RARITY[k].weight;
    }
    const pool = inSet(set).filter((s) => s.rarity === rarity);
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function owned(map) {
    const o = map || {};
    return SKINS.filter((s) => o[s.id]);
  }

  window.Skins = { SKINS, RARITY, get, render, draw, owned, inSet, setOf };
})();
