import * as React from "react"
import { useEffect, useRef } from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

// HALUNE hero: a dark stage that a beam of light crosses once; the bottle is lit,
// the giant word behind it bends inside the glass, and the stage scrolls in depth.
// Assets live in the public repo rosehyo/aqx-halune-assets.

const BASE = "https://cdn.jsdelivr.net/gh/rosehyo/aqx-halune-assets@main/halune/"
const TURN = "https://framerusercontent.com/images/pjXbPUCuhjN9i9aKOftfv0HKbQw.webp"
const STILL = "https://framerusercontent.com/images/wNNQdo3f2wR8AE7P5Turt4gpoC4.webp"

const CSS = `
.hlh{--bg:#101010;--amber:#AF9471;--ivory:#DCD5C7;--mist:#F3F0E9;--mute:#b3ab9e;position:relative;width:100%;height:230vh;background:var(--bg);color:var(--ivory);font:300 16px/1.75 'Noto Sans KR',sans-serif;-webkit-font-smoothing:antialiased}
.hlh *{box-sizing:border-box;min-width:0}
.hlh a{color:inherit;text-decoration:none}
.hlh img{display:block;max-width:none;user-select:none;-webkit-user-drag:none}
.hlh .t{font-family:'Tenor Sans',sans-serif;letter-spacing:.3em;font-size:12px;text-transform:uppercase}
.hlh .pin{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden;perspective:1400px}
.hlh .L{position:absolute;inset:0}
.hlh .bgL{background:radial-gradient(42% 60% at var(--bx,64%) 30%,#3a2a17 0%,#1a140e 45%,#101010 80%)}
.hlh .smoke{position:absolute;inset:-10%;width:120%;height:120%;object-fit:cover;opacity:.22;mix-blend-mode:screen;will-change:transform}
.hlh .beam{position:absolute;top:-20%;left:var(--bx,64%);width:38vw;height:140%;transform:translateX(-50%) rotate(14deg);background:linear-gradient(90deg,transparent,#ffd6a00f 30%,#ffe2b822 50%,#ffd6a00f 70%,transparent);filter:blur(8px)}
.hlh .giant{position:absolute;white-space:nowrap;line-height:.8;will-change:transform}
.hlh .back{left:0;top:50%;transform:translateY(-62%);font-family:'Tenor Sans',sans-serif;font-size:31vw;letter-spacing:.06em;color:#2c251e}
.hlh .refr{position:absolute;inset:0;pointer-events:none;clip-path:inset(50% 50% 50% 50%)}
.hlh .refr .giant{filter:url(#hl-refract) blur(.6px);mix-blend-mode:soft-light;opacity:.42}
.hlh .refr .back{color:#e0b47a;opacity:.55}
.hlh .glint{position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen;clip-path:inset(50% 50% 50% 50%)}
.hlh .stand{position:absolute;left:var(--bx,64%);bottom:6vh;transform:translateX(-50%);transform-style:preserve-3d;will-change:transform}
.hlh{--bh:min(66vh,620px)}
.hlh .bottle{position:absolute;aspect-ratio:360/573;height:calc(var(--bh) / .76);left:50%;bottom:calc(var(--bh) * .13);transform:translateX(-42.5%)}
.hlh .bottle .fr{position:absolute;inset:0;background:url('${TURN}') 0 0/800% 500% no-repeat}
.hlh .bottle .fr.s{background:url('${STILL}') 0 0/100% 100% no-repeat;transition:opacity .35s}
.hlh .bottle .dim{filter:brightness(.12) saturate(.6)}
.hlh .bottle .lit{-webkit-mask-image:linear-gradient(100deg,#000 calc(var(--l,1)*160% - 60%),transparent calc(var(--l,1)*160% - 30%));mask-image:linear-gradient(100deg,#000 calc(var(--l,1)*160% - 60%),transparent calc(var(--l,1)*160% - 30%))}
.hlh .plinth{position:absolute;left:50%;bottom:calc(-1 * var(--bh) * .2);width:calc(var(--bh) * 1.33);will-change:filter;transform:translateX(-50%);-webkit-mask-image:radial-gradient(60% 70% at 50% 40%,#000 55%,transparent 75%);mask-image:radial-gradient(60% 70% at 50% 40%,#000 55%,transparent 75%)}
.hlh .copy{position:absolute;left:clamp(20px,4.5vw,64px);bottom:clamp(48px,10vh,110px);max-width:540px;will-change:transform}
.hlh h1{position:relative;margin:0;font-family:'Cormorant Garamond',serif;font-style:italic;font-weight:300;font-size:clamp(54px,7.4vw,118px);line-height:.92}
.hlh h1 span{display:block}
.hlh h1 .dimT{color:#2a241e}
.hlh h1 .litT{position:absolute;inset:0;color:var(--mist);-webkit-mask-image:linear-gradient(100deg,#000 calc(var(--l,1)*160% - 60%),transparent calc(var(--l,1)*160% - 35%));mask-image:linear-gradient(100deg,#000 calc(var(--l,1)*160% - 60%),transparent calc(var(--l,1)*160% - 35%))}
.hlh .sub{margin:26px 0 30px;font-size:17px;color:var(--ivory);opacity:var(--l,1)}
.hlh .btn{display:inline-flex;align-items:center;min-height:52px;padding:0 28px;border:1px solid var(--amber);transition:background .4s,color .4s}
.hlh .btn:hover{background:var(--amber);color:var(--bg)}
.hlh .side{position:absolute;right:clamp(20px,4.5vw,64px);top:50%;transform:translateY(-50%);writing-mode:vertical-rl;color:var(--mute);margin:0}
.hlh .dust{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.hlh .bar{position:fixed;left:0;top:0;height:1px;width:100%;background:var(--amber);transform:scaleX(0);transform-origin:0;z-index:60;pointer-events:none}
.hlh.still{height:900px}.hlh.still .pin{position:relative;height:900px}.hlh.still .bar{display:none}
@media(max-width:760px){
.hlh{height:auto}.hlh .pin{position:relative;height:100svh}
.hlh .back{font-size:44vw;top:36%}
.hlh .stand{left:50%;bottom:40vh}
.hlh{--bh:40vh}
.hlh .copy{bottom:40px;right:20px}
.hlh .side{display:none}}
@media(prefers-reduced-motion:reduce){.hlh .dust{display:none}}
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
        const G = { l: 0.084, r: 0.234, t: 0.386, b: 0.082 }
        const clipTo = (layer: HTMLElement, bottle: HTMLElement, stage: HTMLElement) => {
            const b = bottle.getBoundingClientRect(), s = stage.getBoundingClientRect()
            const t = b.top - s.top + b.height * G.t, l = b.left - s.left + b.width * G.l, r = s.right - b.right + b.width * G.r, bo = s.bottom - b.bottom + b.height * G.b
            layer.style.clipPath = "inset(" + t + "px " + r + "px " + bo + "px " + l + "px round " + b.width * 0.09 + "px)"
        }
        let px = 0.5, py = 0.5, sx = 0.5, sy = 0.5
        const onMove = (e: PointerEvent) => { px = e.clientX / window.innerWidth; py = e.clientY / window.innerHeight }
        window.addEventListener("pointermove", onMove)
        const hs = q(".pin"), cv = q(".dust") as HTMLCanvasElement, cx = cv.getContext("2d")!
        let L = RM ? 1 : 0
        const t0 = performance.now()
        let P: any[] = []
        const sizeDust = () => {
            cv.width = hs.clientWidth; cv.height = hs.clientHeight
            P = Array.from({ length: desk() ? 70 : 30 }, () => ({ x: Math.random() * cv.width, y: Math.random() * cv.height, r: Math.random() * 1.4 + 0.3, v: Math.random() * 0.25 + 0.05, a: Math.random() * 0.5 + 0.15 }))
        }
        sizeDust()
        window.addEventListener("resize", sizeDust)
        const fS = q(".fr.s.lit"), fSd = q(".fr.sd"), fA = q(".fr.a"), fD = q(".fr.d"), plinth = q(".plinth")
        let tf = 0
        const setF = (n: HTMLElement, f: number) => { f = ((Math.round(f) % 40) + 40) % 40; n.style.backgroundPosition = ((f % 8) / 7) * 100 + "% " + (Math.floor(f / 8) / 4) * 100 + "%" }
        const hBack = q(".pin > .back"), hRefrT = q(".refr .giant"), hStand = q(".stand"), hBottle = q(".bottle"), hRefr = q(".refr"), hGlint = q(".glint"), hCopy = q(".copy"), smoke = q(".smoke"), bar = q(".bar")
        const rt = document.getElementById("hl-rt")
        let hp = 0, raf = 0
        const frame = (now: number) => {
            const T = (now - t0) / 1000
            sx += (px - sx) * 0.06; sy += (py - sy) * 0.06
            const sh = document.documentElement.scrollHeight - VH()
            bar.style.transform = "scaleX(" + (sh > 0 ? window.scrollY / sh : 0) + ")"
            if (rt) rt.setAttribute("baseFrequency", 0.002 + Math.sin(T * 0.6) * 0.0005 + " " + (0.02 + Math.cos(T * 0.4) * 0.004))
            if (vis(el)) {
                if (!RM) L = cl(seg(T, 0.3, 2.8))
                const le = ez(L)
                hs.style.setProperty("--l", String(le))
                hp += ((desk() ? pin(el) : 0) - hp) * 0.1
                const dx = sx - 0.5, dy = sy - 0.5
                hs.style.setProperty("--bx", (desk() ? 64 : 50) + dx * 6 - hp * 10 + "%")
                smoke.style.transform = "translate(" + (dx * -30 + Math.sin(T * 0.15) * 20) + "px," + dy * -20 + "px) scale(1.05)"
                /* the bottle turns a few degrees as the camera moves in, so it reads as a solid object, not a card */
                tf += (hp * 6 + dx * 2.4 - tf) * 0.12
                                const fn = Math.round(tf); setF(fA, fn); setF(fD, fn); const sOn = fn === 0 ? "1" : "0"; fS.style.opacity = sOn; fSd.style.opacity = sOn
                /* depth of field: the backdrop and plinth soften as we move in */
                const dof = hp * 7
                hBack.style.filter = "blur(" + dof + "px)"; smoke.style.filter = "blur(" + dof * 0.6 + "px)"; plinth.style.filter = "blur(" + hp * 0.8 + "px) brightness(" + (1 - hp * 0.25) + ")"
                hRefr.style.opacity = String(Math.max(0, 1 - Math.abs(tf) * 0.9) * (1 - hp * 0.6))
                const shift = -8 + hp * -34 + dx * -3 + "vw"
                hBack.style.transform = "translate(" + shift + ",-62%)"
                hRefrT.style.transform = "translate(calc(" + shift + " + 1.5vw),-62%) scaleX(1.12)"
                hStand.style.transform = "translateX(-50%) translate3d(" + dx * 18 + "px," + (dy * 10 + hp * -6) + "vh," + hp * 260 + "px)"
                hBottle.style.filter = "brightness(" + (0.55 + le * 0.45 + Math.max(0, 0.15 - Math.abs(dx)) * 0.6) + ")"
                clipTo(hRefr, hBottle, hs); clipTo(hGlint, hBottle, hs)
                hGlint.style.background = "radial-gradient(28% 22% at " + sx * 100 + "% " + (30 + sy * 40) + "%,#fff3df55,transparent 70%)"
                hCopy.style.transform = "translate3d(0," + hp * -22 + "vh,0)"
                hCopy.style.letterSpacing = hp * 0.04 + "em"
                hCopy.style.opacity = String(1 - seg(hp, 0.35, 0.75))
                cx.clearRect(0, 0, cv.width, cv.height)
                const bx = cv.width * ((desk() ? 0.64 : 0.5) + dx * 0.06)
                P.forEach((p) => {
                    p.y -= p.v; p.x += Math.sin(T + p.y * 0.01) * 0.15
                    if (p.y < 0) { p.y = cv.height; p.x = Math.random() * cv.width }
                    const inBeam = Math.max(0, 1 - Math.abs(p.x - bx - (cv.height - p.y) * 0.25) / (cv.width * 0.18))
                    cx.globalAlpha = p.a * inBeam * le; cx.fillStyle = "#ffe4bd"
                    cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.3); cx.fill()
                })
            }
            raf = requestAnimationFrame(frame)
        }
        raf = requestAnimationFrame(frame)
        return () => {
            cancelAnimationFrame(raf)
            window.removeEventListener("pointermove", onMove)
            window.removeEventListener("resize", sizeDust)
        }
    }, [still])

    const word = "HALUNE"
    return (
        <section ref={root as any} className={"hlh" + (still ? " still" : "")} aria-label="HALUNE" style={{ ...style, ["--l" as any]: still ? 1 : 0 }}>
            <style>{CSS}</style>
            <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
                <filter id="hl-refract" x="-10%" y="-10%" width="120%" height="120%">
                    <feTurbulence id="hl-rt" type="fractalNoise" baseFrequency="0.002 0.02" numOctaves={1} seed={7} result="n" />
                    <feDisplacementMap in="SourceGraphic" in2="n" scale={16} xChannelSelector="R" yChannelSelector="G" />
                </filter>
            </svg>
            <div className="bar" />
            <div className="pin" style={still ? ({ ["--l" as any]: 1 } as any) : undefined}>
                <div className="L bgL" />
                <img className="smoke" src={BASE + "note-base.jpg"} alt="" />
                <div className="beam" />
                <div className="giant back" aria-hidden="true">{word}</div>
                <div className="stand">
                    <img className="plinth" src={BASE + "plinth.jpg"} alt="" />
                    <div className="bottle">
                        <div className="fr d dim" />
                        <div className="fr s sd dim" aria-hidden="true" />
                        <div className="fr a lit" role="img" aria-label="HALUNE AUBE 향수병" />
                        <div className="fr s lit" aria-hidden="true" />
                    </div>
                </div>
                <div className="refr" aria-hidden="true"><div className="giant back">{word}</div></div>
                <div className="glint" aria-hidden="true" />
                <canvas className="dust" aria-hidden="true" />
                <div className="copy">
                    <p className="t" style={{ color: "#AF9471", margin: "0 0 20px" }}>{eyebrow}</p>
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
    sub: "보이는 것 너머, 언어로 담을 수 없는 감각을 위한 향.",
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
