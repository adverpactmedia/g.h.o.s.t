"use client";
import { useEffect, useState } from "react";
type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
export default function PwaInstall() {
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [help, setHelp] = useState(false);
  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    const onPrompt = (event: Event) => { event.preventDefault(); setPrompt(event as InstallPromptEvent); };
    const onInstalled = () => { setInstalled(true); setPrompt(null); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & {standalone?: boolean}).standalone === true;
    setInstalled(standalone);
    return () => { window.removeEventListener("beforeinstallprompt", onPrompt); window.removeEventListener("appinstalled", onInstalled); };
  }, []);
  if (installed) return null;
  async function install() { if (!prompt) { setHelp(true); return; } await prompt.prompt(); const choice = await prompt.userChoice; if (choice.outcome === "accepted") setInstalled(true); setPrompt(null); }
  return <div style={{position:"fixed",right:16,bottom:16,zIndex:30,display:"flex",alignItems:"center",gap:8}}><button onClick={install} style={{border:"1px solid #c8a96a",borderRadius:999,padding:"10px 15px",background:"#c8a96a",color:"#111",fontWeight:700,cursor:"pointer"}}>Install G.H.O.S.T.</button>{help ? <div role="dialog" aria-modal="true" style={{position:"fixed",inset:0,background:"#000b",display:"grid",placeItems:"center",padding:24}}><div style={{maxWidth:360,padding:22,background:"#15130f",border:"1px solid #c8a96a",borderRadius:14,color:"#f4f0e8"}}><h2>Install G.H.O.S.T.</h2><p>On iPhone or iPad, tap Share, then Add to Home Screen. On Android, open the browser menu and choose Install app or Add to Home screen. On desktop, use the install icon in the address bar or browser menu.</p><button onClick={()=>setHelp(false)}>Close</button></div></div> : null}</div>;
}