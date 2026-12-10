import { requireAdmin } from "../lib/server/admin-auth.js";
import { getRestaurantConfig } from "../lib/server/restaurant-config.js";
import { getFirebaseAdmin } from "../lib/server/firebase.js";
import { requireTenant, tenantDatabase, tenantFromRequest } from "../lib/server/tenant-data.js";

const REPORT_READ_LIMIT = 2000;
const REPORT_TIME_ZONE = "America/Cancun";
const dayFormatter = new Intl.DateTimeFormat("en-CA", {timeZone:REPORT_TIME_ZONE,year:"numeric",month:"2-digit",day:"2-digit"});
function localDateKey(date) {
    const parts=Object.fromEntries(dayFormatter.formatToParts(date).map(({type,value})=>[type,value]));
    return `${parts.year}-${parts.month}-${parts.day}`;
}
async function weeklyOrders(req,res) {
    res.setHeader("Cache-Control","private, no-store");
    if(req.method!=="GET")return res.status(405).json({error:"Método no permitido"});
    const tenant=tenantFromRequest(req);
    if(!requireAdmin(req,res,tenant))return;
    try {
        const admin=getFirebaseAdmin();
        if(!await requireTenant(admin,req,res))return;
        const now=new Date();
        const today=new Date(`${localDateKey(now)}T00:00:00.000Z`);
        const days=Array.from({length:7},(_,i)=>{
            const day=new Date(today);
            day.setUTCDate(day.getUTCDate()-6+i);
            return {date:day.toISOString().slice(0,10),total:0};
        });
        const firstLocalMidnight=new Date(`${days[0].date}T05:00:00.000Z`).toISOString();
        const map=new Map(days.map(day=>[day.date,day]));
        const db=tenantDatabase(admin.database(),tenant);
        const snapshot=await db.ref("pedidos").orderByChild("createdAt").startAt(firstLocalMidnight)
            .endAt(now.toISOString()).limitToFirst(REPORT_READ_LIMIT+1).once("value");
        if(snapshot.numChildren()>REPORT_READ_LIMIT)return res.status(503).json({error:"El volumen de pedidos supera el límite del reporte."});
        snapshot.forEach(child=>{
            const order=child.val()||{};
            const ts=Date.parse(order.createdAt);
            if(!Number.isFinite(ts)||order.status==="cancelled")return;
            const day=map.get(localDateKey(new Date(ts)));
            if(day)day.total++;
        });
        return res.status(200).json({days,timezone:REPORT_TIME_ZONE});
    } catch(error) {
        console.error("Weekly orders report:",error?.code||error?.name||"error");
        return res.status(503).json({error:"No se pudo consultar la actividad semanal."});
    }
}

const CFG=getRestaurantConfig();
export default async function handler(req, res) {
    if(req.query?.action==="weekly_orders")return weeklyOrders(req,res);
    if (!requireAdmin(req,res)) return;

    try {

        const response = await fetch(
            `https://onesignal.com/api/v1/players?app_id=${encodeURIComponent(CFG.oneSignalAppId)}&limit=300`,
            {
                headers: {
                    Authorization: `Basic ${process.env.ONESIGNAL_REST_KEY}`
                }
            }
        );

        const data = await response.json();

        const ativos = data.players.filter(
            p => p.invalid_identifier === false &&
                 p.identifier
        );

        res.status(200).json({
            total: ativos.length
        });

    } catch (e) {

        res.status(500).json({
            error: e.message
        });

    }
}
