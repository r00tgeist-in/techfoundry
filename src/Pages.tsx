import { Icon } from './assets/icons/Icon'
import { GhostTrace } from './assets/GhostTrace'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { sendEnquiry } from './contact'
import { Turnstile, turnstileSiteKey, type TurnstileHandle } from './Turnstile'
import { Brand, Symbol } from './assets/Brand'
import { Gallery } from './Gallery'
import { Directory, MemberName } from './Directory'
import { Projects } from './Projects'
import { Showcase } from './Showcase'

function Home() {
  return (<>
    <div className="opening">
    <div className="frame">
    <section id="index" aria-label="TechFoundry">
      <h1>TechFoundry</h1>
      <div className="kinetic" aria-hidden="true"><span>Development</span><span>Engineering</span></div>
      <Gallery />
      <div className="intro">
        <Icon name="star"/>
        <p>Development &amp;<br/>Engineering <br/>Collective</p>
      </div>
      <a className="explore" href="#collective"><Icon name="arrow"/>Scroll to explore</a>
    </section>
    </div>
    <section className="panel blue" id="collective">
      <div className="bar"><h2>The collective</h2><span>01 / India</span></div>
      <div className="split">
        <div>
          <h3><span>Ideas.</span> <span>Made.</span> <span>Real.</span></h3>
          <a className="jump" href="/about/">Read our charter<Icon name="external"/></a>
        </div>
        <Symbol />
      </div>
      <p className="lead">TechFoundry is a youth-led development and engineering collective in India. We bring students, developers and creators together to learn by building.</p>
    </section>
    </div>
    <div className="reel"><Showcase/></div>
    <section className="panel" id="practice">
      <div className="bar"><h2>What we do</h2><span>02 / Practice</span></div>
      <div className="split">
        <div><h3>Our<br/>work.</h3><Projects compact/><a href="/projects/" className="jump">Explore our work</a></div>
        <Practice />
      </div>
    </section>
    <div className="signal">
    <section className="panel night" id="team">
      <div className="bar"><h2>Cybersecurity</h2><span>03 / CTF</span></div>
      <div className="transmission">
        <img src="/r00tgeist.png" width="2048" height="768" alt="r00tgeist" loading="lazy"/>
        <GhostTrace/>
      </div>
      <div className="bar"><p className="lead">r00tgeist is our only Capture the Flag team. Students work together to solve cybersecurity puzzles, from decoding messages to examining digital evidence.</p>
      <a className="jump" href="/r00tgeist/">Meet r00tgeist<Icon name="external"/></a></div>
    </section>
    </div>
    <section className="panel" id="people">
      <div className="bar"><h2>The collective</h2><span>04 / People</span></div>
      <div className="split">
        <div><h3>Our<br/>people.</h3><a href="/people/" className="jump">Meet the collective</a></div>
        <div className="founders"><p>TechFoundry was founded by <MemberName name="Aaryaman Shrivastav"/>, <MemberName name="Nilay Mishra"/> and Virat Chaturvedi.</p><p>Alongside our founders, the core team brings together engineering, operations and marketing.</p></div>
      </div>
      <a className="jump" href="/contact/">Collaborate with us<Icon name="external"/></a>
    </section>
    <FAQ/>
  </>)
}

function About() {
  return (<>
    <section className="panel blue">
      <h2>About TechFoundry</h2>
      <div className="split">
        <h1>We learn<br/>by building.</h1>
        <Symbol />
      </div>
      <p className="lead">We’re a youth-led development and engineering collective based in India. We believe the best way to understand an idea is to build it.</p>
      <a className="jump" href="#charter">Our charter<Icon name="external"/></a>
    </section>
    <section className="panel" id="charter">
      <h2>Foundry charter</h2>
      <h3>How we work.</h3>
      <div className="grid">
        <article><h4>01 / Prototype first</h4><p>Put an idea into code, run it and measure what happens. A failed prototype can tell us which assumption to revisit.</p></article>
        <article><h4>02 / Question systems</h4><p>The students in r00tgeist study how systems break through CTF puzzles. Understanding the failure helps us think about safer designs.</p></article>
        <article><h4>03 / Share knowledge</h4><p>Students and creators can start a line of research, ask for a second opinion or teach a skill to a peer.</p></article>
        <article><h4>04 / Design with care</h4><p>A film, an interface and a piece of software all ask us to make choices about what people see, feel and understand.</p></article>
      </div>
      <a className="jump" href="/people/">Meet our people<Icon name="external"/></a>
    </section>
  </>)
}

function Work() {
  return (<>
    <section className="panel" id="projects">
      <div className="bar"><h2>Selected projects</h2><span>GitHub / 03</span></div>
      <h1>Our work.</h1>
      <Projects/>
    </section>
    <section className="panel">
      <h2>Our practice</h2>
      <div className="split">
        <div><h3>Practice.</h3><img className="study" src="/processor-0.webp" alt="A 3D processor concept with the TechFoundry mark"/></div>
        <Practice />
      </div>
    </section>
    <section className="panel blue">
      <h2>Creative computing</h2>
      <div className="split">
        <div><h3>Inside the<br/>model.</h3><p>The processor on our homepage is an interactive illustration built in Three.js. Switch to the layers view to separate the metal cover, silicon tiles, circuit board and socket. Rotate the model to see how the parts fit together.</p><a className="jump" href="/">Explore the model<Icon name="external"/></a></div>
        <img className="study" src="/processor-1.webp" alt="An exploded view of the processor concept"/>
      </div>
    </section>
  </>)
}

function People() {
  return (<>
    <section className="panel">
      <h2>Team directory</h2>
      <div className="split">
        <div><h1>Our<br/>people.</h1><p>Meet the founders, operations leads and core team behind TechFoundry.</p><a className="jump" href="/contact/">Get in touch<Icon name="external"/></a></div>
        <Directory />
      </div>
    </section>
  </>)
}

function Crew() {
  return (<>
    <section className="panel night">
      <h2>TechFoundry / Cybersecurity</h2>
      <h1><img className="ghost" src="/r00tgeist.png" alt="r00tgeist"/></h1>
      <p className="lead">r00tgeist is TechFoundry’s student cybersecurity team. In a Capture the Flag competition, teammates solve challenges to uncover hidden strings called flags.</p>
      <div className="bar"><a className="jump" href="https://r00tgeist.techfoundry.in/">Visit r00tgeist<Icon name="external"/></a><a className="jump" href="/contact/?topic=r00tgeist">Contact the team<Icon name="external"/></a></div>
    </section>
    <section className="panel">
      <h2>Capture the Flag</h2>
      <h3>Inside a CTF.</h3>
      <div className="grid">
        <article><h4>Web</h4><p>What does a web application actually do when someone interacts with it? These puzzles explore the gap between expected and observed behaviour.</p></article>
        <article><h4>Cryptography</h4><p>What information survives when a message is scrambled? A puzzle might start with a string of characters and a clue about its pattern.</p></article>
        <article><h4>Digital forensics</h4><p>A file can tell a story about where it came from. The challenge is to put the clues in order and explain what happened.</p></article>
        <article><h4>Reverse engineering</h4><p>Given a program without its source code, the team works backwards from its behaviour to understand the logic inside.</p></article>
      </div>
      <a className="jump" href="/projects/">Explore our other work<Icon name="external"/></a>
    </section>
  </>)
}

function Contact() {
  const form = useRef<HTMLFormElement>(null)
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [token, setToken] = useState('')
  const turnstile = useRef<TurnstileHandle>(null)
  const [error, setError] = useState('')
  const inFlight = useRef(false)
  const sending = status === 'sending'
  useEffect(() => {
    if (new URLSearchParams(location.search).get("topic") === "r00tgeist")
      form.current!.querySelector("select")!.value = "r00tgeist"
  }, [])
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (inFlight.current || !token) return
    const current = event.currentTarget
    const data = new FormData(current)
    for (const key of ['name', 'message']) {
      if (!String(data.get(key) ?? '').trim()) {
        const field = current.elements.namedItem(key) as HTMLInputElement | HTMLTextAreaElement
        field.setCustomValidity('Please enter your ' + key + '.')
        field.reportValidity()
        return
      }
    }
    inFlight.current = true
    setStatus('sending')
    try {
      const response = await sendEnquiry(data, token)
      if (!response.ok) {
        setError(response.status === 429 ? 'Submission limit reached. Please try again later.' :
          response.status === 409 ? 'This message was already submitted recently.' :
          response.status === 403 && response.error === 'origin' ?
            'This preview can’t submit the form. Please use the contact form on techfoundry.in.' :
          response.status === 403 && response.error === 'verification' ?
            'The previous verification was rejected. When the widget shows Success again, click Send message to retry.' :
          'We couldn’t confirm delivery.')
        setStatus('error')
        return
      }
      current.reset()
      current.querySelector('select')!.value = String(data.get('topic'))
      setStatus('sent')
    } catch {
      setError('We couldn’t confirm delivery.')
      setStatus('error')
    } finally {
      inFlight.current = false
      setToken('')
      turnstile.current?.reset()
    }
  }

  return (<>
    <section className="panel">
      <h2>Contact / India</h2>
      <div className="split">
        <div><h1>Let’s build<br/>together.</h1>
          <p>Tell us about your idea, what you’ve tried and how we can help.</p>
          <a className="jump" href="mailto:team@techfoundry.in">team@techfoundry.in<Icon name="external"/></a><br/>
          <a className="jump" href="https://www.instagram.com/wwwtechfoundryin">Instagram<Icon name="external"/></a>
        </div>
        <form ref={form} method="post" action="/api/contact" onSubmit={submit} onInput={event=>{
          const field = event.target
          if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) field.setCustomValidity('')
          if (!sending) setStatus('idle')
        }}>
          <label>Enquiry type<select name="topic" disabled={sending}><option>Collaboration</option><option>Partnerships</option><option>Sponsorships</option><option>r00tgeist</option><option>General enquiry</option></select></label>
          <label>Your name<input name="name" autoComplete="name" required maxLength={90} disabled={sending}/></label>
          <label>Email address<input name="user_email" type="email" autoComplete="email" required maxLength={160} disabled={sending}/></label>
          <label>Message<textarea name="message" rows={4} required maxLength={1200} disabled={sending}></textarea></label>
          <div hidden><label>Leave blank<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
          {turnstileSiteKey && <Turnstile ref={turnstile} onToken={setToken}/>}
          <button className="pill" type="submit" disabled={sending || !token}>{sending ? 'Sending…' : 'Send message'} <Icon name="arrow"/></button>
          <small role="status">
            {status === 'sent' && 'Thanks for getting in touch. Your message was sent.'}
            {status === 'error' && <>{error} You can also email <a href="mailto:team@techfoundry.in">team@techfoundry.in</a>.</>}
            {status === 'idle' && (turnstileSiteKey ? 'Your message goes to team@techfoundry.in.' : 'The form is unavailable. Please email team@techfoundry.in directly.')}
          </small>
        </form>
      </div>
    </section>
  </>)
}

function FAQ() {
  return <section className="panel" id="faq">
    <h2>Frequently asked questions</h2>
    <div className="split">
      <h3>Curious?</h3>
      <div className="areas">
        <details name="faq"><summary>Who’s behind TechFoundry?<Icon name="expand"/></summary>
          <p>We’re a youth-led development and engineering collective based in India. Our team brings students, developers and creators together.</p>
          <a className="jump" href="/people/">Meet the team<Icon name="external"/></a>
        </details>
        <details name="faq"><summary>Can I explore the code?<Icon name="expand"/></summary>
          <p>Yes. The Work page links to the GitHub repositories for straytext, bifrost-llm and NeuralStudio. Each README explains how to get started.</p>
          <a className="jump" href="/projects/">See the projects<Icon name="external"/></a>
        </details>
        <details name="faq"><summary>What does r00tgeist do?<Icon name="expand"/></summary>
          <p>Our cybersecurity team solves Capture the Flag challenges. Each puzzle hides a string called a flag, and the team works together to find it.</p>
          <a className="jump" href="/r00tgeist/">Explore r00tgeist<Icon name="external"/></a>
        </details>
        <details name="faq"><summary>How can we collaborate?<Icon name="expand"/></summary>
          <p>Email team@techfoundry.in with a short description of your project and the kind of help you’re looking for.</p>
          <a className="jump" href="/contact/">Get in touch<Icon name="external"/></a>
        </details>
      </div>
    </div>
  </section>
}

function Practice() {
  return (<div className="areas">
  <details name="areas" open><summary>Development &amp; engineering<Icon name="expand"/></summary><p>We build prototypes to test ideas in code. Working with Rust, TypeScript and Go gives us different ways to approach the same problem. We use Linux and Docker to explore how software runs.</p></details>
  <details name="areas"><summary>Cybersecurity<Icon name="expand"/></summary><p>Our student CTF team, r00tgeist, explores how systems fail. Capture the Flag challenges give the team a place to practise reverse engineering, cryptography and digital forensics.</p><a className="jump" href="/r00tgeist/">Meet r00tgeist<Icon name="external"/></a></details>
  <details name="areas"><summary>Creative projects<Icon name="expand"/></summary><p>Filmmaking, typography and motion graphics shape how we tell stories. Creative coding brings that work into the browser through WebGL and Three.js.</p></details>
  <details name="areas"><summary>Startups<Icon name="expand"/></summary><p>We work together on early ideas, asking who would use them and what a first prototype needs to show. A small working version gives collaborators something specific to try and question.</p></details>
  <details name="areas"><summary>Community<Icon name="expand"/></summary><p>Students, developers and creators share what they learn through peer mentoring and workshops. Bring a project you’re stuck on or a technique you’d like to teach.</p><a className="jump" href="/contact/">Connect with us<Icon name="external"/></a></details>
  <details name="areas"><summary>Events<Icon name="expand"/></summary><p>We hosted one event in 2026. It has concluded.</p></details>
</div>
)
}

export function Footer() {
  return (<footer id="contact">
  <div className="bar"><Brand inverse /><span>India &nbsp; / &nbsp; Open to the world</span></div>
  <div>
    <h2>Get in touch</h2>
    <a className="email" href="mailto:team@techfoundry.in">team@techfoundry.in<Icon name="arrow"/></a>
    <p>Have a project in mind? Tell us what you’re working on and where you’d like a collaborator.</p>
    <a className="jump" href="/contact/">Start a conversation<Icon name="external"/></a>
  </div>
  <div className="bar bottom"><a href="https://www.instagram.com/wwwtechfoundryin">Instagram <Icon name="external"/></a><a href="/people/">People</a><a href="#top">Back to top <Icon name="top"/></a></div>
</footer>
)
}

export const routes = [
  { path: "/", title: "TechFoundry — Development & Engineering Collective", description: "A youth-led development and engineering collective in India. Explore our work, people and CTF team, r00tgeist.", Page: Home },
  { path: "/about/", title: "The collective — TechFoundry", description: "Our mission and the four principles of the TechFoundry charter.", Page: About },
  { path: "/projects/", title: "Our work — TechFoundry", description: "Explore straytext, bifrost-llm and NeuralStudio, and learn about TechFoundry’s engineering and creative work.", Page: Work },
  { path: "/people/", title: "People — TechFoundry", description: "Meet TechFoundry’s founders, leadership, core team and operations leads.", Page: People },
  { path: "/r00tgeist/", title: "r00tgeist — TechFoundry", description: "The student cybersecurity team at TechFoundry and its Capture the Flag practice.", Page: Crew },
  { path: "/contact/", title: "Contact — TechFoundry", description: "Contact TechFoundry in India about collaboration, partnerships, sponsorships or r00tgeist.", Page: Contact },
]

