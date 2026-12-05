import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
await build({absWorkingDir:root,stdin:{contents:`import {startScene} from './scene.js';
window.__sceneBoot.stage('assets');
startScene().then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>window.__sceneBoot.ready()))).catch(window.__sceneBoot.fail);`,resolveDir:root,sourcefile:'entry.js'},bundle:true,format:'iife',target:['es2018','safari15'],minify:true,outfile:root+'app.js',alias:{papercraft:root,three:root+'vendor/three.module.js'},legalComments:'none'});
