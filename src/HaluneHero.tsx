import * as React from "react"
import { useEffect, useRef } from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

// HALUNE hero film: a photographed scene. A short film plays once on load (the light
// arrives and the bottle lights up), then hands over to a sharp still of its last frame.
// Scrolling pushes the camera in on the bottle and lets the scene fall into darkness.
// On phones the photograph fills the upper part of the screen and the copy sits below it.

const STILL = "https://framerusercontent.com/images/zZSCz1H6BpnYAvCSmsxyBgUEBnw.webp"
const FILM = "https://framerusercontent.com/assets/8WHIHMyVErFCg3AJzotpZBUMXB4.mp4"
const GRAIN = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

const CSS = `
.hlh{--bg:#0c0a09;--amber:#AF9471;--ivory:#DCD5C7;--mist:#F3F0E9;--mute:#b3ab9e;--ox:67%;position:relative;width:100%;height:220vh;background:var(--bg);color:var(--ivory);font:300 16px/1.75 'Noto Sans KR',sans-serif;-webkit-font-smoothing:antialiased}
.hlh *{box-sizing:border-box;min-width:0}
.hlh a{color:inherit;text-decoration:none}
.hlh .t{font-family:'Tenor Sans',sans-serif;letter-spacing:.3em;font-size:12px;text-transform:uppercase}
.hlh .pin{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden;background:var(--bg)}
.hlh .media{position:absolute;inset:-3%;transform-origin:var(--ox) 52%;will-change:transform}
.hlh .media img,.hlh .media video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:var(--ox) 50%;display:block;user-select:none;-webkit-user-drag:none}
.hlh .media video{opacity:0;transition:opacity 1s ease}
.hlh .media video.on{opacity:1;transition:none}
.hlh .glint{position:absolute;overflow:hidden;border-radius:12%/10%;pointer-events:none;mix-blend-mode:screen;opacity:0;transition:opacity 1.2s ease}
.hlh .pin.lit .glint{opacity:.4}
.hlh .glint i{position:absolute;top:-30%;left:0;width:46%;height:160%;background:linear-gradient(90deg,rgba(255,238,210,0) 0%,rgba(255,238,210,.28) 38%,rgba(255,246,228,.6) 50%,rgba(255,238,210,.28) 62%,rgba(255,238,210,0) 100%);filter:blur(5px);transform:translate3d(-140%,0,0) skewX(-18deg);will-change:transform}
.hlh .pin.lit .glint i{animation:hlhGlint 6.4s cubic-bezier(.45,.05,.3,1) 1.2s infinite}
@keyframes hlhGlint{0%{transform:translate3d(-140%,0,0) skewX(-18deg)}14%,100%{transform:translate3d(260%,0,0) skewX(-18deg)}}
.hlh .shade{position:absolute;inset:0;background:var(--bg);pointer-events:none}
.hlh .scrim{position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,#0c0a09b3 0%,#0c0a0966 28%,transparent 56%),linear-gradient(0deg,#0c0a0980,transparent 22%)}
.hlh .grain{position:absolute;inset:-50%;pointer-events:none;opacity:.07;mix-blend-mode:overlay;background-size:160px 160px}
.hlh .dust{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.hlh .copy{position:absolute;left:clamp(20px,4.5vw,64px);bottom:clamp(48px,10vh,110px);max-width:540px;will-change:transform}
.hlh h1{position:relative;margin:0;font-family:'Cormorant Garamond',serif;font-style:italic;font-weight:300;font-size:clamp(54px,7.4vw,118px);line-height:.92}
.hlh h1 span{display:block}
.hlh h1 .dimT{color:#2a241e}
.hlh h1 .litT{position:absolute;inset:0;color:var(--mist);-webkit-mask-image:linear-gradient(100deg,#000 calc(var(--l,1)*160% - 60%),transparent calc(var(--l,1)*160% - 35%));mask-image:linear-gradient(100deg,#000 calc(var(--l,1)*160% - 60%),transparent calc(var(--l,1)*160% - 35%))}
.hlh .eye{color:var(--amber);margin:0 0 20px;opacity:var(--l,1)}
.hlh .sub{margin:26px 0 30px;font-size:17px;color:var(--ivory);opacity:var(--l,1);word-break:keep-all}
.hlh .btn{display:inline-flex;align-items:center;min-height:52px;padding:0 28px;border:1px solid var(--amber);opacity:var(--l,1);transition:background .4s,color .4s}
.hlh .btn:hover{background:var(--amber);color:var(--bg)}
.hlh .side{position:absolute;right:clamp(20px,4.5vw,64px);top:50%;transform:translateY(-50%);writing-mode:vertical-rl;color:var(--mute);margin:0;opacity:var(--l,1)}
.hlh .bar{position:fixed;left:0;top:0;height:1px;width:100%;background:var(--amber);transform:scaleX(0);transform-origin:0;z-index:60;pointer-events:none}
.hlh.still{height:900px}.hlh.still .pin{position:relative;height:900px}.hlh.still .bar,.hlh.still .shade,.hlh.still .glint,.hlh.still video{display:none}
@media(max-width:760px){
.hlh{height:190vh;--ox:75%;--mt:38px;--mh:min(68svh,calc(100svh - 330px))}
.hlh .media{inset:var(--mt) -3% auto -3%;height:var(--mh);transform-origin:var(--ox) 45%;-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 15%);mask-image:linear-gradient(180deg,transparent 0,#000 15%)}
.hlh .scrim{background:linear-gradient(0deg,#0c0a09 0,#0c0a09 calc(100svh - var(--mh) - var(--mt) + 4px),#0c0a0900 calc(100svh - var(--mh) - var(--mt) + 17svh)),linear-gradient(180deg,#0c0a09 0,#0c0a09 calc(var(--mt) - 6px),#0c0a0900 calc(var(--mt) + 40px))}
.hlh .copy{bottom:64px;right:20px}
.hlh .eye{margin-bottom:12px}
.hlh h1{font-size:clamp(40px,11.5vw,56px)}
.hlh .sub{margin:14px 0 18px;font-size:16px;word-break:keep-all;text-wrap:balance}
.hlh .btn{white-space:nowrap;padding:0 20px;letter-spacing:.2em;font-size:11px}
.hlh .side{display:none}}
@media(prefers-reduced-motion:reduce){.hlh .dust,.hlh .glint,.hlh video{display:none}}
`

interface Props {
    title1: string
    title2: string
    eyebrow: string
    sub: string
    cta: string
    ctaLink: string
    side: string
    style?: React.CSSProperties
}

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function HaluneHero(props: Props) {
    const { title1, title2, eyebrow, sub, cta, ctaLink, side, style } = props
    const root = useRef<HTMLElement>(null)
    const still = RenderTarget.current() === RenderTarget.canvas

    useEffect(() => {
        const el = root.current
        if (!el || still) return
        const RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        const q = (s: string) => el.querySelector(s) as any
        const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
        const ez = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
        const seg = (p: number, a: number, b: number) => cl((p - a) / (b - a))
        const VH = () => window.innerHeight
        const pin = (n: HTMLElement) => { const r = n.getBoundingClientRect(); return cl(-r.top / (r.height - VH())) }
        const vis = (n: HTMLElement) => { const r = n.getBoundingClientRect(); return r.bottom > -100 && r.top < VH() + 100 }
        const desk = () => window.innerWidth > 760
        let px = 0.5, py = 0.5, sx = 0.5, sy = 0.5
        const onMove = (e: PointerEvent) => { px = e.clientX / window.innerWidth; py = e.clientY / window.innerHeight }
        window.addEventListener("pointermove", onMove)
        const hs = q(".pin"), media = q(".media"), shade = q(".shade"), copy = q(".copy"), bar = q(".bar")
        const vid = q("video") as HTMLVideoElement, cv = q(".dust") as HTMLCanvasElement, cx = cv.getContext("2d")!
        let P: any[] = []
        const sizeDust = () => {
            cv.width = hs.clientWidth; cv.height = hs.clientHeight
            P = Array.from({ length: desk() ? 60 : 26 }, () => ({ x: Math.random() * cv.width, y: Math.random() * cv.height, r: Math.random() * 1.3 + 0.3, v: Math.random() * 0.22 + 0.05, a: Math.random() * 0.45 + 0.15 }))
        }
        sizeDust()
        window.addEventListener("resize", sizeDust)

        // Glint: a thin band of light that crosses the glass body. Its box follows the bottle
        // through the same cover-fit maths the photograph uses, so it stays on the glass at any size.
        const glint = q(".glint") as HTMLElement, pic = q(".media img") as HTMLImageElement
        const BOX = { x0: 0.574, x1: 0.771, y0: 0.372, y1: 0.806 }
        const placeGlint = () => {
            const mw = media.clientWidth, mh = media.clientHeight
            if (!mw || !mh) return
            const nw = pic.naturalWidth || 2576, nh = pic.naturalHeight || 1438
            const ox = (parseFloat(getComputedStyle(el).getPropertyValue("--ox")) || 67) / 100
            const s = Math.max(mw / nw, mh / nh), dw = nw * s, dh = nh * s
            const offX = (mw - dw) * ox, offY = (mh - dh) * 0.5
            glint.style.left = offX + BOX.x0 * dw + "px"
            glint.style.top = offY + BOX.y0 * dh + "px"
            glint.style.width = (BOX.x1 - BOX.x0) * dw + "px"
            glint.style.height = (BOX.y1 - BOX.y0) * dh + "px"
        }
        placeGlint()
        pic.addEventListener("load", placeGlint)
        window.addEventListener("resize", placeGlint)

        // Intro: "film" while the clip plays, "fade" when it could not, "done" afterwards.
        let mode: "wait" | "film" | "fade" | "done" = RM ? "done" : "wait"
        let L = RM ? 1 : 0, cover = RM ? 0 : 1, tFade = 0
        const t0 = performance.now()
        const toFade = () => { if (mode === "wait") { mode = "fade"; tFade = performance.now() } }
        const onPlaying = () => { if (mode === "wait") { mode = "film"; vid.classList.add("on") } }
        const onEnded = () => { if (mode === "film") { mode = "done"; vid.classList.remove("on") } }
        const saveData = !!((navigator as any).connection && (navigator as any).connection.saveData)
        if (saveData) toFade()
        else if (!RM) {
            vid.src = FILM
            vid.addEventListener("playing", onPlaying)
            vid.addEventListener("ended", onEnded)
            vid.addEventListener("error", toFade)
            vid.playbackRate = 0.8
            const p = vid.play()
            if (p && p.catch) p.catch(toFade)
        }
        const giveUp = window.setTimeout(toFade, 3500)

        let hp = 0, raf = 0
        const frame = (now: number) => {
            const T = (now - t0) / 1000
            sx += (px - sx) * 0.06; sy += (py - sy) * 0.06
            const sh = document.documentElement.scrollHeight - VH()
            bar.style.transform = "scaleX(" + (sh > 0 ? window.scrollY / sh : 0) + ")"
            if (vis(el)) {
                if (mode === "film") {
                    // the light finishes arriving about 2.5s into the clip; the rest is a hold
                    L = seg(vid.currentTime, 0.6, 2.3); cover = 0
                    if (vid.currentTime > 2.7) { vid.pause(); onEnded() }
                } else if (mode === "fade") {
                    const k = (now - tFade) / 1000
                    cover = 1 - ez(seg(k, 0, 2.2)); L = seg(k, 0.5, 2.4)
                    if (k > 2.4) mode = "done"
                } else if (mode === "done") { L = 1; cover = 0 }
                if (mode === "done" && !hs.classList.contains("lit")) hs.classList.add("lit")
                const le = ez(L)
                hs.style.setProperty("--l", String(le))
                hp += (pin(el) - hp) * 0.1
                const dx = sx - 0.5, dy = sy - 0.5
                media.style.transform = "translate3d(" + dx * -14 + "px," + dy * -8 + "px,0) scale(" + (1 + Math.pow(hp, 0.85) * (desk() ? 0.36 : 0.26)) + ")"
                shade.style.opacity = String(Math.max(cover, seg(hp, 0.58, 0.98) * 0.94))
                copy.style.transform = "translate3d(0," + hp * -22 + "vh,0)"
                copy.style.opacity = String(1 - seg(hp, 0.3, 0.7))
                cx.clearRect(0, 0, cv.width, cv.height)
                const W = cv.width, H = cv.height, base = desk() ? 0.7 : 0.6
                P.forEach((p) => {
                    p.y -= p.v; p.x += Math.sin(T + p.y * 0.01) * 0.15
                    if (p.y < 0) { p.y = H; p.x = Math.random() * W }
                    const beamX = W * base + (H * 0.75 - p.y) * ((W * 0.22) / (H * 0.75))
                    const inBeam = Math.max(0, 1 - Math.abs(p.x - beamX) / (W * (desk() ? 0.09 : 0.2)))
                    cx.globalAlpha = p.a * inBeam * le * (1 - seg(hp, 0.4, 0.9)); cx.fillStyle = "#ffe4bd"
                    cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.3); cx.fill()
                })
            }
            raf = requestAnimationFrame(frame)
        }
        raf = requestAnimationFrame(frame)
        return () => {
            cancelAnimationFrame(raf)
            window.clearTimeout(giveUp)
            window.removeEventListener("pointermove", onMove)
            window.removeEventListener("resize", sizeDust)
            window.removeEventListener("resize", placeGlint)
            pic.removeEventListener("load", placeGlint)
            vid.removeEventListener("playing", onPlaying)
            vid.removeEventListener("ended", onEnded)
            vid.removeEventListener("error", toFade)
        }
    }, [still])

    return (
        <section ref={root as any} className={"hlh" + (still ? " still" : "")} aria-label="HALUNE" style={style}>
            <style>{CSS}</style>
            <div className="bar" />
            <div className="pin" style={{ ["--l" as any]: still ? 1 : 0 } as any}>
                <div className="media">
                    <img src={STILL} alt="빛줄기 아래 트래버틴 석판 위에 놓인 HALUNE AUBE 향수병" />
                    <video muted playsInline preload="auto" aria-hidden="true" />
                    <div className="glint" aria-hidden="true"><i /></div>
                </div>
                <div className="shade" style={{ opacity: still ? 0 : 1 }} />
                <div className="scrim" />
                <canvas className="dust" aria-hidden="true" />
                <div className="grain" aria-hidden="true" style={{ backgroundImage: GRAIN }} />
                <div className="copy">
                    <p className="t eye">{eyebrow}</p>
                    <h1>
                        <span className="dimT"><span>{title1}</span><span>{title2}</span></span>
                        <span className="litT" aria-hidden="true"><span>{title1}</span><span>{title2}</span></span>
                    </h1>
                    <p className="sub">{sub}</p>
                    <a href={ctaLink} className="btn t">{cta}</a>
                </div>
                <p className="side t" aria-hidden="true">{side}</p>
            </div>
        </section>
    )
}

HaluneHero.defaultProps = {
    title1: "Beyond",
    title2: "the visible.",
    eyebrow: "Maison de parfum",
    sub: "보이는 것 너머, 언어로 담을 수 없는 감각을 위한 향. 하루의 빛을 따라 세 개의 향을 만들었습니다.",
    cta: "Discover the collection",
    ctaLink: "#collection",
    side: "Eau de parfum — Seoul",
}

addPropertyControls(HaluneHero, {
    eyebrow: { type: ControlType.String, title: "Eyebrow" },
    title1: { type: ControlType.String, title: "Title 1" },
    title2: { type: ControlType.String, title: "Title 2" },
    sub: { type: ControlType.String, title: "Sub", displayTextArea: true },
    cta: { type: ControlType.String, title: "CTA" },
    ctaLink: { type: ControlType.String, title: "CTA Link" },
    side: { type: ControlType.String, title: "Side" },
})
