import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {requireTenant,tenantDatabase,tenantFromRequest} from '../lib/server/tenant-data.js';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const strip=path=>read(path).replace(/^import .*;$/gm,'').replace('export default async function handler','async function handler');
const response=()=>({code:0,setHeader(){},status(code){this.code=code;return this},json(body){this.body=body;return this}});
function mockDatabase(initial){
 const root=structuredClone(initial);let id=0;
 const parts=p=>p.split('/').filter(Boolean);
 const read=(p)=>parts(p).reduce((obj,k)=>obj?.[k],root);
 const write=(p,value)=>{
  const keys=parts(p);
  const last=keys.pop();
  const dest=keys.reduce((obj,k)=>obj[k]??=(Object.create(null)),root);
  if(value===null)delete dest[last];
  else dest[last]=structuredClone(value);
 };
 const snap=value=>({val:()=>value,exists:()=>value!=null&&(typeof value!=="object"||Object.keys(value).length>0),numChildren:()=>Object.keys(value??{}).length,forEach:cb=>Object.entries(value??{}).forEach(([key,v])=>cb({...snap(v),key}))});
 const ref=(p='')=>{
  let field,equals,lower,upper,limit;
  return {
   key:parts(p).at(-1),child:k=>ref(p+'/'+k),push:()=>ref(p+'/id'+(++id)),orderByChild(k){field=k;return this;},equalTo(v){equals=v;return this;},startAt(v){lower=v;return this;},endAt(v){upper=v;return this;},limitToFirst(n){limit=n;return this;},
   async once(){const value=read(p);if(!field)return snap(value);return snap(Object.fromEntries(Object.entries(value??{}).filter(([,x])=>x&&(equals===undefined||x[field]===equals)&&(lower===undefined||x[field]>=lower)&&(upper===undefined||x[field]<=upper)).slice(0,limit)));},
   async set(v){write(p,v);},async update(values){for(const [k,v] of Object.entries(values))write(p+'/'+k,v);},
   async transaction(fn){const before=read(p);const next=fn(before);if(next===undefined)return {committed:false,snapshot:snap(before)};write(p,next);return {committed:true,snapshot:snap(next)};}
  };
 };
 return {root,db:{ref}};
}
const settings=()=>({timezone:'America/Cancun',domain:'https://example.invalid'});
const scopedAdmin=(req,res,tenant=tenantFromRequest(req))=>req.mockAdmin===tenant||(res.status(401).json({error:'No autorizado'}),false);
function makeRuntime(fake,notifications=[]){
 const admin={database:()=>fake.db};
 const deps={getFirebaseAdmin:()=>admin,requireAdmin:scopedAdmin,enviarNotificacao:async opts=>{notifications.push(opts);return {skipped:true,mock:true};},getRestaurantConfig:settings,tenantDatabase,tenantFromRequest,requireTenant};
 const run=path=>new Function(...Object.keys(deps),strip(path)+'\nreturn handler;')(...Object.values(deps));
 return {admin,run};
}
test('simulated registration → points → redemption stays in its company, with no real pushes',async()=>{
 const fake=mockDatabase({users:{user_7:{pontos:31}},saas:{companies:{'empresa-demo':{active:true}},tenantData:{'empresa-demo':{recompensas:{demo:{nome:'Recompensa fictícia',pontos:6}}}}}});
 const notifications=[];
 const {admin,run}=makeRuntime(fake,notifications);
 const source=read('api/cliente.js');
 const registration=source.slice(source.indexOf('    if (req.method === "POST" && req.body?.action === "auth_register")'),source.indexOf('    if (req.method === "POST" && req.body?.action === "auth_existing")'));
 const sessions=[];
 const deps={cleanOrderText:(v,m)=>String(v??'').slice(0,m),requestDb:req=>tenantDatabase(admin.database(),tenantFromRequest(req)),authRateLimit:async()=>({allowed:true}),clearAuthRate:async()=>{},setClientSession:(_res,uid,company)=>sessions.push({uid,company}),tenantFromRequest,crypto};
 const register=new Function(...Object.keys(deps),'req','res',`return (async()=>{${registration}})()`);
 const created=response();
 await register(...Object.values(deps),{method:'POST',body:{action:'auth_register',company:'empresa-demo',nome:'Cliente fictício',telefone:'5555550103',nascimento:'1990-01-01'}},created);
 assert.equal(created.code,200);
 const uid=created.body.uid;
 assert.deepEqual(sessions,[{uid,company:'empresa-demo'}]);
 const award=run('api/pontos.js'),redeem=run('api/recompensas.js');
 const wrong=response();
 await award({method:'POST',mockAdmin:'uai-so',body:{company:'empresa-demo',uid,valorCompra:100}},wrong);
 assert.equal(wrong.code,401);
 const credit=response();
 await award({method:'POST',mockAdmin:'empresa-demo',body:{company:'empresa-demo',uid,valorCompra:100}},credit);
 assert.equal(credit.code,200);
 assert.equal(credit.body.saldo_novo,10);
 const spend=response();
 await redeem({method:'POST',mockAdmin:'empresa-demo',body:{action:'redeem',company:'empresa-demo',uid,recompensaId:'demo'}},spend);
 assert.equal(spend.code,200);
 assert.equal(spend.body.saldo_novo,4);
 assert.deepEqual(fake.root.users,{user_7:{pontos:31}});
 assert.equal(fake.root.transacoes,undefined);
 assert.deepEqual(Object.values(fake.root.saas.tenantData['empresa-demo'].transacoes).map(t=>t.tipo),['credito','debito']);
 assert.deepEqual(notifications.map(n=>n.tenant),['empresa-demo','empresa-demo']);
});

test('weekly graph counts real non-cancelled tenant orders only and sends no personal data',async()=>{
 const now=Date.now(),at=delta=>new Date(now+delta).toISOString();
 const fake=mockDatabase({pedidos:{rootOrder:{createdAt:at(-1000),status:'received'}},saas:{companies:{'empresa-demo':{active:true}},tenantData:{'empresa-demo':{pedidos:{a:{createdAt:at(-1000),status:'received',phone:'private'},b:{createdAt:at(-2000),status:'cancelled'},c:{createdAt:at(-86400000*10),status:'delivered'}}}}}});
 const {run}=makeRuntime(fake);
 const handler=run('api/stats.js');
 const req={method:'GET',query:{action:'weekly_orders',company:'empresa-demo'}};
 const wrong=response();await handler({...req,mockAdmin:'uai-so'},wrong);
 assert.equal(wrong.code,401);
 const ok=response();await handler({...req,mockAdmin:'empresa-demo'},ok);
 assert.equal(ok.code,200);
 assert.equal(ok.body.days.length,7);
 assert.equal(ok.body.days.reduce((n,d)=>n+d.total,0),1);
 assert.equal(ok.body.timezone,'America/Cancun');
 assert.equal(JSON.stringify(ok.body).includes('private'),false);
});

test('push routing refuses shared credentials across companies and does not fall back to broad filters',async()=>{
 const source=read('lib/server/onesignal.js').replace(/^import .*;$/gm,'').replace('export async function','async function');
 const calls=[];
 const send=new Function('getRestaurantConfig','process','fetch',source+'\nreturn enviarNotificacao;')(
  ()=>({id:'uaiso',oneSignalAppId:'mock-app',domain:'https://example.invalid'}),
  {env:{ONESIGNAL_REST_KEY:'mock-key'}},
  async(url,options)=>{calls.push(JSON.parse(options.body));return {ok:true,json:async()=>({id:'mock-send'})};}
 );
 const opts={titulo:'Teste',mensagem:'Fictício',todos:true};
 assert.equal((await send({...opts,tenant:'empresa-demo'})).reason,'restaurant_push_not_configured');
 assert.equal((await send({...opts,tenant:'uai-so',subscriptionIds:['invalid']})).status,400);
 assert.equal(calls.length,0);
 const id='12345678-1234-4abc-8abc-1234567890ab';
 assert.equal((await send({...opts,tenant:'uai-so',subscriptionIds:[id,id],idempotencyKey:id})).id,'mock-send');
 assert.deepEqual(calls[0].include_subscription_ids,[id]);
 assert.equal(calls[0].idempotency_key,id);
 assert.equal(calls[0].filters,undefined);
});
