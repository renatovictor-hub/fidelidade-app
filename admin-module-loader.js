(() => {
  const MODULES=[
    ['/recompensas-admin.js?v=20261001-rewards1','recompensasAdminScript'],
    ['/notificacoes-admin.js?v=20261002-consolidation1','notificacoesAdminScript'],
    ['/cumpleanos-admin.js?v=20260826-1','cumpleanosAdminScript'],
    ['/bonus-pontos-admin.js?v=20260930-saas3','bonusPontosAdminScript'],
    ['/referidos-admin.js?v=20260930-saas2','referidosAdminScript'],
    ['/niveles-vip-admin.js?v=20261002-consolidation1','nivelesVipAdminScript'],
    ['/reviews-admin.js?v=20260927-reorg1','reviewsAdminScript'],
    ['/reviews-dashboard-v2.js?v=20260928-4','reviewsDashboardV2Script'],
    ['/pedidos-admin.js?v=20261210-unified-orders','pedidosAdminScript'],
    ['/dashboard-ux-v2.js?v=20261210-unified-orders','dashboardUxV2Script'],
    ['/dashboard-navigation-v3.js?v=20261210-unified-orders','dashboardNavigationV3Script'],
    ['/dashboard-overview-v4.js?v=20260927-crm2','dashboardOverviewV4Script'],
    ['/dashboard-core-modules-v5.js?v=20261004-multirest2','dashboardCoreModulesV5Script'],
    ['/dashboard-growth-modules-v6.js?v=20261001-rewards1','dashboardGrowthModulesV6Script'],
    ['/menu-legacy-media.js?v=1','menuLegacyMediaScript'],
    ['/menu-admin.js?v=5','menuAdminScript'],
    ['/delivery-admin.js?v=1','deliveryAdminScript'],
    ['/dashboard-final-modules-v7.js?v=20261210-unified-orders','dashboardFinalModulesV7Script'],
    ['/fidelidad-growth-admin.js?v=20261002-cleanresults1','fidelidadGrowthAdminScript'],
    ['/fidelity-settings-saas.js?v=20261001-viptab1','fidelitySettingsSaasScript'],
    ['/admin-context-help.js?v=20261210-unified-orders','adminContextHelpScript']
  ];

  async function appendSequentially(doc,index=0){
    if(index>=MODULES.length)return;
    const [src,id]=MODULES[index];
    if(doc.getElementById(id))return appendSequentially(doc,index+1);
    await new Promise((resolve,reject)=>{
      const s=doc.createElement('script');
      s.id=id;s.src=src;s.async=false;
      s.onload=resolve;
      s.onerror=()=>reject(new Error('No se pudo cargar '+src));
      doc.body.appendChild(s);
    });
    return appendSequentially(doc,index+1);
  }

  window.loadRestaurantAdminModules=async doc=>{
    await appendSequentially(doc);
    const ready=doc.body.classList.contains('ux3') && [
      'uxSidebar','uxOverviewV4','uxQrView','uxMenuView','uxDeliverySettingsView'
    ].every(id=>doc.getElementById(id));
    if(!ready||!doc.defaultView.restaurantMenuAdmin||!doc.defaultView.restaurantDeliveryAdmin){
      throw new Error('La interfaz del panel no terminó de iniciar.');
    }
  };
})();
