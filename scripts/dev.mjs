import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
// Accept the preview daemon's Vite-style host flags while retaining actual Next.js.
const input=process.argv.slice(2),args=['dev'];
let hostname='0.0.0.0';
for(let i=0;i<input.length;i++){
  if(input[i]==='--host'||input[i]==='--hostname'){hostname=input[++i];continue;}
  if(input[i]==='--strictPort')continue;
  args.push(input[i]);
}
args.push('--hostname',hostname);
const child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),...args],{stdio:'inherit'});
process.on('SIGTERM',()=>child.kill('SIGTERM'));
process.on('SIGINT',()=>child.kill('SIGINT'));
child.on('exit',code=>process.exit(code??1));
