// Organization documentation, section 6, page 4.
const members = [
  ['Aaryaman Shrivastav', 'CEO · Founder'],
  ['Nilay Mishra', 'CEO · Founder'],
  ['Virat Chaturvedi', 'CEO · Founder'],
  ['Agastya Sinha', 'COO'],
  ['Aarav Shishodia', 'CTO'],
  ['Alokik Manchanda', 'CMO'],
  ['Bhavya Aggarwal', 'Head of Core Operations'],
  ['Aksh', 'Core Team Member'],
  ['Gabriel', 'Core Team Member'],
  ['Anaadi', 'Core Team Member'],
  ['Rishabh', 'Core Team Member'],
]

const portfolios = new Map([
  ['Nilay Mishra', 'https://nilay.is-a.dev'],
  ['Aaryaman Shrivastav', 'https://aaryaman.xyz'],
])

export function MemberName({ name }: { name: string }) {
  const href = portfolios.get(name)
  return href ? <a className="portfolio" href={href}>{name}</a> : <>{name}</>
}

export function Directory() {
  return <ol className="directory">
    {members.map(([name, role]) => <li key={name}><MemberName name={name}/><span>{role}</span></li>)}
  </ol>
}
