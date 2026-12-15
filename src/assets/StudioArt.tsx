// Two inflated speech bubbles, with independent rim, face and specular lighting.
function Bubble({ pearl = false }: { pearl?: boolean }) {
  const key = pearl ? 'pearl' : 'cobalt'
  const shape = 'M178 20C79 20 14 72 14 149c0 43 23 79 60 101 0 24-8 46-23 65-5 7 0 14 9 13 39-5 73-21 98-43 8 1 15 1 23 1 99 0 168-56 168-136S278 20 178 20Z'
  const shades = pearl
    ? ['#fff','#fffefc','#eeedf5','#b3b5ce','#9297be','#e4e4f5']
    : ['#839dff','#4162ff','#173eff','#0812cd','#071578','#839fff']
  const paint = (id:string) => 'url(#' + key + id + ')'
  return <g>
    <defs>
      <radialGradient id={key+'body'} cx=".37" cy=".26" r=".78" gradientTransform="translate(0 .06) scale(1 .92)">
        {shades.map((color,i)=><stop key={i} offset={[0,.32,.59,.79,.92,1][i]} stopColor={color}/>)}
      </radialGradient>
      <linearGradient id={key+'rim'} x1="0" y1="0" x2=".45" y2="1">
        <stop stopColor="white"/><stop offset=".48" stopColor="white" stopOpacity=".06"/>
        <stop offset=".8" stopColor="#070a60" stopOpacity=".65"/><stop offset="1" stopColor="white"/>
      </linearGradient>
      <radialGradient id={key+'gloss'}>
        <stop stopColor="#fff" stopOpacity=".95"/><stop offset="1" stopColor="#fff" stopOpacity="0"/>
      </radialGradient>
      <radialGradient id={key+'dot'} cx=".35" cy=".18" r=".85">
        <stop stopColor={pearl?'#55576b':'white'}/><stop offset=".48" stopColor={pearl?'#171828':'#fff'}/>
        <stop offset="1" stopColor={pearl?'#02030b':'#aab3e0'}/>
      </radialGradient>
    </defs>
    <path d={shape} fill={paint('body')} stroke={paint('rim')} strokeWidth="3"/>
    <path d={shape} fill="none" stroke={paint('rim')} strokeWidth="9" opacity=".54" transform="translate(6 6) scale(.966)"/>
    <ellipse cx="115" cy="61" rx="84" ry="22" transform="rotate(-18 115 61)" fill={paint('gloss')} opacity=".75"/>
    <path d="M48 101Q87 42 176 39Q90 53 48 101" fill="white" opacity=".78"/>
    <ellipse cx="325" cy="156" rx="13" ry="58" transform="rotate(9 325 156)" fill={paint('gloss')} opacity=".45"/>
    <path d="M78 309Q120 293 148 267Q121 296 78 309" fill="white" opacity=".68"/>
    {[108,180,252].map(x=><g key={x}>
      <circle cx={x} cy="163" r="24" fill="#050831" opacity=".16"/>
      <circle cx={x} cy="156" r="23" fill={paint('dot')}/>
      <ellipse cx={x-6} cy="144" rx="7" ry="3.5" fill="white" opacity=".42" transform={`rotate(-24 ${x-6} 144)`}/>
    </g>)}
  </g>
}

export function Bubbles() {
  return <svg aria-hidden="true" viewBox="0 0 510 500" className="balloons">
    <g transform="translate(5 60) rotate(-13 180 160)"><Bubble/></g>
    <g transform="translate(485 211) scale(-.81 .81) rotate(-13 180 160)"><Bubble pearl/></g>
  </svg>
}

export function Sticker() {
  const points=Array.from({length:32},(_,i)=>{
    const a = i*Math.PI/16, r = i%2 ? 42 : 53
    return [60+Math.cos(a)*r,60+Math.sin(a)*r].map(x=>x.toFixed(2)).join(',')
  })
  return <svg viewBox="0 0 120 120" aria-hidden="true">
    <polygon points={points.join(' ')} stroke="white" strokeWidth="9" strokeLinejoin="round" fill="white"/>
    <polygon points={points.join(' ')} fill="#ffdf19"/>
    <g fill="#171714"><ellipse cx="49" cy="48" rx="4" ry="10"/><ellipse cx="71" cy="48" rx="4" ry="10"/></g>
    <path d="M37 65Q60 94 83 65" fill="none" stroke="#171714" strokeWidth="5" strokeLinecap="round"/>
  </svg>
}

export function Collaborator({name}:{name:string}) {
  return <div className={'collaborator '+name.toLowerCase()} aria-hidden="true">
    <svg viewBox="0 0 32 34"><path d="M3 2 29 20 16 21 10 32Z" fill="currentColor" stroke="white" strokeWidth="2.4" strokeLinejoin="round"/></svg>
    <span>{name}</span>
  </div>
}
