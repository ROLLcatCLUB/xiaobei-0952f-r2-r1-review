(function (root, document) {
  "use strict";

  const API_NAME = "XIAOBEI_AGENT_OUTPUT_EXISTING_WORKBENCH_ADAPTER_0952F_R1";
  const FIXTURE_NAME = "XIAOBEI_AGENT_OUTPUT_EXISTING_WORKBENCH_FIXTURE_0952F_R1";

  const state = {
    initialized: false,
    component_grid_updated: false,
    chat_stream_updated: false,
    action_event_log_updated: false,
    existing_runtime_client_detected: false,
    existing_dynamic_cards_detected: false,
    existing_message_renderer_detected: false,
    component_grid_0952f_card_count: 0,
    component_grid_visible_0952f_card_count: 0,
    component_grid_visible_fallback_used: false,
    last_runtime_state: null,
    action_events: []
  };

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function fixture() {
    return root[FIXTURE_NAME] || {};
  }

  function runtimeClient() {
    return root.XIAOBEI_AGENT_RUNTIME_CLIENT_V1 || null;
  }

  function dynamicCards() {
    return root.XIAOBEI_DYNAMIC_CARDS_V1 || null;
  }

  function messageRenderer() {
    return root.XIAOBEI_MESSAGE_RENDERER_V1 || null;
  }

  function detectExistingInterfaces() {
    const runtime = runtimeClient();
    const dynamic = dynamicCards();
    const renderer = messageRenderer();
    state.existing_runtime_client_detected = !!(runtime && typeof runtime.applyStatePatch === "function");
    state.existing_dynamic_cards_detected = !!(dynamic && typeof dynamic.ensureCard === "function");
    state.existing_message_renderer_detected = !!(renderer && typeof renderer.renderAssistantMessage === "function");
    return {
      runtime,
      dynamic,
      renderer
    };
  }

  function cardStatusClass(card) {
    if (card.lock_state) return "pill blue";
    if (card.status === "accepted") return "pill";
    if (card.status === "rejected") return "pill off";
    if (card.status === "needs_confirmation" || card.status === "refine_requested") return "pill wait";
    return "pill blue";
  }

  function cardHtml(card) {
    const actionButtons = (card.available_actions || []).map((action) => {
      const attr = escapeHtml(action);
      return `<button type="button" data-0952f-r1-action="${attr}" data-0952f-r1-card="${escapeHtml(card.card_id)}">${escapeHtml(action)}</button>`;
    }).join("");
    return `
      <div class="component-head">
        <div><span class="pill blue">0952F_R1</span><h3>${escapeHtml(card.card_title)}</h3></div>
        <span class="${cardStatusClass(card)}">${escapeHtml(card.lock_state ? "locked" : card.status)}</span>
      </div>
      <p>${escapeHtml(card.teacher_visible_summary)}</p>
      <div class="list">
        <div class="row"><div><strong>来源</strong><small>${escapeHtml(card.source_from_r2)}</small></div><span class="pill off">R2</span></div>
        <div class="row"><div><strong>可编辑字段</strong><small>${escapeHtml((card.editable_fields || []).join("、"))}</small></div><span class="pill wait">${card.needs_teacher_confirmation ? "待确认" : "可采纳"}</span></div>
      </div>
      <div class="component-actions">${actionButtons}</div>`;
  }

  function visibleCardDeckHtml(cards) {
    const cardItems = cards.map((card) => `
      <article class="component doc-section status-warn" data-0952f-r1-visible-card="true" data-0952f-r1-card-id="${escapeHtml(card.card_id)}">
        ${cardHtml(card)}
      </article>`).join("");
    return `
      <div class="focus-workspace-shell" data-0952f-r1-visible-deck="true">
        <div class="component-head focus-head focus-head-compact">
          <div class="focus-head-title">
            <div class="focus-head-copy">
              <span class="focus-component-name">0952F_R1 · 真实 Agent 输出</span>
              <h3>青绿中国色 · 结构化备课工作区</h3>
            </div>
          </div>
          <span class="pill wait">prototype · 待教师确认</span>
        </div>
        <p class="focus-intro">以下 12 张卡来自 0952B_R2 真实 Agent 多步生成结果。本轮只把它们放入现有小备工作台可见层，不调用 provider、不写 memory、不写飞书、不导出、不 seal。</p>
        <section class="focus-main-task" aria-label="0952F_R1 真实 Agent 输出卡片">
          <div class="list" data-0952f-r1-visible-card-list="true">
            ${cardItems}
          </div>
        </section>
      </div>`;
  }

  function expectedCardTitles(cards) {
    return cards.map((card) => card.card_title);
  }

  function visibleTitleCount(cards) {
    const grid = document.getElementById("componentGrid");
    const text = grid ? (grid.innerText || "") : "";
    return expectedCardTitles(cards).filter((title) => text.includes(title)).length;
  }

  function syncVisibleComponentGrid(cards) {
    const grid = document.getElementById("componentGrid");
    if (!grid || !cards.length) return;
    const hiddenCardCount = new Set(Array.from(grid.querySelectorAll('[data-card^="0952f_"]')).map((node) => node.getAttribute("data-card"))).size;
    state.component_grid_0952f_card_count = hiddenCardCount;
    state.component_grid_visible_0952f_card_count = visibleTitleCount(cards);
    if (state.component_grid_visible_0952f_card_count === cards.length) return;

    let focusCard = grid.querySelector('[data-card="focusWorkspace"]');
    if (!focusCard) {
      focusCard = document.createElement("article");
      focusCard.dataset.card = "focusWorkspace";
      grid.prepend(focusCard);
    }
    focusCard.className = "component featured focus-workspace-card focus-visible";
    focusCard.innerHTML = visibleCardDeckHtml(cards);
    state.component_grid_visible_fallback_used = true;
    state.component_grid_visible_0952f_card_count = visibleTitleCount(cards);
  }

  function scheduleVisibleComponentGridSync(cards) {
    [80, 320, 720].forEach((delay) => {
      root.setTimeout(() => syncVisibleComponentGrid(cards), delay);
    });
  }

  function buildCardUpdatePayload(card) {
    return {
      card_id: `0952f_${card.card_id}`,
      teacher_title: card.card_title,
      teacher_summary: card.teacher_visible_summary,
      candidate_text: `${card.card_title}\n${card.teacher_visible_summary}`,
      source_from_r2: card.source_from_r2,
      editable_fields: card.editable_fields || [],
      status: card.status,
      lock_state: !!card.lock_state,
      requires_teacher_acceptance: !!card.needs_teacher_confirmation,
      locked_target: false
    };
  }

  function buildCandidate() {
    const data = fixture();
    const candidate = JSON.parse(JSON.stringify(data.candidate || {}));
    candidate.card_update_payload = {
      ...(candidate.card_update_payload || {}),
      cards_count: (data.cards || []).length,
      card_updates: (data.cards || []).map(buildCardUpdatePayload)
    };
    return candidate;
  }

  function buildRuntimeStatePatch(reason) {
    const data = fixture();
    const candidate = buildCandidate();
    return {
      set: {
        current_topic: candidate.topic || "青绿中国色",
        grade: candidate.grade || "三年级",
        subject: candidate.subject || "美术",
        design_scope: candidate.design_scope || "lesson",
        current_stage: "agent_output_to_existing_workbench_integration_0952F_R1",
        last_candidate: candidate,
        pending_candidate: candidate,
        current_card_id: "0952f_topic_understanding",
        canonical_route_context: {
          source: "0952F_R1_prototype_existing_workbench_injection",
          output_source: "0952B_R2_real_agent_output",
          review_source: "0952C_product_experience_review"
        },
        safety_flags: {
          provider_called: false,
          new_generation_performed: false,
          memory_read: false,
          memory_write: false,
          feishu_write_allowed: false,
          formal_scoring_allowed: false,
          real_export_allowed: false,
          teacher_review_required: true
        }
      },
      append_action_events: [{
        event_id: `0952F_R1_${Date.now()}`,
        event_type: reason || "existing_workbench_runtime_injected",
        candidate_id: candidate.candidate_id,
        cards_count: (data.cards || []).length,
        provider_called: false,
        memory_write: false,
        created_at: new Date().toISOString()
      }]
    };
  }

  function applyRuntimePatch(reason) {
    const runtime = runtimeClient();
    const patch = buildRuntimeStatePatch(reason);
    if (runtime && typeof runtime.applyStatePatch === "function") {
      state.last_runtime_state = runtime.applyStatePatch(patch, {
        last_candidate: buildCandidate(),
        pending_candidate: buildCandidate()
      });
      state.action_event_log_updated = true;
    }
    state.action_events.push(...(patch.append_action_events || []));
    return patch;
  }

  function renderCards() {
    const dynamic = dynamicCards();
    const data = fixture();
    const cards = data.cards || [];
    if (dynamic && typeof dynamic.rememberLastCandidate === "function") {
      dynamic.rememberLastCandidate(buildCandidate());
    }
    if (dynamic && typeof dynamic.ensureCard === "function") {
      cards.forEach((card, index) => {
        dynamic.ensureCard(`0952f_${card.card_id}`, cardHtml(card), {
          featured: index === 0,
          focus: false
        });
      });
      if (typeof dynamic.focusCard === "function") dynamic.focusCard("0952f_topic_understanding", { sync: false });
      state.component_grid_updated = true;
    }
    syncVisibleComponentGrid(cards);
    scheduleVisibleComponentGridSync(cards);
  }

  function appendChatMessage(text) {
    const stream = document.getElementById("chatStream");
    if (!stream) return false;
    const renderer = messageRenderer();
    const result = renderer && typeof renderer.renderAssistantMessage === "function"
      ? renderer.renderAssistantMessage({ content_format: "safe_markdown", content: text })
      : { html: escapeHtml(text).replace(/\r?\n/g, "<br>") };
    const message = document.createElement("div");
    message.className = "msg xb msg-0952f-r1";
    message.innerHTML = `<div class="avatar">小备</div><div class="bubble-wrap"><span class="speaker">小备</span><div class="bubble"><div class="wb-message-text">${result.html}</div></div></div>`;
    stream.appendChild(message);
    stream.scrollTop = stream.scrollHeight;
    state.chat_stream_updated = true;
    return true;
  }

  function pickQuestion(card) {
    const data = fixture();
    const questions = data.followup_questions || [];
    if (card.card_id === "classroom_flow") return questions[1] || questions[0];
    if (card.card_id === "qinglv_color_rule") return questions[2] || questions[0];
    if (card.card_id === "student_activities") return questions[4] || questions[0];
    if (card.card_id === "evaluation_design") return questions[6] || questions[0];
    if (card.card_id === "board_screen_design") return questions[9] || questions[0];
    return questions[0] || "这张卡是否符合你的真实课堂？";
  }

  function rememberAction(card, action, detail) {
    const runtime = runtimeClient();
    const patch = {
      append_action_events: [{
        event_id: `0952F_R1_action_${Date.now()}`,
        event_type: "teacher_card_action",
        action,
        card_id: card.card_id,
        detail: detail || "",
        provider_called: false,
        created_at: new Date().toISOString()
      }]
    };
    if (runtime && typeof runtime.applyStatePatch === "function") {
      runtime.applyStatePatch(patch, {});
      state.action_event_log_updated = true;
    }
    state.action_events.push(...patch.append_action_events);
  }

  function handleCardAction(cardId, action) {
    const data = fixture();
    const card = (data.cards || []).find((item) => item.card_id === cardId);
    if (!card) return;
    if (action === "采纳") {
      card.status = "accepted";
      appendChatMessage(`已将「${card.card_title}」标记为采纳，仍需教师最终确认。`);
    } else if (action === "精修") {
      card.status = "refine_requested";
      appendChatMessage(`收到「${card.card_title}」精修请求。本轮是 prototype，不调用 provider，我先把精修意图写入工作台事件。`);
    } else if (action === "追问") {
      card.status = "needs_confirmation";
      appendChatMessage(`围绕「${card.card_title}」，建议先确认：${pickQuestion(card)}`);
    } else if (action === "重生成") {
      appendChatMessage(`regenerate_blocked_prototype：当前不调用 provider，不重新生成「${card.card_title}」。`);
      rememberAction(card, "regenerate_blocked_prototype", "provider_call_blocked");
      return;
    } else if (action === "锁定") {
      card.lock_state = true;
      card.status = "locked";
      appendChatMessage(`已锁定「${card.card_title}」。`);
    } else if (action === "回填上下文") {
      appendChatMessage(`已把「${card.card_title}」回填到本页 runtime context：${card.teacher_visible_summary}`);
      applyRuntimePatch("card_backfilled_to_context");
    } else if (action === "标记为待确认") {
      card.status = "needs_confirmation";
      appendChatMessage(`「${card.card_title}」已标记为待确认。`);
    } else if (action === "暂不采用") {
      card.status = "rejected";
      appendChatMessage(`已暂不采用「${card.card_title}」。`);
    }
    rememberAction(card, action, "prototype_ui_state_changed");
    renderCards();
  }

  function bindActions() {
    document.addEventListener("click", (event) => {
      const button = event.target && event.target.closest && event.target.closest("[data-0952f-r1-action]");
      if (!button) return;
      event.preventDefault();
      event.stopPropagation();
      handleCardAction(button.getAttribute("data-0952f-r1-card"), button.getAttribute("data-0952f-r1-action"));
    }, true);
  }

  function inject() {
    detectExistingInterfaces();
    renderCards();
    applyRuntimePatch("existing_workbench_runtime_injected");
    appendChatMessage("我已把 0952B_R2 的真实 Agent 输出接入现有小备工作台右侧卡片区。当前是 prototype：不调用 provider、不写 memory、不写飞书、不导出、不 seal。");
    const firstQuestion = (fixture().followup_questions || [])[0];
    if (firstQuestion) appendChatMessage(`建议先确认：${firstQuestion}`);
    state.initialized = true;
    root.XIAOBEI_0952F_R1_INTEGRATION_STATE = state;
    document.dispatchEvent(new CustomEvent("xiaobei:0952f-r1-existing-workbench-injected", {
      detail: getStatus()
    }));
  }

  function getStatus() {
    return {
      initialized: state.initialized,
      existing_runtime_client_detected: state.existing_runtime_client_detected,
      existing_dynamic_cards_detected: state.existing_dynamic_cards_detected,
      existing_message_renderer_detected: state.existing_message_renderer_detected,
      component_grid_updated: state.component_grid_updated,
      component_grid_0952f_card_count: state.component_grid_0952f_card_count,
      component_grid_visible_0952f_card_count: state.component_grid_visible_0952f_card_count,
      component_grid_visible_fallback_used: state.component_grid_visible_fallback_used,
      chat_stream_updated: state.chat_stream_updated,
      action_event_log_updated: state.action_event_log_updated,
      cards_count: (fixture().cards || []).length,
      provider_called: false,
      new_generation_performed: false,
      endpoint_created: false,
      memory_read: false,
      memory_write: false
    };
  }

  root[API_NAME] = {
    detectExistingInterfaces,
    buildCandidate,
    buildRuntimeStatePatch,
    buildCardUpdatePayload,
    inject,
    getStatus,
    handleCardAction
  };

  bindActions();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(inject, 0));
  } else {
    setTimeout(inject, 0);
  }
})(window, document);
