import { getFirebaseAdmin } from "../lib/server/firebase.js";
import { requireAdmin } from "../lib/server/admin-auth.js";
import { enviarNotificacao } from "../lib/server/onesignal.js";
import { getRestaurantConfig } from "../lib/server/restaurant-config.js";
import { tenantDatabase, tenantFromRequest, requireTenant } from "../lib/server/tenant-data.js";
const CFG=getRestaurantConfig();

const admin=getFirebaseAdmin();

async function resgatarRecompensa(req, res) {
    const tenant=await requireTenant(admin,req,res);
    if(!tenant)return;
    const uid = String(req.body?.uid || "").trim();
    const recompensaId = String(req.body?.recompensaId || "").trim();
    if (!/^user_\d+$/.test(uid)) return res.status(400).json({ error: "UID inválido" });
    if (!recompensaId) return res.status(400).json({ error: "Recompensa obligatoria" });

    const db = tenantDatabase(admin.database(), tenant);
    const recompensaSnap = await db.ref(`recompensas/${recompensaId}`).once("value");
    if (!recompensaSnap.exists()) return res.status(404).json({ error: "Recompensa no encontrada" });
    const recompensa = recompensaSnap.val();
    const custo = Math.floor(Number(recompensa.pontos || 0));
    if (recompensa.ativa === false) return res.status(400).json({ error: "Esta recompensa está inactiva" });
    if (!Number.isFinite(custo) || custo <= 0) return res.status(400).json({ error: "Recompensa con puntos inválidos" });

    const userRef = db.ref(`users/${uid}`);
    const beforeSnap = await userRef.once("value");
    if (!beforeSnap.exists()) return res.status(404).json({ error: "Cliente no encontrado" });
    const cliente = beforeSnap.val() || {};
    let saldoAnterior = Number(cliente.pontos || 0);
    let saldoNovo = saldoAnterior;

    const tx = await userRef.child("pontos").transaction(current => {
        const saldo = Number(current || 0);
        if (!Number.isFinite(saldo) || saldo < custo) return;
        saldoAnterior = saldo;
        saldoNovo = saldo - custo;
        return saldoNovo;
    }, undefined, false);

    if (!tx.committed) {
        const saldoAtual = Number(tx.snapshot?.val() || saldoAnterior || 0);
        return res.status(400).json({ error: "Puntos insuficientes o saldo actualizado por otra operación", saldo: saldoAtual, necesarios: custo });
    }

    const agora = new Date().toISOString();
    const transacaoRef = db.ref("transacoes").push();
    await transacaoRef.set({
        user_id: uid,
        nome: cliente.nome || cliente.nombre || "",
        telefone: cliente.telefone || "",
        tipo: "debito",
        origem: "recompensa",
        recompensa_id: recompensaId,
        recompensa_nome: recompensa.nome || "",
        pontos: custo,
        valor_compra: 0,
        saldo_anterior: saldoAnterior,
        saldo_novo: saldoNovo,
        data: agora
    });

    const push = await enviarNotificacao({tenant,
        uid,
        telefone: cliente.telefone || "",
        titulo: "🎁 Recompensa canjeada",
        mensagem: `${recompensa.nome || "Tu recompensa"} fue canjeada por ${custo} puntos. Saldo: ${saldoNovo}.`,
        url: CFG.domain+"/recompensas.html"
    }).catch(error => ({ error: true, details: error.message }));

    return res.status(200).json({
        success: true,
        uid,
        recompensa_id: recompensaId,
        recompensa_nome: recompensa.nome || "",
        pontos_descontados: custo,
        saldo_anterior: saldoAnterior,
        saldo_novo: saldoNovo,
        transacao_id: transacaoRef.key,
        push
    });
}

export default async function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");
    const tenant=await requireTenant(admin,req,res);
    if(!tenant)return;
    const db=tenantDatabase(admin.database(),tenant);

    if (req.method === "OPTIONS") return res.status(200).end();
    if (!requireAdmin(req, res)) return;

    const ref = db.ref("recompensas");

    try {
        if (req.method === "POST" && String(req.query?.action || req.body?.action || "") === "redeem") {
            return await resgatarRecompensa(req, res);
        }

        if (req.method === "GET") {
            const [snapshot, txSnap] = await Promise.all([
                ref.once("value"),
                db.ref("transacoes").orderByChild("origem").equalTo("recompensa").once("value")
            ]);
            const data = snapshot.val() || {};
            const stats = {};
            Object.values(txSnap.val() || {}).forEach(item => {
                const id = String(item?.recompensa_id || "");
                if (!id) return;
                if (!stats[id]) stats[id] = { canjes: 0, ultimo_canje: "" };
                stats[id].canjes += 1;
                if (String(item?.data || "") > stats[id].ultimo_canje) stats[id].ultimo_canje = String(item.data || "");
            });
            const recompensas = Object.entries(data)
                .map(([id, item]) => ({ id, ...item, canjes: stats[id]?.canjes || 0, ultimo_canje: stats[id]?.ultimo_canje || "" }))
                .sort((a, b) => Number(a.pontos || 0) - Number(b.pontos || 0));
            return res.status(200).json({
                total: recompensas.length,
                activas: recompensas.filter(x => x.ativa !== false).length,
                canjes: recompensas.reduce((n,x) => n + Number(x.canjes || 0), 0),
                recompensas
            });
        }

        if (req.method === "POST") {
            const nome = String(req.body?.nome || "").trim();
            const descricao = String(req.body?.descricao || "").trim();
            const pontos = Math.floor(Number(req.body?.pontos));
            if (!nome) return res.status(400).json({ error: "Nombre obligatorio" });
            if (nome.length > 80) return res.status(400).json({ error: "El nombre no puede superar 80 caracteres" });
            if (descricao.length > 240) return res.status(400).json({ error: "La descripción no puede superar 240 caracteres" });
            if (!Number.isFinite(pontos) || pontos <= 0) return res.status(400).json({ error: "Puntos inválidos" });
            const novaRef = ref.push();
            const recompensa = { nome, descricao, pontos, ativa: true, created_at: new Date().toISOString() };
            await novaRef.set(recompensa);
            return res.status(201).json({ success: true, id: novaRef.key, recompensa });
        }

        if (req.method === "PATCH") {
            const id = String(req.body?.id || "").trim();
            if (!id) return res.status(400).json({ error: "ID obligatorio" });
            const itemRef = ref.child(id);
            const snapshot = await itemRef.once("value");
            if (!snapshot.exists()) return res.status(404).json({ error: "Recompensa no encontrada" });
            const atualizacoes = {};
            if (typeof req.body?.ativa === "boolean") atualizacoes.ativa = req.body.ativa;
            if (req.body?.nome !== undefined) {
                const nome = String(req.body.nome || "").trim();
                if (!nome) return res.status(400).json({ error: "Nombre inválido" });
                if (nome.length > 80) return res.status(400).json({ error: "El nombre no puede superar 80 caracteres" });
                atualizacoes.nome = nome;
            }
            if (req.body?.descricao !== undefined) {
                const descricao = String(req.body.descricao || "").trim();
                if (descricao.length > 240) return res.status(400).json({ error: "La descripción no puede superar 240 caracteres" });
                atualizacoes.descricao = descricao;
            }
            if (req.body?.pontos !== undefined) {
                const pontos = Math.floor(Number(req.body.pontos));
                if (!Number.isFinite(pontos) || pontos <= 0) return res.status(400).json({ error: "Puntos inválidos" });
                atualizacoes.pontos = pontos;
            }
            if (Object.keys(atualizacoes).length === 0) return res.status(400).json({ error: "Nada para actualizar" });
            atualizacoes.updated_at = new Date().toISOString();
            await itemRef.update(atualizacoes);
            return res.status(200).json({ success: true });
        }

        if (req.method === "DELETE") {
            const id = String(req.query?.id || "").trim();
            if (!id) return res.status(400).json({ error: "ID obligatorio" });
            const itemRef = ref.child(id);
            const snapshot = await itemRef.once("value");
            if (!snapshot.exists()) return res.status(404).json({ error: "Recompensa no encontrada" });
            await itemRef.remove();
            return res.status(200).json({ success: true });
        }

        return res.status(405).json({ error: "Method not allowed" });
    } catch (error) {
        console.error("Erro API recompensas:", error);
        return res.status(500).json({ error: "Error interno", details: error.message });
    }
}
