/*
✨ CoonDev • https://dev.coonlink.com/

 ▄█▄    ████▄ ████▄    ▄   ██▄   ▄███▄      ▄
 █▀ ▀▄  █   █ █   █     █  █  █  █▀   ▀      █
 █   ▀  █   █ █   █ ██   █ █   █ ██▄▄   █     █
 █▄  ▄▀ ▀████ ▀████ █ █  █ █  █  █▄   ▄▀ █    █
 ▀███▀              █  █ █ ███▀  ▀███▀    █  █
                    █   ██                 █▐
                                           ▐
*/

"use client"
import HTMLFlipBook from "react-pageflip"
import {useCallback, useEffect, useRef, useState} from "react"
import {getChapters, type Chapter} from "./chapters"
import {CDN} from "./mangaCDN"
type Panel = {img: string; text?: string}
const chapterImg = (folder: string, name: string) => `${CDN}/manga/${encodeURIComponent(folder)}/${encodeURIComponent(name)}`
const captions: Record<string, [string?, string?]> = {"Chapter.1": ["", "CONTINUED..."], "Chapter.2": ["", "CONTINUED..."], "Chapter.3": ["", "CONTINUED..."], "Chapter.4": ["", "CONTINUED..."], "Chapter.5": ["", "CONTINUED..."], "Chapter.6": ["", "CONTINUED..."], "Chapter.7": ["", "END!"]}
const closeHint = "Click to close"
const freeCount = 5

const makePages = (chapter: Chapter): Panel[][] => {
  const [, last] = captions[chapter.folder] ?? []
  const frames = chapter.frames.map((name, i) => ({img: chapterImg(chapter.folder, name), text: i === chapter.frames.length - 1 ? last : undefined}))
  const body: Panel[][] = []
  for (let i = 0; i < frames.length; i += 3) body.push(frames.slice(i, i + 3))
  return [[{img: chapterImg(chapter.folder, chapter.cover)}], ...body, [{img: chapterImg(chapter.folder, chapter.back)}]]
};

const noise = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.8' numOctaves='3'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.18'/%3E%3C/svg%3E")`;
const dust = (rgb: string, seed: number) => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='900'%3E%3Cfilter id='d'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.25' numOctaves='2' seed='${seed}'/%3E%3CfeColorMatrix values='${rgb} 14 0 0 0 -10.8'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23d)' opacity='.5'/%3E%3C/svg%3E")`;
const spine = "linear-gradient(90deg, rgba(0,0,0,.55), rgba(255,255,255,.45) 1.8%, rgba(0,0,0,.35) 3.5%, rgba(255,255,255,.15) 5%, transparent 8%)";
const corner = "linear-gradient(225deg, rgba(235,225,200,.95) 2%, rgba(0,0,0,.45) 3%, transparent 5%)";
const fold = "linear-gradient(177deg, transparent 78%, rgba(255,255,255,.2) 79.3%, rgba(0,0,0,.18) 79.7%, transparent 82%)";
const age = "linear-gradient(rgba(128,128,128,.08), rgba(128,128,128,.08))";
const scuff = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='900'%3E%3Cfilter id='s'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.35' numOctaves='5' seed='4'/%3E%3CfeColorMatrix values='0 0 0 0 .92 0 0 0 0 .9 0 0 0 0 .85 0 0 0 20 -13'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23s)'/%3E%3C/svg%3E")`;
const edgeMask = "linear-gradient(90deg, #000, transparent 1%), radial-gradient(ellipse at center, transparent 80%, #000 100%)";
const wear = {position: "absolute", inset: 0, pointerEvents: "none", backgroundImage: `${dust("0 0 0 0 0 0 0 0 0 0 0 0 0 0 0", 3)}, ${dust("0 0 0 0 .85 0 0 0 0 .75 0 0 0 0 .45", 8)}, ${spine}, ${fold}, ${noise}, ${age}`, boxShadow: "inset 0 0 3.125rem rgba(30,30,30,.75), inset -.25rem 0 0 rgba(215,213,205,.8), inset 0 -.25rem 0 rgba(215,213,205,.8)"} as const;
const scuffLayer = {position: "absolute", inset: 0, pointerEvents: "none", backgroundImage: scuff, WebkitMaskImage: edgeMask, maskImage: edgeMask, WebkitMaskComposite: "source-over", maskComposite: "add"} as const;
const flipDefaults = {className: "", style: {}, startPage: 0, drawShadow: true, flippingTime: 1000, startZIndex: 0, autoSize: true, maxShadowOpacity: 1, mobileScrollSupport: true, clickEventForward: true, useMouseEvents: true, swipeDistance: 30, showPageCorners: true, disableFlipByClick: false};
const readerWidth = "min(98vw, calc(96dvh * 1.3))";

export default function Manga() {
  const [chapters, setChapters] = useState<Chapter[]>([]), [status, setStatus] = useState<"loading" | "ready" | "error">("loading"), [retry, setRetry] = useState(0);
  const [openChapter, setOpenChapter] = useState<number | null>(null), [closing, setClosing] = useState(false), [entering, setEntering] = useState(false);
  const [page, setPage] = useState(0), [portrait, setPortrait] = useState(false);
  const [returnTo, setReturnTo] = useState({dx: 0, dy: 0, scale: .45});
  const shelfRefs = useRef<(HTMLDivElement | null)[]>([]), readerRef = useRef<HTMLDivElement | null>(null);
  const folder = openChapter === null ? "" : chapters[openChapter].folder;
  const pages = openChapter === null ? [] : makePages(chapters[openChapter]);
  const lastPage = (portrait ? pages.length : 1 + Math.ceil(Math.max(0, pages.length - 1) / 2)) - 1;
  const shift = portrait ? "0" : page === 0 ? "-25%" : page === lastPage ? "25%" : "0";
  const slotTransform = (el: HTMLElement) => {
    const s = el.getBoundingClientRect()
    const w = readerRef.current?.offsetWidth || Math.min(window.innerWidth * .98, window.innerHeight * .98 * 1.3)
    const scale = Math.min(s.width / (w / 2), s.height / (w * .75))
    return {dx: (s.left + s.width / 2) - window.innerWidth / 2, dy: (s.top + s.height / 2) - window.innerHeight / 2, scale}
  }
  const openBook = (i: number) => {
    const slot = shelfRefs.current[i]
    if (slot) setReturnTo(slotTransform(slot))
    setEntering(true)
    setOpenChapter(i)
    setPage(0)
    setPortrait(false)
    requestAnimationFrame(() => requestAnimationFrame(() => setEntering(false)))
  }
  const closeBook = useCallback(() => {
    if (closing || openChapter === null) return
    const slot = shelfRefs.current[openChapter]
    if (slot) setReturnTo(slotTransform(slot))
    setClosing(true)
    setTimeout(() => {setOpenChapter(null); setClosing(false); setPage(0)}, 600)
  }, [closing, openChapter])

  useEffect(() => {
    let active = true
    setStatus("loading")
    getChapters().then(list => {if (active) {setChapters(list); setStatus("ready")}}).catch(err => {
      console.error("getChapters failed:", err)
      if (active) setStatus("error")
    })
    return () => {active = false}
  }, [retry])

  const goToChapter = (i: number) => {
    if (closing || openChapter === null || i < 0 || i >= chapters.length || i === openChapter) return
    const slot = shelfRefs.current[i]
    if (slot) setReturnTo(slotTransform(slot))
    setClosing(true)
    setTimeout(() => {setOpenChapter(i); setPage(0); setPortrait(false); setClosing(false)}, 600)
  }

  useEffect(() => {
    if (openChapter === null) return
    const onKey = (e: KeyboardEvent) => {if (e.key === "Escape") closeBook()}
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [openChapter, closeBook])

  return (
    <main style={{position: "fixed", inset: 0, overflow: "hidden", background: "#000"}}>
      <div className="shelf" style={{opacity: openChapter === null ? 1 : .42, filter: openChapter === null ? "none" : "blur(.063rem)", transition: "opacity .6s, filter .6s"}}>
        {chapters.map((c, i) => (
          <div className={`book${openChapter === i ? " book-taken" : ""}${i >= freeCount ? " book-locked" : ""}`} key={c.folder} ref={el => {shelfRefs.current[i] = el}} style={{["--i" as string]: i % 3, ["--depth" as string]: i}}>
            <div className="title">{c.title}</div>
            <div className="book-inside" />
            <div className="book-cover" style={openChapter === i || !c.cover ? undefined : {backgroundImage: `url("${chapterImg(c.folder, c.cover)}")`}}>
              {openChapter !== i && <div style={wear} />}
              {openChapter !== i && <div style={scuffLayer} />}
              {openChapter !== i && <img src={i < freeCount ? "/ribbon-green-plain.webp" : "/ribbon-red-plain.webp"} alt="" className="book-ribbon" />}
              <div className="effect" />
              <div className="light" />
            </div>
            {openChapter !== i && i < freeCount && <div className="book-hit" onClick={() => openBook(i)} />}
          </div>
        ))}
      </div>
      {openChapter !== null && <div onClick={closeBook} style={{position: "absolute", inset: 0, background: "#0007", zIndex: 1}} />}
      {openChapter !== null && (
        <div style={{position: "absolute", inset: 0, display: "grid", placeItems: "center", zIndex: 2, pointerEvents: "none"}}>
          {(["top", "right", "bottom", "left"] as const).map(side => (<div key={side} className={`close-ring ${side}${page === lastPage && !closing && !entering ? " visible" : ""}`} onClick={closeBook}>{closeHint}</div>))}
          <div ref={readerRef} style={{width: typeof readerWidth === "number" ? `${readerWidth / 16}rem` : readerWidth, transform: `translate(${entering || closing ? returnTo.dx / 16 : 0}rem, ${entering || closing ? returnTo.dy / 16 : 0}rem) scale(${entering || closing ? returnTo.scale : 1}) translateX(${shift})`, opacity: closing ? 0 : entering ? .85 : 1, transition: "transform .6s cubic-bezier(.22,.8,.25,1), opacity .45s .2s", pointerEvents: "auto"}}>
            <HTMLFlipBook key={folder} {...flipDefaults} width={600} height={900} size="stretch" minWidth={240} maxWidth={1200} minHeight={210} maxHeight={1800} usePortrait showCover onFlip={e => setPage(e.data)} onInit={e => setPortrait(e.data.mode === "portrait")} onChangeOrientation={e => setPortrait(e.data === "portrait")}>
              {pages.map((panels, i) => (
                <div key={i}>
                  <div onClick={i === lastPage ? () => openChapter + 1 < chapters.length ? goToChapter(openChapter + 1) : closeBook() : undefined} style={{height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "center", gap: 3, background: "#fff", cursor: i === lastPage ? "pointer" : undefined}}>
                    {panels.map((p, j) => (
                      <figure key={`${j}-${p.img}`} className={i > 0 && i < pages.length - 1 ? "manga-panel" : undefined} style={{position: "relative", flex: "1 1 0", margin: 0, minHeight: 0, overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#fff"}}>
                        <div style={{position: "absolute", inset: 0, overflow: "hidden"}}>
                          <img src={p.img} alt="" style={{position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: p.img.includes("cover") ? "saturate(.9)" : "none"}} />
                          {p.img.includes("cover") && <div style={wear} />}
                          {p.img.includes("cover") && <div style={scuffLayer} />}
                          {p.text && (<figcaption style={{background: "#fff", color: "#111"}}>{p.text}</figcaption>)}
                        </div>
                      </figure>
                    ))}
                  </div>
                </div>
              ))}
            </HTMLFlipBook>
          </div>
          {page === lastPage && !closing && !entering && (
            <button onClick={() => openChapter + 1 < chapters.length ? goToChapter(openChapter + 1) : closeBook()} style={{position: "absolute", bottom: "12dvh", left: "50%", transform: "translateX(-50%)", zIndex: 4, pointerEvents: "auto", padding: ".375rem .875rem", background: "#fff", color: "#111", border: ".125rem solid #111", fontFamily: "Who-Dares, sans-serif", fontSize: ".75rem", cursor: "pointer"}}>
              {openChapter + 1 < chapters.length ? " NEXT CHAPTER → " : " CLOSE "}
            </button>
          )}
        </div>
      )}
      {status !== "ready" && (
        <div style={{position: "absolute", inset: 0, display: "grid", placeItems: "center", zIndex: 3, color: "#ededed", textAlign: "center", fontSize: ".875rem"}}>
          {status === "loading" ? "Loading..." : (
            <div style={{display: "grid", gap: ".75rem", justifyItems: "center"}}>
              <span>Couldn't load chapters from CDN</span>
              <button onClick={() => setRetry(n => n + 1)} style={{padding: ".25rem .75rem", background: "#fff", color: "#111", border: ".125rem solid #111", cursor: "pointer"}}>Retry</button>
            </div>
          )}
        </div>
      )}
    </main>
  );
}