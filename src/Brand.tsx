import { basePath, accentPath } from './mark'

function Mark({ mono = false }: { mono?: boolean }) {
  return <g transform="translate(-38 -14)">
    <path d={basePath}/>
    <path fill={mono ? 'currentColor' : 'var(--blue)'} d={accentPath}/>
  </g>
}

export function Symbol() {
  return <div className="symbol"><svg aria-hidden="true" viewBox="0 30 525 513" fill="currentColor"><Mark mono/></svg></div>
}

export function Brand({ inverse = false }: { inverse?: boolean }) {
  return <a href="/" aria-label="TechFoundry home" className="brand">
    <svg viewBox="0 65 2168 446" aria-hidden="true" fill="currentColor">
      <g transform="translate(2 45) scale(.84)"><Mark mono={inverse}/></g>
      <g transform="translate(555 159) scale(1.56)" fillRule="evenodd">
        <path d="M0 41h15V17h27v24h25v22H42v34q0 13 13 13l12-1v22q-52 9-52-30V63H0Z"/>
        <path d="M166 94H99c4 19 30 23 41 9l25 3c-13 44-94 35-94-20 0-62 101-65 95 8M99 77h41c-4-22-37-22-41 0"/>
        <path d="M267 72l-26 4c-10-22-42-16-42 10s32 32 42 10l26 4c-12 50-95 44-95-14s83-64 95-14"/>
        <path d="M274 5h27v46c18-23 65-16 65 24v56h-27V81c0-27-38-24-38 2v48h-27Z"/>
        <path d="M384 131V63h-15V41h15v-7q0-37 49-31v23q-23-3-23 10v5h23v22h-23v68Z"/>
        <path d="M434 86a50 48 0 1 0 100 0 50 48 0 1 0-100 0m27 0a23 24 0 1 0 46 0 23 24 0 1 0-46 0"/>
        <path d="M541 41h27v50c0 27 37 24 37-2V41h27v90h-26v-10c-19 23-65 16-65-24Z"/>
        <path d="M644 41h26v10c19-23 65-16 65 24v56h-27V81c0-27-37-24-37 2v48h-27Z"/>
        <path d="M816 5h27v126h-26v-10c-23 26-75 12-75-35s51-61 74-36ZM769 86a23.5 24 0 1 0 47 0 23.5 24 0 1 0-47 0"/>
        <path d="M855 41h26v14q9-17 34-16v27q-33-5-33 24v41h-27ZM918 41h32l23 57 24-57h31l-58 132h-30l18-41Z"/>
      </g>
    </svg>
  </a>
}
