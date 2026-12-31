// Distances in metres, g measured from a buttress crest to the next hollow.
// The rocking crown flattens into a pair of rolling lobes. Never extrude a
// separate shell for the second lobe. Both lips share the same stem rings.
const { max, min, sin, cos, exp } = Math
const s = (a:number,b:number,x:number) => {
  const t = max(0,min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
export type Habit = {
  breadth:number, crown:number, fork:number, hand:number, striation:number, rise:number
}
export function rootSection(h:Habit,j:number,u:number,g:number,side:number,phase:number) {
  const arm = j*1.785 + h.hand
  const alternate = .5+.5*cos(arm)
  const buttress = .25+.75*alternate
  const flare = s(.015,.32,u)*(1-s(.84,1,u))
  const rot = phase+.51*sin(u*6.9+arm)
  const power = h.crown + .62*alternate + .28*sin(u*6.5+rot)
  const arc = 1 - (g/(.79+.018*sin(u*7.5+rot)))**power
  const fork = h.fork*s(.27,.79,alternate)*s(.25,.57,u)*(1-s(.84,1.05,u))
  const separation = .06 + .235*s(.3,.93,u)
  const cleft = g*side - .058*sin(u*9+phase)
  const split = exp(-((cleft/(.056+.48*separation))**2))
  const lip = exp(-(((Math.abs(cleft)-separation)/(.131+.138*separation))**2))
  const cap = max(0,arc) * (1-fork*.45*split+fork*.107*lip)
  const scale = 1 + h.rise*flare*sin(arm) - .08*flare*(1-alternate)
  const spread = 1 + (h.breadth*buttress + .31*fork) * flare * (1-s(.63,.91,g))
  return {cap:cap*scale, spread, cleft:fork*split}
}

// Stripes and shallow V cuts are carried by the growth coordinates. Unlike a
// world-space texture they continue over the hinge on the underside of a rib.
export function furrow(h:Habit,azimuth:number,v:number) {
  const p = azimuth*2*Math.PI
  const tide = sin(v*1.31+2*p+h.hand)*.74+cos(p*5-.6*v)*.62
  const ridge = cos(p*6+tide*1.7+.33*v)
  const mark = sin(p*3-.96*v+tide)+sin(p*7+.62*v)*.47
  const valley = s(.63,.035,Math.abs(mark))*s(-.45,.71,sin(v*2+p*2+h.hand))
  const cut = s(.45,.084,Math.abs(sin(p*10+v*1.36+tide)))*s(-.75,.41,ridge)
  const shadow = min(1, .77*valley + .52*cut)
  return {
    height:h.striation*(.015*ridge - .029*valley - .012*cut),
    shade:1+.104*ridge-.38*shadow,
    wet:shadow
  }
}

// Compact one side and scour the other. The channel cannot displace
// more than the thickness of the deposited soil, even where ribs meet.
export function transportedSilt(depth:number){
  const limit=depth<0?.075:.149
  return limit * Math.tanh(depth / limit)
}
