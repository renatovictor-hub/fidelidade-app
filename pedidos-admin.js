(() => {
  const API='/api/cliente';
  const LABELS={received:'Pedido enviado',accepted:'Pedido aceptado',preparing:'En preparación',waiting_driver:'Esperando repartidor',out_for_delivery:'Salió para entrega',delivered:'Entregado',cancelled:'Cancelado'};
  const NEXT={received:'accepted',accepted:'preparing',preparing:'waiting_driver',waiting_driver:'out_for_delivery',out_for_delivery:'delivered'};
  const BTN={accepted:'ACEPTAR',preparing:'PREPARAR',waiting_driver:'ESPERANDO REPARTIDOR',out_for_delivery:'SALIR A ENTREGA',delivered:'MARCAR ENTREGADO'};
  const BOARD=[['received','Enviado'],['accepted','Aceptado'],['preparing','Preparación'],['waiting_driver','Repartidor'],['out_for_delivery','En ruta']];
  let timer=null;
  let lastOrders='';
  let requestVersion=0;
  const inFlight=new Set();
  let filter='all';
  function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  async function api(url=API,opt={}){const r=await fetch(url,{cache:'no-store',...opt}),d=await r.json().catch(()=>({}));if(r.status===401){window.parent.postMessage({type:'admin-session-expired'},'*');throw new Error('Sesión expirada.')}if(!r.ok)throw new Error(d.error||d.details||'Error');return d;}
  function style(){if(document.getElementById('ordersAdminStyles'))return;const s=document.createElement('style');s.id='ordersAdminStyles';s.textContent=`#ordersAdmin{max-width:1200px;margin:0 auto 20px;padding:0 20px}.orders-card{background:#fff;border-radius:12px;box-shadow:0 4px 15px rgba(0,0,0,.08);padding:20px}.orders-head{display:flex;justify-content:space-between;gap:12px;align-items:center}.orders-head h3{margin:0}.orders-refresh{width:auto!important;padding:8px 12px!important;font-size:12px!important;background:#eee;color:var(--tenant-primary,#6b7280)}#ordersAdmin [hidden]{display:none!important}.order-filters{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}.order-filters button{width:auto!important;padding:8px 12px!important;background:#f4eff7;color:#483653;font-size:12px!important}.order-filters button[aria-pressed="true"]{background:var(--tenant-primary,#6b7280);color:white}.order-mode{display:inline-block;background:#f4eff7;color:#483653;border-radius:999px;padding:3px 7px;font-size:11px;font-weight:800;margin-top:5px}.orders-grid{display:grid;gap:10px;margin-top:14px}.order-admin{border:1px solid #e8e1ec;border-radius:12px;padding:13px;background:#fff}.order-admin.active{border-left:5px solid var(--tenant-primary,#6b7280)}.order-top{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}.order-code{font-weight:900;color:var(--tenant-primary,#6b7280)}.order-status{font-size:11px;font-weight:900;background:color-mix(in srgb,var(--tenant-primary,#6b7280) 10%,white);color:var(--tenant-primary,#6b7280);padding:5px 8px;border-radius:999px}.order-meta{font-size:12px;color:#666;line-height:1.5;margin-top:7px}.order-items{font-size:12px;margin-top:10px;color:#333;display:grid;gap:6px}.order-item{padding:8px 10px;border-radius:9px;background:#f8f5fa}.order-item b{display:block}.order-item small{display:block;margin-top:2px;color:#777;white-space:pre-line}.order-delivery{margin-top:10px;padding:10px 11px;border-radius:10px;background:#fff7df;color:#5d4b00;font-size:12px;line-height:1.5}.order-delivery strong{color:#3e3200}.order-route{display:flex;gap:8px;flex-wrap:wrap;margin-top:7px}.order-pill{padding:4px 7px;border-radius:999px;background:color-mix(in srgb,var(--tenant-primary,#6b7280) 9%,white);color:var(--tenant-primary,#6b7280);font-weight:800;font-size:10px}.order-actions{display:flex;gap:7px;margin-top:11px;flex-wrap:wrap}.order-actions button{width:auto!important;flex:1;min-width:120px;padding:10px!important;font-size:11px!important}.order-next{background:var(--tenant-primary,#6b7280);color:white}.order-cancel{background:#ff4444;color:white}#ordersAdmin .ux-order-summary{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:12px 0}
#ordersAdmin .ux-order-summary div{background:#fff;border:1px solid #ebe4ee;border-radius:12px;padding:10px}
#ordersAdmin .ux-order-summary small{display:block;font-size:11px;color:#625768;font-weight:700}
#ordersAdmin .ux-order-summary b{font-size:18px;color:var(--tenant-primary,#5d148f)}
#ordersAdmin .ux-kanban{display:grid;grid-template-columns:repeat(5,minmax(210px,1fr));gap:10px;overflow-x:auto;padding:0 1px 5px;scroll-snap-type:x proximity}
#ordersAdmin .ux-kanban-col{background:#f8f5fa;border:1px solid #eee7f1;border-radius:14px;min-height:240px;padding:9px;scroll-snap-align:start}
#ordersAdmin .ux-kanban-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 8px;font-size:13px;font-weight:900;color:#49364f}
#ordersAdmin .ux-kanban-count{background:#fff;border:1px solid #e8dfec;border-radius:999px;padding:3px 7px;color:var(--tenant-primary,#6a0dad)}
#ordersAdmin .ux-kanban-list{display:grid;gap:8px}
#ordersAdmin .ux-kanban-list .order-admin{margin:0!important;padding:10px!important;border-left-width:4px!important;min-width:0;overflow-wrap:anywhere}
#ordersAdmin .ux-kanban-list .order-actions button{min-width:0!important;font-size:12px!important;padding:9px!important}
#ordersAdmin .order-details,#ordersAdmin .order-history{margin-top:10px}
#ordersAdmin .order-details summary,#ordersAdmin .order-history summary{cursor:pointer;color:#49364f;font-size:12px;font-weight:750}
#ordersAdmin .order-history{padding:10px 12px;border:1px solid #eee7f1;border-radius:12px}
@media(max-width:1000px){#ordersAdmin .ux-order-summary{grid-template-columns:repeat(2,1fr)}}
@media(max-width:780px){#ordersAdmin .ux-kanban{grid-template-columns:repeat(5,minmax(210px,82%))}}
.orders-empty{padding:18px;text-align:center;color:#888;font-size:13px}@media(max-width:600px){#ordersAdmin{padding:0 10px}.order-top{display:block}.order-status{display:inline-block;margin-top:6px}}`;document.head.appendChild(s);}
  function ensure(){style();if(document.getElementById('ordersAdmin'))return;const host=document.createElement('section');host.id='ordersAdmin';host.innerHTML=`<div class="orders-card"><div class="orders-head"><h3>🧾 Pedidos</h3><button class="orders-refresh" type="button">ACTUALIZAR</button></div><div class="order-filters" role="group" aria-label="Filtrar por tipo de pedido"><button type="button" data-order-filter="all" aria-pressed="true">Todos</button><button type="button" data-order-filter="delivery" aria-pressed="false">Solo entregas</button><button type="button" data-order-filter="pickup" aria-pressed="false">Solo retiros</button></div><div id="ordersFilterEmpty" class="orders-empty" role="status" hidden></div><div id="ordersState" class="orders-empty" role="status">Cargando pedidos…</div><div id="ordersAdminList" hidden><div class="ux-order-summary">${BOARD.map(([id,label])=>`<div><small>${label}</small><b data-summary="${id}">0</b></div>`).join('')}</div><div class="ux-kanban" role="region" aria-label="Pedidos por etapa" tabindex="0">${BOARD.map(([id,label])=>`<section class="ux-kanban-col"><h4 class="ux-kanban-head">${label}<span class="ux-kanban-count" data-count="${id}">0</span></h4><div class="ux-kanban-list" data-column="${id}"></div></section>`).join('')}</div><details class="order-history"><summary>Otros pedidos <span data-history-count></span></summary><div class="orders-grid" data-order-history></div></details></div></div>`;const header=document.querySelector('header');if(header)header.insertAdjacentElement('afterend',host);else document.body.prepend(host);host.querySelector('.orders-refresh').onclick=load;host.querySelector('.order-filters').onclick=e=>{const button=e.target.closest('[data-order-filter]');if(button){filter=button.dataset.orderFilter;applyFilter();}};}
  function applyFilter(){
    const host=document.getElementById('ordersAdmin');
    if(!host)return;
    host.querySelectorAll('[data-order-filter]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.orderFilter===filter)));
    const cards=[...host.querySelectorAll('.order-admin')];
    cards.forEach(card=>{card.hidden=filter!=='all'&&card.dataset.fulfillment!==filter;});
    BOARD.forEach(([id])=>{
      const n=host.querySelectorAll(`[data-column="${id}"] .order-admin:not([hidden])`).length;
      host.querySelector(`[data-count="${id}"]`).textContent=n;
      host.querySelector(`[data-summary="${id}"]`).textContent=n;
    });
    const history=host.querySelector('.order-history');
    const historyCount=history.querySelectorAll('.order-admin:not([hidden])').length;
    history.hidden=!historyCount;
    history.querySelector('[data-history-count]').textContent='('+historyCount+')';
    const empty=host.querySelector('#ordersFilterEmpty');
    empty.hidden=!cards.length||cards.some(card=>!card.hidden);
    empty.textContent=empty.hidden?'':filter==='pickup'?'No hay pedidos para retiro.':'No hay pedidos para entrega.';
  }
  function fmt(ts){if(!ts)return'';try{return new Intl.DateTimeFormat('es-MX',{dateStyle:'short',timeStyle:'short',timeZone:'America/Cancun'}).format(new Date(ts));}catch{return ''}}
  function itemHtml(i){const details=String(i.details||'').trim();return `<div class="order-item"><b>${Number(i.qty)||1}x ${esc(i.name)} · $${Number((Number(i.unitPrice)||0)*(Number(i.qty)||1)).toFixed(0)}</b>${details?`<small>${esc(details)}</small>`:''}</div>`;}
  function deliveryHtml(o){if(o.fulfillment==='pickup')return'';const route=o.route||{};const distance=Number(route.distanceKm);const eta=Number(route.durationMinutes);const fee=Number(o.deliveryFee||0);const refs=String(o.references||'').trim();return `<div class="order-delivery"><strong>Entrega</strong><br>${o.address?esc(o.address):'Sin dirección'}${refs?`<br><b>Acceso / referencias:</b> ${esc(refs)}`:''}<div class="order-route">${Number.isFinite(distance)&&distance>0?`<span class="order-pill">${distance.toFixed(1)} km</span>`:''}${Number.isFinite(eta)&&eta>0?`<span class="order-pill">ETA interno ${Math.round(eta)} min</span>`:''}${fee?`<span class="order-pill">Envío $${fee.toFixed(0)}</span>`:''}</div></div>`;}
  function orderCard(o,open){
    const active=!['delivered','cancelled'].includes(o.status);
    const next=NEXT[o.status];
    const locked=inFlight.has(String(o.id));
    const items=Array.isArray(o.items)?o.items:[];
    const details=`<details class="order-details"${open?' open':''}><summary>Ver detalles</summary><div class="order-items">${items.map(itemHtml).join('')}${o.generalModifiers?.details?itemHtml({name:'Complementos generales',qty:1,unitPrice:o.generalModifiers.total,details:o.generalModifiers.details}):''}</div>${deliveryHtml(o)}</details>`;
    return `<article class="order-admin${active?' active':''}" data-id="${esc(o.id)}" data-fulfillment="${o.fulfillment==='pickup'?'pickup':'delivery'}">
      <div class="order-top"><div><div class="order-code">${esc(o.code)}</div><b>${esc(o.name||'Cliente')}</b><br><span class="order-mode">${o.fulfillment==='pickup'?'Retiro':'Entrega'}</span></div><span class="order-status">${esc(LABELS[o.status]||o.status)}</span></div>
      <div class="order-meta">${fmt(o.createdAt)} · Total $${Number(o.total||0).toFixed(0)}<br>${esc(o.phone||'')}${o.payment?` · ${esc(o.payment)}`:''}${o.scheduledAt?`<br><b>Programado:</b> ${fmt(o.scheduledAt)}`:''}</div>
      ${details}${next||active?`<div class="order-actions">${next?`<button type="button" class="order-next" data-status="${next}"${locked?' disabled':''}>${BTN[next]||'AVANZAR'}</button>`:''}${active?`<button type="button" class="order-cancel" data-status="cancelled"${locked?' disabled':''}>CANCELAR</button>`:''}</div>`:''}</article>`;
  }
  function render(orders){
    const list=document.getElementById('ordersAdminList'),state=document.getElementById('ordersState');
    if(!list)return;
    const signature=JSON.stringify(orders);
    if(signature===lastOrders&&!list.hidden){state.hidden=true;return;}
    lastOrders=signature;
    const expanded=new Set([...list.querySelectorAll('.order-details[open]')].map(el=>el.closest('[data-id]').dataset.id));
    const groups=new Map(BOARD.map(([key])=>[key,[]]));
    const rest=[];
    for(const o of orders)(groups.get(o.status)||rest).push(o);
    for(const [key,items] of groups)list.querySelector(`[data-column="${key}"]`).innerHTML=items.map(o=>orderCard(o,expanded.has(String(o.id)))).join('');
    list.querySelector('[data-order-history]').innerHTML=rest.map(o=>orderCard(o,expanded.has(String(o.id)))).join('');
    state.textContent=orders.length?'':'No hay pedidos todavía.';
    state.hidden=!!orders.length;
    list.hidden=!orders.length;
    list.querySelectorAll('button[data-status]').forEach(btn=>btn.onclick=()=>change(btn.closest('.order-admin').dataset.id,btn.dataset.status,btn));
    applyFilter();
  }
  async function change(id,status,btn){
    if(inFlight.has(id)||(status==='cancelled'&&!confirm('¿Cancelar este pedido?')))return;
    inFlight.add(id);
    const old=btn.textContent;
    const card=btn.closest('.order-admin');
    card.querySelectorAll('button[data-status]').forEach(el=>el.disabled=true);
    btn.textContent='ACTUALIZANDO...';
    try{
      await api(API,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'order_status',id,status})});
      inFlight.delete(id);
      await load();
    }catch(e){alert(e.message);}
    finally{
      inFlight.delete(id);
      document.querySelectorAll('#ordersAdminList .order-admin').forEach(el=>{
        if(el.dataset.id===id)el.querySelectorAll('button[data-status]').forEach(b=>b.disabled=false);
      });
      if(btn.isConnected)btn.textContent=old;
    }
  }
  async function load(){
    ensure();
    const version=++requestVersion;
    const state=document.getElementById('ordersState');
    try{
      const d=await api(`${API}?action=orders&admin=1&t=${Date.now()}`);
      if(version===requestVersion)render(Array.isArray(d.orders)?d.orders:[]);
    }catch(e){
      if(version!==requestVersion)return;
      state.textContent=e.message;
      state.hidden=false;
    }
  }
  function start(){ensure();load();clearInterval(timer);timer=setInterval(()=>{if(document.visibilityState==='visible')load();},12000);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
