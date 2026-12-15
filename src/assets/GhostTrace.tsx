export function GhostTrace() {
  return <svg aria-hidden="true" viewBox="0 0 600 225">
    <g className="apparition" strokeWidth="6.2" strokeLinecap="round" fill="none">
      <path pathLength="1" d="M190 158 C181 158 182 143 167 157 S159 143 142 153 Q121 164 130 146 Q141 128 141 101 A49 45 0 0 1 239 101 Q239 128 250 146 Q259 164 238 153 C221 143 228 171 213 157 S199 158 190 158Z"/>
      {[167,215].map(x=><g className="eye" key={x}>
        <rect x={x-15} y="88" width="30" height="46" rx="15"/>
        <circle cx={x} cy="111" r="6" stroke="none" fill="white"/>
      </g>)}
    </g>
    <g className="scan">
      <path stroke="#ff820d" d="M0 38V188"/>
      {Array.from({length:25},(_,i)=>
        <rect key={i} x={-(i*17%36)-4} y={44+i*5.5} width={3+i*23%20} height={i%4===0?4:1} fill="#ff820d"/>)}
    </g>
  </svg>
}
