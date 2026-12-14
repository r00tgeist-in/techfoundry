import { useEffect, useRef, type FormEvent } from 'react'
import { Brand, Symbol } from './Brand'
import { Gallery } from './Gallery'
import { Directory, MemberName } from './Directory'
import { Projects } from './Projects'

function Home() {
  return (<>
    <section id="index" aria-label="TechFoundry">
      <h1>TechFoundry</h1>
      <Gallery />
      <div className="intro">
        <svg className="star" aria-hidden="true" viewBox="0 0 40 40">
          <path stroke="currentColor" strokeWidth="6" d="M20 0v40M0 20h40M6 6l28 28M34 6 6 34"/>
        </svg>
        <p>Development &amp;<br/>Engineering <br/>Collective</p>
      </div>
      <a className="explore" href="#collective"><svg aria-hidden="true"><use href="#arrow"/></svg>Scroll to explore</a>
    </section>
    <section className="panel blue" id="collective">
      <div className="bar"><h2>The collective</h2><span>01 / India</span></div>
      <div className="split">
        <div>
          <h3>Ideas.<br/>Made.<br/>Real.</h3>
          <a className="jump" href="/about/">Read our charter</a>
        </div>
        <Symbol />
      </div>
      <p className="lead">TechFoundry is a youth-led development and engineering collective in India. We bring students, developers and creators together to learn by building.</p>
    </section>
    <section className="panel" id="practice">
      <div className="bar"><h2>What we do</h2><span>02 / Practice</span></div>
      <div className="split">
        <div><h3>Our<br/>work.</h3><Projects compact/><a href="/projects/" className="jump">Explore our work</a></div>
        <Practice />
      </div>
    </section>
    <section className="panel night" id="team">
      <div className="bar"><h2>Cybersecurity</h2><span>03 / CTF</span></div>
      <img decoding="async" className="ghost" src="/r00tgeist.png" alt="r00tgeist" loading="lazy"/>
      <div className="bar"><p className="lead">r00tgeist is our only Capture the Flag team. Students work together to solve cybersecurity puzzles, from decoding messages to examining digital evidence.</p>
      <a className="jump" href="/r00tgeist/">Meet r00tgeist</a></div>
    </section>
    <section className="panel" id="people">
      <div className="bar"><h2>The collective</h2><span>04 / People</span></div>
      <div className="split">
        <div><h3>Our<br/>people.</h3><a href="/people/" className="jump">Meet the collective</a></div>
        <div className="founders"><p>TechFoundry was founded by <MemberName name="Aaryaman Shrivastav"/>, <MemberName name="Nilay Mishra"/> and Virat Chaturvedi.</p><p>Alongside our founders, the core team brings together engineering, operations and marketing.</p></div>
      </div>
      <a className="jump" href="/contact/">Collaborate with us</a>
    </section>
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
      <a className="jump" href="#charter">Our charter</a>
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
      <a className="jump" href="/people/">Meet our people</a>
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
        <div><h3>Practice.</h3><img loading="lazy" decoding="async" className="study" src="/processor-0.webp" alt="A 3D processor concept with the TechFoundry mark"/></div>
        <Practice />
      </div>
    </section>
    <section className="panel blue">
      <h2>Creative computing</h2>
      <div className="split">
        <div><h3>Inside the<br/>model.</h3><p>The processor on our homepage is an interactive illustration built in Three.js. Switch to the layers view to separate the metal cover, silicon tiles, circuit board and socket. Rotate the model to see how the parts fit together.</p><a className="jump" href="/">Explore the model</a></div>
        <img loading="lazy" decoding="async" className="study" src="/processor-1.webp" alt="An exploded view of the processor concept"/>
      </div>
    </section>
  </>)
}

function People() {
  return (<>
    <section className="panel">
      <h2>Team directory</h2>
      <div className="split">
        <div><h1>Our<br/>people.</h1><p>Meet the founders, operations leads and core team behind TechFoundry.</p><a className="jump" href="/contact/">Get in touch</a></div>
        <Directory />
      </div>
    </section>
  </>)
}

function Crew() {
  return (<>
    <section className="panel night">
      <h2>TechFoundry / Cybersecurity</h2>
      <h1><img decoding="async" className="ghost" src="/r00tgeist.png" alt="r00tgeist"/></h1>
      <p className="lead">r00tgeist is TechFoundry’s student cybersecurity team. In a Capture the Flag competition, teammates solve challenges to uncover hidden strings called flags.</p>
      <div className="bar"><a className="jump" href="https://r00tgeist.techfoundry.in/">Visit r00tgeist</a><a className="jump" href="/contact/?topic=r00tgeist">Contact the team</a></div>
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
      <a className="jump" href="/projects/">Explore our other work</a>
    </section>
  </>)
}

function Contact() {
  const form = useRef<HTMLFormElement>(null)
  useEffect(() => {
    if (new URLSearchParams(location.search).get("topic") === "r00tgeist")
      form.current!.querySelector("select")!.value = "r00tgeist"
  }, [])
  function compose(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const subject = encodeURIComponent("[" + data.get("topic") + "] from " + data.get("sender"))
    const body = encodeURIComponent("Hi TechFoundry,\r\n\r\n" + data.get("message") +
      "\r\n\r\n" + data.get("sender") + "\r\n" + data.get("email"))
    location.href = "mailto:team@techfoundry.in?subject=" + subject + "&body=" + body
  }

  return (<>
    <section className="panel">
      <h2>Contact / India</h2>
      <div className="split">
        <div><h1>Let’s build<br/>together.</h1>
          <p>Tell us about your idea, what you’ve tried and how we can help.</p>
          <a className="jump" href="mailto:team@techfoundry.in">team@techfoundry.in</a><br/>
          <a className="jump" href="https://www.instagram.com/wwwtechfoundryin">Instagram</a>
        </div>
        <form ref={form} onSubmit={compose}>
          <label>Enquiry type<select name="topic"><option>Collaboration</option><option>Partnerships</option><option>Sponsorships</option><option>r00tgeist</option><option>General enquiry</option></select></label>
          <label>Your name<input name="sender" autoComplete="name" required maxLength={90}/></label>
          <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={160}/></label>
          <label>Message<textarea name="message" rows={4} required maxLength={1200}></textarea></label>
          <button className="pill">Open email draft ↗</button>
          <small>Review and send the draft in your email app.</small>
        </form>
      </div>
    </section>
  </>)
}

function Practice() {
  return (<div className="areas">
  <details name="areas" open><summary>Development &amp; engineering</summary><p>We build prototypes to test ideas in code. Working with Rust, TypeScript and Go gives us different ways to approach the same problem. We use Linux and Docker to explore how software runs.</p></details>
  <details name="areas"><summary>Cybersecurity</summary><p>Our student CTF team, r00tgeist, explores how systems fail. Capture the Flag challenges give the team a place to practise reverse engineering, cryptography and digital forensics.</p><a className="jump" href="/r00tgeist/">Meet r00tgeist</a></details>
  <details name="areas"><summary>Creative projects</summary><p>Filmmaking, typography and motion graphics shape how we tell stories. Creative coding brings that work into the browser through WebGL and Three.js.</p></details>
  <details name="areas"><summary>Startups</summary><p>We work together on early ideas, asking who would use them and what a first prototype needs to show. A small working version gives collaborators something specific to try and question.</p></details>
  <details name="areas"><summary>Community</summary><p>Students, developers and creators share what they learn through peer mentoring and workshops. Bring a project you’re stuck on or a technique you’d like to teach.</p><a className="jump" href="/contact/">Connect with us</a></details>
  <details name="areas"><summary>Events</summary><p>We hosted one event in 2026. It has concluded.</p></details>
</div>
)
}

export function Footer() {
  return (<footer id="contact">
  <div className="bar"><Brand inverse /><span>India &nbsp; / &nbsp; Open to the world</span></div>
  <div>
    <h2>Get in touch</h2>
    <a className="email" href="mailto:team@techfoundry.in">team@techfoundry.in<svg aria-hidden="true"><use href="#arrow"/></svg></a>
    <p>Have a project in mind? Tell us what you’re working on and where you’d like a collaborator.</p>
    <a className="jump" href="/contact/">Start a conversation</a>
  </div>
  <div className="bar bottom"><a href="https://www.instagram.com/wwwtechfoundryin">Instagram ↗</a><a href="/people/">People</a><a href="#top">Back to top ↑</a></div>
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
