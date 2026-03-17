function createChatbotWidget(options = {}) {
  const cfg = {
    title: options.title || "CommunityBridge Assistant",
    placeholder: options.placeholder || "Ask: food near me, medical camp, training, scheme…",
    contextResourceId: options.resourceId || null,
  };

  const wrap = document.createElement("div");
  wrap.style.position = "fixed";
  wrap.style.right = "18px";
  wrap.style.bottom = "18px";
  wrap.style.width = "min(380px, calc(100vw - 36px))";
  wrap.style.zIndex = "9999";

  wrap.innerHTML = `
    <div class="panel" style="overflow:hidden">
      <div class="panel-h" style="align-items:center">
        <h3 style="margin:0">${escapeHtml(cfg.title)}</h3>
        <button class="btn small" id="cbToggle" type="button">Hide</button>
      </div>
      <div class="panel-b" id="cbBody" style="display:block">
        <div id="cbMsgs" class="list" style="max-height: 280px; overflow:auto"></div>
        <div style="height:10px"></div>
        <div class="row" style="grid-template-columns: 1fr auto">
          <input id="cbInput" class="field" placeholder="${escapeHtml(cfg.placeholder)}" />
          <button id="cbSend" class="btn primary" type="button">Send</button>
        </div>
        <div class="hint">This chatbot uses Gemini. Don’t share OTPs or bank details.</div>
      </div>
    </div>
  `;

  document.body.appendChild(wrap);

  const msgsEl = wrap.querySelector("#cbMsgs");
  const inputEl = wrap.querySelector("#cbInput");
  const sendEl = wrap.querySelector("#cbSend");
  const toggleEl = wrap.querySelector("#cbToggle");
  const bodyEl = wrap.querySelector("#cbBody");

  function addMsg(role, text) {
    const card = document.createElement("div");
    card.className = "card";
    card.style.background = role === "user" ? "rgba(37,99,235,.06)" : "rgba(255,255,255,.86)";
    card.innerHTML = `<div class="kicker"><strong>${role === "user" ? "You" : "Assistant"}:</strong> ${escapeHtml(
      text
    )}</div>`;
    msgsEl.appendChild(card);
    msgsEl.scrollTop = msgsEl.scrollHeight;
  }

  async function send() {
    const q = inputEl.value.trim();
    if (!q) return;
    inputEl.value = "";
    addMsg("user", q);

    sendEl.disabled = true;
    sendEl.textContent = "…";
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ query: q, resourceId: cfg.contextResourceId }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload?.error || "Chat failed");
      addMsg("assistant", payload.answer || "Sorry, I couldn't answer that.");
    } catch (e) {
      addMsg(
        "assistant",
        "Chatbot is not running yet. Start the server with npm start (and set GEMINI_API_KEY)."
      );
    } finally {
      sendEl.disabled = false;
      sendEl.textContent = "Send";
    }
  }

  sendEl.addEventListener("click", send);
  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") send();
  });

  toggleEl.addEventListener("click", () => {
    const hidden = bodyEl.style.display === "none";
    bodyEl.style.display = hidden ? "block" : "none";
    toggleEl.textContent = hidden ? "Hide" : "Show";
  });

  addMsg("assistant", "Hi! Tell me your city/pincode + what help you need, and I’ll suggest listings.");
}

