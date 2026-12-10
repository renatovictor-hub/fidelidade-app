(() => {
  if (document.getElementById('uxFinalModulesV7Styles')) return;

  const style=document.createElement('style');
  style.id='uxFinalModulesV7Styles';
  style.textContent=`
    .ux-virtual-view{display:none;max-width:1280px;margin:0 auto}
    body[data-ux-view="fidelidad"] #uxQrView,
    body[data-ux-view="menu"] #uxMenuView,
    body[data-ux-view="reportes"] #uxReportsView,
    body[data-ux-view="ajustes"] #uxSettingsView{display:block}
    body[data-ux-view="fidelidad"] #uxEmptyView,
    body[data-ux-view="menu"] #uxEmptyView,
    body[data-ux-view="reportes"] #uxEmptyView,
    body[data-ux-view="ajustes"] #uxEmptyView{display:none!important}

    body[data-ux-view="fidelidad"] .main-container,
    body[data-ux-view="fidelidad"] #ordersAdmin,
    body[data-ux-view="fidelidad"] #uxCoreToolbar,
    body[data-ux-view="menu"] .main-container,
    body[data-ux-view="menu"] #ordersAdmin,
    body[data-ux-view="reportes"] .main-container,
    body[data-ux-view="reportes"] #ordersAdmin,
    body[data-ux-view="ajustes"] .main-container,
    body[data-ux-view="ajustes"] #ordersAdmin{display:none!important}

    .ux-section-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:12px}
    .ux-panel{background:#fff;border:1px solid #ebe4ee;border-radius:16px;padding:16px;box-shadow:0 7px 20px rgba(55,24,70,.045)}
    .ux-panel h2{margin:0;color:#302438;font-size:19px}.ux-panel p{margin:6px 0 0;color:#625768;font-size:13px;line-height:1.55}
    .ux-span-12{grid-column:span 12}.ux-span-8{grid-column:span 8}.ux-span-7{grid-column:span 7}.ux-span-6{grid-column:span 6}.ux-span-5{grid-column:span 5}.ux-span-4{grid-column:span 4}
    .ux-mini-kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px}
    .ux-mini-kpi{background:#faf8fb;border:1px solid #eee7f1;border-radius:11px;padding:10px}
    .ux-mini-kpi small{display:block;font-size:11px;color:#625768;font-weight:700}.ux-mini-kpi b{display:block;font-size:19px;color:var(--tenant-primary,#6a0dad);margin-top:3px}
    .ux-table{display:grid;gap:7px;margin-top:12px}.ux-tr{display:grid;grid-template-columns:1.3fr 1fr .8fr;gap:8px;padding:11px 12px;border:1px solid #eee7f1;border-radius:10px;background:#faf8fb;font-size:13px;align-items:center}.ux-tr b{font-size:13px}
    .ux-chip{display:inline-flex;padding:5px 8px;border-radius:999px;background:color-mix(in srgb,var(--tenant-primary,#6b7280) 10%,white);color:var(--tenant-primary,#6a0dad);font-size:11px;font-weight:900}
    .ux-actions-row{display:flex;gap:7px;flex-wrap:wrap;margin-top:12px}.ux-actions-row button{width:auto!important;min-height:42px;padding:10px 12px!important;font-size:13px!important}
    .ux-report-bars{min-height:175px;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin:8px 0;padding:0;list-style:none}.ux-report-bars[hidden]{display:none}.ux-report-bars li{display:grid;grid-template-rows:1fr auto auto;gap:4px;text-align:center;min-width:0}.ux-report-bars li>div{position:relative;display:flex;align-items:flex-end;justify-content:center;min-height:100px;border-bottom:1px solid #eee7f1}.ux-report-bars i{position:absolute;width:80%;max-width:52px;background:linear-gradient(var(--tenant-accent,#9ca3af),var(--tenant-primary,#6b7280));border-radius:8px 8px 2px 2px}.ux-report-bars b{font-size:13px}.ux-report-bars time{white-space:nowrap;font-size:11px}
    .ux-settings-list{display:grid;gap:8px;margin-top:12px}
    #uxSettingsReviewsHost{margin-top:12px}
    #uxSettingsReviewsHost>.card{display:block!important;max-width:none!important;margin:0!important;box-shadow:none!important;padding:0!important;border:0!important}
    #uxSettingsReviewsHost>.card h3{font-size:14px!important;color:#3a2a42!important;margin:0 0 12px!important}.ux-setting{display:flex;justify-content:space-between;gap:10px;padding:11px;border:1px solid #eee7f1;border-radius:11px;background:#faf8fb}.ux-setting b{font-size:13px}.ux-setting small{display:block;color:#625768;font-size:11px;margin-top:2px}
    .ux-toggle{font-size:11px;font-weight:900;padding:5px 8px;border-radius:999px;background:#e9f8ef;color:#188b4f;align-self:center}
    .ux-toggle.off{background:#f3f3f3;color:#888}
    .ux-qr-box{display:grid;place-items:center;min-height:180px;background:linear-gradient(135deg,#faf7fc,#f0e7f7);border:1px dashed #d9c6e5;border-radius:14px;margin-top:12px}.ux-qr-box .icon{font-size:54px}.ux-qr-box b{display:block;text-align:center;font-size:15px}.ux-qr-box small{display:block;text-align:center;color:#625768;font-size:12px;margin-top:5px}
    .ux-caja-search{display:grid;grid-template-columns:1fr auto auto;gap:8px;margin-top:12px}.ux-caja-search input{min-width:0}.ux-caja-search button{width:auto!important}
    .ux-caja-client{display:none;margin-top:12px;padding:14px;border:1px solid #e9ddeb;border-radius:14px;background:#fbf8fd}.ux-caja-client.show{display:block}
    .ux-caja-client-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}.ux-caja-client-head h3{margin:0;font-size:20px;color:#34253c}.ux-caja-client-head p{margin:3px 0 0;font-size:12px;color:#685d6c}.ux-caja-points{font-size:24px;font-weight:900;color:var(--tenant-primary,#6a0dad)}
    .ux-caja-actions{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:12px}.ux-caja-actions button{font-size:13px!important;min-height:44px!important}
    .ux-caja-purchase{display:grid;grid-template-columns:1fr auto;gap:9px;align-items:end;margin-top:14px}.ux-caja-purchase label{display:block;font-weight:800;font-size:13px;margin-bottom:5px}.ux-caja-purchase input{min-height:44px}.ux-caja-preview{margin-top:8px;padding:10px 12px;background:#fff7d6;border-radius:10px;color:#6b5700;font-weight:800;font-size:13px}
    .ux-caja-rewards{margin-top:12px}.ux-caja-reward{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid #eee7f1}.ux-caja-reward:last-child{border-bottom:0}.ux-caja-reward button{width:auto!important;min-width:100px!important}
    .ux-caja-vip{margin-top:12px;padding:12px;border:1px solid #e8dcef;border-radius:12px;background:#fff}
    .ux-caja-vip h4{margin:0 0 8px;font-size:14px;color:#4a3554}.ux-caja-vip-list{display:grid;gap:8px}
    .ux-caja-vip-item{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px;border:1px solid #eee7f1;border-radius:10px;background:#faf8fb}
    .ux-caja-vip-item b{display:block;font-size:13px}.ux-caja-vip-item small{display:block;color:#706574;margin-top:3px}.ux-caja-vip-item button{width:auto!important;min-width:126px!important}
    .ux-caja-vip-pending{border-color:#d7b8ef;background:#fbf6ff}


    .ux-fid-tabs{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:8px;margin-bottom:12px;background:#fff;border:1px solid #ebe4ee;border-radius:16px;padding:9px}
    .ux-fid-tabs button{min-height:44px!important;border:1px solid #e9e1ed!important;background:#fff!important;color:#5c4d62!important;font-size:13px!important;font-weight:850!important}
    .ux-fid-tabs button.active{background:linear-gradient(135deg,var(--tenant-primary,#6b7280),var(--tenant-accent,#9ca3af))!important;color:#fff!important;border-color:transparent!important}
    .ux-fid-pane{display:none}.ux-fid-pane.active{display:block}
    .ux-fid-config-host{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:12px}
    #uxFidelityVipHost{display:block!important;margin-top:12px}
    #uxFidelityVipHost>#nivelesVipAdminCard{display:block!important;width:100%!important;max-width:none!important;margin:0!important;box-sizing:border-box!important;min-height:0!important;box-shadow:none!important}
    .ux-fid-config-host>.card{display:block!important;max-width:none!important;margin:0!important;min-height:100%;box-shadow:none!important}
    .ux-fid-rule{padding:12px;border:1px solid #eee7f1;border-radius:12px;background:#faf8fb;margin-top:12px}
    .ux-fid-rule b{display:block;font-size:14px}.ux-fid-rule small{display:block;font-size:12px;color:#665b6b;margin-top:4px}
    .ux-fid-history{display:grid;gap:8px;margin-top:12px;max-height:520px;overflow:auto}.ux-fid-history .historico-item{margin:0}
    @media(max-width:1000px){.ux-span-8,.ux-span-7,.ux-span-6,.ux-span-5,.ux-span-4{grid-column:span 12}.ux-mini-kpis{grid-template-columns:repeat(2,1fr)}}
    @media(max-width:780px){.ux-section-grid{display:block}.ux-panel{margin-bottom:9px;padding:13px;border-radius:14px}.ux-mini-kpis{grid-template-columns:1fr 1fr}.ux-tr{grid-template-columns:1fr}.ux-fid-tabs{grid-template-columns:1fr 1fr}.ux-fid-config-host{grid-template-columns:1fr}}
  `;
  document.head.appendChild(style);

  const sidebar=document.getElementById('uxSidebar');
  const nav=sidebar?.querySelector('.ux-nav');

  function norm(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()}
  const TITLES={fidelidad:['Fidelidad','Registra compras, canjea beneficios y administra el programa.'],menu:['Menú','Productos, categorías, precios y disponibilidad.'],reportes:['Reportes','Indicadores de clientes, fidelidad y pedidos.'],ajustes:['Ajustes','Empresa, módulos y configuración general.']};

  function setTitle(view){
    const t=TITLES[view];if(!t)return;
    const h=document.querySelector('#uxTopbar .ux-title h1'),p=document.querySelector('#uxTopbar .ux-title p');
    if(h)h.textContent=t[0];if(p)p.textContent=t[1];
  }
  function setActive(view){
    document.querySelectorAll('#uxSidebar .ux-nav button').forEach(b=>b.classList.remove('active'));
    const map={fidelidad:'Fidelidad',menu:'Menú',reportes:'Reportes',ajustes:'Ajustes'};
    [...document.querySelectorAll('#uxSidebar .ux-nav button')].find(b=>norm(b.textContent)===norm(map[view]))?.classList.add('active');
  }
  function showVirtual(view){
    try{sessionStorage.setItem('uai_admin_view',view)}catch(_){ }
    document.body.dataset.uxView=view;
    if(view==='fidelidad'){
      try{sessionStorage.removeItem('uai_admin_sub_fidelidad')}catch(_){}
      const legacyToolbar=document.getElementById('uxCoreToolbar');
      if(legacyToolbar)legacyToolbar.style.setProperty('display','none','important');
    }
    document.getElementById('uxEmptyView')?.classList.remove('show');
    setTitle(view);setActive(view);document.body.classList.remove('ux-drawer');window.scrollTo({top:0,behavior:'auto'});syncAll();
  }

  const anchor=document.querySelector('.main-container')||document.body.lastElementChild;
  const qr=document.createElement('section');qr.id='uxQrView';qr.className='ux-virtual-view';qr.innerHTML="\n<div class=\"ux-fid-tabs\" id=\"uxFidTabs\">\n  <button type=\"button\" data-fid-tab=\"register\" class=\"active\">Registrar compra</button>\n  <button type=\"button\" data-fid-tab=\"redeem\">Canjear recompensa</button>\n  <button type=\"button\" data-fid-tab=\"history\">Movimientos</button>\n  <button type=\"button\" data-fid-tab=\"missions\">Misiones</button>\n  <button type=\"button\" data-fid-tab=\"automations\">Automatizaciones</button>\n  <button type=\"button\" data-fid-tab=\"results\">Resultados</button>\n  <button type=\"button\" data-fid-tab=\"vip\">Niveles VIP</button>\n  <button type=\"button\" data-fid-tab=\"config\">Configuración</button>\n</div>\n<div class=\"ux-fid-pane active\" data-fid-pane=\"register\">\n  <div class=\"ux-section-grid\">\n    <div class=\"ux-panel ux-span-12\">\n      <h2>Registrar compra</h2>\n      <p>Identifica al cliente por teléfono, ID o QR y suma sus puntos.</p>\n      <div class=\"ux-caja-search\">\n        <input id=\"uxCajaLookup\" placeholder=\"Teléfono o ID del cliente\">\n        <button class=\"btn-secondary\" id=\"uxCajaScanner\">📷 QR</button>\n        <button class=\"btn-primary\" id=\"uxCajaBuscar\">BUSCAR</button>\n      </div>\n      <div class=\"ux-caja-client\" id=\"uxCajaClient\">\n        <div class=\"ux-caja-client-head\">\n          <div><h3 id=\"uxCajaName\">Cliente</h3><p id=\"uxCajaMeta\">—</p></div>\n          <div class=\"ux-caja-points\"><span id=\"uxCajaPoints\">0</span> pts</div>\n        </div>\n        <div class=\"ux-caja-purchase\">\n          <div><label>Valor de la compra (MXN)</label><input id=\"uxCajaPurchase\" type=\"number\" min=\"1\" step=\"0.01\" placeholder=\"Ej. 350\"></div>\n          <button class=\"btn-primary\" id=\"uxCajaConfirm\">REGISTRAR COMPRA</button>\n        </div>\n        <div class=\"ux-caja-preview\" id=\"uxCajaPreview\">Ingresa el valor de la compra.</div>\n        <div class=\"ux-fid-rule\"><b>Regla actual</b><small>MX$10 de compra = 1 punto. Los Puntos Bonus pueden multiplicar este valor según la configuración.</small></div>\n        <div id=\"uxCajaVipBenefits\" class=\"ux-caja-vip\"><div class=\"ux-crm-empty\">Beneficios VIP aparecerán aquí al identificar al cliente.</div></div>\n        <div class=\"ux-caja-actions\">\n          <button class=\"btn-secondary\" id=\"uxCajaRewards\">🎁 Canjear recompensa</button>\n          <button class=\"btn-secondary\" id=\"uxCajaHistory\">🧾 Ver movimientos</button>\n        </div>\n      </div>\n    </div>\n  </div>\n</div>\n<div class=\"ux-fid-pane\" data-fid-pane=\"redeem\">\n  <div class=\"ux-section-grid\">\n    <div class=\"ux-panel ux-span-12\">\n      <h2>Canjear recompensa</h2>\n      <p id=\"uxRedeemIntro\">Selecciona primero un cliente en Registrar compra.</p>\n      <div class=\"ux-caja-rewards\" id=\"uxCajaRewardsList\"><div class=\"ux-crm-empty\">Selecciona un cliente para ver las recompensas disponibles.</div></div>\n    </div>\n    <div class=\"ux-panel ux-span-12\" id=\"uxVipRequestsPanel\">\n      <div id=\"uxVipRequestsHost\"></div>\n    </div>\n  </div>\n</div>\n<div class=\"ux-fid-pane\" data-fid-pane=\"history\">\n  <div class=\"ux-panel\">\n    <h2>Movimientos</h2>\n    <p id=\"uxFidHistoryIntro\">Consulta compras, puntos acreditados y canjes del cliente seleccionado.</p>\n    <div class=\"ux-actions-row\"><button class=\"btn-secondary\" id=\"uxFidHistoryRefresh\">ACTUALIZAR</button></div>\n    <div class=\"ux-fid-history\" id=\"uxFidHistoryList\"><div class=\"ux-crm-empty\">Selecciona un cliente en Registrar compra.</div></div>\n  </div>\n</div>\n<div class=\"ux-fid-pane\" data-fid-pane=\"missions\"><div id=\"uxFidMissionsHost\"></div></div>\n<div class=\"ux-fid-pane\" data-fid-pane=\"automations\"><div id=\"uxFidAutomationsHost\"></div></div>\n<div class=\"ux-fid-pane\" data-fid-pane=\"results\"><div id=\"uxFidResultsHost\"></div></div>\n<div class=\"ux-fid-pane\" data-fid-pane=\"vip\">\n  <div class=\"ux-panel\">\n    <h2>Niveles VIP</h2>\n    <p>Configura los puntos necesarios para cada nivel y los beneficios que cada cliente puede canjear.</p>\n    <div class=\"ux-fid-config-host\" id=\"uxFidelityVipHost\"></div>\n  </div>\n</div>\n<div class=\"ux-fid-pane\" data-fid-pane=\"config\">\n  <div class=\"ux-panel\">\n    <h2>Configuración de fidelidad</h2>\n    <p>Ajustes que no necesitas modificar durante la operación diaria.</p>\n    <div class=\"ux-fid-rule\"><b>Regla base de puntos</b><small>Actualmente: MX$10 = 1 punto. Los multiplicadores de Puntos Bonus se aplican sobre esta base.</small></div>\n    <div class=\"ux-fid-config-host\" id=\"uxFidelityConfigHost\"></div>\n  </div>\n</div>";
  anchor.parentNode.insertBefore(qr,anchor);

  const reports=document.createElement('section');reports.id='uxReportsView';reports.className='ux-virtual-view';reports.innerHTML=`
    <div class="ux-section-grid">
      <div class="ux-panel ux-span-12"><h2>Visión del negocio</h2><p>Resumen con datos que ya existen en el sistema. Las métricas financieras avanzadas se activarán cuando haya historial consolidado suficiente.</p><div class="ux-mini-kpis"><div class="ux-mini-kpi"><small>Clientes</small><b id="uxRepClients">—</b></div><div class="ux-mini-kpi"><small>Pedidos activos</small><b id="uxRepActive">—</b></div><div class="ux-mini-kpi"><small>Recompensas</small><b id="uxRepRewards">—</b></div><div class="ux-mini-kpi"><small>Ofertas activas</small><b id="uxRepOffers">—</b></div></div></div>
      <div class="ux-panel ux-span-8"><h2>Actividad semanal</h2><p>Pedidos registrados por día en los últimos 7 días, sin cancelados. Hoy puede estar incompleto (hora de Cancún).</p><div id="uxReportStatus" role="status">Cargando actividad…</div><ol id="uxReportBars" class="ux-report-bars" aria-label="Pedidos por día" hidden></ol><div class="ux-actions-row"><button class="btn-secondary" id="uxReportRefresh" type="button">ACTUALIZAR</button></div></div>
      <div class="ux-panel ux-span-4"><h2>Módulos</h2><p>Indicadores separados según los módulos contratados por cada empresa.</p><div class="ux-settings-list"><div class="ux-setting"><div><b>Fidelidad</b><small>Clientes, puntos, recompensas</small></div><span class="ux-toggle" id="uxModuleLoyalty">Activo</span></div><div class="ux-setting"><div><b>Delivery</b><small>Pedidos, rutas y entrega</small></div><span class="ux-toggle" id="uxModuleDelivery">Activo</span></div></div></div>
    </div>`;
  anchor.parentNode.insertBefore(reports,anchor);
  let weeklyActivityLoading=false,weeklyActivityAttempted=false;
  async function loadWeeklyActivity(){
    if(weeklyActivityLoading)return;
    weeklyActivityLoading=true;weeklyActivityAttempted=true;
    const status=reports.querySelector('#uxReportStatus'),bars=reports.querySelector('#uxReportBars'),button=reports.querySelector('#uxReportRefresh');
    button.disabled=true;bars.hidden=true;bars.replaceChildren();status.textContent='Cargando actividad…';
    try {
      const response=await fetch('/api/stats?action=weekly_orders',{cache:'no-store'});
      const data=await response.json();
      if(!response.ok||!Array.isArray(data.days)||data.days.length!==7)throw new Error('No se pudo cargar la actividad');
      const days=data.days.map(day=>{
        const date=new Date(day?.date+'T00:00:00.000Z');
        if(!/^\d{4}-\d{2}-\d{2}$/.test(day?.date)||!Number.isFinite(date.getTime())||!Number.isSafeInteger(day.total)||day.total<0)throw new Error('Datos de actividad inválidos');
        return {date,total:day.total};
      });
      const max=Math.max(...days.map(day=>day.total));
      if(!max){status.textContent='No hay pedidos registrados en los últimos 7 días.';return;}
      const dateFormat=new Intl.DateTimeFormat('es-MX',{day:'numeric',month:'numeric',timeZone:'UTC'});
      days.forEach(({date,total})=>{
        const cell=document.createElement('li'),holder=document.createElement('div'),bar=document.createElement('i'),value=document.createElement('b'),label=document.createElement('time');
        holder.setAttribute('aria-hidden','true');
        bar.style.height=(100*total/max)+'%';
        holder.append(bar);value.textContent=String(total);
        label.dateTime=date.toISOString().slice(0,10);label.textContent=dateFormat.format(date);
        cell.append(holder,value,label);bars.append(cell);
      });
      status.textContent='';bars.hidden=false;
    }catch(_){status.textContent='No se pudo cargar la actividad semanal. Pulsa Actualizar para reintentar.';}
    finally{weeklyActivityLoading=false;button.disabled=false;}
  }
  reports.querySelector('#uxReportRefresh').addEventListener('click',loadWeeklyActivity);


  const menuView=document.createElement('section');menuView.id='uxMenuView';menuView.className='ux-virtual-view';
  anchor.parentNode.insertBefore(menuView,anchor);

  const settings=document.createElement('section');settings.id='uxSettingsView';settings.className='ux-virtual-view';settings.innerHTML=`
    <div class="ux-section-grid">
      <div class="ux-panel ux-span-7"><h2>Empresa</h2><p>Base para personalización por empresa en el modelo SaaS.</p><div class="ux-settings-list"><div class="ux-setting"><div><b id="uxRestaurantIdentity">Restaurante</b><small>Empresa activa</small></div><span class="ux-chip">Tenant</span></div><div class="ux-setting"><div><b>Identidad visual</b><small>Logo, colores y nombre por empresa</small></div><span class="ux-toggle">Preparado</span></div><div class="ux-setting"><div><b>Reglas de fidelidad</b><small>Puntos, níveis e recompensas</small></div><span class="ux-toggle">Activo</span></div><div class="ux-setting"><div><b>Delivery</b><small>Módulo adicional contratado</small></div><span class="ux-toggle" id="uxSettingsModuleDelivery">Activo</span></div></div></div>
      <div class="ux-panel ux-span-5"><h2>Contacto del restaurante</h2><p>Número utilizado por promociones, pedidos y beneficios VIP por WhatsApp.</p><div style="display:grid;grid-template-columns:1fr auto;gap:8px;margin-top:12px;align-items:end"><div><label style="display:block;font-size:12px;font-weight:800;margin-bottom:5px">WhatsApp con código de país</label><input id="uxRestaurantWhatsApp" inputmode="tel" placeholder="Ej. 5210000000000"></div><button class="btn-primary" id="uxSaveRestaurantWhatsApp" style="width:auto!important">GUARDAR</button></div><div id="uxRestaurantWhatsAppState" style="font-size:11px;color:#6b6170;margin-top:7px"></div></div>

      <div class="ux-panel ux-span-12"><h2>Diagnóstico de instalación</h2><p>Verifica que esta instalación tenga su infraestructura propia antes de entregar el sistema al restaurante.</p><div id="uxInstallStatus" class="ux-settings-list"><div class="ux-setting"><div><b>Comprobando configuración…</b><small>Firebase, OneSignal, Google y sesiones</small></div><span class="ux-toggle">...</span></div></div></div>
      <div class="ux-panel ux-span-12"><h2>Seguridad y operación</h2><p>Elementos que deben activarse antes del lanzamiento comercial.</p><div class="ux-settings-list"><div class="ux-setting"><div><b>Contraseña del dashboard</b><small>Protegida por sesión administrativa</small></div><span class="ux-toggle">Protegida</span></div><div class="ux-setting"><div><b>Producción</b><small>No modificada por estos cambios</small></div><span class="ux-toggle">Protegida</span></div><div class="ux-setting"><div><b>Logs</b><small>Diagnóstico disponible</small></div><span class="ux-toggle">Activo</span></div></div></div>
      <details class="ux-panel ux-span-12" id="uxDeliverySettings" hidden><summary style="cursor:pointer;font-weight:800">Configuración de envío</summary><div id="uxDeliverySettingsView" style="margin-top:12px"></div></details>
      <div class="ux-panel ux-span-12"><h2>Opiniones y Google Reviews</h2><p>Configuración de solicitudes de reseña.</p><div id="uxSettingsReviewsHost"></div></div>
    </div>`;
  anchor.parentNode.insertBefore(settings,anchor);

  const deliverySettings=settings.querySelector('#uxDeliverySettings');
  deliverySettings.addEventListener('toggle',()=>{
    if(deliverySettings.open&&!deliverySettings.hidden){
      window.restaurantDeliveryAdmin?.mount(deliverySettings.querySelector('#uxDeliverySettingsView'));
    }
  });

  function numText(id){const t=document.getElementById(id)?.textContent||'';const m=t.replace(/\./g,'').match(/\d+/);return m?m[0]:'—'}
  function moveSettingsCards(){
    const host=document.getElementById('uxSettingsReviewsHost');
    const reviews=document.getElementById('reviewsConfigAdminCard');
    if(host&&reviews&&reviews.parentElement!==host)host.appendChild(reviews);
  }

  let deploymentConfig=null;
  async function loadDeploymentConfig(){
    if(deploymentConfig)return deploymentConfig;
    try{
      const r=await fetch('/api/cliente?action=public_config&t='+Date.now(),{cache:'no-store'});
      const d=await r.json();if(!r.ok)throw new Error(d.error||'Error');
      deploymentConfig=d;
      const name=d.name||d.short_name||'Restaurante';
      const identity=document.getElementById('uxRestaurantIdentity');if(identity)identity.textContent=name;
      const loyalty=d.modules?.loyalty!==false,delivery=d.modules?.delivery===true;
      [['uxModuleLoyalty',loyalty],['uxModuleDelivery',delivery],['uxSettingsModuleDelivery',delivery]].forEach(([id,on])=>{
        const el=document.getElementById(id);if(!el)return;el.textContent=on?'Activo':'No contratado';el.classList.toggle('off',!on);
      });
      deliverySettings.hidden=!delivery;
      document.querySelectorAll('#uxSidebar .ux-nav button, #uxMobileNav button[data-view="pedidos"]').forEach(btn=>{
        const t=norm(btn.textContent);
        if(!delivery&&(t.includes('pedido')||t.includes('entrega')||t.includes('menu')||t.includes('menú')||t.includes('envio')))btn.style.display='none';
      });
      if(!delivery&&['pedidos','menu'].includes(document.body.dataset.uxView||''))showVirtual('fidelidad');
      return d;
    }catch(_){return null}
  }

  let restaurantContactLoaded=false;
  async function loadRestaurantContact(){
    if(restaurantContactLoaded)return;
    const input=document.getElementById('uxRestaurantWhatsApp'),state=document.getElementById('uxRestaurantWhatsAppState');
    if(!input)return;
    try{
      const r=await fetch('/api/sendpush?config=restaurant_contact&t='+Date.now(),{cache:'no-store'});
      const d=await r.json(); if(!r.ok)throw new Error(d.error||'Error');
      input.value=String(d.config?.whatsapp||deploymentConfig?.whatsapp||'');
      if(state)state.textContent='Este número se usa en todo el flujo de WhatsApp.';
      restaurantContactLoaded=true;
    }catch(e){if(state)state.textContent='No se pudo cargar el WhatsApp.'}
  }
  async function saveRestaurantContact(){
    const input=document.getElementById('uxRestaurantWhatsApp'),state=document.getElementById('uxRestaurantWhatsAppState'),btn=document.getElementById('uxSaveRestaurantWhatsApp');
    const whatsapp=String(input?.value||'').replace(/\D/g,'');
    if(whatsapp.length<10)return alert('Ingresa un número de WhatsApp válido con código de país.');
    if(btn){btn.disabled=true;btn.textContent='GUARDANDO...'}
    try{
      const r=await fetch('/api/sendpush',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'save_config',config:'restaurant_contact',value:{whatsapp}})});
      const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'Error');
      if(input)input.value=d.config?.whatsapp||whatsapp;
      if(state)state.textContent='✅ WhatsApp guardado y activo en cliente, pedidos y beneficios.';
    }catch(e){if(state)state.textContent='❌ '+e.message}
    finally{if(btn){btn.disabled=false;btn.textContent='GUARDAR'}}
  }

  let installStatusLoaded=false;
  async function loadInstallationStatus(force=false){
    if(installStatusLoaded&&!force)return;
    const box=document.getElementById('uxInstallStatus');if(!box)return;
    box.innerHTML='<div class="ux-setting"><div><b>Comprobando configuración…</b><small>Firebase, OneSignal, Google y sesiones</small></div><span class="ux-toggle">...</span></div>';
    try{
      const r=await fetch('/api/cliente?action=installation_status&t='+Date.now(),{cache:'no-store'}),d=await r.json().catch(()=>({}));
      if(!r.ok)throw new Error(d.error||'No se pudo verificar la instalación');
      installStatusLoaded=true;
      box.innerHTML=(d.items||[]).map(x=>'<div class="ux-setting"><div><b>'+String(x.label||'')+'</b><small>'+String(x.detail||'')+'</small></div><span class="ux-toggle '+(x.ok?'':'off')+'">'+(x.ok?'LISTO':'FALTA')+'</span></div>').join('')+
        '<div class="ux-setting"><div><b>Estado general</b><small>'+(d.ready?'Esta instalación está lista para operar.':'Completa los elementos marcados como FALTA antes de entregar al cliente.')+'</small></div><span class="ux-toggle '+(d.ready?'':'off')+'">'+(d.ready?'LISTO':'REVISAR')+'</span></div>';
    }catch(e){
      box.innerHTML='<div class="ux-setting"><div><b>No se pudo verificar</b><small>'+String(e.message||'Error')+'</small></div><span class="ux-toggle off">ERROR</span></div>';
    }
  }

  function syncAll(){
    moveSettingsCards();loadDeploymentConfig();
    if(document.body.dataset.uxView==='reportes'&&!weeklyActivityAttempted)loadWeeklyActivity();
    if(document.body.dataset.uxView==='ajustes'){
      loadRestaurantContact();loadInstallationStatus();
      const btn=document.getElementById('uxSaveRestaurantWhatsApp');
      if(btn&&!btn.dataset.bound){btn.dataset.bound='1';btn.onclick=saveRestaurantContact}
    }
    if(document.body.dataset.uxView==='menu')window.restaurantMenuAdmin?.mount(menuView);
    const clients=numText('totalClientes');
    const rewards=document.querySelectorAll('#listaRecompensas .reward-item').length;
    const offers=document.querySelectorAll('#listaPromos .promo-item').length;
    const active=document.querySelectorAll('#ordersAdminList .order-admin.active').length;
    const current=document.getElementById('clienteNome')?.textContent?.trim()||'—';
    const points=numText('clientePuntos');
    [['uxRepClients',clients],['uxRepRewards',rewards],['uxRepOffers',offers],['uxRepActive',active]].forEach(([id,v])=>{const el=document.getElementById(id);if(el)el.textContent=String(v)});
  }


  let fidPesosPorPunto=10;
  async function loadFidelityBaseRule(){
    try{
      const r=await fetch('/api/sendpush?config=loyalty_base&t='+Date.now(),{cache:'no-store'});
      const d=await r.json();
      if(!r.ok)throw new Error(d.error||'Error');
      fidPesosPorPunto=Math.max(1,Number(d.config?.pesos_por_punto||10));
      try{PESOS_POR_PONTO=fidPesosPorPunto}catch(_){}
    }catch(_){fidPesosPorPunto=10}
    const txt=document.getElementById('uxCajaRuleText');
    if(txt)txt.textContent='MX$'+fidPesosPorPunto+' de compra = 1 punto base. Los Puntos Bonus pueden multiplicar este valor.';
    const amount=Number(document.getElementById('uxCajaPurchase')?.value||0);
    const prev=document.getElementById('uxCajaPreview');
    if(prev&&amount>0)prev.textContent='⭐ '+Math.floor(amount/fidPesosPorPunto)+' puntos base';
  }

  function showFidTab(tab){
    const valid=['register','redeem','history','missions','automations','results','vip','config'];
    if(!valid.includes(tab))tab='register';
    document.querySelectorAll('#uxFidTabs [data-fid-tab]').forEach(b=>b.classList.toggle('active',b.dataset.fidTab===tab));
    document.querySelectorAll('#uxQrView [data-fid-pane]').forEach(p=>p.classList.toggle('active',p.dataset.fidPane===tab));
    try{sessionStorage.setItem('uai_fidelity_tab',tab)}catch(_){}
    if(tab==='redeem'){cajaLoadRewards();mountFidelityBenefitRequests();}
    if(tab==='history')loadFidelityHistory();
    if(tab==='missions'&&typeof window.loadFidMissions==='function')window.loadFidMissions();
    if(tab==='automations'&&typeof window.loadFidAutomations==='function')window.loadFidAutomations();
    if(tab==='results'&&typeof window.loadFidResults==='function')window.loadFidResults();
    if(tab==='vip')mountFidelityVip();
    else{
      const vipCard=document.getElementById('nivelesVipAdminCard');
      const staging=document.getElementById('vipHiddenStaging');
      if(vipCard&&staging&&vipCard.parentNode!==staging)staging.appendChild(vipCard);
    }
    if(tab==='config'){mountFidelityConfig();loadFidelityBaseRule();}
    if(tab==='register')loadFidelityBaseRule();
  }

  function mountFidelityBenefitRequests(){
    const host=document.getElementById('uxVipRequestsHost');
    const card=document.getElementById('vipBenefitRequestsCard');
    if(host&&card&&card.parentNode!==host)host.appendChild(card);
    if(card)card.style.display='block';
  }

  function mountFidelityVip(){
    const host=document.getElementById('uxFidelityVipHost');
    if(!host)return;
    const card=document.getElementById('nivelesVipAdminCard');
    if(!card)return;
    if(card.parentNode!==host)host.appendChild(card);
    card.style.display='block';
  }

  function mountFidelityConfig(){
    const host=document.getElementById('uxFidelityConfigHost');
    if(!host)return;
    ['bonusPontosAdminCard','referidosAdminCard'].forEach(id=>{
      const card=document.getElementById(id);
      if(card&&card.parentNode!==host)host.appendChild(card);
    });
  }

  async function loadFidelityHistory(){
    const box=document.getElementById('uxFidHistoryList');
    const intro=document.getElementById('uxFidHistoryIntro');
    if(!box)return;
    let client=null;
    try{client=typeof clienteSelecionado!=='undefined'?clienteSelecionado:null}catch(_){}
    if(!client?.uid){
      box.innerHTML='<div class="ux-crm-empty">Selecciona un cliente en Registrar compra.</div>';
      if(intro)intro.textContent='Consulta compras, puntos acreditados y canjes del cliente seleccionado.';
      return;
    }
    if(intro)intro.textContent=(client.nome||'Cliente')+' · '+(client.telefone||client.uid);
    box.innerHTML='<div class="ux-crm-empty">Cargando movimientos…</div>';
    try{
      const res=await fetch('/api/historico?uid='+encodeURIComponent(client.uid)+'&t='+Date.now(),{cache:'no-store'});
      const data=await res.json();
      if(!res.ok)throw new Error(data.error||'Error');
      const items=Array.isArray(data.transacoes)?data.transacoes:[];
      box.innerHTML=items.length?items.map(item=>{
        const sign=String(item.tipo||'').toLowerCase()==='debito'?'-':'+';
        const dt=item.data?new Date(item.data).toLocaleString('es-MX'):'';
        return '<div class="historico-item"><div class="historico-top"><strong>'+sign+Number(item.pontos||0)+' puntos</strong><span>'+dt+'</span></div><div>Compra: $'+Number(item.valor_compra||0).toLocaleString('es-MX',{maximumFractionDigits:2})+' MXN</div><div style="font-size:12px;color:#777">Saldo: '+Number(item.saldo_anterior||0)+' → '+Number(item.saldo_novo||0)+'</div></div>';
      }).join(''):'<div class="ux-crm-empty">Sin movimientos.</div>';
    }catch(_){box.innerHTML='<div class="ux-crm-empty">No se pudieron cargar los movimientos.</div>'}
  }

  document.getElementById('uxFidTabs').addEventListener('click',e=>{
    const b=e.target.closest('[data-fid-tab]');
    if(b)showFidTab(b.dataset.fidTab);
  });

  async function cajaSelectClient(value){
    const input=document.getElementById('clienteUid');
    if(!input||typeof buscarCliente!=='function')return false;
    input.value=String(value||'').trim();
    if(!input.value)return false;
    await buscarCliente();
    if(typeof clienteSelecionado==='undefined'||!clienteSelecionado)return false;
    document.getElementById('uxCajaName').textContent=clienteSelecionado.nome||'Sin nombre';
    document.getElementById('uxCajaMeta').textContent=(clienteSelecionado.telefone||'Sin teléfono')+' · '+(clienteSelecionado.uid||'');
    document.getElementById('uxCajaPoints').textContent=String(Number(clienteSelecionado.pontos||0));
    document.getElementById('uxCajaClient').classList.add('show');
    const intro=document.getElementById('uxRedeemIntro');if(intro)intro.textContent=(clienteSelecionado.nome||'Cliente')+' · '+Number(clienteSelecionado.pontos||0)+' puntos disponibles';
    await cajaLoadVipBenefits(clienteSelecionado.uid);
    return true;
  }

  async function adminVipAction(action,payload){
    const r=await fetch('/api/fidelidad-growth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...payload})});
    const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'No se pudo procesar el beneficio');return d;
  }

  async function cajaLoadVipBenefits(uid){
    const box=document.getElementById('uxCajaVipBenefits');if(!box||!uid)return;
    box.innerHTML='<div class="ux-crm-empty">Cargando beneficios VIP…</div>';
    try{
      const [clientRes,adminRes]=await Promise.all([
        fetch('/api/fidelidad-growth?uid='+encodeURIComponent(uid)+'&t='+Date.now(),{cache:'no-store'}),
        fetch('/api/fidelidad-growth?t='+Date.now(),{cache:'no-store'})
      ]);
      const client=await clientRes.json(),admin=await adminRes.json();
      if(!clientRes.ok)throw new Error(client.error||'No se pudieron cargar los beneficios');
      const benefits=(client.benefits||[]).filter(b=>b.available);
      const pending=(adminRes.ok?(admin.benefit_requests||[]):[]).filter(r=>String(r.uid)===String(uid));
      let html='<h4>👑 Beneficios VIP</h4><div class="ux-caja-vip-list">';
      if(pending.length){
        html+=pending.map(r=>'<div class="ux-caja-vip-item ux-caja-vip-pending"><div><b>Solicitud pendiente · '+String(r.benefit_title||'Beneficio')+'</b><small>'+String(r.benefit_text||'')+' · '+String(r.channel||'solicitud')+'</small></div><div style="display:flex;gap:6px"><button class="btn-success" data-vip-confirm="'+String(r.id)+'">CONFIRMAR</button><button class="btn-secondary" data-vip-reject="'+String(r.id)+'">RECHAZAR</button></div></div>').join('');
      }
      if(benefits.length){
        html+=benefits.map(b=>'<div class="ux-caja-vip-item"><div><b>'+String(b.icon||'🎁')+' '+String(b.title||'Beneficio')+'</b><small>'+String(b.text||'')+' · '+Number(b.remaining||0)+' disponible(s)</small></div><button class="btn-primary" data-vip-apply="'+String(b.id)+'">USAR AHORA</button></div>').join('');
      }
      if(!pending.length&&!benefits.length)html+='<div class="ux-crm-empty">Este cliente no tiene beneficios VIP disponibles.</div>';
      box.innerHTML=html+'</div>';
      box.querySelectorAll('[data-vip-confirm]').forEach(btn=>btn.onclick=async()=>{
        btn.disabled=true;try{await adminVipAction('confirm_vip_benefit',{id:btn.dataset.vipConfirm});await cajaLoadVipBenefits(uid)}catch(e){alert(e.message)}finally{btn.disabled=false}
      });
      box.querySelectorAll('[data-vip-reject]').forEach(btn=>btn.onclick=async()=>{
        btn.disabled=true;try{await adminVipAction('reject_vip_benefit',{id:btn.dataset.vipReject});await cajaLoadVipBenefits(uid)}catch(e){alert(e.message)}finally{btn.disabled=false}
      });
      box.querySelectorAll('[data-vip-apply]').forEach(btn=>btn.onclick=async()=>{
        btn.disabled=true;btn.textContent='APLICANDO...';
        try{
          const req=await adminVipAction('request_vip_benefit',{uid,benefit_id:btn.dataset.vipApply,channel:'counter'});
          await adminVipAction('confirm_vip_benefit',{id:req.request_id});
          await cajaLoadVipBenefits(uid);
        }catch(e){alert(e.message);btn.disabled=false;btn.textContent='USAR AHORA'}
      });
    }catch(e){box.innerHTML='<div class="ux-crm-empty">No se pudieron cargar los beneficios VIP.</div>'}
  }

  async function cajaLoadRewards(){
    const box=document.getElementById('uxCajaRewardsList');
    box.classList.add('show');
    box.innerHTML='<div class="ux-crm-empty">Cargando recompensas…</div>';
    try{
      const res=await fetch('/api/recompensas?t='+Date.now(),{cache:'no-store'});
      const data=await res.json();
      if(!res.ok)throw new Error(data.error||'Error');
      const items=(Array.isArray(data.recompensas)?data.recompensas:[]).filter(i=>i.ativa!==false);
      box.innerHTML=items.length?items.map(i=>
        '<div class="ux-caja-reward"><div><b>'+String(i.nome||'Recompensa')+'</b><small>'+Number(i.pontos||0)+' pts</small></div>'+
        '<button class="btn-success" data-caja-redeem="'+String(i.id)+'" data-name="'+String(i.nome||'Recompensa').replace(/"/g,'&quot;')+'" data-points="'+Number(i.pontos||0)+'">CANJEAR</button></div>'
      ).join(''):'<div class="ux-crm-empty">No hay recompensas activas.</div>';
      box.querySelectorAll('[data-caja-redeem]').forEach(btn=>{
        btn.onclick=async()=>{
          if(typeof window.resgatarRecompensa!=='function')return alert('No se pudo abrir el canje.');
          await window.resgatarRecompensa(btn.dataset.cajaRedeem,btn.dataset.name,Number(btn.dataset.points),btn);
          if(typeof clienteSelecionado!=='undefined'&&clienteSelecionado){
            document.getElementById('uxCajaPoints').textContent=String(Number(clienteSelecionado.pontos||0));
          }
        };
      });
    }catch(_){box.innerHTML='<div class="ux-crm-empty">No se pudieron cargar las recompensas.</div>'}
  }

  window.openCajaFidelidadForClient=async function(uid){
    showVirtual('fidelidad');
    showFidTab('register');
    document.getElementById('uxCajaLookup').value=uid||'';
    await cajaSelectClient(uid);
    setTimeout(()=>document.getElementById('uxCajaPurchase')?.focus(),50);
  };

  document.getElementById('uxCajaBuscar').onclick=()=>cajaSelectClient(document.getElementById('uxCajaLookup').value);
  document.getElementById('uxCajaLookup').addEventListener('keydown',e=>{if(e.key==='Enter')document.getElementById('uxCajaBuscar').click()});
  document.getElementById('uxCajaScanner').onclick=()=>{if(typeof abrirScannerQr==='function')abrirScannerQr()};
  document.getElementById('uxCajaPurchase').addEventListener('input',e=>{
    const amount=Number(e.target.value||0);
    document.getElementById('uxCajaPreview').textContent=amount>0?'⭐ '+Math.floor(amount/fidPesosPorPunto)+' puntos base':'Ingresa el valor de la compra.';
  });
  document.getElementById('uxCajaConfirm').onclick=async()=>{
    if(typeof clienteSelecionado==='undefined'||!clienteSelecionado)return alert('Primero identifica al cliente.');
    const amount=Number(document.getElementById('uxCajaPurchase').value||0);
    if(!amount||amount<=0)return alert('Ingresa un valor de compra válido.');
    const hidden=document.getElementById('valorCompra');
    if(hidden)hidden.value=String(amount);
    if(typeof calcularPontosCompra==='function')calcularPontosCompra();
    if(typeof creditarPontos!=='function')return alert('No se pudo registrar la compra.');
    await creditarPontos();
    document.getElementById('uxCajaPurchase').value='';
    document.getElementById('uxCajaPreview').textContent='Compra registrada.';
    document.getElementById('uxCajaPoints').textContent=String(Number(clienteSelecionado.pontos||0));
    document.getElementById('uxQrPoints').textContent=String(Number(clienteSelecionado.pontos||0));
  };
  document.getElementById('uxCajaRewards').onclick=()=>showFidTab('redeem');
  document.getElementById('uxCajaHistory').onclick=()=>showFidTab('history');
  document.getElementById('uxFidHistoryRefresh').onclick=loadFidelityHistory;

  document.addEventListener('click',e=>{
    const b=e.target.closest('#uxSidebar .ux-nav button');if(!b)return;
    const txt=norm(b.textContent);
    let view=null;
    if(txt==='fidelidad'||txt==='programa de fidelidad')view='fidelidad';
    else if(txt==='menu'||txt==='menú')view='menu';
    else if(txt==='reportes')view='reportes';
    else if(txt==='ajustes')view='ajustes';
    if(view){e.preventDefault();e.stopImmediatePropagation();showVirtual(view)}
  },true);

  const attr=new MutationObserver(()=>{
    const v=document.body.dataset.uxView;
    if(v==='menu')setTimeout(syncAll,0);
  });
  attr.observe(document.body,{attributes:true,attributeFilter:['data-ux-view']});
  setInterval(syncAll,2000);
  setTimeout(syncAll,250);
  setTimeout(loadFidelityBaseRule,320);
  setTimeout(mountFidelityConfig,260);
  setTimeout(()=>{let saved='';try{saved=sessionStorage.getItem('uai_admin_view')||''}catch(_){ }if(['fidelidad','menu','reportes','ajustes'].includes(saved)){showVirtual(saved);if(saved==='fidelidad'){let tab='register';try{tab=sessionStorage.getItem('uai_fidelity_tab')||'register'}catch(_){}showFidTab(tab)}}},180);
})();