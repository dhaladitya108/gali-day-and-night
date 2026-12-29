import {ends} from './ends.js'
import {build as detail} from './detail.js'
import {builder} from './geometry.js'
import {build as street} from './street.js'
import {build as architecture} from './architecture.js'
import {build as vehicles} from './vehicles.js'
import {build as props} from './props.js'
export function city(bake=false){
 let g=builder(bake)
 for(let build of [street,architecture,vehicles,props,detail,ends])build(g)
 return g
}
