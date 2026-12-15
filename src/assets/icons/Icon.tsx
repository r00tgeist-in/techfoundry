// Original 24-unit glyphs. The angled terminals echo the cut corners of the mark.
const glyphs = {
  arrow: 'M2 11.8 3.1 10.7H17L10.4 4h3.7l7.1 7.1q.9.9 0 1.8L14.1 20h-3.7l6.6-6.7H2Z',
  external: 'M5 3.8h14q1.2 0 1.2 1.2v14l-2.6-2.6V8.2L5 20.8 3.2 19 15.8 6.4H7.6Z',
  top: 'M3 4 5 2h16v2H3Zm1 10 7.2-7.2q.8-.8 1.6 0L20 14v3.5l-6.7-6.7V22h-2.6V10.8L4 17.5Z',
  expand: 'M10.7 3 12 1.7h1.3v9H22v1.4l-1.2 1.2h-7.5V21L12 22.3h-1.3v-9H2v-1.4l1.2-1.2h7.5Z',
  work: 'M2 6 5 3h5l2 2h9l1 1v2H4v10h13l3-3V10h2v6l-4 4H2Zm4 4h11l-2 2H6Z',
  people: 'M4 8a4.5 4.5 0 1 0 9 0 4.5 4.5 0 0 0-9 0Zm2.2 0a2.3 2.3 0 1 0 4.6 0 2.3 2.3 0 0 0-4.6 0ZM1 21v-3l4-4h7l4 4v3h-2.3v-2.1L11 16.2H6L3.3 19v2ZM15 4a4.5 4.5 0 0 1 0 9v-2.2a2.3 2.3 0 0 0 0-4.6Zm1 10h3l4 4v3h-2.3v-2.1Z',
  link: 'M9 7 14 2h5l3 3v5l-5 5h-3l6-6V6l-2-2h-3L9 10ZM15 17l-5 5H5l-3-3v-5l5-5h3l-6 6v3l2 2h3l6-6ZM7.5 15 15 7.5l1.5 1.5L9 16.5Z',
  email: 'M2 7 5 4h17v13l-3 3H2Zm3.6-.8 6.4 5.6 6.4-5.6Zm-1.4 2V18h13.9l1.7-1.8v-8L12 15Z',
  play: 'M6 3h2l13 8v2L8 21H6Z',
  pause: 'M5 6 7 4h3v16H5Zm9-2h5v14l-2 2h-3Z',
  replay: 'M2 3h2.4v4A9.5 9.5 0 1 1 3 15h2.6A7 7 0 1 0 6 8.5h5L8.5 11H2Z',
  type: 'M2 5 4 3h18v5h-2l-.7-2.5h-6v13l3 .6V21H7.7v-1.9l3-.6v-13h-6L4 8H2Z',
  chat: 'M12 2a10 9.5 0 1 1-4 18.2L2 22l1.7-5.2A10 9.5 0 0 1 12 2ZM6 10v3h2.5v-3Zm4.75 0v3h2.5v-3Zm4.75 0v3H18v-3Z',
  star: 'M10.5 0h3v8.4l6-6 2.1 2.1-6 6H24v3h-8.4l6 6-2.1 2.1-6-6V24h-3v-8.4l-6 6-2.1-2.1 6-6H0v-3h8.4l-6-6 2.1-2.1 6 6Z',
}

export type IconName = keyof typeof glyphs

export function Icon({name}: {name:IconName}) {
  return <svg className={'icon icon-'+name} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path fill="currentColor" fillRule="evenodd" d={glyphs[name]}/>
  </svg>
}
