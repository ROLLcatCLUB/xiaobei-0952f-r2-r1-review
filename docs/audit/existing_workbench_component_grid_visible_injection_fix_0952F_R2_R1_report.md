# 0952F_R2_R1 Existing Workbench Component Grid Visible Injection Fix

## 前序状态

0952F_R1 已通过，0952F_R2 形成有效 HOLD 证据。R2 已证明 runtime state、action button DOM、chatStream、action event log 和 regenerate 阻断成立，但右侧现有工作区的可见卡片数为 0。

## 本轮定位

本轮只修复现有 `frontend/workbench/index.html` 中 `componentGrid` 的可见渲染层。不是新功能扩展，不是 provider 接入，不是 endpoint，不是 backend，不是 memory / Feishu / scoring / export / deploy，也不 seal。

## 修复点

R2 阻断原因是现有 `focus-workspace-layout` 会把 `componentGrid` 里除 `focusWorkspace` 以外的普通 component 隐藏。R1 的 `dynamicCards.ensureCard(...)` 已经把 12 张卡写入 DOM 和 runtime state，但这些普通卡没有进入右侧可见文本层。

本轮在 `frontend/workbench/agent_output_to_existing_workbench_adapter_0952F_R1.js` 中保留原有 runtime / dynamic cards / message renderer 路径，并新增可见兜底：在现有 `#componentGrid [data-card="focusWorkspace"]` 内同步 0952F_R1 的 12 张卡片组。同步在现有 focus workspace layout 收束后延迟执行，避免被 `applyLayout` 覆盖。

## 浏览器验证

打开目标入口：

`frontend/workbench/index.html`

验证结果：

- `browser_opened=true`
- `prototype_loader_present=true`
- `fixture_loaded=true`
- `adapter_loaded=true`
- `existing_runtime_client_detected=true`
- `existing_dynamic_cards_detected=true`
- `existing_message_renderer_detected=true`
- `component_grid_updated=true`
- `component_grid_visible_0952f_card_count=12`
- `component_grid_0952f_card_count=12`
- `runtime_state_0952f_card_count=12`
- `dom_0952f_action_card_count=12`
- `chat_stream_updated=true`
- `chat_stream_followup_visible=true`
- `action_event_log_updated=true`
- `teacher_action_smoke_passed=true`
- `regenerate_blocked_prototype_visible=true`

12 张可见卡标题：

`课题理解`、`教学目标`、`重难点`、`青绿设色规律`、`课堂流程`、`教师关键提问`、`学生活动`、`板书 / 大屏设计`、`评价方式`、`风险与调整`、`小备自查`、`下一步精修建议`。

## 边界

本轮没有调用 provider，没有新生成，没有执行 runner，没有创建 endpoint，没有修改 backend，没有读写 memory，没有写 Feishu，没有正式评分、正式导出、数据库写入或 server deploy，也没有 seal。

## 文件变更

修改：

- `frontend/workbench/agent_output_to_existing_workbench_adapter_0952F_R1.js`

未修改：

- `frontend/workbench/index.html`
- `frontend/workbench/fixtures/agent_output_existing_workbench_fixture_0952F_R1.js`
- `backend/**`
- `provider/**`
- `memory/**`
- `endpoint/**`
- `server/**`

新增审计文件：

- `docs/audit/existing_workbench_component_grid_visible_injection_fix_0952F_R2_R1_report.md`
- `docs/audit/existing_workbench_component_grid_visible_injection_fix_0952F_R2_R1_result.json`
- `docs/audit/existing_workbench_component_grid_visible_injection_fix_0952F_R2_R1_checklist.json`
- `docs/audit/screenshots/0952F_R2_R1_component_grid_visible_fix.png`
- `docs/audit/screenshots/0952F_R2_R1_component_grid_dom_evidence.json`
- `scripts/validate_existing_workbench_component_grid_visible_injection_fix_0952F_R2_R1.py`
- `docs/audit_packages/existing_workbench_component_grid_visible_injection_fix_0952F_R2_R1_manifest.json`
- `docs/audit_packages/existing_workbench_component_grid_visible_injection_fix_0952F_R2_R1.zip`

## Validator

`ALL_0952F_R2_R1_EXISTING_WORKBENCH_COMPONENT_GRID_VISIBLE_INJECTION_FIX_CHECKS_OK`

## Final Status

`EXISTING_WORKBENCH_COMPONENT_GRID_VISIBLE_INJECTION_READY`

## Recommended Next Stage

`0952F_R2_R2_EXISTING_WORKBENCH_COMPONENT_GRID_VISIBLE_INJECTION_SMOKE`
