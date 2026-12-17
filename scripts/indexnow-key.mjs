import {readFile,readdir} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {notify} from './indexnow.mjs';

// The public verification file is already copied by build-seo. Never write another.
export async function readKey(dir){
  const files=(await readdir(dir,{withFileTypes:true}))
    .filter(f=>f.isFile()&&/^[a-f0-9]{32}\.txt$/.test(f.name));
  if(files.length!==1)throw Error('È richiesto un unico file pubblico di verifica IndexNow');
  const name=files[0].name;
  const key=await readFile(join(dir,name),'utf8');
  if(key!==name.slice(0,-4))throw Error('Il contenuto del file IndexNow non coincide con il nome');
  return key;
}

export async function run(action,dir,env=process.env,request=fetch){
  if(env.GITHUB_REF!=='refs/heads/main'||!['verify','notify'].includes(env.C3_INDEXNOW_MODE))return 0;
  if(action==='verify'){await readKey(dir);return 0}
  if(action!=='notify'||env.C3_INDEXNOW_MODE!=='notify'||env.INDEXNOW_ENABLED!=='true')return 0;
  return notify({...env,INDEXNOW_KEY:await readKey(dir)},request);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const action=process.argv[2];
  await run(action,action==='verify'?'_site':'.');
}
