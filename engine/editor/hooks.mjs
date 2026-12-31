import {readFileSync} from 'fs';
// Two hooks in the game code so that the new tree can place its own images in the existing picture boards; nothing else changed
// Direction and narrowness come for the light tree from the shape picture instead of from the triangles
const FORMN=`const MO_=globalThis.MORPH,zA_=MO_?attribute('zielA','vec4'):null,zB_=MO_?attribute('zielB','vec4'):null,zC_=MO_?attribute('zielC','vec4'):null,zD_=MO_?attribute('zielD','vec2'):null
  const gl_=(a,b)=>MO_?varying(mix(a,b,MO_)):a
  const FO_=globalThis.FORM
  // The additional points of the triangular separation take over the real
  // linear edge value. Standardize in fragment only. All branch positions
  // and directions of the workshop are already in world coordinates.
  const normAst_=MO_&&!FO_&&(!RK_||ZK_)?gl_(attribute('normal','vec3'),zB_.xyz):null
  const Nv_=normAst_?Fn(builder=>builder.material.userData.zweigkante?normalize(normAst_).mul(faceDirection):normalWorldGeometry.mul(faceDirection))():normalWorldGeometry.mul(faceDirection)
  const form_=FO_?Fn(()=>{const v=vec4(.5,.5,.5,1).toVar();If(FO_.an.greaterThan(0),()=>{const q_=P.sub(FO_.fuss).div(vec3(FO_.masse,FO_.streck.mul(FO_.masse),FO_.masse)),w_=exp(max(q_.y,float(0)).div(-.75)).mul(2.65).add(1.5);v.assign(FO_.holen(vec3(q_.x.div(w_.mul(2)).add(.5),q_.y.add(.3).div(6.9),q_.z.div(w_.mul(2)).add(.5))))});return v})():null
  const fd_=FO_?form_.xyz.mul(255/127).sub(1):null,fl_=FO_?length(fd_):null
  const fq_=FO_?P.sub(FO_.fuss).div(vec3(FO_.masse,FO_.streck.mul(FO_.masse),FO_.masse)):null,fp_=FO_?FO_.an.mul(float(1).sub(s(5.9,6.4,fq_.y))).mul(float(1).sub(s(.90,.98,max(abs(fq_.x),abs(fq_.z)).div(exp(max(fq_.y,float(0)).div(-.75)).mul(2.65).add(1.5))))):float(0)
  globalThis.FP_=fp_
  const N = FO_?normalize(mix(Nv_,fd_.div(max(fl_,.001)),s(.25,.6,fl_).mul(s(-.2,.25,dot(fd_,Nv_))).mul(fp_))):Nv_`
const FERN=`
  const K_=globalThis.KAL,w4_=pow(abs(N),vec3(4)),na_=w4_.div(w4_.x.add(w4_.y).add(w4_.z)),c_=P.mul(vec3(1.066,.938,1.17)).add(rough.rgb.sub(.5).mul(.032))
  const holz_=texture(wood,vec2(c_.x.add(noisy.mul(.033)),c_.y)).rgb.mul(na_.z).add(texture(wood,vec2(c_.z.sub(noisy.mul(.041)),c_.y)).rgb.mul(na_.x)).add(texture(wood,vec2(c_.x.mul(.78).add(c_.z.mul(.46)),c_.z.mul(.8).sub(c_.x.mul(.47)))).rgb.mul(na_.y))
  const matte_=s(.45,.81,patina.mul(.64).add(rough.r.mul(.26)).add(speckle.g.mul(.34)).add(N.y.mul(.18)).add(rough.b.mul(.29)).sub(.179))
  const kolonie_=s(.376,.772,patina.mul(.46).add(N.y.mul(.354)).add(rough.g.mul(.46)).add(speckle.g.mul(.479)).sub(.196)).mul(.831)
  const teppich_=max(matte_,kolonie_).mul(K_.menge).mul(one(s(.25,.9,N.y).mul(.45))).clamp()
  const pigment_=mix(holz_.mul(K_.holz),K_.moos.mul(speckle.a.mul(.621).add(.618)),teppich_).mul(tint)
  const lehm_=one(s(.031,.292,elevation.add(speckle.g.sub(.5).mul(.521)).add(noisy.mul(.19))))
  const tief_=s(.114,.463,holz_.g).mul(.62).add(.44)
  const basisfern_=rindenschicht_?lin(rindenschicht_.ton).mul(rindenschicht_.ao):lin(mix(pigment_,K_.lehm,lehm_)).mul(tief_)
  const fernrinde_=rindenschicht_?basisfern_.mul(shadeFar).mul(day.mul(.344).add(.656)):lin(mix(pigment_,K_.lehm,lehm_)).mul(shadeFar).mul(tief_).mul(day.mul(.344).add(.656))
  globalThis.PROBE={nah:m.bole.colorNode,alt:surface('p1',outerWood).colorNode,neu:surface('p2',fernrinde_).colorNode,pos:m.bole.positionNode}
  second(m.bole,surface('Wald',globalThis.NUR?fernrinde_:mix(outerWood,fernrinde_,globalThis.NEU)),mix(float(10.7),float(13),globalThis.NEU),mix(float(17.2),float(24),globalThis.NEU))
  // Television image from real views (color and direction separated), illuminated only in the game
  if(globalThis.FANG){const F_=globalThis.FANG,fang_=(name,pig,nor,art,pos,off)=>{const M=new T.NodeMaterial();M.name=name;M.side=T.DoubleSide;M.blending=T.NoBlending;M.positionNode=pos;M.fragmentNode=Fn(()=>{if(off)off.lessThan(.45).discard();return mix(vec4(pow(max(pig,vec3(.00001)),vec3(1/2.2)),1),vec4(dot(nor,F_.rechts).mul(.5).add(.5),dot(nor,F_.oben).mul(.5).add(.5),dot(P.sub(F_.fuss),F_.vorn).div(F_.tiefe).add(.5),float(art)),F_.modus)})();return M}
   m.fangHolz=fang_('Aufnahme Holz',basisfern_,N,0,m.bole.positionNode)
   m.fangAst=fang_('Aufnahme Liane',zusatz_.select(lin(hue_),lin(texture(wood,q).rgb.mul(tint).mul(vec3(.96,.917,.79)))),N,0,m.bark.positionNode)
   // Whether wood or leaf and how young the Sprite is, sticks together
   // in one byte. The green of the finished pigment alone can
   // Do not display information for different coloured species.
   const gewebe_=mix(float(1),leafTip.clamp().mul(.44).add(.56),F_.blattwert)
   m.fangLaub=fang_('Aufnahme Laub',lin(canopyTone),leafFace,gewebe_,m.spray.positionNode,openwork)
   if(!MO_){const e0_=attribute('ebene','vec4'),KUP_=F_.kuppel
    const hUV_=e0_.zw.sub(.5).add(vec2(0,KUP_.rand.x.mul(.5))).mul(KUP_.fussabdruck.zw).add(.5)
    const schwenk_=KUP_.dosierung.mul(F_.stetig).greaterThan(0)
    const e_=KUP_.webgl?e0_:vec4(e0_.xy,schwenk_.select(hUV_.clamp(),e0_.zw)),z_=attribute('zaehlung','vec2'),v_=normalize(eye.xz.sub(F_.fuss.xz)),k_=dot(v_,e_.xy),hin_=k_.greaterThan(0),winkel_=acos(abs(k_).clamp(0,1)).div(.7853982)
    const u_=hin_.select(e_.z,float(1).sub(e_.z)),feld_=hin_.select(z_.x,z_.x.add(4)),st_=vec2(feld_.add(u_.mul(.996).add(.002)).div(8),e_.w.oneMinus())
    // The four panels remain intact. If the view is moving, the
    // active panel to the eye and reads two neighboring photos together.
    // MixING BEFORE unpacking so that thin branches have no light edges.
    const blend_=F_.stetig,paar_=F_.paar,sa_=e_.z.mul(.996).add(.002),sy_=e_.w.oneMinus()
    const bt_=paar_.z.mul(blend_)
    // Linewise correction from the projected outer edges. The contour
    // moves with the angle of view without doubling the trunk axis.
    const reihe_=e_.w.mul(31).clamp(0,30.999),index_=reihe_.floor()
    const rand_=mix(F_.umriss.feld.element(index_.toInt()),F_.umriss.feld.element(index_.add(1).toInt()),fract(reihe_))
    const jetzt_=mix(rand_.xy,rand_.zw,bt_),ue_=sa_.sub(jetzt_.x).div(jetzt_.y.sub(jetzt_.x).max(.027)).clamp(-.17,1.17)
    const querlage_=F_.saeulen.abzweig.element(0)
    const abstand_=abs(sa_.sub(.5))
    const randwuchs_=max(s(.042,.19,abstand_),s(querlage_.x.sub(.014),querlage_.y.add(.08),e_.w))
    const schub_=mix(rand_.z.sub(rand_.x),rand_.w.sub(rand_.y),ue_).clamp(-.113,.113).mul(.81).mul(randwuchs_)
    // Each pillar has its own connection to the remaining
    // Wood geometry. A common image would be two shadows while turning
    // Push the same pillar over the ground.
    const reiheW_=F_.saeulen.grenzen,anteil_=one(s(reiheW_.x,reiheW_.y,e_.w)).mul(reiheW_.z.greaterThan(0).select(blend_,float(0)))
    // The stem edge is a support point of the picture, not an edge.
    // Each line passes steadily into the undistorted environment until it reaches the crown.
    const reiheS_=e_.w.mul(reiheW_.w).clamp(0,30.999),is_=reiheS_.floor().mul(14)
    const sa1_=k=>F_.saeulen.feld.element(is_.add(k).toInt())
    const kernA_=mix(sa1_(0),sa1_(14),fract(reiheS_)).toVar()
    const kernB_=mix(sa1_(1),sa1_(15),fract(reiheS_)).toVar()
    const delta_=sa_.sub(kernA_.x),breite_=kernA_.y.max(.0014)
    const ortS_=delta_.div(breite_).clamp(-1,1)
    const umfeld_=abs(delta_).sub(breite_).max(0),glatt_=one(s(0,.098,umfeld_))
    const achsgewicht_=anteil_.mul(glatt_).mul(one(s(querlage_.x.sub(.033),querlage_.y.add(.008),e_.w)))
    const klemm_=delta_.sub(ortS_.mul(breite_))
    const p0_=mix(sa_.sub(schub_.mul(bt_)),kernA_.z.add(ortS_.mul(kernA_.w)).add(klemm_),achsgewicht_).clamp(.001,.999)
    const p1_=mix(sa_.add(schub_.mul(one(bt_))),kernB_.x.add(ortS_.mul(kernB_.y)).add(klemm_),achsgewicht_).clamp(.001,.999)
    const raster_=F_.raster,feldUV_=(nr_,u_,v_)=>{
     const reihe_=nr_.div(raster_.x).floor()
     return vec2(nr_.sub(reihe_.mul(raster_.x)).add(u_),reihe_.add(v_)).div(raster_)
    }
    const st0_=mix(st_,feldUV_(paar_.x,p0_,mix(sy_,one(kernB_.z),achsgewicht_)),blend_)
    const st1_=feldUV_(paar_.y,p1_,mix(sy_,one(kernB_.w),achsgewicht_))
    const karte_=Fn(()=>{
     const ziel_=vec4(-1,1,1,0).toVar(),ab_=float(1.0).toVar()
     If(anteil_.greaterThan(.0001),()=>{
      const h_=e_.w.mul(reiheW_.w).clamp(0,30.999),j_=h_.floor().mul(14),t_=fract(h_)
      const lesen_=k=>F_.saeulen.feld.element(j_.add(k).toInt())
      for(let k=1;k<7;k++){
       const a_=mix(lesen_(k*2),lesen_(k*2+14),t_).toVar()
       const da_=abs(sa_.sub(a_.x)).div(a_.y.add(.00145))
       const b_=mix(lesen_(k*2+1),lesen_(k*2+15),t_).toVar()
       const ast_=F_.saeulen.abzweig.element(k)
       const end_=one(s(ast_.x,ast_.y,e_.w))
       const gueltig_=reiheW_.z.greaterThan(k+.01)
       If(gueltig_.and(ziel_.x.lessThan(0)),()=>{
        {
         const m_=e_.w.div(reiheW_.y.max(.0001)).mul(95).add(.5).floor().clamp(0,95)
         const aus_=F_.saeulen.fenster.element(m_.mul(6).add(k-1).toInt())
         const decke_=(u_,l_,r_)=>s(-.0021,.00052,min(u_.sub(l_),r_.sub(u_)))
         ziel_.y.assign(ziel_.y.mul(one(decke_(p0_,aus_.x,aus_.y))))
         ziel_.z.assign(ziel_.z.mul(one(decke_(p1_,aus_.z,aus_.w))))
        }
       })
       If(da_.lessThan(ab_).and(gueltig_).and(e_.w.lessThan(ast_.y)),()=>{
        const tx_=sa_.sub(a_.x).div(a_.y.max(.0014)).clamp(-1.061,1.061)
        const um_=vec4(a_.z.add(tx_.mul(a_.w)),b_.x.add(tx_.mul(b_.y)),b_.zw)
        ziel_.assign(mix(vec4(p0_,p1_,e_.w,e_.w),um_,end_))
        ab_.assign(da_)
       })
      }
     })
     return ziel_
    })()
    const spur_=karte_.x.greaterThan(0).select(float(1),float(0))
    const achse0_=feldUV_(paar_.x,karte_.x.clamp(.001,.999),one(karte_.z).clamp(.001,.999))
    const achse1_=feldUV_(paar_.y,karte_.y.clamp(.001,.999),one(karte_.w).clamp(.001,.999))
    const mischbild_=tex=>Fn(()=>{
     const roh0_=texture(tex,st0_).toVar(),roh1_=texture(tex,st1_).toVar()
     const a_=mix(roh0_,roh1_,bt_).toVar()
     If(anteil_.greaterThan(.0001),()=>{
      const b_=mix(texture(tex,achse0_).level(0),texture(tex,achse1_).level(0),bt_).mul(spur_)
      const rest_=mix(roh0_.mul(karte_.y),roh1_.mul(karte_.z),bt_)
      a_.assign(mix(a_,mix(rest_,b_,spur_),anteil_))
     })
     return a_
    })()
    const D_=F_.durchblick,qD_=D_.ort,bD_=D_.blick
    const uD_=e_.z.sub(.5).mul(qD_.y).add(.5),vD_=e_.w.mul(qD_.z)
    const basisD_=Fn(()=>{
     const m_=vec2(0,0).toVar()
     If(qD_.x.greaterThan(0).and(vD_.lessThan(1)).and(abs(uD_.sub(.5)).lessThan(.5)),()=>{
      const loch_=i_=>{
       const y_=i_.div(16).floor(),x_=i_.sub(y_.mul(16))
       const st_=vec2(x_.add(uD_.clamp(.003125,.996875)).div(16),y_.add(vD_.clamp(.005209,.99479)).div(12))
       return texture(D_.maske,st_).level(0).r
      }
      m_.x.assign(mix(loch_(bD_.x),loch_(bD_.y),bD_.z))
      m_.y.assign(one(s(.812,1,vD_)).mul(one(s(.455,.5,abs(uD_.sub(.5))))).mul(blend_))
     })
     return m_
    })().toVar()
    // A thin root emerging between the two images
    // sometimes has no color on the same pixel of the neighboring view.
    // In this case use the nearest visible bark.
    const rohA_=mischbild_(F_.farbe).toVar(),rohB_=mischbild_(F_.richtung).toVar()
    const mangel_=basisD_.y.greaterThan(.06).and(basisD_.x.greaterThan(.246)).and(rohA_.a.lessThan(.092))
    const ersatz_=Fn(()=>{
     const w_=vec3(0,0,0).toVar()
     If(mangel_,()=>{
      const mitte_=bt_.lessThan(.5).select(paar_.x,paar_.y)
      const ort_=feldUV_(mitte_,e_.z,sy_)
      for(const d_ of [0,-.007,.007,-.016,.016,-.029,.029,-.045,.045]){
       const p_=ort_.add(vec2(float(d_).div(raster_.x),0))
       const o_=texture(F_.farbe,p_).level(0).a
       If(o_.greaterThan(w_.z).and(w_.z.lessThan(.275)),()=>{w_.assign(vec3(p_,o_))})
      }
     })
     return w_
    })().toVar()
    const auffuellen_=(a_,tex_)=>Fn(()=>{
     const z_=a_.toVar()
     If(mangel_.and(ersatz_.z.greaterThan(.028)),()=>{
      z_.assign(mix(a_,texture(tex_,ersatz_.xy).level(0),one(s(.002,.092,rohA_.a))))
     })
     return z_
    })()
    const A_=auffuellen_(rohA_,F_.farbe),B_=auffuellen_(rohB_,F_.richtung),bb_=B_.div(max(A_.a,.004)),vz_=hin_.select(float(1),float(-1))
    const vo_=mix(vec3(e_.x,0,e_.y).mul(vz_),vec3(v_.x,0,v_.y),blend_),re_=vec3(vo_.z,0,vo_.x.negate())
    const na_=bb_.x.mul(2).sub(1),ny_=bb_.y.mul(2).sub(1),nb_=normalize(re_.mul(na_).add(vec3(0,1,0).mul(ny_)).add(vo_.mul(sqrt(one(na_.mul(na_).add(ny_.mul(ny_))).max(.02)))))
    // Identical lighting and cover for the old floor and dome.
    // On the dome come the light point and the world-normals from the deep hits.
    const belichte_=(A_,nb_,vo_,bb_,ort_,punkt3_,quer_,blend_,rohA_,basisD_)=>{
    const al_=max(A_.a,.004),pg_=A_.rgb.div(al_),laub0_=bb_.a.clamp(),laub_=mix(laub0_,s(.009,.738,laub0_),F_.blattwert)
    // Self shadow: how far must the sun from this place through the crown
    // Even the outer leaf shoots cast shadow on the trunk.
    // Shape measure from the center of the card underestimates its outer edge.
    const laenge_=max(F_.radius.x,F_.radius.z)
    const holzSchatten_=one(laub_).mul(blend_).mul(s(.122,.369,ort_.y.div(F_.krone.y)))
    const reichweite_=F_.radius.add(vec3(.273,.076,.273).mul(laenge_).mul(holzSchatten_).mul(quer_.mul(.325).add(1)))
    const po_=ort_.sub(F_.krone).div(reichweite_),so_=U.sun.div(reichweite_),qa_=dot(so_,so_),qb_=dot(po_,so_),qc_=dot(po_,po_).sub(1),qd_=qb_.mul(qb_).sub(qa_.mul(qc_)),wu_=sqrt(max(qd_,0)),weg_=max(wu_.sub(qb_).div(qa_),0).sub(max(wu_.negate().sub(qb_).div(qa_),0)).mul(s(0,.05,qd_))
    // The light pattern sits in the spatial coordinates of the wood surface.
    // On the smooth trunk would be all the raster cells of the leaves
    // otherwise to be recognized as changing rectangles.
    const reibe_=ort_.mul(F_.lichtskala)
    const sammel_=n(reibe_.xz.add(reibe_.y.mul(vec2(.767,.413))).mul(.0513))
    const fein_=n(reibe_.xz.add(reibe_.y.mul(vec2(-.277,.839))).mul(.1975))
    const wurf_=sammel_.g.mul(.78).add(sammel_.r.mul(.63)).add(fein_.b.mul(.34)).sub(.375).clamp()
    const block_=fract(sin(dot(P.mul(3.1).add(vo_.mul(bb_.z.mul(F_.tiefe.mul(2)))).mul(F_.lichtskala).floor(),vec3(12.9898,78.233,37.719))).mul(43758.5453))
    // Swim leaves have no perforated canopy over them.
    // On a smooth plate, every grid cell would wander as it circulates.
    const spiegel_=F_.kuppel.grenzeLaub.greaterThan(-1e5)
    const zelle_=spiegel_.select(float(.5),mix(block_,wurf_,blend_.mul(one(laub_)))),frei_=s(F_.kante.x,F_.kante.y,exp(weg_.mul(F_.dichte).mul(mix(float(2.1),float(1),laub_)).negate()).add(zelle_.sub(.5).mul(F_.streu)))
    const lichtFleck_=s(.05,.87,frei_.add(zelle_.sub(.5).mul(holzSchatten_).mul(.324)))
    const freiL_=mix(frei_,lichtFleck_,blend_)
    const sicht0_=freiL_.mul(F_.sonne).mul(one(holzSchatten_.mul(quer_).mul(.273)))
    // Sun windows at the reconstructed surface point.
    const direkt_=occlusion(punkt3_,nb_,sicht0_,false,false,true)
    const dichte_=s(.05,.87,al_).mul(.246).add(.458)
    const rot_=mix(pg_.g.mul(1.1),laub0_.sub(.56).div(.44).clamp(),F_.blattwert)
    const sicht_=mix(sicht0_,direkt_,blend_.mul(dichte_)),blatt_=crownBlade(vec3(rot_,.5,.5),s(.226,.39,rot_)),lw_=matte(sicht_.mul(one(moonReach.mul(.954))),nb_),ll_=matte(sicht_,nb_,true,0,blatt_)
    const punkt_=screenCoordinate.xy.floor()
    const schnitt_=fract(dot(punkt_,vec2(.473135,.799431)).add(fract(dot(punkt_.mul(.25).floor(),vec2(.385117,.51667))).mul(17.199)))
    const ueber_=schnitt_.sub(.5).mul(quer_.mul(.276).add(.107))
    // With two different silhouettes the half cover corresponds
    // half the surface. No double-density crown between two directions.
    const holzmaske_=A_.a.mul(s(55,130,d).mul(mix(float(.5),float(.117),blend_)).add(1)).add(ueber_.sub(quer_.mul(.064).add(.018)).mul(blend_))
    // With sloping angles several semi-covering sheet outlines
    // Merge in depth. A fixed threshold value widens
    // the outline and makes light twigs to contiguous plates.
    const blattmaske_=A_.a.add(schnitt_.sub(.5).mul(.886)).sub(.089).sub(quer_.mul(.018))
    const offen_=mix(holzmaske_,blattmaske_,laub_.mul(blend_))
    const bewuchs_=s(.12,.72,laub_).mul(s(.123,.531,rohA_.a))
    const loch_=basisD_.x.sub(.092)
    // Over water follows the edge of the filtered cover.
    // Fine treetops would flicker into the water when camera motion.
    const deckung_=spiegel_.select(A_.a,mix(offen_,loch_,basisD_.y.mul(one(bewuchs_))))
    const glicht_=s(-.45,.64,dot(vo_,U.sun))
    const kon_=pg_.g.sub(.309).mul(1.09).add(glicht_.mul(.136)).add(.831).add(freiL_.sub(.5).mul(.138)).clamp(.61,1.36)
    // The photo combines several leaves and sky in a Texel.
    // Based on actual lighting, the local sound value
    // wieder spreizen. Spitzlichter sanft auslaufen lassen.
    const C_=F_.farbgang
    const gruen_=pg_.g.mul(sqrt(max(.003,ll_.g)))
    const tonwert_=s(.122,.613,gruen_).sub(.485).mul(1.76).mul(one(s(.597,.85,gruen_).mul(.76)))
    // The opposite leaf surfaces are used when the
    // Normal flatter. This concerns mainly light along the
    // The portion disappears with lateral incidence.
    const laengs_=dot(vo_,U.sun)
    const pegel_=tonwert_.mul(C_.z).add(float(.412).sub(glicht_).mul(C_.w)).add(1).sub(laengs_.mul(laengs_).mul(.122))
    const erhalt_=mix(vec3(1),vec3(C_.x,1,C_.y).mul(pegel_),F_.blattwert.mul(laub_))
    const pigmentL_=pg_.mul(mix(float(1),kon_,laub_.mul(blend_).mul(.498))).mul(erhalt_)
    const leuchten_=lin(pigmentL_).mul(F_.hell).mul(blend_.mul(mix(float(.117),F_.streulicht,laub_)).add(1)).mul(mix(lw_.mul(day.mul(.344).add(.656)),ll_,laub_))
    return {leuchten_,deckung_}
    }
    const ort_=P.sub(F_.fuss).add(vo_.mul(bb_.z.sub(.5).mul(F_.tiefe)))
    const quer_=bt_.mul(one(bt_)).mul(4)
    // The packed depth belongs to the recorded leaf or wood.
    // Project back to the original point so that the same
    // Sun windows illuminate the surface even after the last net.
    const treff_=P.sub(F_.fuss)
    const tief_=bb_.z.sub(.5).mul(F_.tiefe)
    const auge_=vec3(0,F_.auge,0)
    const punkt3_=P.add(vo_.mul(tief_)).sub(treff_.sub(auge_).mul(tief_.div(F_.stand)))
    const {leuchten_,deckung_}=belichte_(A_,nb_,vo_,bb_,ort_,punkt3_,quer_,blend_,rohA_,basisD_)
    const schnur_=F_.faeden.probe(e_.zw,v_,F_.stand,F_.auge,deckung_)
    // Only in places without a branch or leaf in the foreground.
    // All the rest of the remote image retains exactly its previous alpha test.
    const anteilD_=F_.faeden.rand.w.greaterThan(0).select(max(schnur_,deckung_.greaterThan(.42).select(float(1),float(0))),deckung_)
    const fadenlicht_=lin(vec3(.251,.221,.158)).mul(matte(float(.24),vec3(.18,.93,.32))).mul(day.mul(.344).add(.656))
    const altLicht_=schnur_.greaterThan(0).select(fadenlicht_,leuchten_)
    m.fernbild=surface('Fernbild',altLicht_,anteilD_)
    const aktiv_=abs(z_.x.sub(fract(paar_.x.div(4)).mul(4))).lessThan(.5).select(float(1),float(0))
    const bahn_=vec3(v_.y,0,v_.x.negate()).mul(e_.z.mul(2).sub(1).mul(paar_.w))
    const neu_=F_.fuss.add(bahn_.add(vec3(0,L.y.sub(F_.fuss.y),0)).mul(aktiv_))
    m.fernbild.positionNode=mix(L,KUP_.webgl?z_.x.greaterThan(3.5).select(F_.fuss.add(bahn_.add(vec3(0,L.y.sub(F_.fuss.y),0))),neu_):neu_,blend_)
    m.fernbild.alphaTest=.42;m.fernbild.side=T.DoubleSide
    // the new view is fully there before the old one goes: when rounding around, the tree will never be transparent
    const zf_=fract(sin(dot(vec2(feld_.add(u_),e_.w).mul(48).floor(),vec2(12.9898,78.233))).mul(43758.5453)),t_=s(.42,.5,winkel_.oneMinus()),da_=s(-28,-9.6,F_.kuppel.abstand.sub(U.forestRange).div(F_.weite))
    const passt_=F_.stetig.greaterThan(.5).or(zf_.lessThan(t_))
    m.fernbild.maskNode=passt_.and(lattice.lessThan(da_))
    const ku_=KUP_.probe(P)
    const ka_=ku_.element(0),kn_=ku_.element(1),kp_=ku_.element(2).xyz
    const alK_=ka_.a.max(.002)
    const knw_=normalize(kn_.xyz.add(KUP_.blick.mul(.0001)))
    const kd_=dot(kp_.sub(P),KUP_.blick).div(F_.tiefe).add(.5)
    const farbwert_=vec4(0,0,kd_,kn_.a.div(alK_))
    const sichtK_=belichte_(ka_,knw_,KUP_.blick,farbwert_,kp_.sub(F_.fuss),kp_,KUP_.fussabdruck.y,float(1),ka_,vec2(0))
    const wertK_=ka_.a.lessThan(.018).select(float(0),sichtK_.deckung_.add(s(.06,.40,ka_.a).mul(.033)))
    // When the fine lianas are included, the last cover sample shall be:
    // already binary. Noise levels themselves may generate no cover.
    const anteilK_=F_.faeden.rand.w.greaterThan(0).select(wertK_.greaterThan(.42).select(float(1),float(0)),wertK_)
    // The WebGL driver compiles the two elaborate projections
    // single. A complementary pixel mask retains the
    // complete horizon correction for roots, trunks and lianas.
    const trennung_=fract(dot(screenCoordinate.xy.floor(),vec2(.311217,.739051)))
    const innerhalb_=max(e0_.z,e0_.w).lessThanEqual(1)
    if(KUP_.webgl){
     m.fernbild.maskNode=m.fernbild.maskNode.and(innerhalb_).and(trennung_.greaterThanEqual(KUP_.dosierung))
    }else{
     const aussen_=max(abs(hUV_.x.sub(.5)),abs(hUV_.y.sub(.5))).greaterThan(.5)
     const bodenD_=schwenk_.and(aussen_).select(float(0),anteilD_)
     const an_=KUP_.dosierung,neuK_=abs(z_.x.sub(KUP_.rand.z)).lessThan(.5)
     const nutzen_=blend_.greaterThan(.5).select(an_,neuK_.select(float(1),float(0)))
     // For transition the active table of modern types rotate.
     // the historical reference is always one of the four plates free.
     const annahme_=blend_.greaterThan(.5).or(neuK_.and(trennung_.lessThan(an_))).or(neuK_.not().and(passt_).and(trennung_.greaterThanEqual(an_)))
     const lichtanteil_=an_.mul(ka_.a).div(an_.mul(ka_.a).add(one(an_).mul(A_.a)).max(.0001))
     const wechsel_=blend_.greaterThan(.5).select(lichtanteil_,nutzen_)
     m.aufstieg=surface('Fernbild · Anstieg',mix(altLicht_,sichtK_.leuchten_,wechsel_),mix(bodenD_,anteilK_,nutzen_))
     const artBlende_=mix(bb_.a,farbwert_.a,nutzen_)
     m.aufstieg.maskNode=annahme_.and(lattice.lessThan(da_))
     const tafel_=KUP_.position(e0_.zw)
     const wahl_=mix(neuK_.select(float(1),float(0)),aktiv_,blend_)
     const ruhe_=mix(L,F_.fuss,blend_)
     m.aufstieg.positionNode=mix(ruhe_,mix(tafel_,mix(neu_,tafel_,an_),blend_),wahl_)
     m.aufstieg.depthNode=KUP_.tiefenwert(kp_,nutzen_,P,artBlende_)
    }
    // After the netblend, the four existing surfaces share the image
    // Seamlessly in quarters. At the zenith, the texture depends only on the world point.
    const viertel_=e0_.zw.add(vec2(z_.y,z_.x.mul(.5).floor())).mul(.5)
    const bildUV_=mix(viertel_,e0_.zw,KUP_.rand.w)
    m.kuppel=surface('Fernbild · Kuppel',sichtK_.leuchten_,wertK_)
    m.kuppel.positionNode=KUP_.position(bildUV_)
    m.kuppel.maskNode=lattice.lessThan(da_)
    m.kuppel.depthNode=KUP_.tiefenwert(kp_,float(1),P,farbwert_.a)
    if(KUP_.webgl){
     // Each projection receives a projection when the network overlaps
     // large triangle. In the telescopic picture remain next to the active floor area
     // three equally wide stripes for the view from above.
     const band_=fract(z_.x.sub(paar_.x).div(4)).mul(4).sub(1)
     const streifen_=vec2(band_.add(e0_.z).div(3),e0_.w)
     const ganz_=KUP_.rand.w.greaterThan(.5).or(blend_.lessThan(.5))
     const anstieg_=ganz_.select(e0_.zw,streifen_)
     m.kuppel.positionNode=KUP_.position(KUP_.dosierung.lessThan(1).select(anstieg_,bildUV_))
     m.kuppel.maskNode=m.kuppel.maskNode.and(innerhalb_).and(trennung_.lessThan(KUP_.dosierung))
    }
    for(const mat of (KUP_.webgl?[m.kuppel]:[m.aufstieg,m.kuppel])){mat.alphaTest=.42;mat.side=T.DoubleSide}
   }
  }
  if(m.ursprungAst||ZK_)m.bark.userData.zweigkante=m.bark.canopyFar.userData.zweigkante=true
  if(m.ursprungAst)second(m.ursprungAst,surface('Zweige',trunkFar.add(lin(faint).mul(.022).mul(localInk)).add(sourceWood)),7.3,12.9)
  m.bole.farBy=17.2`;
export const haken={name:'haken',setup(b){const e=(f,...az)=>b.onLoad({filter:f},x=>{let s=readFileSync(x.path,'utf8').replace(/\r\n/g,'\n');for(let i=0;i<az.length;i+=2){if(!s.includes(az[i]))throw Error('Missing insertion point '+x.path+' '+az[i]);s=s.replace(az[i],()=>az[i+1])}return{contents:s,loader:'js'}});
 // New tree: Near bark continuously uses the pattern in space; far bark shows the same pattern with the same moss
 e(/src[\\/]periderm\.js$/,'s(.0,6.9,range).oneMinus().mul(.56).add(.27)','mix(s(.0,6.9,range).oneMinus().mul(.56).add(.27),mix(float(.83),float(1),globalThis.FP_),globalThis.NEU)');
 e(/src[\\/]light\.js$/,'export async function makeMaterials(fast) {','export async function makeMaterials(fast,RK_=null,ZK_=false) {',
  'const tex = await loader.loadAsync(url)','if(RK_&&(i===4||i===7))return i===4?RK_.farbe:RK_.relief;const tex = await loader.loadAsync(url)',
  "  m.bark=surface('Äste',withInk(hardwood,innerFlame,tendrils))",`  // Existing wood stores zero throughout the extra channel.
  // The same pigmentation is also in the telephoto.
  // Pores modulate only the rough surface of the fruit body.
  const zusatz_=bandIndex.greaterThan(.5)
  const schale_=bandIndex.greaterThan(1.5).and(bandIndex.lessThan(2.5)).select(float(1),float(0))
  const hautwinkel_=u_.x.mul(62.8318530718)
  const breiteRippe_=one(cos(hautwinkel_).mul(.5).add(.5))
  const streif_=s(.64,1,breiteRippe_).mul(schale_).mul(s(.01,.16,u_.y))
  const narben_=n(P.xy.mul(1.623).add(P.zy.mul(.941)))
  const sommer_=s(.801,.933,narben_.r).mul(schale_)
  const korn_=n(P.zy.mul(3.177).add(P.xy.mul(2.198)))
  // Woody stilts, leaf bases and green sheaths.
  // Pigment distribution remains the same in both 3D materials and atlas.
  const organ_=bandIndex.greaterThan(3.5).and(bandIndex.lessThan(6.5)).select(float(1),float(0))
  const fussHolz_=organ_.mul(one(s(4.1,4.9,bandIndex)))
  const faser_=organ_.mul(s(5.1,5.9,bandIndex))
  const gruenscheide_=organ_.sub(fussHolz_).sub(faser_)
  const rauf_=P.sub(globalThis.FANG.fuss).mul(globalThis.FANG.lichtskala)
  const ortR_=rauf_.xz.add(rauf_.y.mul(vec2(.632,-.378)))
  const nas_=n(ortR_.mul(.046)),hauch_=n(ortR_.mul(.199).add(nas_.xy.mul(.011)))
  const schramme_=n(ortR_.mul(vec2(.426,.302)).add(hauch_.gb.mul(.0067)))
  const riefen_=cos(u_.x.mul(94.24778).add(nas_.b.mul(.592)).add(u_.y.mul(4.74)))
  const kerbe_=s(.667,.99,riefen_).mul(.216)
  const narbe_=s(.549,.788,nas_.g.mul(.62).add(hauch_.g.mul(.47)).add(schramme_.b.mul(.194)))
  const glatt_=s(.05,.4,rauf_.y)
  const humus_=one(glatt_).mul(fussHolz_).mul(nas_.r.mul(.429).add(.324))
  const poren_=s(.748,.902,hauch_.r.mul(.57).add(schramme_.g.mul(.548)))
  const zeichen_=s(.58,.872,nas_.r.mul(.88).add(hauch_.b.mul(.359))).mul(fussHolz_)
  const opt_=fussHolz_.mul(.822).add(faser_.mul(.514)).add(gruenscheide_.mul(.273))
  const variation_=nas_.b.sub(.5).mul(.412).add(hauch_.r.sub(.5).mul(.451)).sub(kerbe_.mul(.234))
    .sub(poren_.mul(.38)).add(narbe_.mul(.083)).mul(opt_)
  const frisch_=tint.mul(variation_.add(1))
  const ganz_=mix(mix(frisch_,vec3(.269,.286,.19),zeichen_.mul(.577)),vec3(.154,.122,.069),humus_)
  const pigmentZ_=ganz_.mul(one(streif_.mul(.352))).mul(one(sommer_.mul(.48)))
    .mul(korn_.r.mul(.186).add(.906))
  const nebenhaut_=RK_&&!FO_?RK_.schicht({N,fuss:globalThis.FANG.fuss,rough,noisy,speckle:schramme_,tint:tint.mul(2.137),patina:gl_(patina,zA_?.w),feuchte:humidity,elevation:rauf_.y,distanz:d}):null
  // Young air roots do not yet show deep bark.
  // The warm pigment comes to the fore at the growing tip.
  const luft_=bandIndex.greaterThan(6.5).and(bandIndex.lessThan(7.5)).select(float(1),float(0))
  const haut_=luft_.mul(float(.986).sub(s(.829,.997,u_.y).mul(.384)))
  const holzTeil_=fussHolz_.mul(.99).add(faser_.mul(.813)).add(gruenscheide_.mul(.314)).add(haut_)
  const hue_=nebenhaut_?mix(pigmentZ_,nebenhaut_.ton.mul(nebenhaut_.ao),holzTeil_):pigmentZ_
  const senke_=tangent.mul(riefen_.mul(.156).add(hauch_.b.sub(.5).mul(.618))).add(bitangent.mul(schramme_.b.sub(.5).mul(.657)))
  const nadel_=normalize(N.add(tangent.mul(sin(hautwinkel_).mul(schale_).mul(.319)).add(senke_.mul(opt_)).div(normScale.max(.0001))))
  const wachsglanz_=float(.763).sub(schale_.mul(.28)).add(streif_.mul(.174)).add(korn_.g.mul(.067))
    .sub(gruenscheide_.mul(.164)).add(fussHolz_.mul(.099)).sub(humus_.mul(.217))
  const nebenN_=nebenhaut_?normalize(mix(nadel_,nebenhaut_.normal,holzTeil_)):nadel_
  const nebenR_=nebenhaut_?mix(wachsglanz_,nebenhaut_.rau,holzTeil_):wachsglanz_
  const zier_=lit(hue_,nebenN_,nebenR_,float(.98).sub(streif_.mul(.137)),0,.038,woodSky)
  m.bark=surface('Äste',zusatz_.select(zier_,withInk(hardwood,innerFlame,tendrils)))
  // For files without additional channel neither the new relief nor the
  // Compile material selection in the original Lianenshader.
  if(MO_&&!FO_&&!RK_)m.ursprungAst=surface('Äste',withInk(hardwood,innerFlame,tendrils))`,
  'trunkFar.add(lin(faint).mul(.022).mul(localInk)).add(sourceWood)', 'zusatz_.select(lin(hue_).mul(shadeFar),trunkFar.add(lin(faint).mul(.022).mul(localInk)).add(sourceWood))',
  '  const raised=lit(grainTone',`  const rindenschicht_=RK_&&FO_?RK_.schicht({N,fuss:FO_.fuss,achse:u_.y,rough,noisy,speckle,tint,patina,feuchte:humidity,elevation,distanz:d}):null
  if(rindenschicht_){grainTone=rindenschicht_.ton;grainN=grainDiffuse=rindenschicht_.normal;grainRough=rindenschicht_.rau;grainAO=rindenschicht_.ao}
  const raised=lit(grainTone`,
  '  fract,','  fract,\n  acos,',"second(m.bole,surface('Wald',outerWood),10.7,17.2)",FERN,
  'const N = normalWorldGeometry.mul(faceDirection)',FORMN,
  'const landShade=matte(sampled,N)','const landShade=matte(globalThis.FANG?mix(sampled,float(1),globalThis.FANG.schattenAus):sampled,N)',
  'const lattice=fract(fract(dot(screenCoordinate.xy,vec2(.06711056,.00583715))).mul(52.9824589))',`const lattice0_=fract(fract(dot(screenCoordinate.xy,vec2(.06711056,.00583715))).mul(52.9824589))
  const posMaske_=screenCoordinate.xy.floor(),raster_=fract(dot(posMaske_,vec2(.734912,.5513)).add(fract(dot(posMaske_.mul(.2).floor(),vec2(.319401,.421791))).mul(73.424)))
  const lattice=globalThis.FANG?mix(lattice0_,raster_,globalThis.FANG.stetig):lattice0_`,
  'const fringe=s(-21,-7.2,skyGap).mul(one(keeper))','const frAlt_=s(-21,-7.2,skyGap).mul(one(keeper)),frBaum_=globalThis.FANG;const fringe=MO_&&frBaum_?mix(frAlt_,s(-28,-9.6,frBaum_.kuppel.abstand.sub(U.forestRange).div(frBaum_.weite)),max(frBaum_.stetig,frBaum_.kuppel.dosierung)):frAlt_',
  'const coverEdge=mix(lattice,shape,s(.015,.33,U.woods))','const edge0_=mix(lattice,shape,s(.015,.33,U.woods)),coverEdge=MO_&&frBaum_?mix(edge0_,lattice,frBaum_.stetig):edge0_',
  "const tint = attribute('tint', 'vec3')","const tint = FO_?gl_(attribute('tint','vec3'),zC_?.xyz).mul(mix(float(1),pow(form_.a,1.1).mul(.62).add(.5),fp_)):gl_(attribute('tint','vec3'),zC_?.xyz)",
  "const patina = attribute('patina', 'float')","const patina = FO_?gl_(attribute('patina','float'),zA_?.w).add(N.y.mul(.28).mul(float(1).sub(s(3.5,7.5,P.y.sub(FO_.fuss.y)).mul(.4))).mul(fp_)):gl_(attribute('patina','float'),zA_?.w)",
  'const dirtCoat=texture(mud,P.xz.mul(.421).add(P.y.mul(vec2(.309,.444)))).rgb.mul(vec3(.81,.727,.59))','const dirtCoat=FO_?vec3(.2,.16,.11).mul(gritFuzz.g.mul(.7).add(.62)):texture(mud,P.xz.mul(.421).add(P.y.mul(vec2(.309,.444)))).rgb.mul(vec3(.81,.727,.59))','const q = uv()','const u_=gl_(uv(),zD_);const q = !FO_?u_:mix(u_,abs(N.x).greaterThan(abs(N.z)).select(P.zy,P.xy).mul(vec2(.444,.472)),fp_)',
  'N.add(basis.mul(1.78).mul(nearBark))','N.add(basis.mul(1.78).mul(nearBark).mul(float(1).sub(fp_)))',
  'mix(facing,wrinkles,nearBark.mul(.676))','mix(facing,wrinkles,nearBark.mul(mix(float(.676),float(.97),fp_)))',
  "const scales=texture(cork,","const sw_=vec2(turn.mul(.037).add(rough.b.mul(.021)).add(noisy.mul(.009)),rough.g.mul(.029)),sn_=texture(cork,P.xy.mul(vec2(.444,.27)).add(sw_)).sub(.5),so_=texture(cork,P.zy.mul(vec2(.444,.27)).add(sw_)).sub(.5),wn_=pow(abs(N.z),4),wo_=pow(abs(N.x),4),wb_=pow(abs(N.y),4),ws_=wn_.add(wo_).add(wb_),sr_=sn_.mul(wn_.add(wb_.mul(.5))).add(so_.mul(wo_.add(wb_.mul(.5)))).div(ws_)\n  const scalesU=texture(cork,",
  "const exposed=one(palm)","const scales=mix(scalesU,sr_,fp_)\n  const exposed=one(palm)",
  "const growth = attribute('flex', 'float')","const growth = gl_(attribute('flex','float'),zB_?.w)",
  "const rollWood=attribute('flex','float')","const rollWood=growth","const elevation=attribute('rise','float')","const elevation=gl_(attribute('rise','float'),zC_?.w)",
  "  const flex = attribute('flex', 'float')","  const ruck_=()=>{if(MO_){L.assign(L.add(zA_.xyz.mul(MO_)));normalLocal.assign(normalize(mix(normalLocal,zB_.xyz,MO_)))}}\n  const flex = MO_?mix(attribute('flex','float'),zB_.w,MO_):attribute('flex', 'float')",
  'const healthy=dye.mul(leafTip.mul(1.38).add(.39))',`const oberseite_=dye.mul(leafTip.mul(1.38).add(.39))
  const rueck_=faceDirection.lessThan(0).select(float(1),float(0)).mul(bladeAge)
  const healthy=MO_&&globalThis.FANG?oberseite_.mul(mix(vec3(1),globalThis.FANG.ruecken,rueck_)):oberseite_`,
  "const twigInk=needle.rgb.mul(one(needle.a).mul(twigMask).mul(.69).add(1))","const twigInk=MO_?needle.rgb.div(needle.a.max(.42)).min(1):needle.rgb.mul(one(needle.a).mul(twigMask).mul(.69).add(1))",
  "windField(0,positionGeometry.add(","windField(0,(MO_?positionGeometry.add(zA_.xyz.mul(MO_)):positionGeometry).add(",
  "m.spray.positionNode=Fn(()=>{","if(MO_&&globalThis.FANG)m.spray.userData.sonnenUV=mix(uv(),zD_,MO_.mul(globalThis.FANG.stetig));m.spray.positionNode=Fn(()=>{ruck_();",
  "const second=(full,cheap,inner=5.1,outer=9.7)=>{","if(MO_){m.bole.positionNode=Fn(()=>{ruck_();return L.add(0)})();m.bark.positionNode=Fn(()=>{ruck_();return L.add(0)})();if(m.ursprungAst)m.ursprungAst.positionNode=m.bark.positionNode;const alt_=m.lamina.positionNode;m.lamina.positionNode=Fn(()=>{ruck_();return alt_})()}\n  const second=(full,cheap,inner=5.1,outer=9.7)=>{",
  "const coarse=normalize(mix(mix(facing","const flute_=vec3(sn_.r.mul(wn_),sn_.g.mul(wn_).add(so_.g.mul(wo_)).mul(.57),so_.r.mul(wo_)).div(ws_)\n  const coarse=normalize(mix(mix(facing",
  "add(flute.mul(grainDepth.mul(2.49)))","add(mix(flute,flute_,fp_).mul(grainDepth.mul(2.49)))");
e(/src[\\/]spray\.js$/,'export function leafPrints(){','let LP_;export function leafPrints(){if(LP_)return LP_','featherPrints(p,cell)','featherPrints(p,cell);globalThis.LAUBBILD?.(p,cell)','map.anisotropy=4\n  return map','map.anisotropy=4;globalThis.LAUBTEX=map;globalThis.LAUBNEU=()=>{globalThis.LAUBBILD?.(p,cell);map.needsUpdate=true}\n  return LP_=map');e(/src[\\/]sundial\.js$/,"const reset=!active.enabled.value","const reset=globalThis.FANG?.stetig.value===1||!active.enabled.value",
 "const wood=caster(), mats=new Map(), large=new Map()","const wood=caster(), mats=new Map(), large=new Map();let knospen,ursprung",
 "function caster(tex, source, threshold=.49)","function caster(tex, source, threshold=.49, alt=false)",
 "shade.opacityNode=texture(tex,uv()).a","shade.opacityNode=texture(tex,alt?uv():source?.userData.sonnenUV??uv()).a",
 "for(const key of allowed)if(m[key])","knospen=bough;ursprung=caster(shoot,m.spray,.419,true);for(const key of allowed)if(m[key])",
 "m.castJugs?.(renderer,camera,lite)","const a=globalThis.FANG?.stetig.value?knospen:ursprung;mats.set(m.spray,a);large.set(m.spray,a);m.castJugs?.(renderer,camera,lite)",
 "for(const key of ['sling','linen'])","for(const key of ['sling','linen',...(globalThis.GLEITEND??[])])");e(/src[\\/]resonance\.js$/,'field.unpackAlignment=1','field.unpackAlignment=1;field.needsUpdate=true');e(/src[\\/]skyline\.js$/,'const atlas=new T.CanvasTexture(img)','globalThis.FERNBILD?.(p,cell);const atlas=new T.CanvasTexture(img)')}};
