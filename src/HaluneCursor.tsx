// @ts-nocheck
import * as React from "react"
import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { RenderTarget } from "framer"

// HALUNE cursor + collection card details (desktop pointers only).
// A small dot with a trailing ring; the ring opens over links and the collection cards. Touch devices and the canvas get nothing. The system cursor is only hidden
// once the custom one has actually moved, and form fields keep their own.
// Cards are found by the element ids set on the canvas: hl-card-* and hl-rule-*.
// Korean body copy in the canvas sections breaks between words, not inside them.

const CSS = `
html.hl-cur,html.hl-cur *{cursor:none!important}
html.hl-cur input,html.hl-cur textarea,html.hl-cur select{cursor:auto!important}
.hlc{position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;opacity:0;transition:opacity .3s ease}
.hlc.on{opacity:1}
.hlc i{position:absolute;left:0;top:0;display:block;border-radius:50%;will-change:transform}
.hlc .d{width:6px;height:6px;margin:-3px 0 0 -3px;background:#fff;mix-blend-mode:difference;transition:opacity .25s ease}
.hlc .r{width:36px;height:36px;margin:-18px 0 0 -18px;mix-blend-mode:difference}
.hlc .r b{position:absolute;inset:0;border-radius:50%;border:1px solid rgba(255,255,255,.6);transition:transform .45s cubic-bezier(.2,.7,.2,1),opacity .3s ease,border-color .3s ease}
.hlc.link .d{opacity:0}.hlc.link .r b{transform:scale(1.6);border-color:#fff}
.hlc.down .r b{transform:scale(.8)}.hlc.link.down .r b{transform:scale(1.35)}
.hlc.field .d,.hlc.field .r b{opacity:0}
#manifesto p,#atelier p,#contact p,#collection p,[id^="hl-card-"] p,[id^="hl-ed-"] p{word-break:keep-all;overflow-wrap:break-word}
html.hl-light [id="hl-nav"]{background:linear-gradient(180deg,rgba(243,240,233,.92) 0%,rgba(243,240,233,.6) 55%,rgba(243,240,233,0) 100%)!important}
html.hl-light [id="hl-nav"] *{color:#1c1916!important;-webkit-text-fill-color:#1c1916!important}
[id="hl-nav"] *{transition:color .35s ease,-webkit-text-fill-color .35s ease}
[id^="hl-rule-"]{position:relative;overflow:hidden}
[id^="hl-rule-"]::after{content:"";position:absolute;inset:0;background:#AF9471;transform:scaleX(0);transform-origin:0 50%;transition:transform .9s cubic-bezier(.2,.7,.2,1)}
@media(hover:hover){
[id^="hl-card-"] img{transition:transform 1.4s cubic-bezier(.2,.7,.2,1);will-change:transform}
[id^="hl-card-"]:hover img{transform:scale(1.06)}
[id^="hl-card-"]:hover [id^="hl-rule-"]::after{transform:scaleX(1)}}
@media(prefers-reduced-motion:reduce){[id^="hl-card-"] img,[id^="hl-rule-"]::after{transition:none}[id^="hl-card-"]:hover img{transform:none}}
`

export default function HaluneCursor(props) {
    const canvas = RenderTarget.current() === RenderTarget.canvas
    const [fine, setFine] = useState(false)
    const ref = useRef(null)

    useEffect(() => {
        if (canvas || typeof window === "undefined" || !window.matchMedia) return
        setFine(window.matchMedia("(hover:hover) and (pointer:fine)").matches)
    }, [canvas])

    // the nav turns dark-on-light while a light section (ids on the canvas: "manifesto", "atelier") sits under it
    useEffect(() => {
        if (canvas || typeof window === "undefined") return
        let raf = 0, on = false
        const check = () => {
            raf = 0
            let light = false
            document.querySelectorAll('[id="manifesto"],[id="atelier"]').forEach((m) => {
                const r = m.getBoundingClientRect()
                if (r.height > 0 && r.top < 56 && r.bottom > 36) light = true
            })
            if (light !== on) { on = light; document.documentElement.classList.toggle("hl-light", on) }
        }
        const req = () => { if (!raf) raf = requestAnimationFrame(check) }
        check()
        window.addEventListener("scroll", req, { passive: true })
        window.addEventListener("resize", req, { passive: true })
        return () => {
            cancelAnimationFrame(raf)
            window.removeEventListener("scroll", req)
            window.removeEventListener("resize", req)
            document.documentElement.classList.remove("hl-light")
        }
    }, [canvas])

    useEffect(() => {
        const el = ref.current
        if (!fine || !el) return
        const dot = el.querySelector(".d"), ring = el.querySelector(".r")
        const calm = window.matchMedia("(prefers-reduced-motion:reduce)").matches
        let x = -100, y = -100, rx = -100, ry = -100, raf = 0, seen = false, state = ""
        const put = (n, a, b) => { n.style.transform = "translate3d(" + a + "px," + b + "px,0)" }
        const setState = (s) => {
            if (s === state) return
            el.classList.remove("link", "field")
            if (s) el.classList.add(s)
            state = s
        }
        const read = (t) => {
            if (!t || !t.closest) return ""
            if (t.closest("input,textarea,select")) return "field"
            if (t.closest('[id^="hl-card-"]')) return "link"
            if (t.closest('a,button,[role="button"],label,summary')) return "link"
            return ""
        }
        const tick = () => {
            const k = calm ? 1 : 0.2
            rx += (x - rx) * k; ry += (y - ry) * k
            put(ring, rx, ry)
            raf = Math.abs(x - rx) + Math.abs(y - ry) > 0.1 ? requestAnimationFrame(tick) : 0
        }
        const move = (e) => {
            x = e.clientX; y = e.clientY
            put(dot, x, y)
            if (!seen) { seen = true; rx = x; ry = y; el.classList.add("on"); document.documentElement.classList.add("hl-cur") }
            setState(read(e.target))
            if (!raf) raf = requestAnimationFrame(tick)
        }
        const over = (e) => setState(read(e.target))
        const down = () => el.classList.add("down")
        const up = () => el.classList.remove("down")
        const out = (e) => { if (!e.relatedTarget) el.classList.remove("on") }
        const back = () => { if (seen) el.classList.add("on") }
        window.addEventListener("mousemove", move, { passive: true })
        window.addEventListener("mouseover", over, { passive: true })
        window.addEventListener("mousedown", down, { passive: true })
        window.addEventListener("mouseup", up, { passive: true })
        document.addEventListener("mouseout", out, { passive: true })
        document.addEventListener("mouseenter", back, { passive: true })
        return () => {
            cancelAnimationFrame(raf)
            window.removeEventListener("mousemove", move)
            window.removeEventListener("mouseover", over)
            window.removeEventListener("mousedown", down)
            window.removeEventListener("mouseup", up)
            document.removeEventListener("mouseout", out)
            document.removeEventListener("mouseenter", back)
            document.documentElement.classList.remove("hl-cur")
        }
    }, [fine])

    if (canvas) return <div style={{ width: "100%", height: "100%" }} />
    return (
        <div style={{ width: "100%", height: "100%", pointerEvents: "none" }} aria-hidden="true">
            <style>{CSS}</style>
            {fine && typeof document !== "undefined"
                ? createPortal(
                      <div ref={ref} className="hlc" aria-hidden="true">
                          <i className="r"><b /></i>
                          <i className="d" />
                      </div>,
                      document.body
                  )
                : null}
        </div>
    )
}
