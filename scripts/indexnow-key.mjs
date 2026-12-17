import {writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

// Only write to the generated Pages artifact. Never modify a source file.
export async function publishKey(output,env=process.env){
  if(env.GITHUB_REF!=='refs/heads/main'||!['verify','notify'].includes(env.C3_INDEXNOW_MODE))return false;
  const key=env.INDEXNOW_KEY;
  if(!/^[a-zA-Z0-9-]{8,128}$/.test(key||''))throw Error('Chiave IndexNow mancante o non valida');
  try{
    await writeFile(join(output,key+'.txt'),key,{encoding:'utf8',flag:'wx'});
  }catch{
    throw Error('File IndexNow non creato. Verificare cartella o conflitti con file esistenti.');
  }
  return true;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await publishKey('_site');
