import {mkdir,copyFile} from 'node:fs/promises';
await mkdir('dist',{recursive:true});
for(const file of ['index.html','style.css','instrument.js']) await copyFile(file,`dist/${file}`);
console.log('Production static build: dist/ (no dependencies, relative assets)');
