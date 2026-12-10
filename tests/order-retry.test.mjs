import {readFileSync} from 'node:fs';
import crypto, {webcrypto} from 'node:crypto';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import vm from 'node:vm';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const api=read('api/cliente.js');
const tracker=read('menu-order-tracker.js');
const begin=api.indexOf('function orderRequestDigest');
const end=api.indexOf('async function handleCustomersGet');
const addressNormalization=api.slice(api.indexOf('function normalizeDeliveryAddress'),api.indexOf('function fullDeliveryAddress'));
const beginOfPublic=api.indexOf('function publicOrder(');
const endOfPublic=api.indexOf('\nasync function notifyOrderStatus',beginOfPublic);
const clean=(value,max=220)=>String(value??'').trim().slice(0,max);
const money=value=>Math.round((Number(value)||0)*100)/100;
const runApi=new Function('requestDb','crypto','console','loadMenuCatalog','tenantFromRequest','secureOrderItems','generalModifierGroups','priceModifiers','claimVipRequestForOrder','applyVipBenefitToOrder','secureDeliveryQuote','cleanOrderText','cleanOrderMoney',
  "const ORDER_STATUS={received:{label:'Pedido enviado'}};\n"+api.slice(beginOfPublic,endOfPublic)+'\n'+addressNormalization+'\n'+api.slice(begin,end)+'\nreturn handleOrderCreate;');
const snap=value=>({val:()=>value,exists:()=>value!=null});

function setupAPI(){
  const database=new Map([['users/user_1',{nome:'Teste',telefone:'5555550100'}]]), states={failPointer:false,loseReply:false};
  let nextId=0;
  function ref(path){
    return {key:path.split('/').at(-1),child:key=>ref(path+'/'+key),push:()=>ref(path+'/old'+(++nextId)),
      async once(){return snap(database.get(path));},
      async set(value){database.set(path,value);},
      async transaction(update){
        // Wait before reading to model an in-flight request. The commit itself is atomic.
        await Promise.resolve();
        if(states.failPointer&&path.endsWith('ultimo_pedido'))throw Error('fake history failure');
        const current=database.get(path)??null, value=update(current);
        if(value===undefined)return {committed:false,snapshot:snap(current)};
        database.set(path,value);
        if(states.loseReply&&path.startsWith('pedidos/')){states.loseReply=false;throw Error('lost reply after commit');}
        return {committed:true,snapshot:snap(value)};
      }
    };
  }
  let loadCatalogCount=0, quoteCount=0, vipCount=0;
  const handler=runApi(()=>({ref}),crypto,{warn(){}},
    async()=>{loadCatalogCount++;return {catalog:{test:{type:'product'}},settings:{}};},()=> 'uai-so',
    items=>({items:items.map(item=>({...item,productId:'test',unitPrice:50})),invalid:false}),()=>[],
    ()=>({modifierTotal:0,modifierDetails:[],validated:[]}),
    async(_db,id,uid,orderId)=>{vipCount++;return {id,benefit_title:'Test',benefit_type:'fixed_discount',benefit_value:10};},
    (_vip,subtotal,fee)=>({discount:10,deliveryFee:fee,total:subtotal+fee-10}),
    async()=>{quoteCount++;if(states.failQuote)throw Error('new quote unavailable');return {fee:30,distanceKm:2,durationMinutes:5};},
    clean,money);
  states.getCounts=()=>[loadCatalogCount,quoteCount,vipCount];
  const payload={action:'order_create',uid:'user_1',name:'Teste',phone:'5555550100',items:[{name:'Coxinha',qty:1,unitPrice:50}],fulfillment:'pickup',total:50,requestId:'a'.repeat(32)};
  const submit=async (body=payload)=>{
    const result={};
    await handler({body},{status(status){result.status=status;return this;},json(json){result.json=json;}});
    return result;
  };
  return {database,states,payload,submit,orders:()=>[...database.keys()].filter(path=>path.startsWith('pedidos/'))};
}

test('simultaneous retries return the same order and do not reset it',async()=>{
  const f=setupAPI(), responses=await Promise.all(Array.from({length:8},()=>f.submit()));
  assert.equal(responses.filter(r=>r.status===201).length,1);
  assert.equal(responses.filter(r=>r.status===200).length,7);
  assert.equal(new Set(responses.map(r=>r.json.order.id)).size,1);
  assert.equal(new Set(responses.map(r=>r.json.order.code)).size,1);
  assert.equal(f.orders().length,1);
  const key=f.orders()[0];
  f.database.set(key,{...f.database.get(key),status:'accepted'});
  assert.equal((await f.submit()).json.order.status,'accepted');
});

test('a changed payload on the same key conflicts; a new key may order identical items',async()=>{
  const f=setupAPI();
  assert.equal((await f.submit()).status,201);
  assert.equal((await f.submit({...f.payload,total:55})).status,409);
  assert.equal(f.orders().length,1);
  assert.equal((await f.submit({...f.payload,requestId:'b'.repeat(32)})).status,201);
  assert.equal((await f.submit({...f.payload,requestId:'[invalid]'})).status,400);
  assert.equal(f.orders().length,2);
});

test('failure updating the customer history does not fail a saved order',async()=>{
  const f=setupAPI();
  f.states.failPointer=true;
  const first=await f.submit();
  assert.equal(first.status,201);
  assert.equal(f.database.get('users/user_1/ultimo_pedido'),undefined);
  f.states.failPointer=false;
  const retry=await f.submit();
  assert.equal(retry.status,200);
  assert.equal(first.json.order.code,retry.json.order.code);
  assert.equal(f.database.get('users/user_1/ultimo_pedido').id,first.json.order.id);
  assert.equal(f.orders().length,1);
});

test('lost reply after commit recovers without overwriting a newer customer history',async()=>{
  const f=setupAPI();
  f.states.loseReply=true;
  await assert.rejects(f.submit(),/lost reply/);
  f.database.set('users/user_1/ultimo_pedido',{id:'newer',updatedAt:'2100-01-01T00:00:00.000Z'});
  assert.equal((await f.submit()).status,200);
  assert.equal(f.orders().length,1);
  assert.equal(f.database.get('users/user_1/ultimo_pedido').id,'newer');
});

test('old client without an attempt key still receives an order',async()=>{
  const f=setupAPI();
  const {requestId,...payload}=f.payload;
  assert.equal((await f.submit(payload)).status,201);
  assert.equal(f.orders().length,1);
});

function frontend({storage=new Map(),denyStorage=false,denyWhatsApp=false,noPopup=false,submit}){
  const errors=[], delivered=[], posts=[];
  const elements={checkoutForm:{reportValidity:()=>true,querySelector:()=>({})},
    customerName:{value:'Teste'},customerPhone:{value:'5555550100'},
    orderReceipt:{hidden:true,classList:{add(){}}},orderReceiptText:{},orderReceiptWhatsApp:{},
    upsellDrinkPhoto:{},upsellCocaMinus:{},upsellCocaPlus:{},upsellContinue:{}};
  const store={getItem:key=>{if(denyStorage)throw Error('disabled');return storage.get(key);},
    setItem:(key,value)=>{if(denyStorage)throw Error('disabled');storage.set(key,value);}};
  const navigation={search:''};
  Object.defineProperty(navigation,'href',{set(url){if(denyWhatsApp)throw Error('blocked');delivered.push(url);}});
  const popup={location:navigation,closed:false,close(){this.closed=true;}};
  const context={URLSearchParams,TextEncoder,crypto:webcrypto,location:navigation,localStorage:store,sessionStorage:store,
    document:{querySelector:()=>true,getElementById:id=>elements[id]},
    submitOrder(){},checkoutIdentity:{uid:'user_1'},open:()=>noPopup?null:popup,
    selectedValue:key=>({fulfillment:'pickup',orderTime:'now',payment:'cash'})[key],
    cart:[{lineId:'fixture-line-8',unitPrice:50}],cartItems:()=>context.cart.map(line=>({line,p:{id:'test',name:'Coxinha'},qty:1})),
    deliveryFee:()=>0,deliveryLocation:null,deliveryQuote:null,MXN:new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}),
    checkoutError:message=>errors.push(message),renderCartBadge(){},fetch:async (url,request)=>{
      assert.equal(url,'/api/cliente');
      const body=JSON.parse(request.body);
      posts.push(body);
      const result=await submit(body);
      return {ok:result.status<300,json:async()=>result.json};
    }};
  context.qs=new URLSearchParams();
  context.$=id=>elements[id];
  const post=context.fetch;
  context.fetch=(url,request)=>url.startsWith('/api/cliente?')?
    Promise.resolve({ok:true,json:async()=>url.includes('public_config')?{whatsapp:'525555550100'}:{catalog:{}}}):post(url,request);
  context.window=context;
  vm.runInNewContext(tracker,context);
  return {context,posts,errors,delivered,elements,storage};
}

test('real checkout script recovers after an interrupted response and page reload',async()=>{
  const f=setupAPI();
  f.states.loseReply=true;
  const one=frontend({submit:f.submit});
  await one.context.submitOrder();
  assert.equal(f.orders().length,1);
  assert.equal(one.elements.orderReceipt.hidden,true);
  const two=frontend({submit:f.submit,storage:one.storage});
  await two.context.submitOrder();
  assert.equal(one.posts[0].requestId,two.posts[0].requestId);
  assert.equal(f.orders().length,1);
  assert.equal(two.elements.orderReceipt.hidden,false);
  assert.equal(two.delivered.length,1);
  two.context.cart=[{lineId:'clearly-new-cart',unitPrice:50}];
  await two.context.submitOrder();
  assert.notEqual(two.posts[0].requestId,two.posts[1].requestId);
  assert.equal(f.orders().length,2);
});

test('blocked browser storage and WhatsApp leave a confirmed order with a manual link',async()=>{
  const f=setupAPI(), page=frontend({submit:f.submit,denyStorage:true,denyWhatsApp:true});
  await page.context.submitOrder();
  assert.equal(page.errors.length,0);
  assert.equal(page.elements.orderReceipt.hidden,false);
  assert.match(page.elements.orderReceiptText.textContent,/Pedido US-/);
  assert.match(page.elements.orderReceiptWhatsApp.href,/^https:\/\/api\.whatsapp\.com\/send/);
  assert.equal(page.context.cart.length,0);
  assert.equal(page.posts.length,1);
  assert.equal(f.orders().length,1);
});

test('without a popup, the checkout uses same-tab WhatsApp and confirms only once',async()=>{
  const f=setupAPI(), page=frontend({submit:f.submit,noPopup:true});
  await page.context.submitOrder();
  assert.equal(page.errors.length,0);
  assert.equal(page.delivered.length,1);
  assert.equal(f.orders().length,1);
});

test('delivery and VIP replay use the saved total without a second quote or claim',async()=>{
  const f=setupAPI();
  const payload={...f.payload,fulfillment:'delivery',deliveryFee:30,benefit_request_id:'vip-fixture'};
  const first=await f.submit(payload);
  assert.equal(first.status,201);
  assert.equal(first.json.order.total,70);
  f.states.failQuote=true;
  const retry=await f.submit(payload);
  assert.equal(retry.status,200);
  assert.equal(retry.json.order.total,70);
  assert.deepEqual(f.states.getCounts(),[1,1,1]);
});

test('an updated delivery quote is returned without writing an order',async()=>{
  const f=setupAPI();
  const payload={...f.payload,fulfillment:'delivery',deliveryFee:25};
  const response=await f.submit(payload);
  assert.equal(response.status,409);
  assert.equal(response.json.code,'DELIVERY_FEE_CHANGED');
  assert.equal(response.json.quote.fee,30);
  assert.equal(f.orders().length,0);
});

test('the checkout page includes the confirmation UI and versioned script',()=>{
  const html=read('menu-videos.html');
  for(const id of ['orderReceipt','orderReceiptText','orderReceiptWhatsApp'])assert.match(html,new RegExp('id="'+id+'"'));
  assert.match(html,/menu-order-tracker\.js\?v=20261209-v1\.2/);
});

test('a retry preserves the saved delivery address even when checkout switches to the saved view',async()=>{
  const f=setupAPI();
  const fields={street:'Calle Test',supermanzana:'321',manzana:'26',exterior:'59'};
  const payload={...f.payload,fulfillment:'delivery',deliveryFee:30,deliveryDestination:{fields},saveDeliveryAddress:true};
  const first=await f.submit(payload);
  assert.equal(first.status,201);
  assert.deepEqual(f.database.get('users/user_1/delivery_address').fields,fields);
  const retry=await f.submit({...payload,saveDeliveryAddress:false});
  assert.equal(retry.status,200);
  assert.equal(retry.json.order.id,first.json.order.id);
  assert.equal(f.orders().length,1);
  f.database.set('users/user_1/delivery_address',{fields:{...fields,exterior:'60'},updatedAt:'2100-01-01T00:00:00.000Z'});
  await f.submit(payload);
  assert.equal(f.database.get('users/user_1/delivery_address').fields.exterior,'60');
});
