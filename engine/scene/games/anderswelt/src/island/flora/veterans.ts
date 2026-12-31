import type {Habit} from '@forest/engine/growth/rootProfile.ts'

// The six further crowns have at least 3.5 m of clear stem surroundings and
// over four metres to the path. Do not spend the original branch random stream.
function form(breadth:number,crown:number,fork:number,hand:number,striation:number,rise:number): Habit {
  return {breadth,crown,fork,hand,striation,rise}
}
export const rootForms = new Map<number,Habit>([
  [22780678, form(.29,2.13,.97,2.34,1,.16)], // long, coiling western arm
  [883,      form(.16,2.37,.54,3.54,.87,.10)],
  [487,      form(.24,2.2,.69,.78,.9,.13)],
  [91704,    form(.19,1.84,.85,1.68,.78,.11)],
  [4355843,  form(.26,2.53,.81,.56,.64,.19)],
  [16351489, form(.35,2.02,.52,3.23,.90,.23)],
  [23423138, form(.32,1.88,.97,1.26,.81,.10)],
  [38644851, form(.16,2.13,.61,4.49,1.12,.18)],
  [43022757, form(.34,2.50,.93,2.54,1.07,.21)],
  [43642272, form(.21,1.97,.78,1.41,.63,.24)],
])

// At the crossing, a shallow drain regularly washes out the tall seedlings.
// Shared by nursery workers, full geometry and distant impostors. A change of
// camera or detail may not expose oversize fronds in the hollow again.
export function poolBank(x:number,z:number,reach=0) {
  if(x<158||x>167||z<294||z>303)return false
  const dx=x-162.39,dz=z-298.18
  return Math.hypot(.48449*dx+.8748*dz,.8748*dx-.48449*dz)<1.05+reach
}
