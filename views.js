export const views=[
 [.052,.165,1.51,.033,-.474],
 [.243,13.02,1.58,-.046,.032],
 [-.01,27.58,.978,.186,.03],
 [1.74,51.06,1.4,1.595,.045],
 [16.15,51.71,3.45,2.048,.116]
]
export function place(cam,[x,z,y,yaw,pitch]){cam.position.set(x,y,-z);cam.rotation.set(pitch,-yaw,0,'YXZ')}
