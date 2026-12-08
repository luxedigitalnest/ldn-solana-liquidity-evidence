export const SOURCE = 'https://pro-api.coingecko.com/api/v3/onchain/networks/solana/pools';
export const PUBLIC_SOURCE = 'https://api.geckoterminal.com/api/v2/networks/solana/pools';
const number = x => (typeof x === 'number' || (typeof x === 'string' && x.trim() !== '')) && Number.isFinite(Number(x)) ? Number(x) : null;
const nonnegative = x => {const n=number(x); return n!==null&&n>=0?n:null;};
export function normalize(payload, fetchedAt) {
  if (!Array.isArray(payload?.data)) throw new Error('Invalid upstream data');
  const dex = new Map((Array.isArray(payload.included)?payload.included:[]).filter(x=>x.type==='dex').map(x=>[x.id,x.attributes?.name]));
  const rows = new Map();
  for(const entry of payload.data){
    const a=entry?.attributes; if(entry?.type!=='pool'||!a||typeof a.address!=='string'||!/^([1-9A-HJ-NP-Za-km-z]{32,44})$/.test(a.address)) continue;
    const reserve=nonnegative(a.reserve_in_usd),volume=nonnegative(a.volume_usd?.h24);
    const created=Date.parse(a.pool_created_at), age=Number.isFinite(created)&&created<=Date.parse(fetchedAt)?(Date.parse(fetchedAt)-created)/86400000:null;
    const d=entry.relationships?.dex?.data?.id;
    const buys=nonnegative(a.transactions?.h24?.buys), sells=nonnegative(a.transactions?.h24?.sells);
    rows.set(a.address,{address:a.address,name:typeof a.name==='string'?a.name.slice(0,200):a.address,dex:dex.get(d)||d||null,reserveUsd:reserve,volume24hUsd:volume,turnover:reserve!==null&&reserve>0&&volume!==null?volume/reserve:null,ageDays:age,createdAt:age===null?null:new Date(created).toISOString(),change24h:number(a.price_change_percentage?.h24),transactions24h:buys!==null&&sells!==null?buys+sells:null});
  }
  return [...rows.values()];
}
export function makeService({fetcher=fetch, getKey=()=>process.env.COINGECKO_API_KEY, publicData=false, clock=()=>Date.now(), ttl=60_000, staleMax=900_000}={}){
  let cache=null,inflight=null,blockedUntil=0;
  async function load(){
    const key=getKey()?.trim();
    if(!key&&!publicData) return {status:503,body:{error:'API key not configured. No market data available.'}};
    if(cache&&clock()-Date.parse(cache.fetchedAt)<ttl) return {status:200,body:{...cache,stale:false}};
    if(inflight)return inflight;
    inflight=(async()=>{
      try{
        if(clock()<blockedUntil) throw Error('Upstream temporarily unavailable');
        const endpoint=key?SOURCE:PUBLIC_SOURCE; const headers=key?{'x-cg-pro-api-key':key,accept:'application/json'}:{accept:'application/json;version=20230203'};
        const result=await fetcher(endpoint+'?include=dex&page=1&sort=h24_volume_usd_desc',{headers,signal:AbortSignal.timeout(10000)});
        if(!result.ok)throw Error('Upstream HTTP '+result.status);
        const fetchedAt=new Date(clock()).toISOString();
        const rows=normalize(await result.json(),fetchedAt);
        if(!rows.length)throw Error('No valid pool records returned');
        cache={source:key?'CoinGecko Pro API / GeckoTerminal':'GeckoTerminal Public API (CoinGecko)',endpoint,network:'solana',sample:'First page of top pools sorted by 24h USD volume; not all Solana pools',fetchedAt,rows};
        return {status:200,body:{...cache,stale:false}};
      }catch{
        blockedUntil=clock()+ttl;
        if(cache&&clock()-Date.parse(cache.fetchedAt)<=staleMax)return {status:200,body:{...cache,stale:true,warning:'Refresh failed; showing last successful retrieval.'}};
        return {status:503,body:{error:'Live data unavailable. No fabricated or sample values are displayed.'}};
      }
    })();
    try{return await inflight;}finally{inflight=null;}
  }
  return {load};
}
