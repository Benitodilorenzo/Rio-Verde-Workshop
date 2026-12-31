// Shared by the game and the editor. Percentages match the lab controls.
export const shower=Object.freeze({sun:82,rain:85,wet:100,gold:100,glints:65,soft:100,halo:100})
export const shutterDefault=.60

// Keep the full night rain cycle, the dry intervals and the sheltered areas.
// A sunny shower saturates the leaves even at the lower precipitation rate.
export const showerRate=day=>1-(1-shower.rain/100)*day
export const sunlight=rain=>1-(1-shower.sun/100)*Math.min(1,rain*100/shower.rain)
