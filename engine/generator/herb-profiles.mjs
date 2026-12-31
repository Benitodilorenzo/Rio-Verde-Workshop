// The width and the edge curve refer to the
// Spreite, not the diameter of the whole rosette.
const {sin,PI,pow,max,min}=Math
const formen={
 glanz:{name:'Glossy ellipse',b:.386,a:.673,adern:10,relief:.094,welle:.018},
 ohr:{name:'Asymmetric heart',b:.869,a:.522,herz:.228,schief:.103,finger:7,adern:6,welle:.054},
 doppelreihe:{name:'Bipinnate leaf',b:.613,fiedernZahl:6,doppelt:true},
 schildherz:{name:'Shield with basal lobes',b:.836,a:.579,herz:.342,finger:9,adern:8,relief:.14,welle:.093},
 efeu:{name:'Heart with drip tip',b:.743,a:.584,herz:.247,adern:6,finger:5,welle:.033},
 pfeilspitze:{name:'Arrow with side lobes',b:.731,a:.619,herz:.398,pfeil:true,finger:5,adern:6,relief:.128},
 spalt:{name:'Deeply divided lobes',b:.856,a:.451,herz:.239,loch:.23,schnitt:7,adern:10,welle:.09,relief:.129},
 paddel:{name:'Split paddle',b:.356,a:.414,parallel:72,adern:56,riss:9,welle:.062,relief:.094},
 lanze:{name:'Long pointed lance',b:.32,a:.734,adern:14,welle:.063,relief:.158},
 kahn:{name:'Two ranks of paddles',b:.293,a:.506,parallel:45,adern:27,riss:3,welle:.046,relief:.092},
 schwert:{name:'Narrow toothed leaflet',b:.212,fiedernZahl:32,zahn:true},
 zunge:{name:'Tongue with spore margins',b:.168,a:.458,adern:36,welle:.071,sporen:true},
 ufer:{name:'Broad leathery leaflet',b:.294,fiedernZahl:14,rost:true},
 nestblatt:{name:'Wavy margin',b:.34,a:.564,adern:14,relief:.119,welle:.104},
 band:{name:'Curved ribbon',b:.135,a:.272,parallel:22,adern:12,welle:.016,relief:.109},
 dickblatt:{name:'Fleshy leaf',b:.286,a:.494,adern:9,parallel:21,welle:.023},
 paarfieder:{name:'Wide leaflet pairs',b:.561,fiedernZahl:4},
 loch:{name:'Long openings',b:.578,a:.543,herz:.081,loch:.58,adern:9,relief:.126,welle:.049},
 netzblatt:{name:'Narrow bridges',b:.517,a:.565,herz:.076,loch:.904,adern:7,relief:.078,welle:.042},
 nadel:{name:'Dense cushion',b:.244,polster:true,a:.47,adern:9},
 thallus:{name:'Branching filaments',b:.219,filz:true,fiedernZahl:16},
 gras:{name:'Grass blade',b:.033,a:.245,parallel:9,adern:3},
 wasserband:{name:'Twisted ribbon',b:.044,a:.15,parallel:13,adern:5,welle:.03},
 teller:{name:'Floating pad with rim',b:1,rund:true,rand:.084,adern:28},
 rundschild:{name:'Round shield',b:1,rund:true,rand:0,adern:21},
 fadenblatt:{name:'Thin gray ribbons',geteilteSpitzen:true,b:.046,a:.655,adern:4,parallel:7},
 falte:{name:'Folded strap',b:.166,a:.502,adern:12,parallel:29,relief:.161}
}
export const SPREITEN=Object.fromEntries(Object.entries(formen).map(([k,f])=>[k,{kraut:true,streulicht:.076,durchlass:.355,streu:.321,farbgang:[1.018,1.076,.155,.06],unterseite:[1.052,1.038,1.079],...f}]))
export const TRIEBE={rosette:'Rosette',stiel:'Long-stalked leaves',stock:'Branched base',kletter:'Climbing shoot',scheide:'Pseudostem',polster:'Cushion',hang:'Hanging growth',horst:'Leaf tuft',teich:'Floating leaves',kelch:'Emergent leaves',ranke:'Woody vine'}
export const BLUETEN={keine:'No flowers',lippen:'Two bracts',aehre:'Narrow spike',pinsel:'Filaments',kolben:'Spadix with spathe',kerze:'Upright bracts',sichel:'Narrow bracts',kette:'Hanging bracts',knospe:'Drooping bud',stern:'Star of bracts',trichter:'Pleated lip',schuh:'Pouch-shaped lip',huelse:'Jointed pod',rispe:'Forked spike',rose:'Petal rosette',stempel:'Conical receptacle',kelch:'Small star'}
export const grundbreite=(f,t)=>{
 if(f.fiedernZahl||f.polster)return 1
 if(t===0||t===1)return 0
 const w=pow(max(0,sin(PI*t)),f.a??.6)
 if(f.pfeil)return (1-t)**.727*(.876+.355*Math.exp(-((t-.206)**2)/.013)+.123*Math.sin(5.04*t))*Math.min(1,(t/.159)**.627)
 const breite=f.herz?1.252-.711*t:1
 return w*breite
}
