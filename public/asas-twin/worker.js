// Runs a study off the main thread so the 3D view stays smooth.
self.window = self; importScripts('sim.js', 'studies.js');
onmessage = e => { const { id, P, job } = e.data, st = Studies.STUDIES.find(s => s.id === id), xs = st.xs(P), pre = st.prep ? st.prep(P) : 0, pts = []; xs.forEach((x, i) => { pts.push({ x: typeof x === 'number' ? x : i, y: st.run(P, x, pre) }); postMessage({ job, i: i + 1, n: xs.length }); }); postMessage({ job, pts, d: st.done(P, pts) }); };
