/* BOOT: builds one state at a time into its own group, in short slices, and clears the old one away */
{
const drop=o=>{for(const l of G.land||[])for(const g of l.g||[])g.dispose();o.traverse(m=>{if(m.geometry)m.geometry.dispose();for(const g of m.userData.lod||[])if(g&&g.dispose)g.dispose();if(m.isInstancedMesh)m.dispose();for(const w of Array.isArray(m.material)?m.material:[m.material]){const t=w&&w.map;if(t&&t.isCanvasTexture&&!t.userData.keep){t.dispose();w.dispose()}}})};
G.loadRegion=async(id,{scene,cam,R,bikeOf,tier,tick=()=>{}})=>{const T0=performance.now(),log=[],mark=n=>log.push(n+' '+Math.round(performance.now()-T0));
 if(G.W){scene.remove(G.W);drop(G.W);G.W=null;G._t=null;if(R)R.renderLists.dispose()}
 G.rootScene=scene;const W=G.W=new THREE.Group();G.lite=tier===0;G.hiQ=tier===2;G.colliders=[];G.near=[];G.props=[];G.segs=[];G.land=[];G.gates=[];G.figs=(G.figs||[]).filter(f=>f.userData.keep);await G.breathe();
 G.buildPath(G.REG[id]);G.setPal(G.region.pal);mark('path');await G.breathe();for(const f of G.mods){f();await G.breathe()}mark('mods');
 await G.buildTerrain(W,t=>tick(t*.42));mark('land');G.buildSky(W);G.scene=scene;tick(.46);G.findFire();await G.breathe();await G.buildScenery(W,tier===0);mark('scenery');tick(.72);await G.breathe();
 G.buildMoments(W,cam);await G.breathe();G.buildAnimals(W);await G.breathe();G.buildNight(W);const T=G.buildTraffic(W,bikeOf());await G.breathe();G.buildRays(W);G.paintShade();await G.breathe();G.buildWeather(W);G.buildCamp(W);G.buildBlobs(W);tick(.82);mark('things');await G.breathe();
 {const seen=new Set(),l=[];W.traverse(m=>{if(m.isMesh)for(const g of[m.geometry,...(m.userData.lod||[])])if(!seen.has(g)){seen.add(g);l.push(g)}});let i=0;for(const g of l){G.pack(g);if((++i&15)===0){tick(.82+.12*i/l.length);await G.breathe()}}}mark('pack');
 G.freeze();G.joinRoads(W);scene.add(W);tick(.95);G.bootLog=log;return T};
}
