import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import vm from 'node:vm';

const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const master=read('superadmin.html');
const api=read('api/cliente.js');
const login=read('client-login.html');
const authSource=api.slice(api.indexOf('    if (req.method === "POST" && req.body?.action === "auth_existing")'),api.indexOf('    if (req.method === "POST" && req.body?.action === "session_restore")'));
const records={
 'uai-so':{'user_1':{nome:'Fictício 1',telefone:'5555550101',nascimento:'1990-01-01'}},
 'empresa-demo':{'user_2':{nome:'Fictício 2',telefone:'5555550101',nascimento:'1991-02-02'},'user_3':{nome:'Sem data',telefone:'5555550102'}}
};
function authFixture(tenant,allowed=true){
 const session=[],clears=[];
 const run=new Function('requestDb','authRateLimit','setClientSession','clearAuthRate','activeTenant','req','res',`return (async()=>{${authSource}})()`);
 return {session,clears,async request(telefone,nascimento){
   const output={};
   await run(()=>({ref(path){assert.equal(path,'users');return {orderByChild(key){assert.equal(key,'telefone');return {equalTo(phone){return {once:async()=>({val:()=>Object.fromEntries(Object.entries(records[tenant]).filter(([,v])=>v.telefone===phone))})}}}}}}}),
    async()=>({allowed,ref:'rate-limit'}),(_res,uid,scope)=>session.push({uid,scope}),async ref=>clears.push(ref),tenant,
    {method:'POST',body:{action:'auth_existing',telefone,nascimento}},{status(s){output.status=s;return this},json(data){output.data=data;}});
   return output;
 }};
}

test('Painel Mestre routes both existing and just-created companies to official pages',()=>{
 const start=master.indexOf('function companyLinks(');
 const end=master.indexOf('function render(d)',start);
 const links=vm.runInNewContext(master.slice(start,end)+"\ncompanyLinks('empresa-demo')");
 assert.equal(links.dashboard,'/admin.html?company=empresa-demo');
 assert.equal(links.onboarding,'/onboarding.html?company=empresa-demo');
 assert.equal(links.client,'/client-login.html?company=empresa-demo');
 assert.match(master,/companyLinks\(c\.id\)/);
 assert.match(master,/companyLinks\(d\.company\.id\)/);
 assert.doesNotMatch(master,/\/admin-preview\.html|\/preview-v11\.html/);
});

test('existing-customer login never grants a different tenant account or creates one',async()=>{
 const f=authFixture('empresa-demo');
 assert.equal((await f.request('5555550101','1990-01-01')).status,403);
 assert.equal((await f.request('5555550102','1991-02-02')).status,403);
 assert.equal((await f.request('5555550199','1991-02-02')).status,403);
 assert.deepEqual(f.session,[]);
 const ok=await f.request('5555550101','1991-02-02');
 assert.equal(ok.status,200);
 assert.equal(ok.data.uid,'user_2');
 assert.deepEqual(f.session,[{uid:'user_2',scope:'empresa-demo'}]);
 assert.deepEqual(f.clears,['rate-limit']);
 const uai=authFixture('uai-so');
 assert.equal((await uai.request('5555550101','1990-01-01')).data.uid,'user_1');
});

test('existing-customer login respects rate limits and does not create an admin session',async()=>{
 const limited=authFixture('empresa-demo',false);
 assert.equal((await limited.request('5555550101','1991-02-02')).status,429);
 assert.deepEqual(limited.session,[]);
 assert.doesNotMatch(login,/preview_login|admin-auth|auth_register/);
 assert.match(login,/action:'auth_existing'/);
});

test('customer entry checks tenant identity, authenticates and keeps the company on app navigation',async()=>{
 const script=login.split('<script>')[1].split('</script>')[0];
 const calls=[],storage=new Map([['loyalty_company','uai-so'],['uid','user_1'],['push','true']]);
 const status={toggleAttribute(){}};
 const btn={disabled:false};
 const link={};
 const form={hidden:true,elements:{phone:{value:'(555) 555-0101'},birth:{value:'1991-02-02'}},querySelector:()=>btn,addEventListener(_event,fn){this.submit=fn;}};
 const elements={customerLogin:form,loginStatus:status,installLink:link,restaurantName:{}};
 let dest;
 vm.runInNewContext(script,{
   URL,URLSearchParams,location:{origin:'https://example.invalid',search:'?company=empresa-demo',assign(href){dest=new URL(href);}},
   document:{getElementById:id=>elements[id],documentElement:{style:{setProperty(){}}}},
   localStorage:{getItem:key=>storage.get(key),removeItem:key=>storage.delete(key),setItem:(key,val)=>storage.set(key,val)},
   fetch:async (url,opt)=>{calls.push([url,opt]);return {ok:true,json:async()=>opt.method==='POST'?{success:true,uid:'user_2',nome:'Fictício 2'}:{restaurant_id:'empresa-demo',name:'Empresa demo'}}}
 });
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(form.hidden,false);
 assert.equal(elements.restaurantName.textContent,'Empresa demo');
 await form.submit({preventDefault(){}});
 assert.deepEqual(JSON.parse(calls[1][1].body),{action:'auth_existing',company:'empresa-demo',telefone:'5555550101',nascimento:'1991-02-02'});
 assert.equal(dest.pathname,'/app-v11-next.html');
 assert.equal(dest.searchParams.get('company'),'empresa-demo');
 assert.equal(dest.searchParams.get('uid'),'user_2');
 assert.equal(storage.get('loyalty_company'),'empresa-demo');
 assert.equal(storage.has('push'),false);
});
