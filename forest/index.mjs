import {labor,windBedienung} from './view.mjs'
import {readFileSync} from 'node:fs'

/** One shared WebGPU renderer. The laboratory uses the very same selected
 * batches, per-instance transformations, GPU foliage lists and shaders. */
export function mitLabor(src) {
  function put(anchor,value) {
    if(src.split(anchor).length!==2)throw new Error('Ambiguous Forest Lab insertion point '+anchor)
    src=src.replace(anchor,()=>value)
  }
  // Existing game vertex entry points for the wire view predate the tiled
  // world and indexed river grid. Use the same positions as the live view.
  const earth=src.match(/@vertex fn earth\([^\n]*\)->SoilOut\{([\s\S]*?)\n\}/)?.[1]
  if(!earth)throw new Error('Missing terrain wireframe function')
  const floor=src.match(/@vertex fn wireFloor\([\s\S]*?\n\}/)?.[0]
  put(floor,`fn labBoden(p:vec3f,n:vec3f,info:vec2f,index:u32)->SoilOut{${earth}
}
@vertex fn wireFloor(@builtin(vertex_index) v:u32,@builtin(instance_index) index:u32)->Edge{
  let j=ids[v]*8u;
  let boden=labBoden(vector3(j),vector3(j+3u),vec2f(number(j+6u),number(j+7u)),index);
  let tone=select(vec3f(.496,.694,.635),vec3f(.87,.675,.406),boden.info.y< -8.);
  return edge(v,boden.pos,tone*(.55+.45*abs(boden.n.y)));
}`)
  put('return edge(v,C.vp*vec4f(riverPoint(v)-C.eye.xyz,1)',`let breite=select(72u,36u,kompakt);
 let q=v/6u;
 let a=q+q/breite;
 let b=a+breite+1u;
 let vertex=array<u32,6>(a,a+1u,b,a+1u,b+1u,b)[v%6u];
 return edge(v,C.vp*vec4f(riverPoint(vertex)-C.eye.xyz,1)`)
  const start='async function oA(e, t) {'
  put(start,`const rioLaborAn = window.RIO_LAB === true && !new URLSearchParams(location.search).has('test') && new URLSearchParams(location.search).get('spiel')!=='1';
  ${start}`)
  const init='let Sa = -9, ua = false, Ea = true,'
  put(init,`const rioMesh = rioLaborAn ? await Promise.all([
      ai("wireTree", "wireLeaf", [Et,kt,Gr], [Ue], [M]),
      ai("wireFar", "wireLeaf", [Et,kt], [Ue], [M]),
      ai("wireFloor", "wireBase", [_i,kt,Gr], [], [M]),
      ai("wireRiver", "wireBase", [], [], [M]),
      ai("screen", "wireSky", [], [], [M], 2)
  ]) : null;
  ${init}`)
  const end='Qn(mt, _l, Va[$n]), N.submit([Re.finish()])'
  put(end,`Qn(mt, _l, Va[$n]);
  if(H>0 && rioMesh){
     const boundary=Math.max(0, Math.min(v-1, Math.round((1-H)*v)));
     const [trees,far,floor,river,sky]=rioMesh;
     const pass=Re.beginRenderPass({colorAttachments:[{view:mt.createView(),loadOp:'load',storeOp:'store'}],depthStencilAttachment:Ts(En)});
     pass.setScissorRect(boundary,0,v-boundary,it);
     pass.setBindGroup(0,ye.group);
     pass.setBindGroup(1,XA);pass.setBindGroup(2,Vn);pass.setBindGroup(3,_p);
     pass.setPipeline(floor);
     if(!Ai.ohneBoden) qo({drawIndexed(count,instances,first,base,j){pass.draw(count,instances,first,j);}},ui,Ft,Pt,at,0);
     if(Zn){pass.setPipeline(river);pass.draw(Fr)}
     pass.setVertexBuffer(0,BR);pass.setPipeline(trees);
     for(const z of Ct.batches){
       if(z.l===5)continue;
       pass.setBindGroup(1,z.a.grp);pass.setBindGroup(3,z.a.raw);
       const level=z.teil?z.a.teil:z.a.levels[z.l];
       pass.draw(level[0],z.anz,level[1],z.start);
     }
     pass.setPipeline(far);
     for(const z of Ct.batches){
        if(z.l!==5)continue;
        pass.setBindGroup(1,z.a.grp);pass.draw(Ke,z.anz,0,z.start);
     }
     if(Xn&&!ma()&&!Ai.ohneFernkraut)Xn.paint(pass,far);
     pass.setPipeline(sky);pass.draw(3);pass.end()
  }
  N.submit([Re.finish()])`)
  const boot='Cr(1, "Ready"), fp(), Tr();'
  const css=readFileSync(new URL('./view.css',import.meta.url),'utf8')
  put(boot,`if (rioLaborAn) {
      Cr(1,'Ready');Fn('labor');
      (${labor.toString()})({
        renderer:$t,canvas:Ki,river:ni,trail:Di,ground:ht,collide:Lt,
        setWind:(${windBedienung.toString()})(true),
        fps:(ms,delta)=>{Pp(ms,delta);if(cn)ER();return Ye},
        resize:ER,colors:xJ,fail:JR,css:${JSON.stringify(css)},
        options:$,quality:(v)=>{$.qualitaet=v;wA();ER()}
      });
      return
  }
  if(!Ll)(${windBedienung.toString()})(false);
  ${boot}`)
  return src
}
