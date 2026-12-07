// Package-local loading without fetch, XHR or module syntax: images through <img>, data through a classic <script src>.
// Every file named here ships inside the package, so nothing ever touches the network.
export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('图片加载失败：' + src));
    img.src = src;
  });
}
export function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src; s.async = true;
    s.onload = () => { s.onload = s.onerror = null; resolve(); };
    s.onerror = () => { s.onload = s.onerror = null; reject(new Error('脚本加载失败：' + src)); };
    document.head.appendChild(s);
  });
}
export function decodeBase64(text) {
  const bin = atob(text), n = bin.length, out = new Uint8Array(n);
  for (let i = 0; i < n; i++) out[i] = bin.charCodeAt(i);
  return out;
}
export function decodeInt16(text) { return new Int16Array(decodeBase64(text).buffer); }
export function decodeUint16(text) { return new Uint16Array(decodeBase64(text).buffer); }