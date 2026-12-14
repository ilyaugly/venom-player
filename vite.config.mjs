import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createRequire } from 'node:module';
// Load the CommonJS inventory helper through Node, not Vite's ESM config bundler.
const mediaBundle = createRequire(import.meta.url)('./tools/media-bundle.cjs');
const featureBundle = createRequire(import.meta.url)('./tools/feature-bundle.cjs');
const root = path.dirname(fileURLToPath(import.meta.url));
export default ({mode}) => ({
  root: path.join(root,'.build/vite-input'), base:'./',
  plugins:[mediaBundle.plugin(root,'shaka'),featureBundle.plugin(root)],
  publicDir: path.join(root,'.build/vite-public'),
  preview:{host:'127.0.0.1',port:4173,strictPort:true},
  build:{outDir:path.join(root,'dist-vite'),emptyOutDir:true,target:'esnext',minify:false,sourcemap:true,
    lib:{entry:path.join(root,'.build/vite-input/shaka-entry.mjs'),formats:['es'],fileName:()=> 'entry.mjs'},
    rollupOptions:{treeshake:false,output:{chunkFileNames:'chunks/[name]-[hash].mjs',inlineDynamicImports:false}}}
});
