import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Info,
  FolderKanban,
  Mail,
  AtSign,
  Music2,
  Skull,
  Link2,
  ArrowUpToLine,
  Minus,
} from "lucide-react";
import { useNav } from "../lib/router";
import type { Route } from "../lib/router";

type ActionType = "nav" | "external" | "copy" | "scroll" | "divider";

interface MenuItem {
  icon?: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
  label: string;
  hint: string;
  action: ActionType;
  target: string;
}

const ITEMS: MenuItem[] = [
  { icon: Home,          label: "Home",       hint: "Back to base",       action: "nav",      target: "/" },
  { icon: Info,          label: "About",      hint: "Who we are",         action: "nav",      target: "/about" },
  { icon: FolderKanban,  label: "Projects",   hint: "What we built",      action: "nav",      target: "/projects" },
  { icon: Mail,          label: "Contact",    hint: "Say hello",          action: "nav",      target: "/contact" },
  { icon: Minus,     label: "",           hint: "",                   action: "divider",  target: "" },
  { icon: AtSign,     label: "Instagram",  hint: "@wwwtechfoundryin",  action: "external", target: "https://www.instagram.com/wwwtechfoundryin" },
  { icon: Music2,        label: "Anesthesia", hint: "Our event",          action: "external", target: "https://theanesthesia.xyz" },
  { icon: Skull,         label: "r00tgeist",  hint: "Enter the zone",     action: "external", target: "https://r00tgeist.techfoundry.in" },
  { icon: Minus,     label: "",           hint: "",                   action: "divider",  target: "" },
  { icon: Link2,         label: "Copy link",  hint: "Copy page URL",      action: "copy",     target: "" },
  { icon: ArrowUpToLine, label: "Top",        hint: "Scroll to top",      action: "scroll",   target: "" },
];

export default function RightClickMenu() {
  const { navigate } = useNav();
  const [visible, setVisible] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [copied, setCopied] = useState(false);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onContext = (e: MouseEvent) => {
      e.preventDefault();
      const W = window.innerWidth;
      const H = window.innerHeight;
      const menuW = 220;
      const menuH = 380;
      setPos({
        x: Math.min(e.clientX, W - menuW - 8),
        y: Math.min(e.clientY, H - menuH - 8),
      });
      setVisible(true);
      setActiveIdx(null);
    };
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setVisible(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setVisible(false); };

    window.addEventListener("contextmenu", onContext);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("contextmenu", onContext);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const run = (item: MenuItem) => {
    setVisible(false);
    if (item.action === "nav") navigate(item.target as Route);
    else if (item.action === "external") window.open(item.target, "_blank", "noopener");
    else if (item.action === "copy") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else if (item.action === "scroll") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          ref={menuRef}
          initial={{ opacity: 0, scale: 0.94, y: -4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: -4 }}
          transition={{ type: "spring", stiffness: 500, damping: 32, mass: 0.5 }}
          className="fixed z-[9999] w-[210px] select-none"
          style={{ top: pos.y, left: pos.x }}
        >
          <div className="bg-paper/90 backdrop-blur-2xl border border-ink/10 rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.12)] overflow-hidden py-1.5">

            {/* Brand header */}
            <div className="px-3.5 py-2 flex items-center gap-2 border-b border-ink/8 mb-1">
              <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-ash/70 leading-none">
                TechFoundry
              </span>
            </div>

            {ITEMS.map((item, i) => {
              if (item.action === "divider") {
                return <div key={i} className="my-1 mx-3 h-px bg-ink/8" />;
              }
              const Icon = item.icon!;
              const isCopy = item.action === "copy";
              const isActive = activeIdx === i;

              return (
                <motion.button
                  key={i}
                  onMouseEnter={() => setActiveIdx(i)}
                  onMouseLeave={() => setActiveIdx(null)}
                  onClick={() => run(item)}
                  className="w-full flex items-center gap-3 px-3.5 py-2 text-left relative overflow-hidden group"
                  whileTap={{ scale: 0.98 }}
                >
                  {/* hover bg */}
                  <motion.span
                    className="absolute inset-0 bg-ink/[0.05] rounded-lg"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: isActive ? 1 : 0 }}
                    transition={{ duration: 0.12 }}
                  />

                  {/* icon */}
                  <span className={`relative z-10 flex-shrink-0 transition-colors duration-150 ${isActive ? "text-ember" : "text-ash"}`}>
                    <Icon size={14} strokeWidth={1.8} />
                  </span>

                  {/* label + hint */}
                  <div className="relative z-10 flex flex-col leading-none">
                    <span className={`text-[13px] font-medium transition-colors duration-150 ${isActive ? "text-ember" : "text-ink"}`}>
                      {isCopy && copied ? "Copied ✓" : item.label}
                    </span>
                    <AnimatePresence>
                      {isActive && (
                        <motion.span
                          key="hint"
                          initial={{ opacity: 0, height: 0, marginTop: 0 }}
                          animate={{ opacity: 1, height: "auto", marginTop: 2 }}
                          exit={{ opacity: 0, height: 0, marginTop: 0 }}
                          transition={{ duration: 0.15 }}
                          className="font-mono text-[9px] text-ash/70 overflow-hidden whitespace-nowrap"
                        >
                          {item.hint}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* external arrow */}
                  {item.action === "external" && (
                    <span className={`ml-auto relative z-10 font-mono text-[10px] transition-colors duration-150 ${isActive ? "text-ember/60" : "text-ash/40"}`}>↗</span>
                  )}
                </motion.button>
              );
            })}

            {/* Footer */}
            <div className="px-3.5 pt-1.5 pb-1 mt-1 border-t border-ink/8">
              <span className="font-mono text-[9px] text-ash/40">Ideas. Made. Real.</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
