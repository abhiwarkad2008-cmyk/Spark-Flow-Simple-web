// 3D tower: realistic materials, unlimited rotation, floor inspection
(function () {
    const box = $('#box'); let R;
    try { R = new THREE.WebGLRenderer({ antialias: true, alpha: true }) } catch { $('#info').textContent = window.THREE ? '3D view is not supported on this device.' : '3D library did not load. Check your internet connection and reload.'; return }
    R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; box.prepend(R.domElement);
    const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, .1, 200), g = new THREE.Group(), tw = new THREE.Group(); sc.add(g); g.add(tw);
    // sky used for glass reflections
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x2 = c.getContext('2d'), gr = x2.createLinearGradient(0, 0, 0, 256);
    [[0, '#4f86d9'], [.48, '#e8f2ff'], [.52, '#8c9aa8'], [1, '#3d4650']].forEach(a => gr.addColorStop(...a)); x2.fillStyle = gr; x2.fillRect(0, 0, 512, 256);
    x2.fillStyle = '#6d7f9c'; for (let i = 0; i < 40; i++)x2.fillRect(i * 13, 128 - (i * 37 % 34), 9, i * 37 % 34);
    const tex = new THREE.CanvasTexture(c); tex.mapping = THREE.EquirectangularReflectionMapping; tex.encoding = THREE.sRGBEncoding;
    sc.environment = new THREE.PMREMGenerator(R).fromEquirectangular(tex).texture;
    const hemi = new THREE.HemisphereLight(0xffffff, 0x66758f, .5), sun = new THREE.DirectionalLight(0xfff2dd, 1.5); sun.position.set(12, 22, 10); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0005;
    Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 22, bottom: -18 }); sc.add(hemi, sun);
    const M = (h, o = {}) => { const m = new THREE.MeshStandardMaterial({ roughness: .65, ...o }); m.color.set(h).convertSRGBToLinear(); return m };
    const white = M(0xf1eee8), stone = M(0xb8a58c), frame = M(0x2b3850, { metalness: .7, roughness: .35 }), green = M(0x3f7d45, { roughness: .9 }), wood = M(0x9a6b43), fabric = M(0x3f6fc4), bed = M(0xffffff), tile = M(0xd9cbb4, { roughness: .35 });
    const glass = M(0x6f9fd0, { metalness: .85, roughness: .08, transparent: true, opacity: .85 }), lit = glass.clone(), rail = M(0xbfe0f5, { metalness: .5, roughness: .05, transparent: true, opacity: .4 });
    const geos = {}, B = (w, h, d) => geos[[w, h, d]] ||= new THREE.BoxGeometry(w, h, d);
    const add = (geo, m, x, y, z, p = tw) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o };
    const bush = new THREE.IcosahedronGeometry(.13, 1), floors = [];
    for (let i = 0; i < 16; i++) {
        const f = new THREE.Group(), shell = new THREE.Group(), inside = new THREE.Group(); f.position.y = 1.2 + i * .7; f.add(shell, inside); tw.add(f); inside.visible = false;
        const w = i > 13 ? 3.2 : 4.2, a = (geo, m, x, y, z, p = f) => { const o = add(geo, m, x, y, z, p); o.userData.n = i + 1; return o };
        a(B(w + .3, .1, 3.3), white, 0, -.3, 0); a(B(w, .03, 3), tile, 0, -.23, 0); a(B(.6, .5, .8), stone, 0, 0, 0);
        for (const s of [-1, 1]) {
            for (let k = 0; k < 4; k++) { const px = -w / 2 + w / 8 + k * w / 4; a(B(w / 4 - .04, .56, .04), (i * 7 + k + s) % 5 ? glass : lit, px, .02, s * 1.5, shell) }
            a(B(.04, .56, 2.96), glass, s * w / 2, .02, 0, shell);
            for (let k = 0; k <= 4; k++)a(B(.06, .62, .09), frame, -w / 2 + k * w / 4, .02, s * 1.52, shell);
            for (const z of [-.75, 0, .75]) a(B(.07, .62, .05), frame, s * (w / 2 + .01), .02, z, shell);
            a(B(.22, .62, .5), stone, s * w / 2, .02, s * 1.25, shell);
            if (i < 14) for (const d of [-1, 1]) {
                const bx = d * 1.15, bz = s * 1.86; a(B(1.3, .08, .65), white, bx, -.3, bz); a(B(1.3, .23, .02), rail, bx, -.14, bz + s * .31); a(B(1.32, .025, .05), frame, bx, -.01, bz + s * .31);
                a(B(.25, .1, .2), wood, bx + d * .45, -.21, bz); a(bush, green, bx + d * .45, -.08, bz)
            }
            a(B(.16, .18, .34), white, s * (w / 2 + .1), -.14, -s * .4); a(B(.02, .12, .24), frame, s * (w / 2 + .19), -.14, -s * .4); a(B(.05, .7, .1), white, s * (w / 2 + .03), 0, -s * 1.45);
        }
        floors.push({ f, shell, inside, y: f.position.y })
    }
    // One detailed floor interior, moved to whichever floor is open
    const home = new THREE.Group(), walls = [], cg = {}, C = (r, h, t = r) => cg[[r, h, t]] ||= new THREE.CylinderGeometry(t, r, h, 14);
    const paint = M(0xf4efe6), dark = M(0x1d2533, { roughness: .3 }), steel = M(0xc5ccd4, { metalness: .8, roughness: .25 }), rug = M(0xb9553f, { roughness: 1 }), cush = M(0xe9b44c, { roughness: 1 }), marble = M(0xe8e6e2, { roughness: .15 }), glow = M(0xfff1cc, { emissive: 0x886a30 });
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 144; const k2 = cv.getContext('2d'), sk = k2.createLinearGradient(0, 0, 256, 144); sk.addColorStop(0, '#1456ff'); sk.addColorStop(1, '#0b2f73'); k2.fillStyle = sk; k2.fillRect(0, 0, 256, 144); k2.fillStyle = '#fff'; k2.font = 'bold 34px sans-serif'; k2.fillText('SparkFlow', 40, 82);
    const screen = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) });
    for (const s of [1, -1]) {
        const h = new THREE.Group(); h.scale.x = s; home.add(h);
        const b = (w, ht, dp, m, x, z, y = 0) => add(B(w, ht, dp), m, x, -.215 + y + ht / 2, z, h), cy = (r, ht, m, x, z, y = 0, t) => add(C(r, ht, t), m, x, -.215 + y + ht / 2, z, h);
        for (const [w, dp, x, z] of [[.9, .04, 1.65, -.1], [.04, .9, .75, -1.05]]) walls.push(b(w, .34, dp, paint, x, z));
        // bed, side tables, wardrobe
        b(.52, .06, .62, wood, 1.5, -1.12); b(.54, .26, .05, wood, 1.5, -1.45); b(.48, .05, .58, bed, 1.5, -1.11, .06); b(.49, .025, .38, fabric, 1.5, -1, .11); b(.5, .03, .08, cush, 1.5, -.86, .12);
        for (const x of [1.38, 1.62]) b(.18, .035, .13, bed, x, -1.33, .11);
        for (const x of [1.12, 1.88]) { b(.14, .1, .14, wood, x, -1.35); cy(.012, .08, steel, x, -1.35, .1); cy(.055, .06, glow, x, -1.35, .17, .035) }
        b(.16, .34, .55, wood, 1.98, -.5); for (const z of [-.54, -.46]) b(.01, .1, .012, steel, 1.89, z, .14);
        // sofa facing the TV
        b(.66, .008, .8, rug, 1.38, .45); b(.26, .07, .7, fabric, 1.82, .45, .025); b(.08, .2, .7, fabric, 1.94, .45, .025);
        for (const z of [.08, .82]) b(.3, .14, .07, fabric, 1.82, z, .025);
        for (const z of [.23, .45, .67]) { b(.22, .035, .2, fabric, 1.79, z, .095); b(.05, .1, .19, z == .45 ? cush : fabric, 1.88, z, .13) }
        // coffee table
        b(.22, .018, .36, marble, 1.4, .45, .08); for (const x of [1.32, 1.48]) for (const z of [.3, .6]) cy(.008, .08, dark, x, z); cy(.025, .05, cush, 1.4, .52, .098); b(.09, .012, .12, dark, 1.4, .36, .098);
        // TV unit, TV, speakers
        b(.14, .09, .75, wood, .84, .45); b(.02, .24, .44, dark, .79, .45, .13); add(new THREE.PlaneGeometry(.41, .21), screen, .802, .035, .45, h).rotation.y = Math.PI / 2;
        for (const z of [.13, .77]) b(.07, .13, .06, dark, .84, z, .09);
        // dining set
        b(.4, .018, .28, wood, 1.25, 1.2, .14); cy(.018, .14, dark, 1.25, 1.2); for (const x of [.93, 1.57]) { b(.11, .018, .12, cush, x, 1.2, .08); b(.018, .14, .12, wood, x + (x < 1.2 ? -.05 : .05), 1.2, .09); cy(.008, .08, dark, x, 1.2) }
        cy(.05, .02, bed, 1.18, 1.2, .158); cy(.05, .02, bed, 1.34, 1.2, .158);
        // kitchen
        b(.18, .15, .8, white, .42, .98); b(.2, .018, .82, marble, .42, .98, .15); b(.12, .006, .16, steel, .42, .78, .17); cy(.008, .07, steel, .36, .78, .17);
        b(.13, .004, .2, dark, .42, 1.18, .17); for (const z of [1.13, 1.23]) cy(.03, .006, steel, .42, z, .174);
        b(.12, .11, .6, white, .39, 1, .3); b(.18, .36, .18, steel, .42, .48); b(.012, .14, .012, dark, .52, .52, .16);
        // bathroom
        b(.1, .14, .06, bed, .48, -1.43); cy(.055, .08, bed, .48, -1.33); b(.14, .12, .2, white, .42, -.95); cy(.055, .025, bed, .44, -.95, .12); b(.01, .16, .16, steel, .35, -.95, .17); b(.34, .3, .012, rail, .54, -.65);
        // plant, painting, ceiling lamp
        cy(.05, .09, marble, 1.95, 1.35, 0, .07); for (const [x, y, z] of [[0, .14, 0], [.06, .2, .03], [-.04, .24, -.03]]) add(bush, green, 1.95 + x, -.215 + y, 1.35 + z, h).scale.setScalar(.6);
        b(.3, .18, .012, dark, 1.65, -.07, .14); b(.27, .15, .014, cush, 1.65, -.07, .155); cy(.055, .012, glow, 1.4, .45, .455)
    }
    const lamp2 = new THREE.PointLight(0xffe2b8, .5, 3.5); lamp2.position.y = .2; home.add(lamp2);
    home.traverse(o => { if (o.isMesh) o.userData.room = 1 });
    const roof = new THREE.Group(); tw.add(roof); add(B(3.4, .12, 3.3), white, 0, 12.1, 0, roof); add(B(1.6, .6, 1.4), stone, 0, 12.45, 0, roof); add(B(1.2, .04, .8), M(0x35b6e8, { metalness: .6, roughness: .1 }), -.7, 12.19, 1, roof);
    for (const x of [-1.4, 1.4]) for (const z of [-1.3, 1.3]) add(bush, green, x, 12.28, z, roof).scale.setScalar(1.6);
    add(B(6.2, .7, 5), stone, 0, .35, 0); add(B(6.4, .1, 5.2), white, 0, .75, 0); add(B(1.6, .55, .1), glass, 0, .3, 2.52); add(B(2.2, .08, .8), frame, 0, .65, 2.85);
    add(B(10, .2, 9), M(0xb9bfc9), 0, -.1, 0, g);
    // Surroundings
    const cyl = (r, h, n = 48) => new THREE.CylinderGeometry(r, r, h, n);
    const road = M(0x55627d), lawn = M(0x9fceaa), water = M(0x35b6e8, { metalness: .5, roughness: .1 }), lamp = M(0xfff3cf), win = M(0x5d8fe0, { metalness: .4 });
    add(cyl(15, .4), M(0xd5deee), 0, -.55, 0, g); add(cyl(9.6, .1), road, 0, -.32, 0, g); add(cyl(7.6, .14), lawn, 0, -.28, 0, g);
    add(B(1.4, .06, 4), white, 0, -.18, 6, g); add(B(2.6, .12, 1.7), water, 4.4, -.16, 4.3, g); add(B(2.6, .12, 1.7), water, -4.4, -.16, 4.3, g);
    const at = (a, r) => [Math.sin(a) * r, Math.cos(a) * r];
    for (let i = 0; i < 32; i++) { const [x, z] = at(i / 32 * 6.283, 8.6); add(B(.6, .02, .08), white, x, -.25, z, g).rotation.y = i / 32 * 6.283 }
    for (let i = 0; i < 22; i++) { const [x, z] = at((i + .5) / 22 * 6.283, 7); if (i == 0 || i == 21) continue; add(cyl(.07, .6, 6), frame, x, .05, z, g); add(new THREE.ConeGeometry(.4, 1, 8), green, x, .8, z, g) }
    for (let i = 0; i < 10; i++) { const [x, z] = at(i / 10 * 6.283 + .3, 10); add(cyl(.05, 1.3, 6), frame, x, .3, z, g); add(new THREE.SphereGeometry(.16, 8, 6), lamp, x, 1, z, g) }
    for (let i = 0; i < 16; i++) {
        const a = i / 16 * 6.283, [x, z] = at(a, 12.4), h = 1.3 + (i * 7 % 5) * .55, b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = a; g.add(b);
        add(B(2, h, 1.7), i % 2 ? white : M(0xaec2ec), 0, h / 2 - .35, 0, b); for (let y = .3; y < h - .5; y += .55)add(B(2.04, .22, 1.74), win, 0, y, 0, b)
    }
    const cars = [0x1456ff, 0xffffff, 0xffb020, 0x0b2f73, 0xe2574c].map((c, i) => { const k = new THREE.Group(); g.add(k); add(B(.9, .25, .45), M(c), 0, 0, 0, k); add(B(.45, .22, .4), glass, -.05, .22, 0, k); k.userData.a = i * 1.26; return k });
    const clouds = [[-9, 13, -6], [8, 15, -9], [11, 11, 3]].map(([x, y, z]) => { const c = new THREE.Group(); c.position.set(x, y, z); sc.add(c);[-.7, 0, .7].forEach((d, i) => add(new THREE.SphereGeometry(i == 1 ? .8 : .55, 10, 8), white, d, 0, 0, c).castShadow = false); return c });
    // Extra exterior detail
    const solar = M(0x14285a, { metalness: .7, roughness: .2 }), skin = M(0xc98d67), red = M(0xe2574c);
    for (let i = 0; i < 4; i++)add(B(.5, .04, .7), solar, .45 + i * .3, 12.32 + (i % 2) * .01, -1, roof).rotation.x = .4;
    for (const x of [-1.2, 1.2]) { add(C(.3, .55), steel, x, 12.45, -.2, roof); add(C(.015, 1.3), frame, x * .4, 13.3, -.4, roof) }
    for (const x of [-2.2, 2.2]) { add(B(.8, .07, .25), wood, x, 0, 5.4, g); add(B(.8, .2, .05), wood, x, .15, 5.55, g); for (const e of [-.3, .3]) add(B(.05, .18, .2), frame, x + e, -.11, 5.4, g) }
    add(C(.9, .16), marble, 0, -.14, 4.6, g); add(C(.7, .17), water, 0, -.12, 4.6, g); add(C(.08, .6), marble, 0, .2, 4.6, g); add(C(.28, .06), marble, 0, .5, 4.6, g);
    for (let i = 0; i < 60; i++) { const x = (i % 2 ? 1 : -1) * (2.9 + (i % 5) * .12), z = 2.9 + (i % 12) * .2; add(bush, i % 3 ? red : cush, x, -.14, z, g).scale.setScalar(.45) }
    for (const [x, z, m] of [[1, 5.6, fabric], [-1.2, 6.2, red], [3.5, -2.8, cush], [-3, 1, fabric], [.8, 8.2, rug]]) { add(C(.07, .24, .05), m, x, .04, z, g); add(bush, skin, x, .23, z, g).scale.setScalar(.6); for (const e of [-.03, .03]) add(C(.02, .14), dark, x + e, -.14, z, g) }
    for (let i = 0; i < 7; i++)add(B(.14, .02, 1.3), white, -.9 + i * .3, -.24, 8.6, g);
    const H = [['AI Lead Intelligence', 'Scores and sorts new enquiries.', 2.3, 10.5], ['Automated Follow-ups', 'Sends timely messages and reminders.', -2.3, 8.4], ['Smart CRM', 'Keeps every lead and owner in one place.', 2.3, 6.3], ['Property Engagement', 'Lets buyers explore the project online.', -2.3, 4.2], ['Sales Intelligence', 'Shows which sources lead to site visits.', 2.3, 2]];
    const hot = H.map(h => { const b = document.createElement('button'); b.className = 'hot'; b.setAttribute('aria-label', h[0]); b.onclick = () => $('#info').innerHTML = `<b>${h[0]}:</b> ${h[1]}`; $('#hots').append(b); return b });
    const bar = document.createElement('div'); bar.innerHTML = `<button id="down">Floor down</button><select id="fl" aria-label="Choose floor" style="width:auto;padding:4px;margin:6px 4px 0 0"><option value="0">Full tower</option>${floors.map((_, i) => `<option value="${i + 1}">Floor ${i + 1}</option>`).join('')}</select><button id="up">Floor up</button><button id="top">Top view</button>`; $('#info').after(bar);
    let sel = 0, rot = .6, tilt = .3, dist = 34, drag = null, moved = 0, px = 0, py = 0, eve = false, spin = !matchMedia('(prefers-reduced-motion:reduce)').matches;
    const calm = !spin, sb = $('#spin'), label = () => { sb.textContent = spin ? 'Pause 360°' : 'Play 360°'; sb.setAttribute('aria-pressed', spin) };
    function playBtn() { const b = box.querySelector('.play'); if (!b) return; b.hidden = box.classList.contains('sim') || !(sel || box.classList.contains('fs')); b.textContent = sel ? `▶ Play simulator on floor ${sel}` : '▶ Play simulator' }
    function pick(n) {
        focus = null; plan = false; const gs = $('#go'); if (gs) gs.value = ''; sel = Math.max(0, Math.min(16, n)); $('#fl').value = sel;
        floors.forEach((o, i) => { o.f.visible = !sel || i < sel; const open = i == sel - 1; if (open) o.inside.add(home); o.shell.visible = !open; o.inside.visible = open }); roof.visible = !sel;
        dist = sel ? 14 : 34; tilt = sel ? .85 : .3; if (sel) { spin = false; label() }
        playBtn(); $('#info').textContent = sel ? `Floor ${sel}: demo layout with living, bedroom and kitchen areas. Drag to inspect.` : 'Click a floor to look inside.'
    }
    $('#fl').onchange = e => pick(+e.target.value); $('#up').onclick = () => pick(sel + 1); $('#down').onclick = () => pick(sel ? sel - 1 : 16);
    $('#top').onclick = () => { tilt = 1.5; spin = false; label() };
    $('#reset').onclick = () => { pick(0); rot = .6 }; sb.onclick = () => { spin = !spin; label() }; label();
    document.querySelectorAll('[data-z]').forEach(b => b.onclick = () => dist = Math.max(6, Math.min(46, dist + +b.dataset.z)));
    // Main gate, compound and amenities
    const tag = (k, fn) => { const n = g.children.length; fn(); g.children.slice(n).forEach(o => o.traverse(m => m.userData.place = k)) };
    for (let i = 3; i < 46; i++) { const a = i / 48 * 6.283; add(B(.98, .45, .1), stone, Math.sin(a) * 7.45, 0, Math.cos(a) * 7.45, g).rotation.y = a }
    const leaves = []; tag('gate', () => {
        for (const s of [-1, 1]) {
            add(B(.35, 1.5, .35), stone, s * 1.35, .5, 7.35, g); add(B(.45, .12, .45), white, s * 1.35, 1.3, 7.35, g);
            const l = new THREE.Group(); l.position.set(s * 1.18, 0, 7.35); g.add(l); for (let i = 0; i < 8; i++)add(B(.04, .9, .04), frame, -s * i * .165, .3, 0, l); for (const y of [-.05, .65]) add(B(1.18, .05, .05), frame, -s * .58, y, 0, l); leaves.push([l, s])
        }
        add(B(3.1, .4, .25), white, 0, 1.55, 7.35, g);
        const n = document.createElement('canvas'); n.width = 512; n.height = 64; const q = n.getContext('2d'); q.fillStyle = '#0b2f73'; q.fillRect(0, 0, 512, 64); q.fillStyle = '#fff'; q.font = 'bold 40px sans-serif'; q.textAlign = 'center'; q.fillText('SPARKFLOW TOWER', 256, 46);
        const t = new THREE.CanvasTexture(n); t.encoding = THREE.sRGBEncoding; add(new THREE.PlaneGeometry(2.8, .35), new THREE.MeshBasicMaterial({ map: t }), 0, 1.55, 7.49, g)
    });
    tag('cabin', () => { add(B(.8, .8, .8), white, 2.3, .2, 6.4, g); add(B(.82, .3, .82), glass, 2.3, .3, 6.4, g); add(B(1, .1, 1), frame, 2.3, .65, 6.4, g) });
    tag('parking', () => { add(B(3, .05, 2.2), road, -4, -.18, -3.8, g);[0x1456ff, 0xe2574c, 0xffffff, 0x2b3850].forEach((c, i) => { const x = -5.05 + i * .7; add(B(.45, .25, .9), M(c), x, 0, -3.8, g); add(B(.4, .2, .45), glass, x, .2, -3.85, g) }) });
    tag('play', () => { add(B(2.6, .05, 2.2), M(0xe8a860), 4, -.18, -3.8, g); for (const x of [3.3, 4.3]) add(B(.08, 1, .08), frame, x, .3, -3.8, g); add(B(1.1, .08, .08), frame, 3.8, .8, -3.8, g); add(B(.3, .05, .2), fabric, 3.8, .1, -3.8, g); add(B(.4, .06, 1.2), fabric, 4.8, .15, -3.8, g).rotation.x = .5 });
    tag('pool', () => { for (const x of [-4.4, 4.4]) add(B(2.8, .08, 1.9), white, x, -.2, 4.3, g) });
    g.children.forEach(o => { if (o.material === water) o.userData.place = 'pool' });
    roof.traverse(o => o.userData.place = 'roof');
    const P = {
        gate: ['Main gate', 'Entry arch with swing gates. It opens when you inspect it.', 0, .6, 7.35, 12, .25], cabin: ['Security cabin', 'Visitor check-in beside the gate.', 2.3, .3, 6.4, 7, .35],
        lobby: ['Entrance lobby', 'Glazed entry with a canopy at the tower base.', 0, .6, 2.8, 9, .2], pool: ['Swimming pool', 'Two pools in the front garden.', 4.4, 0, 4.3, 8, .8],
        play: ['Play area', 'Swing and slide in an open court.', 4, 0, -3.8, 8, .6], parking: ['Parking', 'Surface parking behind the tower.', -4, 0, -3.8, 8, .7], roof: ['Roof terrace', 'Terrace with planters and a plunge pool.', 0, 12.2, 0, 10, .9]
    };
    let focus = null, plan = false;
    function go(k) { pick(0); if (!k) return; focus = P[k]; const [n, t, x, , z, di, ti] = focus, a = (x || z) ? -Math.atan2(x, z) : 0; rot = a + Math.round((rot - a) / 6.283) * 6.283; dist = di; tilt = ti; spin = false; label(); $('#go').value = k; $('#info').innerHTML = `<b>${n}:</b> ${t}` }
    function planView() { if (!sel) pick(1); plan = true; tilt = 1.55; dist = 13; rot = Math.round(rot / 6.283) * 6.283; $('#info').textContent = `Floor ${sel} plan (demo layout): two homes around a lift lobby.` }
    const more = document.createElement('div'); more.innerHTML = `<select id="go" aria-label="Inspect a place" style="width:auto;padding:4px;margin:6px 4px 0 0"><option value="">Inspect a place</option>${Object.entries(P).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select><button id="plan">Floor plan</button><button id="full">Full screen</button>`; bar.after(more);
    $('#go').onchange = e => go(e.target.value); $('#plan').onclick = planView;
    $('#full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : box.requestFullscreen?.();
    const rooms = [['Bedroom', 1.5, -.75], ['Living', 1.5, .7], ['Kitchen', .6, .75], ['Balcony', 1.15, 1.85]].flatMap(([n, x, z]) => [-1, 1].map(m => [n, m * x, z])).concat([['Lift', 0, 0]]).map(r => { const e = document.createElement('span'); e.className = 'tag'; e.textContent = r[0]; e.hidden = true; $('#hots').append(e); return [e, r[1], r[2]] });
    const shown = o => { for (; o; o = o.parent)if (!o.visible) return false; return true };
    const el = R.domElement, ray = new THREE.Raycaster(), mouse = new THREE.Vector2(); el.tabIndex = 0; el.setAttribute('aria-label', '3D tower. Arrow keys rotate, Page Up and Down change floor.');
    el.onkeydown = e => { if (sim) return; const k = { ArrowLeft: () => rot -= .07, ArrowRight: () => rot += .07, ArrowUp: () => tilt = Math.min(1.5, tilt + .1), ArrowDown: () => tilt = Math.max(.05, tilt - .1), PageUp: () => pick(sel + 1), PageDown: () => pick(sel - 1) }[e.key]; if (k) { e.preventDefault(); k() } };
    el.onpointerdown = e => { drag = [e.clientX, e.clientY]; moved = 0; el.setPointerCapture(e.pointerId) };
    el.onpointercancel = () => drag = null;
    el.onpointermove = e => {
        if (sim) { if (drag) { yaw += (e.clientX - drag[0]) * .0025; pit = Math.max(-.7, Math.min(.7, pit + (e.clientY - drag[1]) * .002)); drag = [e.clientX, e.clientY] } return } const r = el.getBoundingClientRect(); px = (e.clientX - r.left) / r.width - .5; py = (e.clientY - r.top) / r.height - .5;
        if (drag) { plan = false; const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; moved += Math.abs(dx) + Math.abs(dy); rot += dx * .004; tilt = Math.max(.05, Math.min(1.5, tilt + dy * .003)); drag = [e.clientX, e.clientY] }
    };
    el.onpointerup = e => {
        drag = null; if (sim || moved > 6) return; const r = el.getBoundingClientRect(); mouse.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(mouse, cam);
        const hit = ray.intersectObjects(g.children, true).find(h => shown(h.object)); if (!hit) return; const u = hit.object.userData; if (u.n) pick(u.n); else if (u.place) go(u.place)
    };
    el.onpointerleave = () => px = py = 0;
    $('#day').onclick = e => {
        eve = !eve; box.classList.toggle('eve', eve); e.target.textContent = eve ? 'Day view' : 'Evening view'; hemi.intensity = eve ? .18 : .5; sun.intensity = eve ? .35 : 1.5; R.toneMappingExposure = eve ? .8 : 1; sun.color.set(eve ? 0xff9a60 : 0xfff2dd);
        lit.emissive.set(eve ? 0xffb648 : 0); lamp.emissive.set(eve ? 0xffd36b : 0); win.emissive.set(eve ? 0x8a6a2a : 0)
    };
    function size() { const w = box.clientWidth, h = box.clientHeight - box.querySelector('.panel').offsetHeight; if (!w) return; R.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix() }
    const ro = new ResizeObserver(() => size()); ro.observe(box); ro.observe(box.querySelector('.panel')); size(); pick(0);
    const v = new THREE.Vector3(), look = new THREE.Vector3(0, 4, 0), want = new THREE.Vector3(); let start = null, last = 0, cd = 34, ct = .3;
    // Walk-through simulator
    let sim = false, floor = 0, yaw = 0, pit = 0; const me = { x: 0, z: 9 }, keys = {}, swapped = [];
    const goals = [['Main gate', 0, 0, 7.4], ['Sofa', 1, 1.8, .45], ['TV', 1, .85, .45], ['Bed', 1, 1.5, -1.1], ['Kitchen', 1, .45, 1], ['Bathroom', 1, .5, -1]], found = new Set;
    const hud = document.createElement('div'); hud.className = 'hud'; hud.hidden = true;
    hud.innerHTML = `<div class="top"><b id="score"></b><span id="hint"></span></div><div class="tools"><select id="lift" aria-label="Lift"><option value="0">Ground</option>${floors.map((_, i) => `<option value="${i + 1}">Floor ${i + 1}</option>`).join('')}</select><button id="quit">Exit simulator</button></div><div class="pad">${[['w', '▲'], ['a', '◀'], ['s', '▼'], ['d', '▶']].map(k => `<button data-k="${k[0]}" aria-label="Move ${k[0]}">${k[1]}</button>`).join('')}</div>`;
    const play = document.createElement('button'); play.className = 'play'; play.textContent = 'Start simulator'; play.hidden = true; box.append(hud, play);
    const q = i => hud.querySelector(i);
    function level(n) {
        floor = n; driving = false; vel = jy = vy = 0; q('#lift').value = n; swapped.splice(0).forEach(([o, m]) => o.material = m);
        floors.forEach((o, i) => { o.f.visible = o.shell.visible = true; o.inside.visible = i == n - 1 }); roof.visible = true; walls.forEach(w => w.scale.y = n ? 1.35 : 1);
        if (n) { const o = floors[n - 1]; o.inside.add(home); o.shell.traverse(m => { if (m.material === glass || m.material === lit) { swapped.push([m, m.material]); m.material = rail } }); Object.assign(me, { x: 1.1, z: .15 }); yaw = -2.2 } else { Object.assign(me, { x: 0, z: 3.6 }); yaw = Math.PI } pit = 0
    }
    function startSim() { driving = false; vel = jy = vy = score = time = 0; coins.forEach(c => c.visible = true); car.visible = true; car.position.set(1.7, 0, 8.4); car.rotation.y = 0; pick(0); sim = true; found.clear(); level(0); Object.assign(me, { x: 0, z: 9.2 }); yaw = 0; tw.scale.y = 1; g.rotation.y = 0; box.classList.add('sim'); hud.hidden = false; play.hidden = true; cam.fov = 70; cam.near = .02; cam.updateProjectionMatrix(); el.focus() }
    function stop() { if (!sim) return; sim = false; man.visible = car.visible = false; coins.forEach(c => c.visible = false); level(0); walls.forEach(w => w.scale.y = 1); box.classList.remove('sim'); hud.hidden = true; cam.fov = 35; cam.near = .1; cam.updateProjectionMatrix(); rot = .6; pick(0) }
    function setFull(on) { box.classList.toggle('fs', on); playBtn(); $('#full').textContent = on ? 'Exit full screen' : 'Full screen'; if (on) box.requestFullscreen?.().catch(() => { }); else { stop(); if (document.fullscreenElement) document.exitFullscreen() } size() }
    $('#full').onclick = () => setFull(!box.classList.contains('fs'));
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && box.classList.contains('fs')) setFull(false) });
    addEventListener('hashchange', () => setFull(false));
    play.onclick = () => { const n = sel; setFull(true); startSim(); if (n) level(n); el.focus() }; q('#quit').onclick = () => setFull(false); q('#lift').onchange = e => { level(+e.target.value); el.focus() };
    hud.querySelectorAll('[data-k]').forEach(b => { b.onpointerdown = e => { keys[b.dataset.k] = 1; b.setPointerCapture(e.pointerId) }; b.onpointerup = b.onpointercancel = () => keys[b.dataset.k] = 0 });
    const map = { w: 'w', a: 'a', s: 's', d: 'd', arrowup: 'w', arrowdown: 's', arrowleft: 'q', arrowright: 'e', q: 'q', e: 'e', ' ': 'j', shift: 'r' };
    addEventListener('keydown', e => { if (!sim) return; if (e.key == 'Escape') return setFull(false); const k = map[e.key.toLowerCase()]; if (k) { keys[k] = 1; e.preventDefault() } });
    addEventListener('keyup', e => { const k = map[e.key.toLowerCase()]; if (k) keys[k] = 0 });
    addEventListener('blur', () => { for (const k in keys) keys[k] = 0 });
    function free(x, z) {
        const X = Math.abs(x); if (!floor) return Math.hypot(x, z) < 10 && !(X < 3.2 && Math.abs(z) < 2.6) && !(Math.abs(Math.hypot(x, z) - 7.45) < .15 && !(X < 1.1 && z > 0));
        return X < 2 && Math.abs(z) < 1.42 && !(X < .38 && Math.abs(z) < .48) && !(X > 1.17 && Math.abs(z + .1) < .07) && !(Math.abs(X - .75) < .07 && z < -.57)
    }
    // Player, car, coins, minimap
    const grp = (p = g) => { const o = new THREE.Group(); p.add(o); return o }, man = grp(); man.visible = false;
    const limb = (w, h, m, x, y) => { const j = grp(man); j.position.set(x, y, 0); add(B(w, h, .06), m, 0, -h / 2, 0, j); return j };
    add(B(.14, .14, .08), fabric, 0, .23, 0, man); add(B(.11, .11, .11), skin, 0, .36, 0, man); add(B(.115, .035, .115), dark, 0, .43, 0, man); for (const x of [-.025, .025]) add(B(.018, .018, .008), dark, x, .37, -.058, man);
    const limbs = [limb(.06, .16, dark, -.037, .16), limb(.06, .16, dark, .037, .16), limb(.045, .15, skin, -.095, .3), limb(.045, .15, skin, .095, .3)];
    const car = grp(); add(B(.9, .18, .45), red, 0, 0, 0, car); add(B(.45, .16, .4), glass, -.06, .16, 0, car); for (const x of [-.3, .3]) for (const z of [-.23, .23]) add(C(.1, .06), dark, x, -.08, z, car).rotation.x = 1.5708; car.visible = false;
    const gold = M(0xffc21c, { metalness: .8, roughness: .25, emissive: 0x553300 }), coins = [[0, 8.2], [3, 8], [-3, 8], [8.4, 2], [-8.4, 2], [8.4, -3], [-8.4, -3], [0, -8.5], [0, 5.8], [5.5, 0], [-5.5, 0], [0, -4.5]].map(([x, z]) => { const o = add(C(.1, .025), gold, x, .05, z, g); o.rotation.x = 1.5708; o.visible = false; return o });
    const act = document.createElement('div'); act.className = 'acts'; act.innerHTML = '<button data-k="j">Jump</button><button data-k="r">Run</button><button id="view">Camera</button><button id="drive">Car</button>';
    const mm = document.createElement('canvas'); mm.width = mm.height = 130; mm.className = 'map'; hud.append(act, mm); const mc = mm.getContext('2d');
    let fp = false, driving = false, vel = 0, jy = 0, vy = 0, phase = 0, score = 0, time = 0;
    function toggleCar() { if (floor) return; if (driving) { driving = false; vel = 0; const x = me.x + Math.cos(yaw) * .5, z = me.z - Math.sin(yaw) * .5; if (free(x, z)) { me.x = x; me.z = z } } else if (Math.hypot(me.x - car.position.x, me.z - car.position.z) < 1) { driving = true; me.x = car.position.x; me.z = car.position.z; yaw = car.rotation.y - 1.5708; jy = vy = 0 } }
    const stick = (cls, label) => {
        const base = document.createElement('div'), knob = document.createElement('i'), v = { x: 0, y: 0 }; base.className = 'stick ' + cls; base.setAttribute('aria-label', label); base.dataset.label = label; base.append(knob); hud.append(base);
        const move = e => { const r = base.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; const l = Math.max(1, Math.hypot(x, y)); v.x = x / l; v.y = y / l; knob.style.transform = `translate(${v.x * 30}px,${v.y * 30}px)` };
        base.onpointerdown = e => { base.setPointerCapture(e.pointerId); move(e) }; base.onpointermove = e => { if (base.hasPointerCapture(e.pointerId)) move(e) };
        base.onpointerup = base.onpointercancel = base.onlostpointercapture = () => { v.x = v.y = 0; knob.style.transform = '' }; return v
    };
    const L = stick('left', 'Move'), Rt = stick('right', 'Camera');
    let zoom = 1, prev = [];
    const setZoom = z => zoom = Math.max(.5, Math.min(1.8, z));
    for (const [t, f] of [['Zoom +', -.2], ['Zoom −', .2]]) { const b = document.createElement('button'); b.textContent = t; b.onclick = () => setZoom(zoom + f); act.append(b) }
    el.addEventListener('wheel', e => { if (sim) { e.preventDefault(); setZoom(zoom + Math.sign(e.deltaY) * .1) } }, { passive: false });
    function pad() {
        const p = [...(navigator.getGamepads?.() || [])].find(Boolean); if (!p) return { x: 0, y: 0, lx: 0, ly: 0 }; const z = v => Math.abs(v || 0) > .15 ? v : 0, on = i => !!p.buttons[i]?.pressed, hit = i => on(i) && !prev[i];
        if (hit(1)) toggleCar(); if (hit(3)) fp = !fp; prev = p.buttons.map(b => b.pressed); return { x: z(p.axes[0]), y: z(p.axes[1]), lx: z(p.axes[2]), ly: z(p.axes[3]), jump: on(0), run: on(5) || on(7) }
    }
    function step(dt) {
        const gp = pad(), clamp = v => Math.max(-1, Math.min(1, v)); time += dt; const f = clamp((keys.w || 0) - (keys.s || 0) - L.y - gp.y), r = clamp((keys.d || 0) - (keys.a || 0) + L.x + gp.x), run = keys.r || gp.run; yaw -= (Rt.x + gp.lx) * dt * 1.6; pit = Math.max(-.7, Math.min(.7, pit - (Rt.y + gp.ly) * dt * 1.1)); let dx, dz;
        if (driving) { vel += (f * 3.5 - vel) * Math.min(1, dt * 1.5); yaw += (-r + (keys.q || 0) - (keys.e || 0)) * dt * 1.6 * Math.max(-1, Math.min(1, vel)); dx = -Math.sin(yaw) * vel * dt; dz = -Math.cos(yaw) * vel * dt }
        else { yaw += ((keys.q || 0) - (keys.e || 0)) * dt * 1.3; const sp = (floor ? .55 : 1.4) * (run ? 1.9 : 1) * dt; dx = (-Math.sin(yaw) * f + Math.cos(yaw) * r) * sp; dz = (-Math.cos(yaw) * f - Math.sin(yaw) * r) * sp }
        if (free(me.x + dx, me.z)) me.x += dx; else vel = 0; if (free(me.x, me.z + dz)) me.z += dz; else vel = 0;
        if (!floor && !driving && Math.abs(me.x) < .8 && me.z > 0 && me.z < 2.75) level(1);
        if ((keys.j || gp.jump) && !jy && !driving) vy = floor ? .6 : 1.5; vy -= 4 * dt; jy = Math.max(0, Math.min(floor ? .07 : 1, jy + vy * dt)); if (!jy) vy = 0;
        const base = floor ? floors[floor - 1].y - .215 : -.2, first = !driving && (fp || !!floor);
        man.visible = !driving && !first; man.position.set(me.x, base + jy, me.z); man.rotation.y = yaw; phase += (f || r) ? dt * (run ? 16 : 10) : 0; const sw = (f || r) ? Math.sin(phase) * .6 : 0; limbs.forEach((l, i) => l.rotation.x = (i == 0 || i == 3 ? sw : -sw));
        if (driving) { car.position.set(me.x, 0, me.z); car.rotation.y = yaw + 1.5708 }
        const near = !floor && Math.hypot(me.x, me.z - 7.35) < 2.2; leaves.forEach(([l, m]) => l.rotation.y += ((near ? -m * 1.5 : 0) - l.rotation.y) * .06);
        coins.forEach(c => { c.rotation.z += dt * 3; if (!floor && c.visible && Math.hypot(me.x - c.position.x, me.z - c.position.z) < .4) { c.visible = false; score += 10 } });
        goals.forEach(([n, in_, x, z]) => { if (!!floor == !!in_ && !found.has(n) && Math.hypot(Math.abs(me.x) - x, me.z - z) < (in_ ? .55 : 1)) { found.add(n); score += 50 } });
        const left = goals.filter(x => !found.has(x[0])).map(x => x[0]), close = !floor && !driving && Math.hypot(me.x - car.position.x, me.z - car.position.z) < 1;
        q('#score').textContent = `Score ${score} | Time ${Math.floor(time)}s | Found ${found.size}/${goals.length}`;
        q('#hint').textContent = ' ' + (driving ? 'Driving. Press F to get out.' : close ? 'Press F or tap Car to drive.' : left.length ? `Find: ${left.join(', ')}.` : 'Mission complete!');
        const fov = first ? Math.round(70 * zoom) : 70; if (cam.fov !== Math.min(95, fov)) { cam.fov = Math.min(95, fov); cam.updateProjectionMatrix() } if (first) { cam.position.set(me.x, base + .33 + jy, me.z); cam.rotation.set(pit, yaw, 0, 'YXZ') } else { const D = (driving ? 2.2 : 1.1) * zoom; cam.position.set(me.x + Math.sin(yaw) * D, base + (driving ? 1.2 : .75) + jy - pit, me.z + Math.cos(yaw) * D); cam.lookAt(me.x, base + .35 + jy, me.z) }
        R.render(sc, cam);
        const k = floor ? 28 : 6, P2 = (x, z) => [65 + x * k, 65 + z * k], rect = (x, z, w, h, c) => { mc.fillStyle = c; mc.fillRect(...P2(x, z), w * k, h * k) }, dot = (x, z, rr, c) => { mc.fillStyle = c; mc.beginPath(); mc.arc(...P2(x, z), rr, 0, 7); mc.fill() };
        mc.fillStyle = '#0b2f73'; mc.fillRect(0, 0, 130, 130);
        if (floor) { rect(-2.1, -1.5, 4.2, 3, '#dde9ff'); rect(-.3, -.4, .6, .8, '#8a7a66') } else { dot(0, 0, 10 * k, '#55627d'); dot(0, 0, 7.45 * k, '#9fceaa'); rect(-3.1, -2.5, 6.2, 5, '#fff'); rect(-1.2, 7.2, 2.4, .4, '#1456ff'); coins.forEach(c => c.visible && dot(c.position.x, c.position.z, 2.5, '#ffc21c')); if (!driving) dot(car.position.x, car.position.z, 4, '#e2574c') }
        mc.save(); mc.translate(...P2(me.x, me.z)); mc.rotate(-yaw); mc.fillStyle = '#ff2d55'; mc.beginPath(); mc.moveTo(0, -8); mc.lineTo(5, 5); mc.lineTo(-5, 5); mc.fill(); mc.restore()
    }
    const go3d = document.createElement('button'); go3d.className = 'simbtn'; go3d.textContent = '🎮 Simulation mode'; $('#info').after(go3d); go3d.onclick = () => { setFull(true); startSim() };
    $('#simstart').onclick = () => go3d.click();
    q('#view').onclick = () => fp = !fp; q('#drive').onclick = toggleCar;
    addEventListener('keydown', e => { if (!sim || e.repeat) return; const k = e.key.toLowerCase(); if (k == 'f') toggleCar(); if (k == 'v') fp = !fp });
    (function loop(now = 0) {
        requestAnimationFrame(loop); const dt = Math.min((now - last) / 1000, .05); last = now; if ($('#hero').hidden) return; if (sim) return step(dt);
        start ??= now; tw.scale.y = calm ? 1 : Math.max(.01, 1 - Math.pow(1 - Math.min((now - start) / 1800, 1), 3));
        if (spin && !drag) rot += dt * .07;
        g.rotation.y += (rot + (calm || sel ? 0 : px * .08) - g.rotation.y) * .1;
        cars.forEach((k, i) => { if (!calm) k.userData.a += dt * .35; const a = k.userData.a, r = i % 2 ? 9.05 : 8.15; k.position.set(Math.sin(a) * r, -.08, Math.cos(a) * r); k.rotation.y = a });
        if (!calm) clouds.forEach(c => { c.position.x += dt * .4; if (c.position.x > 16) c.position.x = -16 });
        cd += (dist - cd) * .08; ct += (tilt - ct) * .1; if (focus) want.set(focus[2], focus[3], focus[4]).applyAxisAngle(g.up, g.rotation.y); else want.set(0, sel ? floors[sel - 1].y - .6 : 4, 0); leaves.forEach(([l, m]) => l.rotation.y += ((focus === P.gate ? -m * 1.5 : 0) - l.rotation.y) * .05); look.lerp(want, .08);
        const d = cd * Math.max(1, .9 / cam.aspect), t = ct + (calm || sel ? 0 : -py * .03);
        cam.position.set(0, look.y + Math.sin(t) * d, Math.cos(t) * d); cam.lookAt(look); clouds.forEach(c => c.visible = !sel && !focus && ct < .8); R.render(sc, cam);
        rooms.forEach(([e, x, z]) => { e.hidden = !(plan && sel); if (e.hidden) return; v.set(x, floors[sel - 1].y, z).applyMatrix4(g.matrixWorld).project(cam); e.style.left = (v.x + 1) / 2 * box.clientWidth + 'px'; e.style.top = (1 - v.y) / 2 * el.clientHeight + 'px' });
        H.forEach((h, i) => { v.set(h[2], h[3], 1.7).applyMatrix4(g.matrixWorld); const front = v.z > 0; v.project(cam); hot[i].hidden = !front || !!sel || !!focus; hot[i].style.left = (v.x + 1) / 2 * box.clientWidth + 'px'; hot[i].style.top = (1 - v.y) / 2 * el.clientHeight + 'px' })
    })();
})();
