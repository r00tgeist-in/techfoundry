import { useState, useRef } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { useNav } from "../lib/router";
import LiquidChrome from "../components/LiquidChrome";
import FoundryCharterModal from "../components/FoundryCharterModal";
import { 
  SectionLabel, 
  ULink, 
  FadeIn, 
  SplitTextReveal, 
  PerspectiveCard, 
  EASE_SOFT 
} from "../components/Shared";
import Marquee from "../components/Marquee";
import { 
  Cpu, 
  ShieldAlert, 
  CalendarDays, 
  Rocket, 
  Palette, 
  Users, 
  Terminal, 
  Globe, 
  MessageSquare
} from "lucide-react";

const PRACTICE = [
  { n: "01", title: "Technology", desc: "Build useful things. Experiment with code, explore new tools and learn through practical projects.", Icon: Cpu },
  { n: "02", title: "Cybersecurity", desc: "Understand how systems work, how they break and how to make them safer.", Icon: ShieldAlert },
  { n: "03", title: "Events", desc: "Bring curious people together through challenges and shared experiences.", Icon: CalendarDays },
  { n: "04", title: "Startups", desc: "Give early ideas a place to develop through collaboration and experimentation.", Icon: Rocket },
  { n: "05", title: "Creative projects", desc: "Explore filmmaking, design and storytelling alongside technology.", Icon: Palette },
  { n: "06", title: "Community", desc: "Share knowledge, meet collaborators and make progress together.", Icon: Users },
];

const ANESTHESIA_EVENTS = [
  { n: "01", name: "Hackathon", desc: "Turn your ideas into reality.", tag: "48H BUILD", format: "Hybrid" },
  { n: "02", name: "Designathon", desc: "Create, design, and bring your imagination to life.", tag: "UI/UX & 3D", format: "Online" },
  { n: "03", name: "Competitive Programming", desc: "Challenge your logic and coding skills.", tag: "ALGORITHMS", format: "Hybrid" },
  { n: "04", name: "Obscura", desc: "Dive into the world of cryptic challenges and CTFs.", tag: "OFFENSIVE SEC", format: "Global" },
  { n: "05", name: "Art Arena", desc: "Let your creativity take the spotlight.", tag: "VISUAL ARTS", format: "Hybrid" },
  { n: "06", name: "3D Modelling", desc: "Transform imagination into three-dimensional reality.", tag: "SPATIAL & BLENDER", format: "Online" },
  { n: "07", name: "OBLIVION", desc: "Dive into the world of minecraft with your teammates.", tag: "SURVIVAL / REDSTONE", format: "Server Arena" },
];

/** Interactive Hacker Terminal in r00tgeist */
function InteractiveTerminal() {
  const [history, setHistory] = useState<Array<{ type: "in" | "out" | "flag"; text: string }>>([
    { type: "out", text: "r00tgeist telemetry initialized. Type 'help' or select a shortcut below." }
  ]);
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const runCmd = (cmd: string) => {
    const trimmed = cmd.trim().toLowerCase();
    if (!trimmed) return;

    const newHistory = [...history, { type: "in" as const, text: `$ ${cmd}` }];

    if (trimmed === "help") {
      newHistory.push({
        type: "out",
        text: "Commands: 'whoami', 'cat flag.txt', 'status', 'anesthesia', 'crews', 'clear'"
      });
    } else if (trimmed === "whoami") {
      newHistory.push({
        type: "out",
        text: "cadet@foundry:~$ guest (access: GRANTED // security clearance: LEVEL-1)"
      });
    } else if (trimmed === "cat flag.txt" || trimmed === "flag") {
      newHistory.push({
        type: "flag",
        text: "🚩 FLAG UNLOCKED: TF{br34k_t0_und3rst4nd_2026} — Found the Foundry easter egg!"
      });
    } else if (trimmed === "status") {
      newHistory.push({
        type: "out",
        text: "NODE: INDIA (20.5937° N) · LATENCY: 14ms · UNITS: 6 ONLINE · ALL SYSTEMS OPERATIONAL"
      });
    } else if (trimmed === "anesthesia") {
      newHistory.push({
        type: "out",
        text: "TARGET: https://theanesthesia.xyz // 7 Arenas Active // Discord: discord.gg/qPp9gwkd3D"
      });
    } else if (trimmed === "crews") {
      newHistory.push({
        type: "out",
        text: "CREWS: [01] r00tgeist (Cybersecurity & CTF) · [02] Anesthesia Arena Core"
      });
    } else if (trimmed === "clear") {
      setHistory([]);
      setInput("");
      return;
    } else {
      newHistory.push({
        type: "out",
        text: `command not found: ${trimmed}. Type 'help' for available directives.`
      });
    }

    setHistory(newHistory.slice(-8));
    setInput("");
  };

  return (
    <div 
      onClick={() => inputRef.current?.focus()}
      className="p-5 md:p-6 bg-paper/95 border border-ink/15 rounded-xl font-mono text-[12px] cursor-text shadow-sm"
    >
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-ink/10 text-[10px] text-ash">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse" />
          <span className="font-semibold text-ink">CTF SHELL // INTERACTIVE</span>
        </div>
        <span className="text-ash uppercase">bash — 80x24</span>
      </div>

      <div className="space-y-1.5 min-h-[90px] max-h-[140px] overflow-y-auto pr-1">
        {history.map((h, i) => (
          <div key={i} className={h.type === "flag" ? "text-ember font-bold bg-ember/10 p-1.5 rounded" : h.type === "in" ? "text-ink font-semibold" : "text-ash"}>
            {h.text}
          </div>
        ))}
      </div>

      <form 
        onSubmit={(e) => { e.preventDefault(); runCmd(input); }}
        className="mt-3 pt-3 border-t border-ink/10 flex items-center gap-2"
      >
        <span className="text-ember font-bold">admin@foundry:~$</span>
        <input 
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="type 'help', 'cat flag.txt'..."
          className="bg-transparent flex-1 focus:outline-none text-ink placeholder:text-ash/40 font-mono text-[12px]"
        />
        <button type="submit" className="text-[10px] text-ash hover:text-ember uppercase font-bold">↵</button>
      </form>

      <div className="mt-3 flex flex-wrap gap-1.5 pt-2">
        {["whoami", "cat flag.txt", "status", "anesthesia", "clear"].map(cmd => (
          <button
            key={cmd}
            type="button"
            onClick={(e) => { e.stopPropagation(); runCmd(cmd); }}
            className="text-[10px] px-2 py-0.5 rounded bg-parchment/80 border border-ink/10 text-ash hover:text-ember hover:border-ember transition-colors"
          >
            {cmd}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const { navigate } = useNav();
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroFade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "15%"]);

  const [activeArena, setActiveArena] = useState<number | null>(null);

  return (
    <div className="w-full">
      {/* ── HERO (SECTION 1) ── */}
      <section ref={heroRef} className="relative flex min-h-[100svh] flex-col px-6 md:px-12 overflow-hidden bg-transparent">
        {/* Liquid Chrome background — full screen bleed across entire hero */}
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
          <LiquidChrome
            className="w-full h-full opacity-65"
            color="#decdb0"
            speed={0.16}
            amplitude={0.28}
            interactive={true}
            lightMode={true}
          />
        </div>

        <motion.div 
          style={{ opacity: heroFade, y: heroY }} 
          className="relative z-10 flex flex-1 flex-col pt-28 md:pt-32"
        >
          {/* Top Hero Subbar - ultra clean */}
          <FadeIn delay={0.2} blur={5} y={-10}>
            <div className="flex items-center justify-between text-[13px] text-ash pb-3 border-b border-ink/10">
              <span className="flex items-center gap-2">
                <motion.span 
                  animate={{ rotate: 360 }} 
                  transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                  className="inline-block text-ember text-xs"
                >✦</motion.span>
                <span className="font-medium tracking-tight">Independent minds / Shared ambition</span>
              </span>
              <span className="font-mono tracking-widest text-[11px] uppercase">
                INDIA · 20.5937° N
              </span>
            </div>
          </FadeIn>

          {/* Clean Main Hero Headline: Ideas. Made. Real. */}
          <div className="mt-12 md:mt-16 relative">
            <SplitTextReveal 
              text="Ideas." 
              className="serif text-[clamp(4.5rem,13vw,14rem)] leading-[0.8] tracking-tighter text-ink" 
              delay={0.4} 
            />
            <SplitTextReveal 
              text="Made." 
              className="serif text-[clamp(4.5rem,13vw,14rem)] leading-[0.8] tracking-tighter text-ink md:ml-[10vw]" 
              delay={0.6} 
            />
            <div className="relative">
              <SplitTextReveal 
                text="Real." 
                className="serif text-[clamp(4.5rem,13vw,14rem)] leading-[0.8] tracking-tighter text-ember md:ml-[20vw]" 
                delay={0.8} 
              />
            </div>
          </div>

          {/* Hero Bottom Bar: Pure clean 2 buttons working */}
          <div className="mt-auto grid gap-6 pb-10 pt-12 md:grid-cols-2 items-end">
            <FadeIn delay={1.2}>
              <p className="max-w-sm text-[15px] leading-relaxed text-ink/70 md:text-base border-l border-ink/20 pl-6 italic">
                A youth-led collective for technology and creative exploration.
              </p>
            </FadeIn>

            <FadeIn delay={1.4} className="flex flex-wrap items-center gap-6 md:justify-end">
              <motion.button
                whileHover={{ scale: 1.04, scaleY: 0.98 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: "spring", stiffness: 350, damping: 18 }}
                onClick={() => navigate("/about")}
                className="px-8 py-5 border border-ink/20 text-ink text-[14px] font-medium rounded hover:border-ink hover:text-ember transition-colors bg-paper/60 backdrop-blur-sm"
              >
                Meet the Collective
              </motion.button>

              <PerspectiveCard>
                <motion.button
                  whileHover={{ scale: 1.05, scaleY: 0.97 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 380, damping: 16 }}
                  onClick={() => navigate("/projects")}
                  className="relative overflow-hidden bg-ink px-10 py-5 text-[14px] text-paper group rounded shadow-lg"
                >
                  <span className="relative z-10 font-semibold flex items-center gap-2">
                    Discover our work
                    <span className="group-hover:translate-x-1.5 transition-transform duration-200">→</span>
                  </span>
                  <motion.div 
                    className="absolute inset-0 bg-ember opacity-0 group-hover:opacity-100 transition-opacity"
                  />
                </motion.button>
              </PerspectiveCard>
            </FadeIn>
          </div>
        </motion.div>
      </section>

      {/* ── TICKER ── */}
      <div className="border-y border-ink/10 py-3.5 bg-parchment/40 backdrop-blur-md overflow-hidden">
        <Marquee 
          items={[
            "CURRENT EVENT // ANESTHESIA LIVE",
            "INDEPENDENT MINDS",
            "CYBERSECURITY & CTFs",
            "theanesthesia.xyz",
            "RAPID EXPERIMENTATION",
            "r00tgeist CREW",
            "SYSTEMS & CODE",
            "discord.gg/qPp9gwkd3D",
            "INDIA · 20.5937° N"
          ]} 
          duration={30}
          className="font-mono text-[11px] md:text-[12px] uppercase tracking-[0.25em] text-ink/80 font-medium"
        />
      </div>

      {/* ── THIS IS TECHFOUNDRY ── */}
      <section className="px-6 py-20 md:px-14 md:py-28 relative max-w-7xl mx-auto w-full">
        <SectionLabel>This is TechFoundry</SectionLabel>
        <div className="mt-8 grid gap-10 md:grid-cols-12 items-baseline">
          <div className="md:col-span-7">
            <FadeIn>
              <h2 className="serif text-[clamp(1.9rem,3.8vw,3.4rem)] leading-[1.1] tracking-tight text-ink">
                A place for curious people to turn <span className="text-ember italic">what if</span> into something real.
              </h2>
            </FadeIn>
          </div>
          <div className="md:col-span-5">
            <FadeIn delay={0.2}>
              <p className="text-[16px] md:text-[17px] leading-relaxed text-ink/70">
                We learn by building. We bring technology, design and independent thinking together through projects, conversations and challenges.
              </p>
              <button
                onClick={() => navigate("/about")}
                className="mt-6 text-[14px] text-ink flex items-center gap-4 group"
              >
                Meet the collective
                <motion.span className="w-12 h-px bg-ink origin-left group-hover:scale-x-150 transition-transform" />
              </button>
            </FadeIn>
          </div>
        </div>

        <div className="mt-14 md:mt-18 grid gap-6 md:grid-cols-12 relative">
          <div className="md:col-span-12 relative">
            <FoundryCharterModal />
          </div>
        </div>
      </section>

      {/* ── r00tgeist ── */}
      <section className="bg-parchment/60 backdrop-blur-xl text-ink px-6 py-20 md:px-14 md:py-28 relative overflow-hidden border-y border-ink/10">
        <motion.div 
          initial={{ opacity: 0 }} 
          whileInView={{ opacity: 0.04 }} 
          className="absolute inset-0 font-mono text-[20vw] leading-none whitespace-nowrap pointer-events-none select-none text-ink"
        >
          BREAK TO UNDERSTAND BREAK TO UNDERSTAND
        </motion.div>
        
        <div className="max-w-7xl mx-auto w-full relative z-10">
          <SectionLabel>01 — The cybersecurity crew</SectionLabel>
          
          <div className="mt-12 grid gap-12 md:grid-cols-12 items-center">
            <div className="md:col-span-5">
              <FadeIn>
                <div className="flex items-center gap-2 text-ember font-mono text-[11px] uppercase tracking-widest mb-3 font-semibold">
                  <span className="h-2 w-2 rounded-full bg-ember animate-ping" />
                  Special Operations Unit
                </div>
                <h2 className="serif text-[clamp(2.4rem,5vw,4.5rem)] leading-[1] tracking-tight text-ink">
                  Learn by <span className="text-ember italic">breaking.</span>
                </h2>
              </FadeIn>
              <FadeIn delay={0.2}>
                <p className="mt-6 text-[17px] leading-relaxed text-ink/80">
                  A student cybersecurity crew built on CTFs, event culture and breaking things to understand them.
                </p>
              </FadeIn>
              <FadeIn delay={0.3}>
                <div className="mt-8 flex flex-wrap items-center gap-6">
                  <motion.div
                    whileHover={{ scale: 1.05, scaleY: 0.96 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 400, damping: 15 }}
                    className="inline-block"
                  >
                    <ULink
                      href="https://r00tgeist.techfoundry.in"
                      external
                      className="bg-ember text-white px-8 py-4 text-[15px] font-semibold inline-block shadow-md rounded"
                    >
                      Enter the r00tgeist ↗
                    </ULink>
                  </motion.div>
                </div>
              </FadeIn>
            </div>

            <div className="md:col-span-7">
              <PerspectiveCard>
                <motion.div
                  whileHover={{ scale: 1.015, scaleY: 0.99 }}
                  transition={{ type: "spring", stiffness: 350, damping: 18 }}
                  className="relative p-6 md:p-8 bg-paper/95 border border-ink/15 rounded-2xl backdrop-blur-xl shadow-lg overflow-hidden group"
                >
                  <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-ember/10 blur-3xl pointer-events-none group-hover:bg-ember/20 transition-all" />
                  
                  <div className="flex items-center justify-between font-mono text-[11px] text-ash mb-4 border-b border-ink/10 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse" />
                      <span className="font-semibold text-ink">SIGNAL // ACTIVE</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Terminal className="h-3.5 w-3.5 text-ember" />
                      <span className="tracking-widest uppercase text-ember font-bold">CTF_CREW_NODE</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-4 bg-parchment/80 p-3.5 rounded-xl border border-ink/10">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-ember/15 border border-ember/20 flex items-center justify-center text-ember">
                        <ShieldAlert className="h-5 w-5" strokeWidth={2} />
                      </div>
                      <div>
                        <h3 className="font-mono text-lg md:text-xl font-bold tracking-tight text-ink leading-tight">
                          r00t<span className="text-ember">geist</span>
                        </h3>
                        <span className="font-mono text-[10px] text-ash uppercase tracking-wider">Division :: Offensive Security</span>
                      </div>
                    </div>
                    <span className="font-mono text-[10px] text-emerald-700 bg-emerald-500/15 border border-emerald-600/30 px-2.5 py-1 rounded font-bold">
                      ● CTF LAB LIVE
                    </span>
                  </div>

                  <InteractiveTerminal />
                </motion.div>
              </PerspectiveCard>
            </div>
          </div>
        </div>
      </section>

      {/* ── CURRENT EVENT: ANESTHESIA ── */}
      <section className="px-6 py-20 md:px-14 md:py-28 relative border-t border-ink/10 max-w-7xl mx-auto w-full">
        <SectionLabel>02 — Flagship Event // Current Dispatch</SectionLabel>

        <div className="mt-8 rounded-2xl border border-ink/15 bg-parchment/70 backdrop-blur-md p-6 md:p-10 shadow-sm">
          {/* Top header bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] text-ash pb-5 mb-8 border-b border-ink/10 tracking-widest uppercase">
            <div className="flex items-center gap-3">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-ember opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-ember" />
              </span>
              <span className="text-ink font-semibold">SIGNAL ACTIVE // ANESTHESIA 2026</span>
            </div>
            <div className="flex items-center gap-6">
              <span className="text-ash font-medium">INDIA · HYBRID ARENA</span>
              <span className="text-ember font-bold">● 7 ARENAS OPEN</span>
            </div>
          </div>

          {/* Main Visual & Introductory Grid */}
          <div className="grid gap-8 lg:grid-cols-12 items-center mb-10">
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-widest text-ember font-semibold">
                  TechFoundry Flagship Event
                </span>
                <h3 className="serif text-[clamp(2.6rem,5vw,4.8rem)] leading-[0.95] tracking-tight text-ink mt-2">
                  Anesthesia
                </h3>
                <p className="mt-4 text-[15px] md:text-[17px] leading-relaxed text-ink/80 max-w-xl font-sans">
                  The flagship national convergence by TechFoundry. Bringing curious minds together across software engineering, cryptic challenges, cybersecurity, 3D design, competitive coding, and digital arenas.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <motion.a
                  whileHover={{ scale: 1.04, scaleY: 0.98 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 350, damping: 16 }}
                  href="https://theanesthesia.xyz"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 px-8 py-3.5 bg-ink text-paper text-[14px] font-semibold tracking-wide hover:bg-ember transition-colors shadow-md group rounded"
                >
                  <Globe className="h-4 w-4 text-paper" />
                  <span>Visit theanesthesia.xyz</span>
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </motion.a>

                <motion.a
                  whileHover={{ scale: 1.04, scaleY: 0.98 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 350, damping: 16 }}
                  href="https://discord.gg/qPp9gwkd3D"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 px-8 py-3.5 border border-ink/20 hover:border-ink hover:text-ember text-ink text-[14px] font-semibold tracking-wide transition-colors bg-paper/80 rounded"
                >
                  <MessageSquare className="h-4 w-4 text-[#5865F2]" />
                  <span>Join Anesthesia Discord</span>
                  <span>↗</span>
                </motion.a>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-3">
              <div className="rounded-xl overflow-hidden border border-ink/15 bg-black p-1 shadow-md">
                <img 
                  src="/images/anesthesia-banner.jpg" 
                  alt="Anesthesia Banner" 
                  className="w-full h-auto object-cover rounded filter contrast-105"
                />
              </div>
              <div className="flex items-center gap-3 bg-paper/80 border border-ink/10 rounded-xl p-3">
                <div className="h-14 w-14 rounded-lg overflow-hidden bg-black border border-ink/10 shadow-sm shrink-0 p-1">
                  <img 
                    src="/images/anesthesia-logo.jpg" 
                    alt="Anesthesia Emblem" 
                    className="w-full h-full object-cover rounded"
                  />
                </div>
                <div>
                  <span className="font-mono text-[10px] text-ember font-bold block uppercase tracking-wider">
                    Official Identity // 2026
                  </span>
                  <p className="font-mono text-[11px] text-ink/75 leading-tight mt-0.5">
                    theanesthesia.xyz · discord.gg/qPp9gwkd3D
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ── 7 ARENAS ROSTER ── */}
          <div className="border-t border-ink/10 pt-8">
            <div className="flex flex-wrap items-baseline justify-between mb-6">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-widest text-ash font-medium">
                  Official Competitions
                </span>
                <h4 className="serif text-3xl md:text-4xl text-ink mt-1">
                  The Arenas (07)
                </h4>
              </div>
              <span className="font-mono text-[11px] text-ash tracking-widest uppercase">
                CLICK TO VIEW DETAILS
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {ANESTHESIA_EVENTS.map((ev, index) => {
                const isSelected = activeArena === index;
                return (
                  <motion.div
                    key={ev.n}
                    onClick={() => setActiveArena(isSelected ? null : index)}
                    whileHover={{ scale: 1.03, scaleY: 0.98 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ type: "spring", stiffness: 380, damping: 16 }}
                    className={`p-5 rounded-xl border transition-all duration-300 flex flex-col justify-between group shadow-sm cursor-pointer ${
                      isSelected 
                        ? "bg-paper border-ember shadow-md ring-1 ring-ember/20" 
                        : "bg-paper/90 border-ink/15 hover:border-ember"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-ink/10">
                        <span className="font-mono text-xs font-bold text-ember">{ev.n}</span>
                        <span className="font-mono text-[9px] px-2 py-0.5 rounded bg-sand/30 border border-ink/10 text-ash uppercase">
                          {ev.tag}
                        </span>
                      </div>
                      <h5 className="serif text-2xl text-ink font-normal group-hover:text-ember transition-colors">
                        {ev.name}
                      </h5>
                      <p className="mt-2 text-[14px] text-ink/80 leading-relaxed font-sans">
                        {ev.desc}
                      </p>

                      <AnimatePresence>
                        {isSelected && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-4 pt-3 border-t border-ink/10 text-xs font-mono space-y-1.5 text-ink/80"
                          >
                            <div className="flex justify-between">
                              <span className="text-ash">FORMAT</span>
                              <span className="font-semibold text-ember">{ev.format}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-ash">STATUS</span>
                              <span className="text-emerald-700 font-bold">● REGISTRATION ACTIVE</span>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="mt-5 pt-2.5 border-t border-ink/10 flex items-center justify-between text-[11px] font-mono text-ash font-medium group-hover:text-ember">
                      <span>● ARENA CODEX</span>
                      <span>{isSelected ? "COLLAPSE ↑" : "DETAILS →"}</span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── OUR PRACTICE ── */}
      <section className="px-6 py-20 md:px-14 md:py-28 max-w-7xl mx-auto w-full">
        <SectionLabel>Our practice</SectionLabel>
        <div className="flex justify-between items-end mt-8 border-b border-ink/10 pb-8">
          <h2 className="serif text-[clamp(2.2rem,4.5vw,4.2rem)] leading-[1.05] tracking-tight text-ink max-w-2xl">
            Curiosity has <span className="italic text-ash">many forms.</span>
          </h2>
          <div className="hidden md:block font-mono text-[12px] text-ash uppercase tracking-widest">
            disciplines (06)
          </div>
        </div>
        
        <div className="grid gap-x-10 gap-y-14 mt-14 sm:grid-cols-2 lg:grid-cols-3">
          {PRACTICE.map((p, i) => (
            <FadeIn key={p.n} delay={i * 0.1}>
              <motion.div 
                whileHover={{ y: -4 }}
                transition={{ type: "spring", stiffness: 350, damping: 20 }}
                className="group p-5 rounded-2xl border border-transparent hover:border-ink/10 hover:bg-parchment/40 transition-all duration-300"
              >
                <div className="flex items-baseline gap-4 mb-4">
                  <span className="font-mono text-[12px] text-ember font-bold">{p.n}</span>
                  <p.Icon className="h-4 w-4 text-ash group-hover:text-ember transition-colors" strokeWidth={1.75} />
                  <div className="h-px bg-ink/10 flex-1" />
                </div>
                <h3 className="serif text-2xl md:text-3xl leading-tight text-ink group-hover:text-ember transition-colors">
                  {p.title}
                </h3>
                <p className="mt-4 text-[14px] md:text-[15px] leading-relaxed text-ink/65 font-sans">
                  {p.desc}
                </p>
                <div className="mt-6 overflow-hidden h-1 bg-ink/5 relative rounded-full">
                  <motion.div 
                    initial={{ x: "-100%" }}
                    whileInView={{ x: "0%" }}
                    transition={{ duration: 1, delay: i * 0.1 + 0.5, ease: EASE_SOFT }}
                    className="absolute inset-0 bg-ink/20 group-hover:bg-ember transition-colors"
                  />
                </div>
              </motion.div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* ── TICKER 2 ── */}
      <div className="border-t border-ink/10 py-3.5 bg-parchment/40 backdrop-blur-md overflow-hidden">
        <Marquee 
          items={[
            "IDEAS. MADE. REAL.",
            "BREAK TO UNDERSTAND",
            "OFFENSIVE LABS",
            "RADICAL CURIOSITY",
            "BUILD · SHIP · BREAK",
            "JOIN THE CREW"
          ]} 
          duration={38}
          className="font-mono text-[11px] md:text-[12px] uppercase tracking-[0.25em] text-ash/80"
          separatorClassName="text-ember"
        />
      </div>

      {/* ── LET'S TALK ── */}
      <section className="border-t border-ink/10 px-6 py-24 text-center md:px-14 md:py-36 relative overflow-hidden bg-parchment/30 backdrop-blur-md">
        <div className="relative z-10 max-w-4xl mx-auto">
          <SectionLabel className="justify-center">Start something with us</SectionLabel>
          <FadeIn delay={0.1}>
            <h2 className="serif mt-8 text-[clamp(3.2rem,8vw,9rem)] leading-[0.9] tracking-tighter text-ink">
              Let&apos;s build <br /> <span className="italic text-ash">together.</span>
            </h2>
          </FadeIn>
          
          <FadeIn delay={0.3} className="mt-12 flex flex-wrap justify-center gap-6 items-center">
            <PerspectiveCard>
              <ULink
                href="mailto:team@techfoundry.in"
                className="bg-ink text-paper px-10 py-5 text-[15px] font-semibold hover:bg-ember transition-colors shadow-lg rounded"
              >
                Send a Transmission →
              </ULink>
            </PerspectiveCard>
            <button
              onClick={() => navigate("/contact")}
              className="text-[15px] text-ink font-medium underline underline-offset-8 hover:text-ember transition-colors"
            >
              Or view details
            </button>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}
