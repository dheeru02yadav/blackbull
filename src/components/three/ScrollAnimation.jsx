import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { rig, buildKeys, TRACKS } from '../../lib/rig'

gsap.registerPlugin(ScrollTrigger)

const SECTIONS = ['home', 'original', 'zero', 'tropical', 'berry', 'ice', 'discover']
const MAIN = ['px', 'py', 'pz', 'rx', 'ry', 'rz', 'camX', 'camY', 'camZ', 'lookY', 'scale', 'intensity']

/** Build the scrubbed master timeline. Returns a cleanup function. */
export function createScrollTimeline(layout, aspect, trigger = '#journey') {
  const keys = buildKeys(layout, aspect)
  // reset rig to the first key so reverse scrolling lands exactly here
  for (const k of MAIN) rig[k] = keys[0][k]
  rig.label = 0
  rig.theme = 0
  rig.mist = 0
  rig.wet = 0.3
  rig.showcase = 0

  rig.spin = 0

  // Virtual time V. Every section k owns two units: [2k, 2k+1] is its HOLD
  // (the can keeps its pose, spins 360° and the camera orbits while the
  // chapter's extra screens scroll past) and [2k+1, 2k+2] is the TRAVEL to
  // the next section. Old keyframe time t maps to V like this:
  const V = (t) => (Number.isInteger(t) ? 2 * t : 2 * Math.floor(t) + 1 + (t - Math.floor(t)))
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'sine.inOut' } })
  let prevV = 0
  for (let i = 1; i < keys.length; i++) {
    const to = keys[i]
    const props = {}
    for (const k of MAIN) props[k] = to[k]
    // integer keys are reached at the END of the travel, i.e. V = 2t
    const start = Number.isInteger(keys[i - 1].t) ? 2 * keys[i - 1].t + 1 : prevV
    const end = V(to.t)
    tl.to(rig, { ...props, duration: end - start }, start)
    prevV = end
  }
  for (const [channel, steps] of Object.entries(TRACKS)) {
    for (const [start, dur, value] of steps) {
      tl.to(rig, { [channel]: value, duration: dur, ease: 'power2.inOut' }, V(start))
    }
  }
  for (let k = 1; k <= 5; k++) {
    tl.fromTo(rig, { spin: 0 }, { spin: 1, duration: 1, ease: 'sine.inOut', immediateRender: false }, 2 * k)
  }
  tl.set({}, {}, 13)

  // scroll position -> V via per-section anchors
  let anchors = []
  const measure = () => {
    const vh = window.innerHeight
    const tops = SECTIONS.map((id) => {
      const el = document.getElementById(id)
      return el ? el.getBoundingClientRect().top + window.scrollY : 0
    })
    anchors = []
    tops.forEach((top, k) => {
      const holdEnd =
        k < tops.length - 1
          ? Math.max(top, tops[k + 1] - vh)
          : top + Math.max(0, document.getElementById(SECTIONS[k]).offsetHeight - vh)
      anchors.push([top, 2 * k], [holdEnd, 2 * k + 1])
    })
  }
  measure()
  const timeAt = (y) => {
    let v = anchors[0][1]
    for (let i = 0; i < anchors.length; i++) {
      const [ay, av] = anchors[i]
      if (y >= ay) v = av
      const next = anchors[i + 1]
      if (next && y >= ay && y < next[0] && next[0] > ay) {
        return av + ((y - ay) / (next[0] - ay)) * (next[1] - av)
      }
    }
    return v
  }
  tl.time(timeAt(window.scrollY))
  const st = ScrollTrigger.create({
    trigger,
    start: 'top top',
    end: 'bottom bottom',
    onRefresh: () => {
      measure()
      gsap.to(tl, { time: timeAt(window.scrollY), duration: 0.6, overwrite: true })
    },
    onUpdate: (self) => {
      rig.progress = self.progress
      // scrub with inertia: ease the playhead toward the scroll position
      gsap.to(tl, { time: timeAt(window.scrollY), duration: 1.15, ease: 'power3.out', overwrite: true })
    },
  })
  return () => {
    st.kill()
    gsap.killTweensOf(tl)
    tl.kill()
  }
}

/**
 * Applies the rig to the hero can's scroll group and to the camera every
 * frame, and measures the group's velocity for the inertial lean.
 */
export function ScrollAnimation({ target, velocityRef, layout }) {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const last = useRef(new THREE.Vector3())
  const look = useRef(new THREE.Vector3())

  useEffect(() => {
    const aspect = size.width / size.height
    const kill = createScrollTimeline(layout, aspect)
    ScrollTrigger.refresh()
    return kill
  }, [layout, size.width, size.height])

  useFrame((_, dt) => {
    const o = target.current
    if (!o) return
    o.position.set(rig.px, rig.py, rig.pz)
    // hold phase: a full slow turn shows the whole wrap-around label
    const sp = Math.sin(rig.spin * Math.PI)
    o.rotation.set(rig.rx, rig.ry + rig.spin * Math.PI * 2, rig.rz + sp * 0.08)
    o.scale.setScalar(rig.scale * (layout === 'mobile' ? 1 - 0.22 * sp : 1))
    if (layout === 'mobile') o.position.y += sp * 0.35

    if (velocityRef && dt > 0) {
      const v = velocityRef.current
      v.x = (o.position.x - last.current.x) / Math.max(dt, 1 / 120)
      v.y = (o.position.y - last.current.y) / Math.max(dt, 1 / 120)
      last.current.copy(o.position)
    }

    // camera orbits round the can while it holds
    const orbit = Math.sin(rig.spin * Math.PI) * (rig.px >= 0 ? -1 : 1)
    camera.position.set(rig.camX + orbit * 0.9, rig.camY + orbit * orbit * 0.25, rig.camZ - Math.abs(orbit) * 0.3)
    // the camera favours the can a little so it feels like it is being followed
    look.current.set(rig.px * 0.18, rig.lookY + rig.py * 0.12, rig.pz * 0.15)
    camera.lookAt(look.current)
  })
  return null
}
