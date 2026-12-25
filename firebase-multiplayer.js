import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth, signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getDatabase, ref, set, update, push, onValue, onDisconnect, runTransaction } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js";
import { firebaseConfig } from "./firebase-config.js";

const $ = (s) => document.querySelector(s);
const panel = $("#onlineArena");
if (panel) {
  const status = $("#onlineStatus");
  const playersBox = $("#onlinePlayers");
  const invitesBox = $("#onlineInvites");
  const matchBox = $("#onlineMatch");
  const connectButton = $("#onlineConnect");
  const clean = (v) => String(v ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  let db, auth, me = null, playerListener = null, inviteListener = null, matchListener = null;
  let currentMatch = null, currentScore = 0, currentMatchData = null, clock = null, connected = false, matchMissingTimer = null;

  function say(message, kind = "") {
    status.textContent = message;
    status.dataset.kind = kind;
  }
  function showSetup() {
    const ready = !!(firebaseConfig.apiKey && firebaseConfig.databaseURL && firebaseConfig.projectId && firebaseConfig.appId);
    say(ready ? "Configuración detectada. Ya puedes conectar." : "Falta conectar el proyecto Firebase independiente.", "warning");
    connectButton.disabled = !ready;
    connectButton.textContent = ready ? "CONECTAR A POWER ZONE" : "CONFIGURACIÓN PENDIENTE";
    $("#onlineHelp").hidden = ready;
  }
  function stopMatchListener() {
    if (matchListener) matchListener();
    matchListener = null;
    clearInterval(clock);
    clock = null;
    clearTimeout(matchMissingTimer);
    matchMissingTimer = null;
  }
  function renderPlayers(snapshot) {
    const all = snapshot.val() || {};
    const players = Object.entries(all).filter(([uid, p]) => uid !== me.uid && p?.online === true);
    playersBox.innerHTML = players.length ? players.map(([uid, p]) =>
      '<div class="online-player"><span><b>' + clean(p.name || "Atleta") + '</b><small>EN LÍNEA</small></span><button class="btn btn-blue online-challenge" data-uid="' + clean(uid) + '" data-name="' + clean(p.name || "Atleta") + '">RETAR</button></div>'
    ).join("") : '<div class="online-empty">Todavía no hay otros jugadores conectados. Comparte la página para encontrar contrincantes.</div>';
    playersBox.querySelectorAll("[data-uid]").forEach(button => {
      button.addEventListener("click", () => sendInvite(button.dataset.uid, button.dataset.name));
    });
  }
  async function sendInvite(receiverUid, receiverName) {
    if (!me || receiverUid === me.uid) return;
    try {
      const inviteRef = push(ref(db, "invites"));
      await set(inviteRef, {
        senderUid: me.uid, senderName: me.name,
        receiverUid, receiverName: receiverName.slice(0, 20),
        status: "pending", createdAt: Date.now()
      });
      say("Invitación enviada a " + receiverName + ". Esperando respuesta…", "success");
    } catch (error) {
      say("No se pudo enviar la invitación. Revisa las reglas de Firebase.", "error");
      console.error(error);
    }
  }
  async function acceptInvite(id, invite) {
    if (!invite || invite.receiverUid !== me.uid || invite.status !== "pending") return;
    try {
      const matchRef = push(ref(db, "matches"));
      const matchId = matchRef.key;
      await update(ref(db, "invites/" + id), { status: "accepted", matchId });
      await set(matchRef, {
        inviteId: id,
        playerA: invite.senderUid, playerB: me.uid,
        nameA: invite.senderName, nameB: me.name,
        status: "active", startedAt: Date.now(),
        scores: { [me.uid]: 0 }
      });
      openMatch(matchId);
      say("Partida encontrada. ¡Que empiece el reto!", "success");
    } catch (error) {
      say("No se pudo aceptar. Comprueba que las reglas estén publicadas.", "error");
      console.error(error);
    }
  }
  async function rejectInvite(id, invite) {
    if (!invite || invite.receiverUid !== me.uid || invite.status !== "pending") return;
    try {
      await update(ref(db, "invites/" + id), { status: "rejected" });
      say("Invitación rechazada.", "success");
    } catch (error) {
      say("No se pudo rechazar la invitación.", "error");
    }
  }
  function renderInvites(snapshot) {
    const all = snapshot.val() || {};
    const incoming = Object.entries(all).filter(([, x]) => x.receiverUid === me.uid && x.status === "pending");
    invitesBox.innerHTML = incoming.length ? incoming.map(([id, x]) =>
      '<div class="online-player"><span><b>' + clean(x.senderName) + '</b><small>TE INVITA A UNA PARTIDA</small></span><div class="online-invite-actions"><button class="btn btn-gold" data-accept="' + clean(id) + '">ACEPTAR</button><button class="btn btn-soft" data-reject="' + clean(id) + '">RECHAZAR</button></div></div>'
    ).join("") : '<div class="online-empty">No tienes invitaciones pendientes.</div>';
    invitesBox.querySelectorAll("[data-accept]").forEach(button => {
      button.addEventListener("click", () => acceptInvite(button.dataset.accept, all[button.dataset.accept]));
    });
    invitesBox.querySelectorAll("[data-reject]").forEach(button => {
      button.addEventListener("click", () => rejectInvite(button.dataset.reject, all[button.dataset.reject]));
    });
    for (const [id, invite] of Object.entries(all)) {
      if (invite.senderUid === me.uid && invite.status === "accepted" && invite.matchId && currentMatch !== invite.matchId) {
        openMatch(invite.matchId);
      }
    }
  }
  function renderMatch(data) {
    currentMatchData = data;
    if (!data) {
      matchBox.hidden = true;
      return;
    }
    matchBox.hidden = false;
    const isA = data.playerA === me.uid;
    const ownName = isA ? data.nameA : data.nameB;
    const rivalName = isA ? data.nameB : data.nameA;
    const scores = data.scores || {};
    const ownScore = Number(scores[me.uid] || 0);
    const rivalUid = isA ? data.playerB : data.playerA;
    const rivalScore = Number(scores[rivalUid] || 0);
    $("#matchOwnName").textContent = ownName || me.name;
    $("#matchRivalName").textContent = rivalName || "Contrincante";
    $("#matchOwnScore").textContent = ownScore;
    $("#matchRivalScore").textContent = rivalScore;
    const ended = data.status === "finished";
    $("#matchRep").disabled = ended;
    $("#matchFinish").disabled = ended;
    $("#matchResult").textContent = ended
      ? (ownScore === rivalScore ? "EMPATE" : ownScore > rivalScore ? "¡RETO COMPLETADO!" : "PARTIDA FINALIZADA") + " · " + ownScore + " — " + rivalScore
      : "Partida en curso · registra tus repeticiones completadas.";
    if (!ended) startMatchClock(Number(data.startedAt) || Date.now());
    else { clearInterval(clock); clock = null; }
  }
  function startMatchClock(startedAt) {
    if (clock) return;
    const tick = () => {
      const left = Math.max(0, 60 - Math.floor((Date.now() - startedAt) / 1000));
      $("#matchTimer").textContent = "00:" + String(left).padStart(2, "0");
      if (left <= 0 && currentMatchData?.status !== "finished") finishMatch();
    };
    tick();
    clock = setInterval(tick, 500);
  }
  function openMatch(matchId) {
    if (!matchId || currentMatch === matchId) return;
    stopMatchListener();
    currentMatch = matchId;
    currentMatchData = null;
    matchBox.hidden = false;
    matchListener = onValue(ref(db, "matches/" + matchId), snapshot => {
      if (!snapshot.exists()) {
        say("Preparando la sala de partida…");
        clearTimeout(matchMissingTimer);
        matchMissingTimer = setTimeout(() => {
          if (!currentMatchData) {
            say("La partida no apareció. Vuelve a enviar o aceptar la invitación.", "warning");
            matchBox.hidden = true;
            stopMatchListener();
            currentMatch = null;
          }
        }, 8000);
        return;
      }
      clearTimeout(matchMissingTimer);
      matchMissingTimer = null;
      renderMatch(snapshot.val());
    }, error => say("Se perdió la conexión con la partida.", "error"));
  }
  async function addRep() {
    if (!currentMatch || currentMatchData?.status !== "active" || !me) return;
    try {
      const scoreRef = ref(db, "matches/" + currentMatch + "/scores/" + me.uid);
      await runTransaction(scoreRef, current => {
        if (currentMatchData?.status !== "active") return;
        const score = Number(current || 0);
        return score < 9999 ? score + 1 : score;
      });
    } catch (error) {
      say("No se pudo sincronizar la repetición. Comprueba la conexión.", "error");
    }
  }
  async function finishMatch() {
    if (!currentMatch || currentMatchData?.status !== "active") return;
    try {
      await set(ref(db, "matches/" + currentMatch + "/status"), "finished");
      say("Partida finalizada. El resultado quedó visible para ambos jugadores.", "success");
    } catch (error) {
      say("No se pudo finalizar la partida.", "error");
    }
  }
  $("#matchRep").addEventListener("click", addRep);
  $("#matchFinish").addEventListener("click", finishMatch);

  async function connect() {
    if (connected || !firebaseConfig.apiKey || !firebaseConfig.databaseURL || !firebaseConfig.projectId || !firebaseConfig.appId) {
      showSetup();
      return;
    }
    connectButton.disabled = true;
    say("Conectando con POWER-ZONE…");
    try {
      const app = initializeApp(firebaseConfig);
      auth = getAuth(app);
      db = getDatabase(app);
      onAuthStateChanged(auth, async user => {
        if (!user) return;
        me = { uid: user.uid, name: (document.querySelector("#nameInput")?.value || "Atleta").trim().slice(0,20) || "Atleta" };
        try {
          const ownRef = ref(db, "players/" + me.uid);
          await onDisconnect(ownRef).remove();
          await set(ownRef, { name: me.name, online: true, updatedAt: Date.now() });
          playerListener = onValue(ref(db, "players"), renderPlayers, () => say("No se pudo leer la lista de jugadores. Revisa las reglas.", "error"));
          inviteListener = onValue(ref(db, "invites"), renderInvites, () => say("No se pudieron leer las invitaciones. Revisa las reglas.", "error"));
          connected = true;
          connectButton.textContent = "CONECTADO";
          say("Conectado como " + me.name + ". Buscando jugadores disponibles…", "success");
          $("#onlineHelp").hidden = true;
        } catch (error) {
          console.error(error);
          say("Firebase respondió, pero falta configurar Authentication o las reglas.", "error");
          connectButton.disabled = false;
        }
      });
      if (!auth.currentUser) await signInAnonymously(auth);
    } catch (error) {
      console.error(error);
      say("No se pudo conectar. Verifica la configuración web y el dominio autorizado en Firebase.", "error");
      connectButton.disabled = false;
    }
  }
  connectButton.addEventListener("click", connect);
  showSetup();
}
