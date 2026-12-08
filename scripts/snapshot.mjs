import {writeFile,rename} from 'node:fs/promises';
import {makeService} from '../api/pools.mjs';
try{process.loadEnvFile('.env')}catch(e){if(e.code!=='ENOENT')throw e}
const result=await makeService({publicData:true}).load();
if(result.status!==200||result.body.stale){console.error('No fresh verified data; deployment stopped.');process.exit(1)}
const data={...result.body,mode:'published-snapshot',refreshIntervalHours:2};
const path=new URL('../public/snapshot.json',import.meta.url),tmp=new URL('../public/snapshot.json.tmp',import.meta.url);
await writeFile(tmp,JSON.stringify(data,null,2));await rename(tmp,path);
console.log(JSON.stringify({fetchedAt:data.fetchedAt,pools:data.rows.length,network:data.network}));
