// @ts-nocheck
import * as React from "react"
import { useEffect, useRef } from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

// HALUNE notes (v2): one pinned timeline on desktop. A liquid distortion swaps the scene,
// the giant title turns over letter by letter, and the bottle turns on its axis.
// On phones each note becomes its own full-screen card.

const BASE = "https://cdn.jsdelivr.net/gh/rosehyo/aqx-halune-assets@main/halune/"
const NOTES = [
    { bg: "note-top.jpg", alt: "물방울이 맺힌 베르가못 껍질", title: "The First Light", b: "b-aube.webp", name: "AUBE", t: "Top note · 베르가못 · 시트러스", l1: "새벽 공기처럼 맑게 시작되는 첫인상.", l2: "빛이 껍질 위로 번지는 순간을 담았습니다." },
    { bg: "note-mid.jpg", alt: "빛을 머금은 아이리스 꽃잎", title: "The Quiet Bloom", b: "b-iris.webp", name: "IRIS", t: "Middle note · 아이리스 · 머스크", l1: "꽃잎이 천천히 열리는 오후의 고요.", l2: "부드러운 파우더 결이 피부에 머뭅니다." },
    { bg: "note-base.jpg", alt: "연기가 피어오르는 그을린 나무", title: "What Remains", b: "b-noir.webp", name: "NOIR", t: "Base note · 시더우드 · 스모크", l1: "모든 것이 지나간 뒤에 남는 깊은 밤.", l2: "나무와 연기가 오래도록 남습니다." },
]
const RAIL = ["Top", "Middle", "Base"]
const STILL = ["https://framerusercontent.com/images/wNNQdo3f2wR8AE7P5Turt4gpoC4.webp", "https://framerusercontent.com/images/dRO5J3QCyQcYSrAUhGN69YZNDmQ.webp", "https://framerusercontent.com/images/K2u9kmpADo9nfTDXOOEAPZkgU.webp"]
const TURN2 = [["https://framerusercontent.com/images/RXohTuDQuwx7qtpb6Mk5rFEMJg.webp", "https://framerusercontent.com/images/NMrEViFN39Ods5o4jEczdgsbZ8.webp"], ["https://framerusercontent.com/images/qSXT1ETEmNwRq5IVTXAvhWDyM.webp", "https://framerusercontent.com/images/75Zumle2hJ2BJZI7S9XN6lXKuXk.webp"], ["https://framerusercontent.com/images/8DOeYlQ50TQm8G9kBGKn3n3yIA.webp", "https://framerusercontent.com/images/yjLxxmOFCO9eufmGiNEZisMXAHQ.webp"]]
/* frame f (0..39) of bottle i: 2K-upscaled turntable split over two 5x4 atlases */
const frStyle = (i, f) => { f = ((Math.round(f) % 40) + 40) % 40; const j = f % 20; return { backgroundImage: "url(" + TURN2[i][f < 20 ? 0 : 1] + ")", backgroundPosition: ((j % 5) / 4) * 100 + "% " + (Math.floor(j / 5) / 3) * 100 + "%" } }
const setFr = (el, i, f) => { const s = frStyle(i, f); if (el.style.backgroundImage !== s.backgroundImage) el.style.backgroundImage = s.backgroundImage; el.style.backgroundPosition = s.backgroundPosition }
const GRAIN = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"


const CSS = `
.hln{--amber:#AF9471;--ivory:#DCD5C7;--mist:#F3F0E9;--mute:#b3ab9e;position:relative;width:100%;height:460vh;background:#101010;color:var(--ivory);font:300 16px/1.75 'Noto Sans KR',sans-serif;-webkit-font-smoothing:antialiased}
.hln *{box-sizing:border-box;min-width:0}
.hln img{display:block;max-width:none;user-select:none;-webkit-user-drag:none}
.hln .t{font-family:'Tenor Sans',sans-serif;letter-spacing:.3em;font-size:12px;text-transform:uppercase}
.hln .pin{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden}
.hln .L{position:absolute;inset:0}
.hln .bgs img{position:absolute;inset:-4%;width:108%;height:108%;object-fit:cover;opacity:0;will-change:transform}
.hln .bgs img.on{opacity:1}
.hln .shade{background:linear-gradient(90deg,#101010f0 0%,#101010b8 34%,#10101055 62%,#101010cc 100%)}
.hln .giant{position:absolute;white-space:nowrap;line-height:.8;will-change:transform}
.hln .titles .giant,.hln .refr .giant{left:clamp(20px,4.5vw,64px);top:46%;font-family:'Cormorant Garamond',serif;font-weight:300;font-size:clamp(80px,10.4vw,176px);color:#f3f0e9e6;transform:translateY(-50%);perspective:800px}
.hln .giant .c{display:inline-block;transform-origin:50% 50% -.3em;backface-visibility:hidden;will-change:transform}
.hln .refr{position:absolute;inset:0;pointer-events:none;clip-path:inset(50% 50% 50% 50%)}
.hln .refr .giant{filter:url(#hln-refract);mix-blend-mode:screen;color:#ffe0b8;opacity:.6}
.hln .glint{position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen;clip-path:inset(50% 50% 50% 50%)}
.hln{--bh:min(48vh,440px)}
.hln .stand{position:absolute;left:66%;top:50%;transform:translate(-42.5%,-50%);height:calc(var(--bh) / .76);aspect-ratio:360/573}
.hln .bottle{position:absolute;aspect-ratio:360/573}
.hln .bottle img{position:absolute;inset:0;width:100%;height:100%}
.hln .stand .bottle{inset:0;height:100%;will-change:transform,filter}
.hln .fr{position:absolute;inset:0;background-repeat:no-repeat;background-size:500% 400%}
.hln .st{position:absolute;inset:0;background-repeat:no-repeat;background-size:100% 100%}
.hln .grain{position:absolute;inset:-50%;pointer-events:none;opacity:.07;mix-blend-mode:overlay;background-size:160px 160px}
.hln .info{position:absolute;left:clamp(20px,4.5vw,64px);bottom:clamp(40px,9vh,96px);width:min(440px,40vw);height:140px}
.hln .info .row{position:absolute;bottom:0;left:0;right:0}
.hln .info .line{display:block;overflow:hidden}
.hln .info .line>span{display:block;will-change:transform}
.hln .info .t{color:var(--amber);margin-bottom:14px}
.hln .info p{margin:0;font-size:17px;color:var(--ivory)}
.hln .rail{position:absolute;right:clamp(20px,4.5vw,64px);top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:28px;align-items:flex-end}
.hln .rail .it{display:flex;gap:14px;align-items:center;color:#7d766c;transition:color .5s}
.hln .rail .it.on{color:var(--mist)}
.hln .rail .it i{display:block;height:1px;width:24px;background:currentColor;transition:width .6s cubic-bezier(.2,.7,.1,1)}
.hln .rail .it.on i{width:64px}
.hln .count{position:absolute;right:clamp(20px,4.5vw,64px);bottom:clamp(40px,9vh,96px);font-family:'Cormorant Garamond',serif;font-size:22px;color:var(--mute)}
.hln .count b{font-weight:300;color:var(--mist)}
.hln .nm{display:none}
.hln:not(.live) .fr,.hln:not(.live) .st{background-image:none!important}
.hln.still{height:900px}.hln.still .pin{position:relative;height:900px}
@media(max-width:760px){
.hln{height:auto}.hln .pin{display:none}
.hln .nm{display:block;position:relative;min-height:92svh;overflow:hidden;border-top:1px solid #ffffff10}
.hln .nm .bgimg{position:absolute;inset:-6% 0;width:100%;height:112%;object-fit:cover;will-change:transform}
.hln .nm .shadeM{position:absolute;inset:0;background:linear-gradient(0deg,#101010f5 0%,#101010aa 42%,#10101040 100%)}
.hln .nm .ttl{position:absolute;left:20px;top:14%;font-family:'Cormorant Garamond',serif;font-size:21vw;line-height:.85;color:#f3f0e9d9;white-space:normal;max-width:80%}
.hln .nm .bottle{height:46svh;right:4%;top:20%}
.hln .nm .txt{position:absolute;left:20px;right:20px;bottom:40px}
.hln .nm .txt .t{color:var(--amber);margin-bottom:12px}
.hln .nm .txt p{margin:0;font-size:16px}}
`

const split = (s) => [...s].map((c, i) => <span key={i} className="c">{c === " " ? " " : c}</span>)

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function HaluneNotes(props) {
    const { style } = props
    const root = useRef(null)
    const still = RenderTarget.current() === RenderTarget.canvas

    useEffect(() => {
        const el = root.current
        if (!el || still) return
        const $ = (s) => el.querySelector(s), $$ = (s, r = el) => [...r.querySelectorAll(s)]
        const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
        const ez = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
        const seg = (p, a, b) => cl((p - a) / (b - a))
        const VH = () => window.innerHeight
        const pin = (n) => { const r = n.getBoundingClientRect(); return cl(-r.top / (r.height - VH())) }
        const vis = (n) => { const r = n.getBoundingClientRect(); return r.bottom > -100 && r.top < VH() + 100 }
        const desk = () => window.innerWidth > 760
        /* glass area inside the bottle cell, measured on the full-resolution still */
        const G = { l: 0.104, r: 0.228, t: 0.426, b: 0.065 }
        const clipTo = (layer, bottle, stage) => {
            const b = bottle.getBoundingClientRect(), s = stage.getBoundingClientRect()
            const t = b.top - s.top + b.height * G.t, l = b.left - s.left + b.width * G.l, r = s.right - b.right + b.width * G.r, bo = s.bottom - b.bottom + b.height * G.b
            layer.style.clipPath = "inset(" + t + "px " + r + "px " + bo + "px " + l + "px round " + b.width * 0.09 + "px)"
        }
        /* load the bottle images only when the section is about to scroll into view */
        const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { el.classList.add("live"); io.disconnect() } }, { rootMargin: "150% 0px" })
        io.observe(el)
        let px = 0.5, py = 0.5, sx = 0.5, sy = 0.5
        const onMove = (e) => { px = e.clientX / window.innerWidth; py = e.clientY / window.innerHeight }
        window.addEventListener("pointermove", onMove)
        const nst = $(".pin"), bgs = $$(".bgs img"), nBgs = $(".bgs"), titles = $$(".titles .giant"), rtitles = $$(".refr .giant"), bottles = $$(".stand .bottle"), nRefr = $(".refr"), nGlint = $(".glint"), rows = $$(".info .row"), rails = $$(".rail .it"), nNum = $(".count b"), nms = $$(".nm")
        const ld = document.getElementById("hln-ld"), rt = document.getElementById("hln-rt")
        const t0 = performance.now()
        let raf = 0
        const frame = (now) => {
            const T = (now - t0) / 1000
            sx += (px - sx) * 0.06; sy += (py - sy) * 0.06
            if (rt) rt.setAttribute("baseFrequency", 0.002 + Math.sin(T * 0.6) * 0.0005 + " " + (0.02 + Math.cos(T * 0.4) * 0.004))
            if (desk() && vis(el)) {
                const p = pin(el)
                const f = cl(p / 0.86) * 2, idx = Math.min(2, Math.round(f))
                const k = f - Math.floor(f), tw = Math.floor(f) < 2 ? seg(k, 0.3, 0.7) : 0
                const amp = Math.sin(tw * Math.PI)
                if (ld) ld.setAttribute("scale", (amp * 160).toFixed(1))
                nBgs.style.filter = amp > 0.01 ? "url(#hln-liquid)" : "none"
                bgs.forEach((im, i) => { im.classList.toggle("on", i === idx); im.style.transform = "scale(1.04) translate(" + (sx - 0.5) * -14 + "px," + (-p * 30 + (sy - 0.5) * -10) + "px)" })
                titles.forEach((g, i) => {
                    const rel = f - i;
                    [g, rtitles[i]].forEach((tel, j) => {
                        const cs = tel.children, n = cs.length
                        for (let q = 0; q < n; q++) {
                            const d = (q / n) * 0.22
                            const inn = i === 0 ? 1 : ez(cl((rel + 0.48 - d) / 0.2)), out = i === 2 ? 0 : ez(cl((rel - 0.08 - d) / 0.2))
                            cs[q].style.transform = "rotateX(" + ((1 - inn) * -92 + out * 92) + "deg)"
                            cs[q].style.opacity = Math.min(inn, 1 - out) > 0.15 ? "1" : "0"
                        }
                        tel.style.transform = "translate(" + (j ? "calc(" + -rel * 6 + "vw + 1.2vw)" : -rel * 6 + "vw") + ",-50%)" + (j ? " scaleX(1.1)" : "")
                    })
                })
                /* each bottle turns through real photographed angles; at rest it shows a full-resolution still */
                let turnAmt = 0
                bottles.forEach((b, i) => {
                    const rel = f - i, a = cl(rel * 180, -90, 90), on = Math.abs(rel) < 0.5
                    b.style.visibility = on ? "visible" : "hidden"
                    if (!on) return
                    const fr = b.querySelector(".fr"), st = b.querySelector(".st")
                    setFr(fr, i, -a / 9)
                    /* swap to the still only while the front-facing frame is showing, so the lettering never doubles */
                    const so = cl((4.5 - Math.abs(a)) / 3)
                    st.style.opacity = String(so)
                    const m = Math.abs(a) / 90
                    turnAmt = m
                    /* while it turns: a touch smaller, softer and dimmer, so the motion reads and the lower-resolution frames hide */
                    b.style.transform = "scale(" + (1 - m * 0.08) + ")"
                    b.style.filter = so > 0.99 ? "none" : "blur(" + Math.min(0.9, m * 1.6) + "px) brightness(" + (1 - m * 0.35) + ")"
                })
                nRefr.style.opacity = String(cl(1 - turnAmt * 5))
                const cur = bottles[idx]
                clipTo(nRefr, cur, nst); clipTo(nGlint, cur, nst)
                nGlint.style.background = "radial-gradient(30% 24% at " + sx * 100 + "% " + (30 + sy * 40) + "%,#fff3df44,transparent 70%)"
                rows.forEach((r, i) => {
                    const on = cl(1 - Math.abs(f - i) * 2.2)
                    $$(".line>span", r).forEach((s) => { s.style.transform = "translateY(" + (1 - ez(on)) * (i < f ? -105 : 105) + "%)" })
                    r.style.visibility = on > 0 ? "visible" : "hidden"
                })
                rails.forEach((r, i) => r.classList.toggle("on", i === idx))
                nNum.textContent = "0" + (idx + 1)
            }
            if (!desk()) nms.forEach((m) => {
                if (vis(m)) {
                    const r = m.getBoundingClientRect(), q = (VH() - r.top) / (VH() + r.height)
                    m.querySelector(".bgimg").style.transform = "translateY(" + (q - 0.5) * -8 + "%)"
                    m.querySelector(".ttl").style.transform = "translateX(" + (q - 0.5) * -6 + "vw)"
                    m.querySelector(".bottle").style.transform = "translateY(" + (q - 0.5) * -10 + "vh)"
                }
            })
            raf = requestAnimationFrame(frame)
        }
        raf = requestAnimationFrame(frame)
        return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("pointermove", onMove) }
    }, [still])

    return (
        <section ref={root} className={"hln" + (still ? " still live" : "")} aria-label="향 노트" style={style}>
            <style>{CSS}</style>
            <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
                <filter id="hln-refract" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence id="hln-rt" type="fractalNoise" baseFrequency="0.002 0.02" numOctaves={1} seed={7} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={16} xChannelSelector="R" yChannelSelector="G" /></filter>
                <filter id="hln-liquid" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.012" numOctaves={2} seed={3} result="n" /><feDisplacementMap id="hln-ld" in="SourceGraphic" in2="n" scale={0} xChannelSelector="R" yChannelSelector="B" /></filter>
            </svg>
            <div className="pin">
                <div className="L bgs">{NOTES.map((n, i) => <img key={i} className={i === 0 ? "on" : ""} src={BASE + n.bg} alt="" />)}</div>
                <div className="L shade" />
                <div className="L titles" aria-hidden="true">{NOTES.map((n, i) => <div key={i} className="giant" style={i ? { visibility: still ? "hidden" : undefined } : undefined}>{split(n.title)}</div>)}</div>
                <div className="stand">{NOTES.map((n, i) => <div key={i} className="bottle" role="img" aria-label={n.name + " 향수병"} style={i && still ? { visibility: "hidden" } : undefined}><div className="fr" style={frStyle(i, 0)} /><div className="st" style={{ backgroundImage: "url(" + STILL[i] + ")" }} /></div>)}</div>
                <div className="refr" aria-hidden="true">{NOTES.map((n, i) => <div key={i} className="giant">{split(n.title)}</div>)}</div>
                <div className="glint" aria-hidden="true" />
                <div className="grain" aria-hidden="true" style={{ backgroundImage: GRAIN }} />
                <div className="info">{NOTES.map((n, i) => (
                    <div key={i} className="row" style={i && still ? { visibility: "hidden" } : undefined}>
                        <span className="line t"><span>{n.t}</span></span>
                        <p><span className="line"><span>{n.l1}</span></span><span className="line"><span>{n.l2}</span></span></p>
                    </div>))}
                </div>
                <div className="rail t">{RAIL.map((r, i) => <div key={i} className={"it" + (i === 0 ? " on" : "")}>{r}<i /></div>)}</div>
                <div className="count" aria-hidden="true"><b>01</b> / 03</div>
            </div>
            {NOTES.map((n, i) => (
                <div key={i} className="nm">
                    <img className="bgimg" src={BASE + n.bg} alt={n.alt} loading="lazy" decoding="async" />
                    <div className="shadeM" />
                    <div className="ttl">{n.title}</div>
                    <div className="bottle"><img src={STILL[i]} alt={n.name + " 향수병"} loading="lazy" decoding="async" /></div>
                    <div className="txt"><p className="t">{n.t}</p><p>{n.l1} {n.l2}</p></div>
                </div>
            ))}
        </section>
    )
}

addPropertyControls(HaluneNotes, {})
