// The footprint is available to the standing, climbing and jump motors.
class Occupant{
 constructor(x,z){this.set(x,z,.44)}
 set(x,z,r){this.x=x;this.z=z;this.radius=r+.295}
 contains(x,z){return (x-this.x)**2+(z-this.z)**2<this.radius**2}
}
export const bodies=Array.from({length:8},()=>new Occupant(-100,-100))
let props=null
export function movingProps(test){props=test}
export function blocks(x,z){
 if(props?.(x,z))return true
 for(const body of bodies)if(Math.abs(body.x-x)<1&&body.contains(x,z))return true
 return false
}
