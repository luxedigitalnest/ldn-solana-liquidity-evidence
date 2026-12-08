'use strict';
const $=id=>document.getElementById(id);let snapshot=null,visible=[];
const usd=x=>x===null?'—':new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',notation:'compact',maximumFractionDigits:2}).format(x);
const val=(x,unit='')=>x===null?'—':x.toLocaleString('en-US',{maximumFractionDigits:2})+unit;
function observations(r){const a=[];if(r.reserveUsd===null||r.volume24hUsd===null)a.push('Missing metrics');if(r.reserveUsd!==null&&r.reserveUsd<10000)a.push('Reserve < $10k');if(r.turnover!==null&&r.turnover>10)a.push('Turnover > 10×');if(r.ageDays!==null&&r.ageDays<1)a.push('Pool < 24h old');if(/[^\x20-\x7e]/u.test(r.name))a.push('Non-ASCII name — verify token identity');if(Number.isFinite(r.transactions24h)&&r.transactions24h<100&&Number.isFinite(r.volume24hUsd)&&r.volume24hUsd>=1000000)a.push('High reported volume / few transactions — verify source');return a.length?a.join(' · '):'No rule triggered';}
function render(){
 if(!snapshot)return;
 const q=$('query').value.toLowerCase(),min=Math.max(0,Number($('min').value)||0),sort=$('sort').value;
 visible=snapshot.rows.filter(r=>(r.name+' '+r.address+' '+(r.dex||'')).toLowerCase().includes(q)&&(min===0||r.reserveUsd!==null&&r.reserveUsd>=min)).sort((a,b)=>(b[sort]??-Infinity)-(a[sort]??-Infinity));
 $('count').textContent=visible.length;
 const sum=k=>{const values=visible.map(r=>r[k]).filter(x=>x!==null);return values.length?values.reduce((a,b)=>a+b,0):null;};
 $('reserve').textContent=usd(sum('reserveUsd'));$('volume').textContent=usd(sum('volume24hUsd'));
 $('coverage').textContent=snapshot.sample+'. Totals are for visible rows with known values. Reserve coverage '+visible.filter(x=>x.reserveUsd!==null).length+'/'+visible.length+'; volume coverage '+visible.filter(x=>x.volume24hUsd!==null).length+'/'+visible.length+'.';
 const ratios=visible.filter(x=>x.turnover!==null).sort((a,b)=>b.turnover-a.turnover),high=ratios.filter(x=>x.turnover>10).length;
 $('insight').textContent=ratios.length?high+'/'+ratios.length+' comparable pools exceed 10× daily volume / reserve. Investigate execution depth and token identity separately. '+(visible.length?'Names can be misleading; use pool addresses.':''):'No comparable turnover values in this view.';
 $('rows').replaceChildren();
 for(const r of visible){const tr=document.createElement('tr');const td=document.createElement('td');const a=document.createElement('a');a.textContent=r.name;a.href='https://www.geckoterminal.com/solana/pools/'+encodeURIComponent(r.address);a.target='_blank';a.rel='noopener noreferrer';const small=document.createElement('small');small.textContent=(r.dex||'DEX unknown')+' · '+r.address.slice(0,7)+'…'+r.address.slice(-5);small.title=r.address;td.append(a,small);tr.append(td);for(const v of [usd(r.reserveUsd),usd(r.volume24hUsd),val(r.turnover,'×'),val(r.ageDays,'d'),val(r.change24h,'%'),observations(r)]){const t=document.createElement('td');t.textContent=v;tr.append(t);}$('rows').append(tr);}
 if(!visible.length){const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=7;td.textContent='No matching records.';tr.append(td);$('rows').append(tr);}
 $('export').disabled=!visible.length;
}
async function refresh(){
 $('refresh').disabled=true;$('status').textContent='Retrieving CoinGecko pool data…';
 try{
 const local=['localhost','127.0.0.1'].includes(location.hostname),url=local?'/api/pools':'./snapshot.json';
 const res=await fetch(url,{cache:'no-store'}),data=await res.json();
 if(!res.ok||!Array.isArray(data.rows)||!Number.isFinite(Date.parse(data.fetchedAt)))throw Error(data.error||'Unavailable');
 snapshot=data;const expired=Date.now()-Date.parse(data.fetchedAt)>((data.refreshIntervalHours||0)*3600000+900000),stale=data.stale||expired;
 $('status').textContent=(stale?'STALE · ':'')+(local?'Live API retrieval: ':'Published snapshot: ')+new Date(data.fetchedAt).toISOString().replace('T',' ').replace('Z',' UTC')+' · '+data.source+(data.warning?' · '+data.warning:'');
 $('status').className=stale?'warn':'';render();
 }catch(e){snapshot=null;visible=[];$('status').textContent=e.message;$('status').className='warn';$('rows').replaceChildren();const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=7;td.textContent='No verified data available.';tr.append(td);$('rows').append(tr);for(const id of ['count','reserve','volume'])$(id).textContent='—';$('coverage').textContent='';$('insight').textContent='';$('export').disabled=true;}finally{$('refresh').disabled=false;}
}
for(const id of ['query','min','sort'])$(id).addEventListener('input',render);$('refresh').addEventListener('click',refresh);$('export').addEventListener('click',()=>{if(!snapshot)return;const blob=new Blob([JSON.stringify({...snapshot,exportedAt:new Date().toISOString(),filters:{query:$('query').value,minReserve:$('min').value,sort:$('sort').value},rows:visible},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='solana-liquidity-evidence.json';a.click();URL.revokeObjectURL(url);});refresh();
