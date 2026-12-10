// @ts-nocheck
import * as React from "react"
import { useEffect, useRef } from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

// HALUNE trio (v2): on desktop the three bottles orbit on a turntable as you scroll,
// and the one facing you catches the light. Phones get the same turntable, tighter and lighter.

const BASE = "https://cdn.jsdelivr.net/gh/rosehyo/aqx-halune-assets@main/halune/"
const STILL = ["https://framerusercontent.com/images/wNNQdo3f2wR8AE7P5Turt4gpoC4.webp", "https://framerusercontent.com/images/dRO5J3QCyQcYSrAUhGN69YZNDmQ.webp", "https://framerusercontent.com/images/K2u9kmpADo9nfTDXOOEAPZkgU.webp"]
const TURN2 = [["https://framerusercontent.com/images/RXohTuDQuwx7qtpb6Mk5rFEMJg.webp", "https://framerusercontent.com/images/NMrEViFN39Ods5o4jEczdgsbZ8.webp"], ["https://framerusercontent.com/images/qSXT1ETEmNwRq5IVTXAvhWDyM.webp", "https://framerusercontent.com/images/75Zumle2hJ2BJZI7S9XN6lXKuXk.webp"], ["https://framerusercontent.com/images/8DOeYlQ50TQm8G9kBGKn3n3yIA.webp", "https://framerusercontent.com/images/yjLxxmOFCO9eufmGiNEZisMXAHQ.webp"]]
const TURN1 = ["https://framerusercontent.com/images/pjXbPUCuhjN9i9aKOftfv0HKbQw.webp", "https://framerusercontent.com/images/2Kom3oxptpmuiI18utQad2I.webp", "https://framerusercontent.com/images/pNZExavsGcDybfThMNEYFSkm5Xs.webp"]
/* frame f (0..39) of bottle i. Wide screens: 2K turntable split over two 5x4 atlases.
   Phones (small): the lighter 720p turntable, one 8x5 atlas per bottle. */
const frStyle = (i, f, small) => {
    f = ((Math.round(f) % 40) + 40) % 40
    if (small) return { backgroundImage: "url(" + TURN1[i] + ")", backgroundSize: "800% 500%", backgroundPosition: ((f % 8) / 7) * 100 + "% " + (Math.floor(f / 8) / 4) * 100 + "%" }
    const j = f % 20
    return { backgroundImage: "url(" + TURN2[i][f < 20 ? 0 : 1] + ")", backgroundSize: "500% 400%", backgroundPosition: ((j % 5) / 4) * 100 + "% " + (Math.floor(j / 5) / 3) * 100 + "%" }
}
const setFr = (el, i, f, small) => { const s = frStyle(i, f, small); el.style.backgroundImage = s.backgroundImage; el.style.backgroundSize = s.backgroundSize; el.style.backgroundPosition = s.backgroundPosition }
const GRAIN = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"
const ITEMS = [
    { b: "b-aube.webp", name: "AUBE", hour: "Dawn", c: "#AF9471" },
    { b: "b-iris.webp", name: "IRIS", hour: "Afternoon", c: "#a88fc4" },
    { b: "b-noir.webp", name: "NOIR", hour: "Night", c: "#b0703a" },
]

const CSS = `
.hlt{--amber:#AF9471;--ivory:#DCD5C7;--mist:#F3F0E9;--mute:#b3ab9e;position:relative;width:100%;height:300vh;background:#101010;color:var(--ivory);font:300 16px/1.75 'Noto Sans KR',sans-serif;-webkit-font-smoothing:antialiased}
.hlt *{box-sizing:border-box;min-width:0}
.hlt img{display:block;max-width:none;user-select:none;-webkit-user-drag:none}
.hlt .t{font-family:'Tenor Sans',sans-serif;letter-spacing:.3em;font-size:12px;text-transform:uppercase}
.hlt .pin{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden;perspective:1600px;background:radial-gradient(80% 60% at 50% 100%,#1b1611,#101010 70%)}
.hlt .giant{position:absolute;white-space:nowrap;line-height:.8;will-change:transform}
.hlt .marq{left:0;top:16%;font-family:'Tenor Sans',sans-serif;font-size:11vw;letter-spacing:.08em;color:#1e1a16}
.hlt .spill{position:absolute;left:50%;bottom:8%;width:70vw;height:30vh;transform:translateX(-50%);background:radial-gradient(50% 50% at 50% 50%,var(--spill,#AF9471) 0%,transparent 70%);opacity:.32;filter:blur(30px);transition:background .6s}
.hlt .ring{position:absolute;left:50%;top:56%;width:0;height:0;transform-style:preserve-3d;will-change:transform}
.hlt .item{position:absolute;left:0;top:0;transform-style:preserve-3d}
.hlt{--bh:min(40vh,360px)}
.hlt .bottle{position:absolute;aspect-ratio:360/573}
.hlt .bottle img{position:absolute;inset:0;width:100%;height:100%}
.hlt .fr{position:absolute;inset:0;background-repeat:no-repeat;background-size:500% 400%}
.hlt .st{position:absolute;inset:0;background-repeat:no-repeat;background-size:100% 100%}
.hlt .item .bottle{height:calc(var(--bh) / .76);left:0;top:0;transform:translate(-42.5%,-62.9%)}
.hlt .item .refl{position:absolute;left:0;top:0;height:calc(var(--bh) / .76);aspect-ratio:360/573;transform:translate(-42.5%,20.7%) scaleY(-1);opacity:.2;-webkit-mask-image:linear-gradient(0deg,#000,transparent 40%);mask-image:linear-gradient(0deg,#000,transparent 40%)}
.hlt .grain{position:absolute;inset:-50%;pointer-events:none;opacity:.07;mix-blend-mode:overlay;background-size:160px 160px}
.hlt .cap{position:absolute;left:0;right:0;bottom:clamp(32px,7vh,72px);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:24px;padding:0 clamp(20px,4.5vw,64px)}
.hlt .cap h3{margin:0;font-family:'Cormorant Garamond',serif;font-style:italic;font-weight:300;font-size:clamp(32px,4vw,56px);line-height:1.05;color:var(--mist)}
.hlt .now{text-align:right}
.hlt .cap .lede{flex:0 0 100%;box-sizing:border-box;padding-right:max(0px,calc(100% - 520px));margin:-4px 0 0;font-size:16px;line-height:1.75;font-weight:300;color:var(--mist);opacity:.72;word-break:keep-all}
.hlt .now .nmT{display:block;font-family:'Tenor Sans',sans-serif;font-size:22px;line-height:1.4;letter-spacing:.4em;color:var(--mist);height:1.4em;overflow:hidden}
.hlt .now .nmT span{display:block;transition:transform .8s cubic-bezier(.7,0,.2,1)}
.hlt .now .t{color:var(--mute)}
.hlt:not(.live) .fr,.hlt:not(.live) .st{background-image:none!important}
.hlt.still{height:900px}.hlt.still .pin{position:relative;height:900px}
@media(max-width:760px){
.hlt{height:260vh;--bh:min(34svh,300px)}
.hlt .ring{top:50%}
.hlt .marq{top:13%;font-size:22vw}
.hlt .cap{bottom:48px;gap:12px}
.hlt .cap .lede{font-size:13.5px;margin:0;padding-right:0}
.hlt .cap h3{font-size:26px;white-space:nowrap;flex:1;min-width:0}
.hlt .now{flex:none}
.hlt .now .nmT{font-size:16px;letter-spacing:.3em}}
`

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function HaluneTrio(props) {
    const { line1, line2, style } = props
    const root = useRef(null)
    const still = RenderTarget.current() === RenderTarget.canvas

    useEffect(() => {
        const el = root.current
        if (!el || still) return
        const $ = (s) => el.querySelector(s), $$ = (s, r = el) => [...r.querySelectorAll(s)]
        const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
        const ez = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
        const VH = () => window.innerHeight
        const pin = (n) => { const r = n.getBoundingClientRect(); return cl(-r.top / (r.height - VH())) }
        const vis = (n) => { const r = n.getBoundingClientRect(); return r.bottom > -100 && r.top < VH() + 100 }
        const desk = () => window.innerWidth > 760
        const items = $$(".ring .item"), marq = $(".marq"), spill = $(".spill"), tNames = $(".nmT span"), tHour = $(".now .t")
        /* load the bottle images only when the section is about to scroll into view */
        const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { el.classList.add("live"); io.disconnect() } }, { rootMargin: "150% 0px" })
        io.observe(el)
        let raf = 0
        const frame = () => {
            if (vis(el)) {
                const wide = desk()
                const p = pin(el), R = wide ? Math.min(window.innerWidth * 0.28, 420) : window.innerWidth * 0.36
                const rot = -ez(p) * 240
                let front = 0, best = -2
                items.forEach((it, i) => {
                    const a = ((i * 120 + rot) * Math.PI) / 180, x = Math.sin(a) * R, z = Math.cos(a) * R, fr = Math.cos(a)
                    if (fr > best) { best = fr; front = i }
                    it.style.transform = "translate3d(" + x + "px,0," + (z - R) + "px)"
                    /* the bottle shows the real angle it faces as it travels round; a sharp still when it faces us */
                    const deg = (((i * 120 + rot) % 360) + 540) % 360 - 180
                    const so = String(Math.max(0, Math.min(1, (4.5 - Math.abs(deg)) / 3)))
                    it.querySelectorAll(".fr").forEach((n) => setFr(n, i, -deg / 9, !wide))
                    it.querySelectorAll(".st").forEach((n) => { n.style.opacity = so })
                    it.style.filter = "brightness(" + (0.25 + 0.75 * Math.max(0, fr) ** 2) + ") blur(" + (1 - fr) * 1.6 + "px)"
                    it.style.zIndex = String(Math.round(fr * 10 + 10))
                })
                marq.style.transform = "translateX(" + -p * 60 + "vw)"
                spill.style.setProperty("--spill", ITEMS[front].c)
                tNames.style.transform = "translateY(" + -front * 1.4 + "em)"
                tHour.textContent = ITEMS[front].hour
            }
            raf = requestAnimationFrame(frame)
        }
        raf = requestAnimationFrame(frame)
        return () => {
            cancelAnimationFrame(raf)
            io.disconnect()
        }
    }, [still])

    const R = 300
    return (
        <section ref={root} className={"hlt" + (still ? " still live" : "")} aria-label="One form, three hours of light" style={style}>
            <style>{CSS}</style>
            <div className="pin">
                <div className="giant marq" aria-hidden="true">ONE FORM · THREE HOURS OF LIGHT · ONE FORM · THREE HOURS OF LIGHT ·</div>
                <div className="spill" />
                <div className="ring">
                    {ITEMS.map((it, i) => {
                        const a = (i * 120 * Math.PI) / 180
                        const st = still ? { transform: "translate3d(" + Math.sin(a) * R + "px,0," + (Math.cos(a) * R - R) + "px)", zIndex: Math.round(Math.cos(a) * 10 + 10) } : undefined
                        return (
                            <div key={i} className="item" style={st}>
                                <div className="bottle" role="img" aria-label={it.name}><div className="fr" style={still ? frStyle(i, -i * 120 / 9) : undefined} /><div className="st" style={{ backgroundImage: "url(" + STILL[i] + ")", opacity: i === 0 ? 1 : 0 }} /></div>
                                <div className="refl" aria-hidden="true"><div className="fr" style={still ? frStyle(i, -i * 120 / 9) : undefined} /><div className="st" style={{ backgroundImage: "url(" + STILL[i] + ")", opacity: i === 0 ? 1 : 0 }} /></div>
                            </div>
                        )
                    })}
                </div>
                <div className="grain" aria-hidden="true" style={{ backgroundImage: GRAIN }} />
                <div className="cap">
                    <h3>{line1}<br />{line2}</h3>
                    <div className="now"><span className="nmT"><span>AUBE<br />IRIS<br />NOIR</span></span><span className="t">Dawn</span></div>
                    <p className="lede">같은 유리, 같은 돌. 달라지는 것은 그 안에 담긴 빛의 시간뿐입니다. 새벽의 AUBE, 오후의 IRIS, 깊은 밤의 NOIR를 천천히 돌려 보세요.</p>
                </div>
            </div>
        </section>
    )
}

HaluneTrio.defaultProps = { line1: "One form.", line2: "Three hours of light." }

addPropertyControls(HaluneTrio, {
    line1: { type: ControlType.String, title: "Line 1" },
    line2: { type: ControlType.String, title: "Line 2" },
})
