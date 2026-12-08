import {mkdir,copyFile,cp} from 'node:fs/promises';
await mkdir('vendor/pdfjs',{recursive:true});
await cp('node_modules/pdfjs-dist/legacy/build','vendor/pdfjs',{recursive:true});
await copyFile('node_modules/pdf-lib/dist/pdf-lib.min.js','vendor/pdf-lib.min.js');
await copyFile('node_modules/@zxing/library/umd/index.min.js','vendor/zxing.min.js');
for(const [pkg,name] of [['pdfjs-dist','pdfjs'],['pdf-lib','pdf-lib'],['@zxing/library','zxing']]){for(const f of ['LICENSE','LICENSE.md','LICENSE.txt'])try{await copyFile(`node_modules/${pkg}/${f}`,`vendor/${name}-${f}`);break;}catch{}}
console.log('Vendor lokal siap. Jalankan npm start.');
