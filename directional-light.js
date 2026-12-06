import * as THREE from 'three';

// Colored illumination only: the supplied botanical and hero textures stay intact.
export function directionalLighting(scene) {
  const palettes = [
    ['#B8D8FF', '#D5C9F2', '#8392B2'],
    ['#C5E9D7', '#FFE0AC', '#889B82'],
    ['#FFE1B3', '#F1BFBA', '#AC8E77'],
    ['#E9C6E4', '#BEDDEB', '#9C879E'],
  ].map(p => p.map(c => new THREE.Color(c)));
  const wash = [new THREE.PointLight(0xffffff, 12, 38, 1), new THREE.PointLight(0xffffff, 9, 34, 1)];
  wash.forEach(l => scene.add(l));
  const current = palettes[0].map(c => c.clone());
  const desired = current.map(c => c.clone());
  let lastTime = -1, heading = 0;
  const state = {};
  function update(time, dt, yaw, cameraAngle, position) {
    // Unwrapped angular interpolation avoids a jump across -PI / +PI.
    const reset = time < lastTime || lastTime < 0;
    const ease = reset ? 1 : 1 - Math.exp(-Math.max(0, dt) * 1.6);
    heading += Math.atan2(Math.sin(yaw-heading), Math.cos(yaw-heading)) * ease;
    const phase = ((heading + cameraAngle * .65) / (Math.PI / 2) % 4 + 4) % 4;
    const sector = Math.floor(phase), f = phase-sector, blend = f*f*(3-2*f);
    desired.forEach((c,i) => c.copy(palettes[sector][i]).lerp(palettes[(sector+1)%4][i],blend));
    current.forEach((c,i) => c.lerp(desired[i],ease));
    const axis = heading * .55 + cameraAngle * .25;
    wash[0].position.set(position.x+Math.cos(axis)*9, 6, position.z+Math.sin(axis)*9);
    wash[1].position.set(position.x-Math.cos(axis)*11, 5, position.z-Math.sin(axis)*11);
    wash[0].color.copy(current[0]); wash[1].color.copy(current[1]);
    Object.assign(state,{heading,phase,key:'#'+current[0].getHexString(),fill:'#'+current[1].getHexString()});
    lastTime=time;
    return {
      key:state.key, ki:2.05, fill:state.fill, fi:1.1,
      sky:state.fill, skyG:'#'+current[2].getHexString(), si:.9,
      leak:state.fill, wrap:.3,
      dir:[.52*Math.cos(axis)-.15,.85,.52*Math.sin(axis)+.4],
      post:{exposure:1.04,tint:[1,1,1],saturation:1.05,hazeAmount:0,shadowTint:'#'+current[2].getHexString()}
    };
  }
  return {update,state};
}
