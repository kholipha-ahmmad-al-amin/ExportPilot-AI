/**
 * Relay yard: six user-role stations on plinths along one yard diagonal, bale
 * stack, checklist desk, exporter gate with a container, factory with a
 * chimney, globe on a stand, magnifier over a document. Admin is the
 * platform side and is not a station. A
 * dashed ground path runs producer to licensed exporter to buyer, the group
 * shipment route. The pointer picks the station whose rest centre is nearest
 * its screen x; that station lifts most, linked stations lift less, staggered
 * by graph distance. Names live in the read-out. The slider is the lift.
 */
function createRelayMount(HL) {
  const { Cam, disposer, facing, fit, mk, open, place, pointer, prism,
    proj, put, register, rings, solid, tdone, tset, tval, tween } = HL;
  const READ = ["producer > group > licensed exporter > buyer",
    "new exporter > producer, licensed exporter, auditor",
    "licensed exporter > group, buyer, factory",
    "factory owner > producer, licensed exporter, buyer, auditor",
    "buyer > licensed exporter, factory owner", "auditor > new exporter, factory owner"];
  const LINKS = [[1, 2, 3], [0, 2, 5], [0, 1, 3, 4], [0, 2, 4, 5], [2, 3], [1, 3]];
  const REST = [2, 0, 4, 1, 3, 0];
  const CENTRE = REST.map((_, i) => [i * 20, 30 - i * 5]);

  function mount({ stage, svg, read }, value) {
    const bag = disposer();
    let lift = value == null ? 9 : value;
    const C = Cam(45, 0.5, 2.5);
    fit(C, [[-9.5, 38.5, 0], [109.5, 5, 0], [100, 5, 42], [109.5, 13.5, 0], [-9.5, 21.5, 26]], 200, 166);
    const P = proj(C), front = facing(C), yard = mk("g", {}, svg);
    // The group shipment path on the ground, painted before every station.
    mk("path", { d: open([0, 2, 4].map((i) => P(CENTRE[i][0], CENTRE[i][1] + 11.5, 0.4))), class: "nf dash" }, yard);

    // Part builders: each appends back to front and returns { el, draw(lift) }.
    function box(g, x0, y0, x1, y1, z0, z1, r = 2) {
      const [ring, inner] = rings(x0, y0, x1, y1, r, 1.1), s = solid(g);
      return { el: s.sil, draw: (l) => put(s, prism(P, front, ring, inner, z0 + l, z1 + l)) };
    }
    function line(g, pts, cls = "nf lo") {
      const el = mk("path", { class: cls }, g);
      return { el, draw: (l) => el.setAttribute("d", open(pts.map((p) => P(p[0], p[1], p[2] + l)))) };
    }
    function dot(g, p, cls = "dot m") {
      const el = mk("circle", { r: 1.5, class: cls }, g);
      return { el, draw: (l) => place(el, P(p[0], p[1], p[2] + l)) };
    }
    function disc(g, p, r, cls = "nf sil") {
      const el = mk("circle", { r, class: cls }, g);
      return { el, draw: (l) => place(el, P(p[0], p[1], p[2] + l)) };
    }
    function ellipse(g, p, rx, ry) {
      const el = mk("ellipse", { rx, ry, class: "nf lo" }, g);
      return { el, draw: (l) => place(el, P(p[0], p[1], p[2] + l)) };
    }
    function handle(g, p) { // magnifier rails, screen space, down right of the ring
      const el = mk("path", { class: "nf sil" }, g);
      return { el, draw: (l) => { const c = P(p[0], p[1], p[2] + l);
        const rail = (dx, dy) => `M${c[0] + dx} ${c[1] + dy}L${c[0] + dx + 8} ${c[1] + dy + 9}`;
        el.setAttribute("d", rail(5.5, 8.5) + rail(9.5, 5.5)); } };
    }

    // One builder per role, returning its parts and the part that takes the
    // bright edge. The features are the ones that make the station itself.
    const BUILD = [
      (g, cx, cy) => { // producer: a stack of strapped bales
        const parts = [box(g, cx - 7, cy - 5, cx + 1, cy + 4, 2.5, 11),
          box(g, cx, cy - 6, cx + 8, cy + 3, 2.5, 10)];
        const top = box(g, cx - 4, cy - 4, cx + 5, cy + 4, 11, 19);
        return { main: top.el, parts: [...parts, top,
          line(g, [[cx - 1, cy - 4, 19.1], [cx - 1, cy + 4, 19.1]]),
          line(g, [[cx - 4, cy, 19.1], [cx + 5, cy, 19.1]])] };
      },
      (g, cx, cy) => { // new exporter: a desk with a checklist on it
        const parts = [box(g, cx - 7, cy - 4, cx - 5, cy - 2, 2.5, 9, 0.8),
          box(g, cx + 5, cy + 2, cx + 7, cy + 4, 2.5, 9, 0.8)];
        const board = box(g, cx - 6, cy - 5, cx + 4, cy - 3, 11, 25, 1);
        const desk = box(g, cx - 8, cy - 5, cx + 8, cy + 5, 9, 11);
        parts.push(board, desk);
        for (let k = 0; k < 3; k++) { const z = 23 - k * 4;
          parts.push(dot(g, [cx - 4.2, cy - 2.8, z], k === 0 ? "dot" : "dot off"),
            line(g, [[cx - 2.8, cy - 2.8, z], [cx + 2.4, cy - 2.8, z]])); }
        return { main: desk.el, parts };
      },
      (g, cx, cy) => { // licensed exporter: a gate, container waiting inside
        const parts = [box(g, cx - 8, cy - 3, cx - 5, cy + 3, 2.5, 30)];
        const crate = box(g, cx - 4, cy - 4, cx + 4, cy + 4, 2.5, 16);
        parts.push(crate);
        for (let k = -1; k <= 1; k++) parts.push(line(g, [[cx + k * 2.4, cy - 4, 16.1], [cx + k * 2.4, cy + 4, 16.1]]));
        parts.push(box(g, cx + 5, cy - 3, cx + 8, cy + 3, 2.5, 30));
        const beam = box(g, cx - 9, cy - 4, cx + 9, cy + 4, 30, 34.5);
        parts.push(beam);
        return { main: beam.el, parts };
      },
      (g, cx, cy) => { // factory owner: a works block and its chimney
        const block = box(g, cx - 8, cy - 6, cx + 6, cy + 6, 2.5, 19);
        const parts = [block, box(g, cx + 3, cy - 6, cx + 7, cy - 2, 19, 37, 1.4),
          line(g, [[cx - 7, cy, 19.1], [cx - 3, cy, 22.5], [cx + 1, cy, 19.1], [cx + 5, cy, 22.5]])];
        for (let k = 0; k < 3; k++) parts.push(dot(g, [cx - 5 + k * 4, cy + 6.1, 12], "dot off"));
        return { main: block.el, parts };
      },
      (g, cx, cy) => { // buyer: a globe on a stand
        const parts = [box(g, cx - 5, cy - 4, cx + 5, cy + 4, 2.5, 8),
          box(g, cx - 1.5, cy - 1.5, cx + 1.5, cy + 1.5, 8, 19.5, 1)];
        const globe = disc(g, [cx, cy, 25], 11.5);
        return { main: globe.el, parts: [...parts, globe,
          ellipse(g, [cx, cy, 25], 5, 11.5), ellipse(g, [cx, cy, 25], 11.5, 3.5)] };
      },
      (g, cx, cy) => { // auditor: a magnifier held over a document
        const parts = [box(g, cx - 6, cy - 5, cx + 6, cy + 5, 2.5, 7),
          box(g, cx - 5, cy - 4, cx + 5, cy + 4, 7, 8.5, 1)];
        for (let k = 0; k < 3; k++) parts.push(line(g, [[cx - 3.5, cy - 2 + k * 2, 8.6], [cx + 3.5, cy - 2 + k * 2, 8.6]]));
        const ring = disc(g, [cx - 1, cy, 24], 9.5);
        parts.push(handle(g, [cx - 1, cy, 24]), ring, disc(g, [cx - 1, cy, 24], 6.8, "nf lo"));
        return { main: ring.el, parts };
      },
    ];

    const stations = BUILD.map((build, i) => {
      const [cx, cy] = CENTRE[i], g = mk("g", {}, yard);
      box(g, cx - 9.5, cy - 8.5, cx + 9.5, cy + 8.5, 0, 2.5, 2.6).draw(0); // plinth stays grounded
      const { parts, main } = build(g, cx, cy);
      return { parts, main, tw: tween(REST[i]), sx: P(cx, cy, 10)[0] };
    });
    stations[0].main.classList.add("hi"); // the rest mark: start at the producer
    read.textContent = "rest";

    const loop = register(stage, (_dt, now) => {
      let moving = false;
      stations.forEach((st) => { st.parts.forEach((p) => p.draw(tval(st.tw, now)));
        if (!tdone(st.tw, now)) moving = true; });
      return moving;
    });
    bag.add(loop.unregister);

    function distances(from) { // graph distance, so the lift spreads along real links
      const dist = LINKS.map(() => Infinity); dist[from] = 0;
      for (let wave = [from]; wave.length;) { const next = [];
        for (const n of wave) for (const m of LINKS[n])
          if (dist[m] === Infinity) { dist[m] = dist[n] + 1; next.push(m); }
        wave = next; }
      return dist;
    }

    let act = -1;
    function setActive(a, force = false) {
      if (a === act && !force) return;
      const dist = (a >= 0 ? a : act) >= 0 ? distances(a >= 0 ? a : act) : LINKS.map(() => 0);
      const now = performance.now(); act = a;
      stations.forEach((st, i) => {
        const target = a < 0 ? REST[i] : i === a ? REST[i] + lift
          : REST[i] + lift * Math.max(0, 0.62 - 0.18 * (dist[i] - 1));
        tset(st.tw, target, now, Math.min(dist[i], 3) * 45);
        st.main.classList.toggle("hi", a >= 0 ? i === a : i === 0);
      });
      read.textContent = a < 0 ? "rest" : READ[a];
      loop.wake();
    }

    // Pick by the rest centre nearest the pointer screen x. Rest centres
    // never move, so a lifted station cannot slip out from under the hand.
    bag.add(pointer(stage, {
      move: (p) => { let best = 0;
        stations.forEach((st, i) => { if (Math.abs(p[0] - st.sx) < Math.abs(p[0] - stations[best].sx)) best = i; });
        setActive(best); },
      leave: () => setActive(-1),
    }));
    bag.add(() => svg.replaceChildren());
    return { set: (v) => { lift = v; if (act >= 0) setActive(act, true); }, destroy: bag.dispose };
  }
  return mount;
}

const mount = typeof HL !== "undefined" ? createRelayMount(HL) : null;
export { createRelayMount, mount };
if (typeof hairline === "function") hairline({
  name: "relay",
  means: "Six user-role stations in a relay yard: the pointer lifts one, and the roles linked to it rise in turn.",
  rules: [1, 2, 4, 5, 9, 10],
  range: [3, 9, 15],
  tour: [[67, 140], [156, 130], [245, 150], [334, 140], null],
  mount,
});
