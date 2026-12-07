// Only the three.js symbols this world uses. esbuild cannot drop the rest of the library from a namespace import,
// so the entry is explicit: the bundle shrinks by ~160 kB against `import * as THREE from 'three'`.
export {
  WebGLRenderer, Scene, PerspectiveCamera, OrthographicCamera, Group, Object3D, Mesh, InstancedMesh, Points, Sprite,
  Vector2, Vector3, Vector4, Quaternion, Euler, Matrix3, Matrix4, Box3, Plane, Raycaster, Color, MathUtils,
  Shape, Path, BufferGeometry, BufferAttribute, Float32BufferAttribute, InstancedBufferAttribute,
  PlaneGeometry, RingGeometry, ExtrudeGeometry, ShapeGeometry, BoxGeometry,
  MeshBasicMaterial, MeshLambertMaterial, MeshDepthMaterial, MeshDistanceMaterial, ShaderMaterial, PointsMaterial, SpriteMaterial,
  CanvasTexture, Texture, DepthTexture, WebGLRenderTarget,
  DirectionalLight, HemisphereLight, PointLight, ShaderChunk,
  SRGBColorSpace, LinearSRGBColorSpace, FrontSide, BackSide, DoubleSide, RepeatWrapping,
  BasicShadowMap, RGBADepthPacking, NoToneMapping, HalfFloatType, UnsignedByteType, DynamicDrawUsage,
} from './three.module.js';