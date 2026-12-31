// Aufruf: node base.mjs <Art> <Startzahl> <Ausgabe>
import {arten} from './shapes.mjs'
import {writeFileSync} from 'fs'
const[,,art,seed,aus]=process.argv,F=arten[art](+seed,JSON.parse(process.env.OPT??'{}'));writeFileSync(aus,F.text());console.log(art,seed,'Stränge',F.S.length,'Knollen',F.K.length,'Löcher',F.L.length)
