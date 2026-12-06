import sharp from 'sharp';
import {readFile,writeFile} from 'node:fs/promises';
const source=await readFile(new URL('../src/app/icon.svg',import.meta.url));
const png=async size=>sharp(source,{density:192}).resize(size,size,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}}).png().toBuffer();
const sizes=[16,32,48,96];
const images=await Promise.all(sizes.map(png));
const header=Buffer.alloc(6+16*sizes.length);
header.writeUInt16LE(1,2);header.writeUInt16LE(sizes.length,4);
let offset=header.length;
for(let i=0;i<sizes.length;i++){const p=6+i*16;header[p]=sizes[i];header[p+1]=sizes[i];header.writeUInt16LE(1,p+4);header.writeUInt16LE(32,p+6);header.writeUInt32LE(images[i].length,p+8);header.writeUInt32LE(offset,p+12);offset+=images[i].length;}
await writeFile(new URL('../src/app/favicon.ico',import.meta.url),Buffer.concat([header,...images]));
await writeFile(new URL('../src/app/icon1.png',import.meta.url),images[3]);
await writeFile(new URL('../src/app/apple-icon.png',import.meta.url),await png(180));
