import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import * as scheduler from "../lib/server/automation-schedule.mjs";

const day = "2026-12-12", now = new Date(day + "T15:09:00Z");
const a = "12345678-1234-1234-1234-123456789abc";
const b = "87654321-1234-1234-1234-123456789abc";
const c = "99999999-1234-1234-1234-123456789abc";
const example = { nome:"Exemplo", titulo:"Título", mensaje:"Mensaje", tipo:"frequent", valor:1, ativa:true };
const pending = { ...example, schedule_version:1, schedule:{day,status:"pending"} };

function database(initial) {
  const data = structuredClone(initial);
  function get(path) { return path.reduce((o,k)=>o?.[k],data) ?? null; }
  function write(path,value) {
    const name=path.at(-1),host=path.slice(0,-1).reduce((o,k)=>o[k] ||= {},data);
    if (value==null) delete host[name];
    else host[name]=structuredClone(value);
  }
  function ref(path = []) {
    const snap = v => ({ val: () => structuredClone(v), exists:()=>v!=null });
    return {
      key:path.at(-1), once:async()=>snap(get(path)), child:key=>ref([...path,key]),
      push:()=>ref([...path,"brand_new_rule"]),
      set:async value => write(path,value),
      transaction:async fn=>{
        const old=get(path), value=fn(structuredClone(old));
        if(value===undefined) return {committed:false,snapshot:snap(old)};
        write(path,value);return {committed:true,snapshot:snap(value)};
      },
      orderByChild(){return this}, equalTo(){return this}
    };
  }
  return {data,ref:path=>ref(path.split("/").filter(Boolean))};
}

test("Cancún future dates and explicit production-only scheduling",()=>{
  assert.equal(scheduler.canScheduleDay(day,new Date("2026-12-12T02:00:00Z")),true);
  assert.equal(scheduler.canScheduleDay(day,now),false);
  assert.equal(scheduler.canScheduleDay("2026-02-30",new Date("2026-01-01")),false);
  assert.equal(scheduler.scheduleAvailable("uai-so",{VERCEL_ENV:"production",CRON_SECRET:"test-only"}),true);
  assert.equal(scheduler.scheduleAvailable("different",{VERCEL_ENV:"production",CRON_SECRET:"test-only"}),false);
  assert.equal(scheduler.scheduleAvailable("uai-so",{VERCEL_ENV:"preview",CRON_SECRET:"test-only"}),false);
});

test("cron sends once, only current explicit rules, and no replay on competing requests",async()=>{
  const db=database({fidelity_automations:{
    new:pending,old:{...example,schedule:{day,status:"pending"}},
    earlier:{...pending,schedule:{day:"2026-12-11",status:"pending"}},
    paused:{...pending,ativa:false},
    cancelled:{...pending,schedule:{day,status:"cancelled"}},
  }});
  let calls=[];
  const opt={now,resolveTargets:()=>[a,b,b.toUpperCase(),"not-a-subscription"],send:async payload=>{calls.push(payload);return{id:"fake-message"}}};
  const before=await scheduler.runScheduledAutomations(db,{...opt,now:new Date(day+"T14:59:00Z")});
  assert.equal(before.skipped,"outside_window");
  const results=await Promise.all([scheduler.runScheduledAutomations(db,opt),scheduler.runScheduledAutomations(db,opt)]);
  assert.equal(results.reduce((n,x)=>n+x.accepted,0),1);
  assert.match(calls[0].idempotencyKey,/^[a-f0-9-]{36}$/);
  assert.deepEqual(calls,[{subscriptionIds:[a,b],titulo:"Título",mensagem:"Mensaje",idempotencyKey:calls[0].idempotencyKey}]);
  assert.equal(db.data.fidelity_automations.new.schedule.status,"accepted");
  assert.equal(scheduler.scheduledState(db.data.fidelity_automations.earlier,now),"expired");
  assert.equal(scheduler.scheduledState(db.data.fidelity_automations.old,now),"manual");
});

test("failed provider calls are not retried and empty destinations never send",async()=>{
  const db=database({fidelity_automations:{fails:pending,empty:{...pending,titulo:"Empty"}}});
  let sent=0;
  const opt={now,resolveTargets:rule=>rule.titulo==="Empty"?[]:[a],send:async()=>{sent++;throw Error("fake timeout")}};
  await scheduler.runScheduledAutomations(db,opt);
  await scheduler.runScheduledAutomations(db,opt);
  assert.equal(sent,1);
  assert.equal(db.data.fidelity_automations.fails.schedule.status,"failed");
  assert.equal(db.data.fidelity_automations.empty.schedule.status,"empty");
});

async function apiHarness({ env="production",db,tenant="uai-so" }) {
  let src = await readFile(new URL("../api/fidelidad-growth.js",import.meta.url),"utf8");
  src=src.replace(/^import .*;$/gm,"").replace("export default async function handler","async function handler");
  class TestDate extends Date {
    constructor(...args){super(...(args.length?args:[+now]));}
    static now(){return +now;}
  }
  const notified=[];
  const ctx={
    ...scheduler,scheduleAvailable:tenant=>scheduler.scheduleAvailable(tenant,{VERCEL_ENV:env,CRON_SECRET:"fixture-secret"}),
    process:{env:{VERCEL_ENV:env,CRON_SECRET:"fixture-secret",ONESIGNAL_REST_KEY:"fixture-push-secret"}},Date:TestDate,
    getFirebaseAdmin:()=>({database:()=>db}),getRestaurantConfig:()=>({domain:"https://example.invalid",oneSignalAppId:"fixture-app"}),
    tenantDatabase:()=>db,requireTenant:async()=>tenant,requireAdmin:(req,res)=>req.admin===true||(res.status(401).json({error:"Not authorized"}),false),
    enviarNotificacao:async input=>{notified.push(input);return{id:"fake-message"}},console
  };
  const handler=vm.runInNewContext(src+"\nhandler;",ctx);
  async function call({method="POST",body={},admin=true,query={},headers={}}={}) {
    const output={};
    const res={setHeader(){},status(code){output.code=code;return this},json(value){output.value=JSON.parse(JSON.stringify(value));return this}};
    await handler({method,body,admin,query,headers},res);
    return output;
  }
  return {call,notified};
}

test("administrator API stores new rules manual until confirmed, legacy cannot schedule, cancellation prevents send",async()=>{
  const db=database({fidelity_automations:{old:example}});
  const { call,notified }=await apiHarness({db});
  const cmd=(action,attributes={})=>call({body:{action,...attributes}});
  assert.equal((await cmd("schedule_automation",{id:"old",day:"2026-12-13"})).code,409);
  assert.equal((await cmd("save_automation",{...example,nombre:"New"})).code,200);
  const id="brand_new_rule";
  assert.equal(db.data.fidelity_automations[id].schedule,undefined);
  assert.equal((await cmd("schedule_automation",{id,day})).code,400);
  assert.equal((await cmd("schedule_automation",{id,day:"2026-12-13"})).code,200);
  assert.equal((await cmd("run_automation",{id})).code,409);
  const result=await call({method:"GET"});
  assert.equal(result.value.automations.find(r=>r.id===id).schedule_state,"pending");
  assert.equal((await cmd("cancel_automation_schedule",{id})).code,200);
  assert.equal(db.data.fidelity_automations[id].schedule.status,"cancelled");
  assert.deepEqual(notified,[]);
});

test("job endpoint is secret-gated, only uses production Uai Sô opt-in subscriptions",async()=>{
  const user=(subscription_id, opted_in=true)=>({push_status:{permission:"granted",token_present:true,opted_in,subscription_id}});
  const db=database({fidelity_automations:{new:pending},users:{user_1:user(a),user_2:user(b,false),user_3:user(c)},transacoes:{x:{user_id:"user_1",valor_compra:1},y:{user_id:"user_2",valor_compra:1}}});
  const {call,notified}=await apiHarness({db});
  const base={method:"GET",query:{job:"campaigns",company:"another"},admin:false};
  assert.equal((await call(base)).code,401);
  const headers={authorization:"Bearer fixture-secret"};
  const preview=await apiHarness({db,env:"preview"});
  assert.equal((await preview.call({...base,headers})).code,401);
  assert.equal((await call({...base,headers})).code,200);
  assert.deepEqual(JSON.parse(JSON.stringify(notified)),[{subscriptionIds:[a],titulo:"Título",mensagem:"Mensaje",tenant:"uai-so",url:"https://example.invalid/",idempotencyKey:notified[0].idempotencyKey}]);
});
