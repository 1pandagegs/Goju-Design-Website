import { useEffect, useRef, useState } from "react";
import { Headset, Sparkles, X } from "lucide-react";
import { AI_CHAT_EVENT } from "../lib/aiChat";
import Icon from "./Icon";
import { whatsappLink } from "../data/site";

// ElevenLabs voice and text agent ("Goju"), from the agent's Widget tab.
const AGENT_ID = "agent_9901may7h5r5fapsxeg1tmkcfm34";
const WIDGET_SRC = "https://unpkg.com/@elevenlabs/convai-widget-embed";

// The ElevenLabs script loads only when a visitor picks AI chat, so it never slows the site down.
let scriptRequested = false;
function loadWidgetScript() {
  if (scriptRequested) return;
  scriptRequested = true;
  const s = document.createElement("script");
  s.src = WIDGET_SRC;
  s.async = true;
  s.type = "text/javascript";
  document.body.appendChild(s);
}

// One support button in the corner. It opens a small tray: WhatsApp or AI chat.
export default function SupportWidget() {
  const [open, setOpen] = useState(false);
  const [ai, setAi] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open]);

  const startAi = () => {
    loadWidgetScript();
    setAi(true);
    setOpen(false);
  };

  // Other parts of the site (for example the AI service page) can open the AI chat.
  useEffect(() => {
    const onOpen = () => startAi();
    window.addEventListener(AI_CHAT_EVENT, onOpen);
    return () => window.removeEventListener(AI_CHAT_EVENT, onOpen);
  }, []);

  const option = "flex w-full items-center gap-3 rounded-[12px] p-3 text-left transition hover:bg-sand";
  return (
    <>
      <div ref={ref} className={`fixed bottom-5 right-5 flex flex-col items-end gap-3 lg:bottom-8 lg:right-10 ${open ? "z-[1001]" : "z-40"}`}>
        {open && (
          <div id="support-tray" role="menu" aria-label="Contact options" className="w-[300px] max-w-[calc(100vw-40px)] rounded-[18px] bg-cream p-2 shadow-modal animate-rise-in">
            <p className="px-3 pb-1 pt-2 text-[13px] font-semibold text-muted">How would you like to talk to us?</p>
            <a role="menuitem" href={whatsappLink()} target="_blank" rel="noreferrer" onClick={() => setOpen(false)} className={option}>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-cream"><Icon name="whatsapp" size={20} /></span>
              <span className="flex flex-col">
                <span className="text-[15px] font-bold text-ink">WhatsApp</span>
                <span className="text-[13px] text-muted">Chat with the team</span>
              </span>
            </a>
            <button role="menuitem" type="button" onClick={ai ? () => { setAi(false); setOpen(false); } : startAi} className={option}>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink text-gold"><Sparkles size={19} /></span>
              <span className="flex flex-col">
                <span className="text-[15px] font-bold text-ink">{ai ? "Close AI chat" : "AI chat"}</span>
                <span className="text-[13px] text-muted">{ai ? "Hide the Goju assistant" : "Talk or type with Goju, any time"}</span>
              </span>
            </button>
          </div>
        )}
        <button
          type="button"
          aria-label={open ? "Close contact options" : "Contact us"}
          aria-expanded={open}
          aria-controls="support-tray"
          onClick={() => setOpen((v) => !v)}
          className="flex size-[60px] items-center justify-center rounded-full bg-gold text-night shadow-float transition-transform hover:scale-105"
        >
          {open ? <X size={24} /> : <Headset size={26} />}
        </button>
      </div>
      {/* Sits above the support button (see .goju-ai in index.css), opened straight away. */}
      {ai && <elevenlabs-convai class="goju-ai" agent-id={AGENT_ID} default-expanded="true" placement="bottom-right" />}
    </>
  );
}
