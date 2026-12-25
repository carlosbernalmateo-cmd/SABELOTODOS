import React from 'react';

/* Paletas tipo «póster» para cada juego */
export const POSTER = {
  fb: { bg: 'fb-pitch from-emerald-600 to-emerald-900', glow: 'shadow-emerald-700/30', ink: 'text-emerald-950', ring: 'ring-emerald-300/50' },
  g1: { bg: 'from-emerald-400 via-teal-500 to-cyan-700', glow: 'shadow-emerald-500/30', ink: 'text-emerald-950', ring: 'ring-emerald-300/50' },
  g2: { bg: 'from-indigo-500 via-blue-600 to-slate-900', glow: 'shadow-indigo-500/30', ink: 'text-indigo-950', ring: 'ring-indigo-300/50' },
  g3: { bg: 'from-amber-300 via-orange-400 to-rose-500', glow: 'shadow-orange-500/30', ink: 'text-orange-950', ring: 'ring-amber-200/60' },
  g4: { bg: 'from-fuchsia-500 via-violet-600 to-indigo-800', glow: 'shadow-violet-500/30', ink: 'text-violet-950', ring: 'ring-fuchsia-300/50' },
  g7: { bg: 'from-sky-400 via-blue-500 to-indigo-700', glow: 'shadow-sky-500/30', ink: 'text-sky-950', ring: 'ring-sky-200/60' },
  g8: { bg: 'from-yellow-300 via-amber-500 to-red-600', glow: 'shadow-amber-500/30', ink: 'text-amber-950', ring: 'ring-amber-200/60' },
  g10: { bg: 'from-sky-500 via-blue-700 to-slate-900', glow: 'shadow-sky-500/30', ink: 'text-sky-950', ring: 'ring-sky-200/60' },
  g30: { bg: 'from-fuchsia-500 via-violet-600 to-slate-900', glow: 'shadow-fuchsia-500/30', ink: 'text-fuchsia-950', ring: 'ring-fuchsia-200/60' },
  g29: { bg: 'from-violet-500 via-indigo-600 to-slate-900', glow: 'shadow-violet-500/30', ink: 'text-violet-950', ring: 'ring-violet-200/60' },
  g24: { bg: 'from-rose-500 via-red-700 to-slate-900', glow: 'shadow-rose-500/30', ink: 'text-rose-950', ring: 'ring-rose-200/60' },
  g23: { bg: 'from-pink-500 via-purple-600 to-slate-900', glow: 'shadow-purple-500/30', ink: 'text-purple-950', ring: 'ring-pink-200/60' },
  g26: { bg: 'from-orange-400 via-rose-600 to-slate-900', glow: 'shadow-rose-500/30', ink: 'text-rose-950', ring: 'ring-rose-200/60' },
  g22: { bg: 'from-teal-400 via-emerald-600 to-slate-900', glow: 'shadow-teal-500/30', ink: 'text-teal-950', ring: 'ring-teal-200/60' },
  g11: { bg: 'from-amber-400 via-orange-500 to-rose-600', glow: 'shadow-orange-500/30', ink: 'text-orange-950', ring: 'ring-amber-200/60' },
  g9: { bg: 'from-slate-800 via-rose-900 to-black', glow: 'shadow-rose-900/40', ink: 'text-rose-950', ring: 'ring-rose-200/60' },
  g28: { bg: 'from-blue-400 via-indigo-600 to-slate-900', glow: 'shadow-blue-500/30', ink: 'text-blue-950', ring: 'ring-blue-200/60' },
  g5: { bg: 'from-sky-400 via-cyan-500 to-emerald-500', glow: 'shadow-cyan-500/30', ink: 'text-cyan-950', ring: 'ring-sky-200/60' },
  g12: { bg: 'from-orange-400 via-rose-500 to-red-700', glow: 'shadow-orange-500/30', ink: 'text-orange-950', ring: 'ring-orange-200/60' },
  g13: { bg: 'from-amber-300 via-orange-500 to-red-600', glow: 'shadow-orange-500/30', ink: 'text-orange-950', ring: 'ring-amber-200/60' },
  g14: { bg: 'from-cyan-400 via-sky-500 to-blue-700', glow: 'shadow-sky-500/30', ink: 'text-sky-950', ring: 'ring-sky-200/60' },
  g15: { bg: 'from-rose-500 via-red-600 to-stone-900', glow: 'shadow-rose-500/30', ink: 'text-rose-950', ring: 'ring-rose-200/60' },
  g16: { bg: 'from-indigo-400 via-violet-600 to-fuchsia-800', glow: 'shadow-indigo-500/30', ink: 'text-indigo-950', ring: 'ring-indigo-200/60' },
  g17: { bg: 'from-teal-400 via-cyan-600 to-slate-800', glow: 'shadow-teal-500/30', ink: 'text-teal-950', ring: 'ring-teal-200/60' },
  g18: { bg: 'from-slate-500 via-slate-700 to-zinc-900', glow: 'shadow-slate-500/30', ink: 'text-slate-950', ring: 'ring-slate-200/60' },
  g19: { bg: 'from-lime-400 via-emerald-500 to-teal-700', glow: 'shadow-emerald-500/30', ink: 'text-emerald-950', ring: 'ring-lime-200/60' },
  g20: { bg: 'from-emerald-400 via-green-600 to-sky-800', glow: 'shadow-emerald-500/30', ink: 'text-emerald-950', ring: 'ring-emerald-200/60' },
  g21: { bg: 'from-green-500 via-emerald-700 to-green-950', glow: 'shadow-green-600/30', ink: 'text-green-950', ring: 'ring-green-200/60' },
  g25: { bg: 'from-fuchsia-500 via-rose-600 to-red-900', glow: 'shadow-rose-500/30', ink: 'text-rose-950', ring: 'ring-rose-200/60' },
  g27: { bg: 'from-red-400 via-rose-600 to-slate-900', glow: 'shadow-rose-500/30', ink: 'text-rose-950', ring: 'ring-rose-200/60' },
  g6: { bg: 'from-rose-400 via-pink-500 to-purple-700', glow: 'shadow-rose-500/30', ink: 'text-rose-950', ring: 'ring-rose-200/60' },
};

/* Ilustraciones grandes de cada póster (blanco translúcido sobre el degradado) */
export function PosterArt({ id, className = '' }) {
  const W = { fill: 'none', stroke: 'white', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' };
  if (id === 'g1') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true">
    <g className="art-float"><circle cx="128" cy="78" r="56" fill="white" fillOpacity=".14" {...W} strokeOpacity=".8" />
      <path d="M72 78h112M128 22c22 18 22 94 0 112M128 22c-22 18-22 94 0 112M80 50h96M80 106h96" {...W} strokeOpacity=".55" /></g>
    <g className="art-float-2"><rect x="18" y="26" width="62" height="40" rx="6" fill="white" fillOpacity=".92" /><rect x="18" y="26" width="21" height="40" fill="#10b981" /><rect x="59" y="26" width="21" height="40" fill="#f43f5e" /></g>
    <g transform="rotate(-14 60 120)"><g className="art-float-3"><rect x="30" y="104" width="64" height="26" rx="5" fill="none" stroke="white" strokeWidth="3.5" /><text x="62" y="122" textAnchor="middle" fontSize="13" fontWeight="900" fill="white" letterSpacing="2">MENTIRA</text></g></g>
  </svg>;
  if (id === 'g2') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true">
    <g transform="rotate(-6 120 80)"><g className="art-float"><rect x="70" y="18" width="110" height="128" rx="4" fill="#fbf8f1" />
      <rect x="80" y="30" width="90" height="10" fill="#1e1b4b" /><g fill="#1e1b4b" fillOpacity=".35">{[50, 58, 66, 74].map(y => <rect key={y} x="80" y={y} width="90" height="4" rx="2" />)}</g>
      <rect x="80" y="86" width="40" height="30" fill="#6366f1" fillOpacity=".55" /><g fill="#1e1b4b" fillOpacity=".3">{[88, 96, 104, 112, 120, 128].map(y => <rect key={y} x="126" y={y} width="44" height="4" rx="2" />)}</g></g></g>
    <g className="art-float-2"><path d="M44 40c-14 0-24 10-24 24 0 18 24 42 24 42s24-24 24-42c0-14-10-24-24-24z" fill="white" fillOpacity=".95" /><circle cx="44" cy="64" r="9" fill="#4f46e5" /></g>
    <g className="art-float-3" {...W}><path d="M30 130h46M53 112v36M36 118l-8 16h16zM70 118l-8 16h16z" /></g>
  </svg>;
  if (id === 'g3') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true">
    <g className="art-float"><rect x="10" y="96" width="186" height="44" rx="5" fill="white" fillOpacity=".95" />
      {Array.from({ length: 31 }, (_, i) => <line key={i} x1={18 + i * 6} x2={18 + i * 6} y1="96" y2={i % 10 === 0 ? 124 : i % 5 === 0 ? 116 : 106} stroke="#7c2d12" strokeWidth={i % 10 === 0 ? 2 : 1} strokeOpacity={i % 10 === 0 ? .9 : .45} />)}
      <line x1="104" x2="104" y1="90" y2="140" stroke="#1c1917" strokeWidth="3.5" /></g>
    <g className="art-hop" style={{ transformOrigin: '104px 88px' }}><path d="M92 50q-1-4 3-4l18-1q4 0 4 4l1 26q0 4-4 4l-18 1q-4 0-4-4z" fill="white" stroke="#1c1917" strokeWidth="2.4" strokeLinejoin="round" />
      <circle cx="99" cy="60" r="2.2" fill="#1c1917" /><circle cx="110" cy="59.5" r="2.2" fill="#1c1917" /><path d="M98 68q6 5 12 0" fill="none" stroke="#1c1917" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M99 80l-2 10M110 80l2 10" stroke="#1c1917" strokeWidth="2.4" strokeLinecap="round" /><path d="M91 60l-9-9M119 59l9-9" stroke="#1c1917" strokeWidth="2.4" strokeLinecap="round" /></g>
    <g className="art-float-2" fill="white"><text x="20" y="40" fontSize="30" fontWeight="900" fillOpacity=".9">×10</text></g>
  </svg>;
  if (id === 'g4') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true">
    {[['#f43f5e', 20, 40, 'M0 14L10 -4L20 14Z'], ['#0ea5e9', 108, 34, 'M10 -4L22 8L10 20L-2 8Z'], ['#facc15', 28, 96, 'C'], ['#22c55e', 116, 92, 'S']].map(([c, x, y, sh], i) =>
      <g key={i} transform={`translate(${x} ${y})`}><g className={i % 2 ? 'art-float-2' : 'art-float'}><rect width="76" height="44" rx="10" fill={c} /><rect y="38" width="76" height="6" rx="3" fill="black" fillOpacity=".2" />
        <g transform="translate(14 13)" fill="white">{sh === 'C' ? <circle cx="9" cy="9" r="9" /> : sh === 'S' ? <rect width="17" height="17" rx="2" /> : <path d={sh} />}</g>
        <rect x="38" y="18" width="28" height="7" rx="3.5" fill="white" fillOpacity=".75" /></g></g>)}
    <g className="art-spin" style={{ transformOrigin: '176px 24px' }}><circle cx="176" cy="24" r="16" fill="none" stroke="white" strokeOpacity=".3" strokeWidth="5" /><path d="M176 8a16 16 0 0 1 16 16" fill="none" stroke="#fde047" strokeWidth="5" strokeLinecap="round" /></g>
  </svg>;
  if (id === 'g7') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true">
    <g className="art-float"><rect x="20" y="40" width="170" height="100" rx="10" fill="white" fillOpacity=".18" stroke="white" strokeOpacity=".6" strokeWidth="2" />
      <path d="M40 70q12-14 30-6t24 2 18 14 10 18-20 12-30-6-24-8-8-26z" fill="white" fillOpacity=".9" /><path d="M120 58q16-8 30 0t18 18-8 22-26 4-18-14 4-30z" fill="white" fillOpacity=".75" /><path d="M150 110q10 2 14 10t-6 12-14-6 6-16z" fill="white" fillOpacity=".6" /></g>
    <g transform="translate(96 20)"><g className="art-hop" style={{ transformOrigin: '12px 60px' }}><path d="M12 60C4 48 0 40 0 30a12 12 0 1 1 24 0c0 10-4 18-12 30z" fill="#f43f5e" stroke="white" strokeWidth="2.5" /><circle cx="12" cy="29" r="5" fill="white" /></g></g>
    <g className="art-float-2"><circle cx="112" cy="84" r="16" fill="none" stroke="#fde047" strokeWidth="3" strokeDasharray="4 4" /></g>
  </svg>;
  if (id === 'g8') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true">
    <line x1="40" y1="14" x2="40" y2="156" stroke="white" strokeWidth="4" strokeLinecap="round" /><circle cx="40" cy="12" r="5" fill="white" />
    <g className="flag-wave-svg"><rect x="42" y="18" width="120" height="78" rx="3" fill="white" fillOpacity=".95" /><rect x="42" y="18" width="40" height="78" fill="#2563eb" /><rect x="122" y="18" width="40" height="78" fill="#ef4444" /></g>
    <g className="art-float-2"><rect x="120" y="104" width="64" height="44" rx="5" fill="#15803d" stroke="white" strokeWidth="2" /><circle cx="152" cy="126" r="10" fill="#fde047" /></g>
    <g className="art-float-3"><rect x="70" y="112" width="40" height="28" rx="3" fill="white" fillOpacity=".9" /><circle cx="90" cy="126" r="8" fill="#dc2626" /></g>
  </svg>;
  if (id === 'g10') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true">
    <rect x="30" y="110" width="140" height="10" rx="2" fill="white" fillOpacity=".9" /><rect x="40" y="62" width="14" height="48" fill="white" fillOpacity=".85" /><rect x="70" y="62" width="14" height="48" fill="white" fillOpacity=".85" /><rect x="116" y="62" width="14" height="48" fill="white" fillOpacity=".85" /><rect x="146" y="62" width="14" height="48" fill="white" fillOpacity=".85" />
    <path d="M30 62 100 24l70 38z" fill="white" /><g className="art-float-2"><circle cx="100" cy="46" r="8" fill="#fde047" /></g>
  </svg>;
  if (id === 'g11') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true">
    <g className="art-float-2"><rect x="30" y="70" width="56" height="70" rx="8" fill="white" fillOpacity=".92" /><rect x="114" y="30" width="56" height="110" rx="8" fill="white" /></g>
    <path d="M58 56l10-14 10 14z" fill="#fde047" /><path d="M142 16l10 14h-20z" fill="#22c55e" />
  </svg>;
  if (id === 'g30') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true">
    <g className="art-float">{['P', 'A', 'R', '', 'N', '', 'S', 'O', 'L', '', 'M', 'A', 'R', '', 'O', '', 'L', '', 'U', 'Z'].map((ch, i) => { const x = 40 + (i % 5) * 28, y = 24 + Math.floor(i / 5) * 28;
      return <g key={i}><rect x={x} y={y} width="26" height="26" rx="4" fill={ch ? '#fff' : '#0f172a'} fillOpacity={ch ? .95 : .8} /><text x={x + 13} y={y + 19} textAnchor="middle" fontSize="16" fontWeight="900" fill="#4c1d95">{ch}</text></g>; })}</g>
  </svg>;
  if (id === 'g29') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true">
    <g className="art-float">{['#fcd34d', '#34d399', '#38bdf8', '#a78bfa'].map((c, r) => [0, 1, 2, 3].map(k => <rect key={r + '-' + k} x={44 + k * 36} y={14 + r * 34} width="31" height="29" rx="7" fill={r < 2 ? c : (r + k) % 3 ? '#fff' : c} fillOpacity=".95" />))}</g>
  </svg>;
  if (id === 'g24') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true">
    <g className="art-float" fill="white">{[[52, 88], [96, 76]].map(([x, y]) => <g key={x} fillOpacity=".85"><circle cx={x} cy={y} r="17" /><path d={`M${x - 26} ${y + 62}c4-30 14-40 26-40s22 10 26 40z`} /></g>)}</g>
    <g className="art-float-2"><circle cx="145" cy="62" r="24" fill="#0f172a" /><path d="M110 150c5-42 18-58 35-58s30 16 35 58z" fill="#0f172a" />
      <path d="M128 56q17-9 34 0-1 14-10 12l-7-6-7 6q-9 2-10-12z" fill="#fde047" /></g>
  </svg>;
  if (id === 'g26') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true">
    <g className="art-float"><rect x="58" y="22" width="126" height="108" rx="12" fill="white" fillOpacity=".95" />
      <path d="M82 104V72l22-20 22 20v32zM98 104V88h12v16" fill="none" stroke="#111" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="158" cy="50" r="12" fill="none" stroke="#f97316" strokeWidth="5" /><path d="M78 118q14-10 28 0t28 0 28 0" fill="none" stroke="#2563eb" strokeWidth="5" strokeLinecap="round" /></g>
    <g className="art-float-2" transform="translate(30 92) rotate(40)"><rect x="-7" y="-46" width="14" height="52" rx="4" fill="#fde047" /><path d="M-7 8h14L0 30z" fill="#111" /></g>
  </svg>;
  if (id === 'g23') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true">
    <g className="art-float"><circle cx="124" cy="62" r="34" fill="white" fillOpacity=".16" {...W} strokeOpacity=".8" />
      <path d="M64 148c6-34 30-48 60-48s54 14 60 48" fill="white" fillOpacity=".12" {...W} strokeOpacity=".8" />
      <path d="M112 52c0-16 26-18 26-1 0 11-14 10-14 22" {...W} strokeWidth="5" /><circle cx="124" cy="84" r="3.5" fill="white" /></g>
  </svg>;
  if (id === 'g22') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true">
    <g className="art-float"><g transform="translate(46 -6) scale(.8)"><path d="M27,25L28,26L31,26L33,24L37,26L39,24L41,22L40,20L42,18L44,16L45,17L45,20L47,23L49,23L49,25L50,26L51,28L52,27L52,25L52,24L54,21L55,20L55,16L57,16L58,19L59,20L60,20L62,19L64,19L65,21L66,21L65,17L66,14L67,14L68,15L70,15L70,13L70,10L73,10L74,11L76,12L77,11L79,9L80,8L84,8L87,8L92,6L92,6L91,8L91,9L94,13L95,13L98,14L104,15L108,16L111,16L110,17L108,19L107,21L110,22L110,23L108,25L109,26L110,26L109,29L111,30L113,32L111,33L112,32L110,30L109,30L108,31L105,30L103,32L101,33L99,34L96,35L95,35L96,34L96,34L93,36L92,39L93,40L94,43L96,44L95,47L94,47L93,47L93,49L93,54L95,58L96,60L98,62L101,63L106,68L109,69L110,70L112,73L113,77L115,83L116,86L118,89L123,93L128,97L132,99L135,99L143,98L146,99L146,100L145,101L142,104L142,106L144,107L151,111L159,113L161,115L164,117L171,120L172,122L177,125L179,127L179,129L177,135L176,134L174,133L170,127L165,127L162,125L161,123L159,123L157,124L156,127L154,131L152,136L152,138L153,140L157,140L159,142L161,144L161,148L162,151L161,152L159,152L156,153L154,155L154,156L154,160L154,162L150,165L148,168L147,171L142,171L141,169L141,167L142,165L144,164L145,161L144,159L145,157L149,156L149,152L147,151L146,145L143,140L142,136L141,134L139,133L135,133L130,130L130,128L130,127L129,124L127,122L125,123L123,123L122,123L123,121L121,119L118,119L117,119L115,114L113,112L111,112L106,111L104,112L101,109L98,108L92,102L90,99L87,97L84,93L83,92L80,91L78,91L78,90L78,88L75,85L74,84L72,81L70,81L70,77L69,73L67,71L66,64L66,63L64,61L60,60L54,56L53,55L50,54L48,53L45,55L41,58L38,62L37,63L34,64L31,64L30,63L32,61L33,59L33,57L29,58L26,56L24,55L23,54L23,52L23,51L25,48L25,47L25,45L22,43L21,39L22,39L24,39L25,38L27,37L28,35L26,33L25,30L24,29L24,27ZM96,64L96,62L95,63ZM140,166L139,169L136,174L134,180L134,182L136,184L135,185L137,186L137,188L135,190L134,192L134,194L131,193L130,194L126,192L124,189L120,187L117,187L115,186L112,184L109,183L106,180L104,180L102,179L99,179L97,177L95,174L97,170L99,169L100,168L102,170L104,169L104,168L106,167L108,168L109,168L111,169L113,171L115,171L118,170L122,170L125,170L127,169L128,168L130,167L134,167L136,166L137,166L139,165L141,165ZM57,118L57,119L59,124L59,126L57,129L57,132L56,146L55,149L54,150L51,148L49,148L48,148L47,151L47,152L45,153L42,153L41,152L39,148L39,143L40,141L40,138L41,138L41,136L40,135L39,135L39,133L40,131L41,128L40,127L39,124L37,121L37,119L38,117L39,118L41,118L42,118L46,116L48,114L50,113L52,111L52,112L55,113L56,115L57,116L56,117Z" fill="white" fillOpacity=".92" /></g></g>
    <g className="art-float-2"><circle cx="160" cy="40" r="14" fill="#fde047" /><text x="160" y="47" fontSize="20" fontWeight="900" textAnchor="middle" fill="#7c2d12">?</text></g>
  </svg>;
  if (id === 'g9') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true">
    <g className="art-float"><g transform="translate(70 18) rotate(6)">{[0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => <rect key={r + '-' + c} x={c * 26} y={r * 26} width="26" height="26" fill={['#fde68a', '#bbf7d0', '#c7d2fe', '#fbcfe8'][(r > 1 ? 2 : 0) + (c > 1 ? 1 : 0)]} stroke="#0f172a" strokeOpacity=".25" />))}
      <path d="M0 0h104v104H0zM52 0v104M0 52h104" fill="none" stroke="#0f172a" strokeWidth="3" />
      <text x="13" y="20" fontSize="15" textAnchor="middle">💀</text><text x="39" y="72" fontSize="15" textAnchor="middle">🔪</text><text x="91" y="46" fontSize="15" textAnchor="middle">🪑</text></g></g>
    <g className="art-float-2" transform="translate(40 92)"><circle r="20" fill="white" fillOpacity=".15" stroke="white" strokeWidth="5" /><line x1="14" y1="14" x2="34" y2="34" stroke="white" strokeWidth="8" strokeLinecap="round" /></g>
  </svg>;
  if (id === 'g28') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true"><g className="art-float">
    {[...'ABCDEFGHIJKLMN'].map((ch, i) => { const a = i / 14 * 2 * Math.PI - Math.PI / 2, x = 112 + 62 * Math.cos(a), y = 78 + 62 * Math.sin(a), c = i < 4 ? '#22c55e' : i === 4 ? '#facc15' : i === 7 ? '#f43f5e' : 'rgba(255,255,255,.22)';
      return <g key={ch}><circle cx={x} cy={y} r="13" fill={c} stroke="white" strokeWidth="2" /><text x={x} y={y + 5} textAnchor="middle" fontSize="13" fontWeight="900" fill="white">{ch}</text></g>; })}
  </g></svg>;
  if (id === 'g5') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true">
    {['G', 'L', 'O', 'B', 'O'].map((ch, i) => { const col = ['#22c55e', '#facc15', '#94a3b8', '#22c55e', '#22c55e'][i];
      return <g key={i} className="art-flip" style={{ animationDelay: `${i * 0.15}s`, transformOrigin: `${24 + i * 34}px 70px` }}><rect x={8 + i * 34} y="54" width="30" height="32" rx="5" fill={col} stroke="white" strokeWidth="2" /><text x={23 + i * 34} y="77" textAnchor="middle" fontSize="20" fontWeight="900" fill="white">{ch}</text></g>; })}
    {[0, 1, 2, 3, 4].map(i => <rect key={i} x={8 + i * 34} y="94" width="30" height="32" rx="5" fill="white" fillOpacity=".18" stroke="white" strokeOpacity=".6" strokeWidth="2" />)}
    {[0, 1, 2, 3, 4].map(i => <rect key={'t' + i} x={8 + i * 34} y="14" width="30" height="32" rx="5" fill="white" fillOpacity=".12" stroke="white" strokeOpacity=".4" strokeWidth="2" />)}
  </svg>;
  if (id === 'g12') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true">
    <g transform="rotate(-6 120 80)"><g className="art-float"><rect x="78" y="18" width="104" height="128" rx="14" fill="white" fillOpacity=".95" />
      <rect x="90" y="30" width="80" height="30" rx="6" fill="#7c2d12" /><text x="164" y="52" textAnchor="end" fontSize="18" fontWeight="900" fill="#fed7aa">144</text>
      {[0, 1, 2].map(r => [0, 1, 2, 3].map(c => <rect key={r + '-' + c} x={90 + c * 21} y={70 + r * 24} width="16" height="18" rx="4" fill={c === 3 ? '#f97316' : '#fdba74'} fillOpacity={c === 3 ? 1 : .7} />))}</g></g>
    <g className="art-float-2" fill="white"><text x="10" y="56" fontSize="34" fontWeight="900">12×12</text><text x="22" y="112" fontSize="28" fontWeight="900" fillOpacity=".75">÷ + −</text></g>
  </svg>;
  if (id === 'g13') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true"><g className="art-float">
    {[[40,20,'2','#fde68a'],[84,20,'4','#fcd34d'],[40,64,'8','#fb923c'],[84,64,'16','#f97316'],[128,64,'2048','#ef4444'],[84,108,'32','#ea580c']].map(([x,y,t,c],i)=><g key={i}><rect x={x} y={y} width="40" height="40" rx="7" fill={c}/><text x={x+20} y={y+26} textAnchor="middle" fontSize={t.length>3?12:t.length>1?17:20} fontWeight="900" fill="white">{t}</text></g>)}</g></svg>;
  if (id === 'g14') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true"><g className="art-float">
    {[0,1,2].map(r=>[0,1,2].map(c=><rect key={r+'-'+c} x={26+c*50} y={14+r*46} width="42" height="38" rx="7" fill="white" fillOpacity={(r+c)%2?.28:.9}/>))}
    <text x="47" y="40" textAnchor="middle" fontSize="22">🇪🇸</text><text x="147" y="86" textAnchor="middle" fontSize="22">🇪🇸</text><text x="97" y="132" textAnchor="middle" fontSize="20" fontWeight="900" fill="#fff">?</text></g></svg>;
  if (id === 'g15') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true"><g className="art-float" stroke="white" strokeWidth="5" fill="none" strokeLinecap="round">
    <path d="M30 144h70M65 144V20h66v18"/><circle cx="131" cy="52" r="13"/><path d="M131 65v36M131 74l-16 14M131 74l16 14M131 101l-14 22M131 101l14 22"/></g>
    <g fill="white" fontSize="22" fontWeight="900"><text x="20" y="40" fillOpacity=".7">_ A _</text></g></svg>;
  if (id === 'g16') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true"><g className="art-float">
    <path d="M30 130V30" stroke="white" strokeWidth="4" strokeLinecap="round"/>
    {[[40,26,120],[40,58,90],[40,90,130],[40,122,70]].map(([x,y,w],i)=><g key={i}><circle cx="30" cy={y+10} r="7" fill="white"/><rect x={x+10} y={y} width={w} height="22" rx="7" fill="white" fillOpacity={.95-i*.15}/></g>)}</g></svg>;
  if (id === 'g17') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true"><g className="art-float">
    {Array.from({length:25}).map((_,i)=>{const r=Math.floor(i/5),c=i%5;const on=[[0,2],[1,1],[1,2],[1,3],[2,0],[2,1],[2,2],[2,3],[2,4],[3,1],[3,3],[4,0],[4,4]].some(([a,b])=>a===r&&b===c);return <rect key={i} x={64+c*24} y={34+r*24} width="21" height="21" rx="4" fill="white" fillOpacity={on?.95:.2}/>})}
    <g fill="white" fontSize="11" fontWeight="800" fillOpacity=".85"><text x="70" y="26">1</text><text x="94" y="26">3</text><text x="118" y="26">5</text><text x="142" y="26">2</text><text x="166" y="26">1</text><text x="46" y="50">1</text><text x="38" y="74">3</text></g></g></svg>;
  if (id === 'g18') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true"><g className="art-float">
    {Array.from({length:16}).map((_,i)=>{const r=Math.floor(i/4),c=i%4;return <rect key={i} x={40+c*34} y={14+r*34} width="31" height="31" rx="5" fill="white" fillOpacity={(r+c)%3===0?.3:.85}/>})}
    <circle cx="108" cy="82" r="11" fill="#111827"/><path d="M108 66v32M92 82h32" stroke="#111827" strokeWidth="3"/>
    <path d="M146 40v22M146 40l14 6-14 6" fill="#ef4444" stroke="#ef4444" strokeWidth="3"/></g></svg>;
  if (id === 'g19') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true"><g className="art-float">
    {'MAPAMUNDI'.split('').map((ch,i)=><text key={i} x={14+i*20} y="44" fontSize="22" fontWeight="900" fill="white">{ch}</text>)}
    {'ROSAUNEBA'.split('').map((ch,i)=><text key={i} x={14+i*20} y="80" fontSize="22" fontWeight="800" fill="white" fillOpacity=".5">{ch}</text>)}
    {'LATIMOCRE'.split('').map((ch,i)=><text key={i} x={14+i*20} y="116" fontSize="22" fontWeight="800" fill="white" fillOpacity=".5">{ch}</text>)}
    <rect x="8" y="22" width="184" height="30" rx="15" fill="none" stroke="#fde047" strokeWidth="3.5"/></g></svg>;
  if (id === 'g27') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true"><g className="art-float">
    <path d="M78 14h56l39 39v56l-39 39H78l-39-39V53z" fill="#dc2626" stroke="white" strokeWidth="6" strokeLinejoin="round" />
    <text x="106" y="96" textAnchor="middle" fontSize="42" fontWeight="900" fill="white">STOP</text></g></svg>;
  if (id === 'g20') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true"><g className="art-float">
    <path d="M30 40l50-18 40 14 46-8 6 42-30 26-42-6-34 22-34-24z" fill="white" fillOpacity=".25" stroke="white" strokeWidth="3" strokeLinejoin="round"/>
    <path d="M80 22l8 44-20 36M120 36l-6 42 40 8M88 66h26" stroke="white" strokeWidth="2.5" fill="none"/>
    <path d="M36 124q40-50 80-24t60-30" stroke="#fde047" strokeWidth="4" strokeDasharray="2 8" strokeLinecap="round" fill="none"/><circle cx="36" cy="124" r="7" fill="#fde047"/><circle cx="176" cy="70" r="7" fill="#fff"/></g></svg>;
  if (id === 'g25') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true"><g className="art-float">
    <path d="M40 24h120a16 16 0 0116 16v62a16 16 0 01-16 16H96l-30 26v-26H40a16 16 0 01-16-16V40a16 16 0 0116-16z" fill="white" fillOpacity=".92"/>
    <g fill="#9f1239"><rect x="52" y="46" width="96" height="14" rx="7"/><rect x="62" y="70" width="76" height="9" rx="4.5" fillOpacity=".45"/><rect x="70" y="87" width="60" height="9" rx="4.5" fillOpacity=".45"/></g>
    <circle cx="158" cy="112" r="28" fill="#fde047"/><circle cx="158" cy="112" r="15" fill="none" stroke="#7f1d1d" strokeWidth="6"/><path d="M147 101l22 22" stroke="#7f1d1d" strokeWidth="6"/></g></svg>;
  if (id === 'g21') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true"><g className="art-float">
    {[[30,40,-12,'7','♠','#111'],[70,30,-2,'Q','♥','#dc2626'],[110,28,8,'A','♦','#dc2626'],[142,40,18,'K','♣','#111']].map(([x,y,r,t,s,c],i)=><g key={i} transform={`rotate(${r} ${x+22} ${y+36})`}><rect x={x} y={y} width="44" height="64" rx="7" fill="white"/><text x={x+7} y={y+20} fontSize="17" fontWeight="900" fill={c}>{t}</text><text x={x+22} y={y+54} textAnchor="middle" fontSize="26" fill={c}>{s}</text></g>)}</g></svg>;
  if (id === 'g6') return <svg viewBox="0 0 200 160" className={className} aria-hidden="true">
    <g transform="rotate(8 120 80)"><g className="art-float"><rect x="62" y="20" width="120" height="120" rx="10" fill="white" fillOpacity=".95" />
      <path d="M102 20v120M142 20v120M62 60h120M62 100h120" stroke="#9f1239" strokeWidth="2.5" /><path d="M75 20v120M89 20v120M115 20v120M129 20v120M155 20v120M169 20v120M62 33h120M62 47h120M62 73h120M62 87h120M62 113h120M62 127h120" stroke="#9f1239" strokeOpacity=".2" strokeWidth="1" />
      {[[68, 31, '5'], [94, 45, '3'], [121, 58, '7'], [161, 31, '1'], [81, 85, '9'], [135, 98, '2'], [148, 125, '8'], [68, 125, '4']].map(([x, y, t], i) => <text key={i} x={x} y={y} fontSize="12" fontWeight="800" fill="#4c0519">{t}</text>)}
      <rect x="115" y="73" width="14" height="14" fill="#f43f5e" fillOpacity=".35" /></g></g>
    <g className="art-float-2" fill="white"><text x="14" y="58" fontSize="40" fontWeight="900">9</text><text x="26" y="118" fontSize="26" fontWeight="900" fillOpacity=".7">×9</text></g>
  </svg>;
  return null;
}

/* Collage del inicio: piezas de cada juego flotando */
export function HeroCollage() {
  return <div className="relative w-full h-full pointer-events-none select-none" aria-hidden="true">
    <div className="absolute right-[6%] top-[6%] w-44 rotate-[8deg] art-float"><div className="rounded-2xl bg-white/90 dark:bg-white/10 backdrop-blur shadow-2xl ring-1 ring-black/5 dark:ring-white/10 p-3">
      <div className="flex gap-1">{['M', 'U', 'N', 'D', 'O'].map((c, i) => <span key={i} className={`flex-1 aspect-square grid place-items-center rounded-md text-white text-sm font-black ${i === 1 ? 'bg-amber-400' : i === 3 ? 'bg-slate-400' : 'bg-emerald-500'}`}>{c}</span>)}</div></div></div>
    <div className="absolute left-[4%] top-[14%] w-40 -rotate-[10deg] art-float-2"><div className="rounded-2xl overflow-clip shadow-2xl ring-1 ring-black/5"><div className="h-16 flex flex-col"><div className="flex-1 bg-[#c60b1e]" /><div className="flex-[2] bg-[#ffc400]" /><div className="flex-1 bg-[#c60b1e]" /></div>
      <div className="bg-white dark:bg-slate-900 p-2.5 text-[11px] font-bold text-stone-700 dark:text-slate-200">¿Verdad o mentira?</div></div></div>
    <div className="absolute left-[16%] bottom-[8%] w-56 rotate-[4deg] art-float-3"><div className="rounded-xl bg-white dark:bg-slate-900 shadow-2xl ring-1 ring-black/5 dark:ring-white/10 p-2">
      <svg viewBox="0 0 200 50" className="w-full text-stone-900 dark:text-white">{Array.from({ length: 34 }, (_, i) => <line key={i} x1={6 + i * 5.6} x2={6 + i * 5.6} y1="0" y2={i % 10 === 0 ? 30 : i % 5 === 0 ? 20 : 11} stroke="currentColor" strokeOpacity={i % 5 ? .35 : .85} />)}
        <line x1="100" x2="100" y1="0" y2="50" stroke="#f97316" strokeWidth="3" /><text x="6" y="46" fontSize="10" fontWeight="800" fill="currentColor">1 mil</text><text x="62" y="46" fontSize="10" fontWeight="800" fill="currentColor">10 mil</text></svg></div></div>
    <div className="absolute right-[10%] bottom-[10%] w-36 -rotate-[6deg] art-float"><div className="grid grid-cols-3 gap-0.5 rounded-xl bg-rose-900/80 p-0.5 shadow-2xl">{[5, '', 3, '', 7, '', 1, '', 9].map((n, i) => <span key={i} className={`aspect-square grid place-items-center text-base font-black ${i === 4 ? 'bg-rose-200 text-rose-900' : 'bg-white text-rose-900'} ${i === 0 ? 'rounded-tl-lg' : i === 2 ? 'rounded-tr-lg' : i === 6 ? 'rounded-bl-lg' : i === 8 ? 'rounded-br-lg' : ''}`}>{n}</span>)}</div></div>
    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-48 art-float-2"><div className="rounded-2xl bg-gradient-to-br from-fuchsia-500 to-indigo-700 p-3 shadow-2xl shadow-violet-600/40">
      <div className="text-white text-[11px] font-black mb-2">¿Capital de Bután?</div>
      <div className="grid grid-cols-2 gap-1.5">{['bg-rose-500', 'bg-sky-500', 'bg-amber-400', 'bg-emerald-500'].map((c, i) => <span key={i} className={`h-6 rounded-md ${c} shadow-[0_3px_0_rgba(0,0,0,.25)]`} />)}</div></div></div>
  </div>;
}
