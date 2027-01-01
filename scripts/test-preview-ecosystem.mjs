#!/usr/bin/env node
/**
 * Read-only integration gate for the SHAT-PRV-001 learning ecosystem.
 * Run: node scripts/test-preview-ecosystem.mjs
 */
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";

const root = process.cwd();
const base = path.join(root, "preview");
const read = (name) => JSON.parse(fs.readFileSync(path.join(base, name), "utf8"));
const findings = [];
const check = (condition, code, detail) => { if (!condition) findings.push({ code, detail }); };
const unique = (rows, key, label) => {
  const seen = new Set();
  for (const row of rows) {
    const value = row?.[key];
    check(typeof value === "string" && value.trim(), "missing_" + label, JSON.stringify(row).slice(0, 180));
    if (value) {
      check(!seen.has(value), "duplicate_" + label, value);
      seen.add(value);
    }
  }
  return seen;
};
const exists = (rel) => fs.existsSync(path.join(root, rel));

const search = read("search-index.json");
const rich = read("search-content.json");
const courses = read("course-lessons.json");
const bank = read("assessment-questions.json");
const tasksData = read("practice-tasks.json");
const materials = read("book-materials.json");
const graph = read("knowledge-map.json");

const searchPaths = unique(search.items, "path", "search_path");
const richPaths = unique(rich.items, "path", "rich_path");
const lessonIds = unique(courses.lessons, "id", "lesson_id");
const questionIds = unique(bank.questions, "id", "question_id");
const taskIds = unique(tasksData.tasks, "id", "task_id");
const materialPaths = unique(materials.items, "path", "material_path");
const nodeIds = unique(graph.nodes, "id", "graph_node_id");

for (const item of search.items) {
  if (!item.path) continue;
  check(exists(item.path), "search_target_missing", item.path);
}
for (const item of rich.items) {
  if (!item.path) continue;
  check(exists(item.path), "rich_content_target_missing", item.path);
}
for (const lesson of courses.lessons) {
  check(typeof lesson.content === "string" && lesson.content.trim(), "lesson_content_empty", lesson.id);
  check(typeof lesson.objective === "string" && lesson.objective.trim(), "lesson_objective_empty", lesson.id);
}
for (const question of bank.questions) {
  check(lessonIds.has(question.lessonId), "question_lesson_missing", question.id + " -> " + question.lessonId);
  check(Array.isArray(question.options) && question.options.length >= 2, "question_options_invalid", question.id);
  check(Number.isInteger(question.correctIndex) && question.correctIndex >= 0 && question.correctIndex < (question.options?.length || 0), "question_answer_index_invalid", question.id);
  check(typeof question.explanation === "string" && question.explanation.trim(), "question_explanation_missing", question.id);
}
const courseIds = new Set(courses.lessons.map(x => x.courseId));
for (const task of tasksData.tasks) check(courseIds.has(task.courseId), "task_course_missing", task.id + " -> " + task.courseId);
for (const material of materials.items) {
  check(typeof material.body === "string" && material.body.trim(), "material_body_empty", material.path);
  check(typeof material.description === "string" && material.description.trim(), "material_description_empty", material.path);
}
for (const edge of graph.edges) {
  check(nodeIds.has(edge.from), "graph_source_missing", edge.from);
  check(nodeIds.has(edge.to), "graph_target_missing", edge.to);
}
for (const node of graph.nodes) {
  if (node.type === "lesson") check(lessonIds.has(node.id), "graph_lesson_orphan", node.id);
  if (node.type === "question") check(questionIds.has(node.id), "graph_question_orphan", node.id);
  if (node.type === "task") check(taskIds.has(node.id), "graph_task_orphan", node.id);
}
for (const page of ["search.html", "course-lab.html", "assessment-lab.html", "practice-lab.html", "knowledge-graph.html", "book-studio.html", "command-center.html", "tactical-patterns.html", "endgame-encyclopedia.html", "opening-encyclopedia.html", "strategy-structures.html", "chess-rules.html", "chess-history-atlas.html", "world-champions.html", "historical-games.html"]) {
  check(exists("preview/" + page), "ecosystem_page_missing", page);
}
check(materialPaths.size === materials.items.length, "material_count_mismatch", String(materials.items.length));
check(searchPaths.size === search.items.length, "search_count_mismatch", String(search.items.length));
check(richPaths.size === rich.items.length, "rich_count_mismatch", String(rich.items.length));


const historicalGamesPath = "preview/historical-games.json";
const historicalGamesPage = "preview/historical-games.html";
check(exists(historicalGamesPath), "historical_games_data_missing", historicalGamesPath);
check(exists(historicalGamesPage), "historical_games_page_missing", historicalGamesPage);
if (exists(historicalGamesPath) && exists(historicalGamesPage)) {
  const archive = read("historical-games.json");
  const page = fs.readFileSync(path.join(root, historicalGamesPage), "utf8");
  unique(archive.games, "id", "historical_game_id");
  check(archive.schema === "shatranj-historical-games-v1", "historical_games_schema_invalid", archive.schema);
  check(archive.games.length > 0, "historical_games_empty", "No game records");
  for (const game of archive.games) {
    check(typeof game.pgn === "string" && game.pgn.includes('[White "') && game.pgn.includes('[Black "'), "historical_game_pgn_missing", game.id);
    check(typeof game.source === "string" && /^https:\/\//.test(game.source), "historical_game_source_missing", game.id);
    check(Array.isArray(game.studyQuestions) && game.studyQuestions.length >= 2, "historical_game_questions_missing", game.id);
    if (game.sourceLicense) check(typeof game.sourceLicense === "string" && game.sourceLicense.trim(), "historical_game_license_invalid", game.id);
  }
  check(page.includes('fetch("./historical-games.json")'), "historical_games_data_not_loaded", historicalGamesPage);
  check(page.includes("pgn-study.html"), "historical_games_pgn_lab_link_missing", historicalGamesPage);
}

const backupHtmlPath = "preview/learner-data-center.html";
const backupJsPath = "preview/learner-data-center.js";
const backupCssPath = "preview/learner-data-center.css";
check(exists(backupHtmlPath), "learner_backup_page_missing", backupHtmlPath);
check(exists(backupJsPath), "learner_backup_script_missing", backupJsPath);
check(exists(backupCssPath), "learner_backup_styles_missing", backupCssPath);
if (exists(backupHtmlPath) && exists(backupJsPath)) {
  const html = fs.readFileSync(path.join(root, backupHtmlPath), "utf8");
  const js = fs.readFileSync(path.join(root, backupJsPath), "utf8");
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(x => x[1]);
  check(new Set(ids).size === ids.length, "learner_backup_duplicate_dom_ids", "learner-data-center.html");
  const refs = [...js.matchAll(/\$\("([^"]+)"\)/g)].map(x => x[1]);
  for (const id of new Set(refs)) check(ids.includes(id), "learner_backup_dom_target_missing", id);
  const keys = [...js.matchAll(/key:"([^"]+)"/g)].map(x => x[1]);
  const expectedKeys = [
    "shatranj-course-lab-done-v1", "shatranj-assessment-history-v1",
    "shatranj-practice-history-v1", "shatranj-game-review-notes-v1",
    "shatranj-coach-plan-v1", "shatranj-spaced-review-v1",
    "shatranj-study-journal-v1", "shatranj.preview.study-planner.v1"
  ];
  check(keys.length === expectedKeys.length && expectedKeys.every(k => keys.includes(k)), "learner_backup_storage_keys_mismatch", keys.join(","));
  check(html.includes('src="./learner-data-center.js"'), "learner_backup_script_not_linked", backupHtmlPath);
  check(html.includes('href="./learner-data-center.css"'), "learner_backup_styles_not_linked", backupHtmlPath);
  check(js.includes('format:"shatranj-learner-data-center"'), "learner_backup_format_missing", backupJsPath);
  check(js.includes("function validateBackup"), "learner_backup_validation_missing", backupJsPath);
  check(js.includes("function restore()"), "learner_backup_restore_missing", backupJsPath);
}


const auditHtmlPath = "preview/data-audit.html";
const auditJsPath = "preview/data-audit.js";
const auditCssPath = "preview/data-audit.css";
check(exists(auditHtmlPath), "learner_audit_page_missing", auditHtmlPath);
check(exists(auditJsPath), "learner_audit_script_missing", auditJsPath);
check(exists(auditCssPath), "learner_audit_styles_missing", auditCssPath);
if (exists(auditHtmlPath) && exists(auditJsPath)) {
  const html = fs.readFileSync(path.join(root, auditHtmlPath), "utf8");
  const js = fs.readFileSync(path.join(root, auditJsPath), "utf8");
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(x => x[1]);
  check(new Set(ids).size === ids.length, "learner_audit_duplicate_dom_ids", auditHtmlPath);
  const refs = [...js.matchAll(/\$\("([^"]+)"\)/g)].map(x => x[1]);
  for (const id of new Set(refs)) check(ids.includes(id), "learner_audit_dom_target_missing", id);
  for (const key of [
    "shatranj-course-lab-done-v1", "shatranj-assessment-history-v1",
    "shatranj-practice-history-v1", "shatranj-game-review-notes-v1",
    "shatranj-coach-plan-v1", "shatranj-spaced-review-v1",
    "shatranj-study-journal-v1", "shatranj.preview.study-planner.v1"
  ]) check(js.includes(key), "learner_audit_storage_key_missing", key);
  check(html.includes('src="./data-audit.js"'), "learner_audit_script_not_linked", auditHtmlPath);
  check(html.includes('href="./data-audit.css"'), "learner_audit_styles_not_linked", auditHtmlPath);
  check(js.includes("function inspect(spec)"), "learner_audit_inspector_missing", auditJsPath);
  check(js.includes("function exportReport()"), "learner_audit_export_missing", auditJsPath);
}


const coachHtmlPath = "preview/coach.html";
const coachJsPath = "preview/coach.js";
check(exists(coachHtmlPath), "coach_page_missing", coachHtmlPath);
check(exists(coachJsPath), "coach_script_missing", coachJsPath);
if (exists(coachHtmlPath) && exists(coachJsPath)) {
  const html = fs.readFileSync(path.join(root, coachHtmlPath), "utf8");
  const js = fs.readFileSync(path.join(root, coachJsPath), "utf8");
  check(html.includes('src="./coach.js"'), "coach_script_not_linked", coachHtmlPath);
  check(html.includes('id="coach-report"'), "coach_weekly_report_control_missing", coachHtmlPath);
  check(html.includes('id="coach-csv"'), "coach_csv_export_control_missing", coachHtmlPath);
  check(html.includes('id="coach-print"'), "coach_print_control_missing", coachHtmlPath);
  check(js.includes('window.print()'), "coach_print_action_missing", coachJsPath);
  check(js.includes('coach-print'), "coach_print_listener_missing", coachJsPath);

  check(js.includes("function exportWeeklyCSV()"), "coach_csv_export_function_missing", coachJsPath);
  check(js.includes("text/csv;charset=utf-8"), "coach_csv_utf8_mime_missing", coachJsPath);
  check(js.includes("shatranj-weekly-plan.csv"), "coach_csv_filename_missing", coachJsPath);

  check(js.includes("function exportWeeklyReview()"), "coach_weekly_report_export_missing", coachJsPath);
  check(js.includes("coach-day-progress"), "coach_daily_progress_panel_missing", coachJsPath);
  check(js.includes("dayPct"), "coach_daily_progress_percentage_missing", coachJsPath);
  check(js.includes('role="progressbar"'), "coach_daily_progress_accessibility_missing", coachJsPath);
  check(js.includes("function validAttempt(x)"), "coach_attempt_validator_missing", coachJsPath);
  check(js.includes("invalidRecords"), "coach_invalid_signal_count_missing", coachJsPath);
  check(js.includes("validRecord(d)&&Array.isArray(d.activities)"), "coach_plan_day_guard_missing", coachJsPath);
  check(js.includes("function validImportedPlan(x)"), "coach_import_validator_missing", coachJsPath);
  const dashboardPath = "preview/learner-dashboard.js";
  check(exists(dashboardPath), "learner_dashboard_script_missing", dashboardPath);
  if (exists(dashboardPath)) {
    const dashboard = fs.readFileSync(path.join(root, dashboardPath), "utf8");
    check(dashboard.includes("d.activities.every(a=>a&&typeof a==="), "learner_dashboard_coach_activity_validation_missing", dashboardPath);
    check(dashboard.includes("coachDays=Array.isArray(coachPlan?.days)"), "learner_dashboard_coach_day_guard_missing", dashboardPath);
  }
  check(js.includes("if(validImportedPlan(raw))"), "coach_restore_validation_missing", coachJsPath);
  check(js.includes("dayIds.has(d.id)"), "coach_duplicate_day_guard_missing", coachJsPath);
  check(js.includes("activityIds.has(a.id)"), "coach_duplicate_activity_guard_missing", coachJsPath);
  check(js.includes("oldDays.flatMap"), "coach_import_merge_day_guard_missing", coachJsPath);
  check(js.includes("a.done=previous;el.checked=previous"), "coach_checkbox_save_rollback_missing", coachJsPath);
  check(js.includes("a.note=previous;el.value=previous"), "coach_note_save_rollback_missing", coachJsPath);
}

const assessmentHtmlPath = "preview/assessment-lab.html";
const assessmentJsPath = "preview/assessment-lab.js";
check(exists(assessmentHtmlPath), "assessment_page_missing", assessmentHtmlPath);
check(exists(assessmentJsPath), "assessment_script_missing", assessmentJsPath);
if (exists(assessmentHtmlPath) && exists(assessmentJsPath)) {
  const html = fs.readFileSync(path.join(root, assessmentHtmlPath), "utf8");
  const js = fs.readFileSync(path.join(root, assessmentJsPath), "utf8");
  check(html.includes('src="./assessment-lab.js"'), "assessment_script_not_linked", assessmentHtmlPath);
  check(js.includes("function saveHistory(item)"), "assessment_safe_history_save_missing", assessmentJsPath);
  check(js.includes('reason==="invalid"'), "assessment_invalid_history_guard_missing", assessmentJsPath);
  check(js.includes("لم نستبدل السجل"), "assessment_preserve_corrupt_history_message_missing", assessmentJsPath);
}

const activityHtmlPath = "preview/learner-activity.html";
const activityJsPath = "preview/learner-activity.js";
const activityCssPath = "preview/learner-activity.css";
check(exists(activityHtmlPath), "learner_activity_page_missing", activityHtmlPath);
check(exists(activityJsPath), "learner_activity_script_missing", activityJsPath);
check(exists(activityCssPath), "learner_activity_styles_missing", activityCssPath);
if (exists(activityHtmlPath) && exists(activityJsPath)) {
  const html = fs.readFileSync(path.join(root, activityHtmlPath), "utf8");
  const js = fs.readFileSync(path.join(root, activityJsPath), "utf8");
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(x => x[1]);
  check(new Set(ids).size === ids.length, "learner_activity_duplicate_dom_ids", activityHtmlPath);
  const refs = [...js.matchAll(/\$\("([^"]+)"\)/g)].map(x => x[1]);
  for (const id of new Set(refs)) check(ids.includes(id), "learner_activity_dom_target_missing", id);
  for (const key of [
    "shatranj-course-lab-done-v1", "shatranj-assessment-history-v1",
    "shatranj-practice-history-v1", "shatranj-game-review-notes-v1",
    "shatranj-coach-plan-v1", "shatranj-spaced-review-v1",
    "shatranj-study-journal-v1", "shatranj.preview.study-planner.v1"
  ]) check(js.includes(key), "learner_activity_storage_key_missing", key);
  check(html.includes('src="./learner-activity.js"'), "learner_activity_script_not_linked", activityHtmlPath);
  check(js.includes("invalidEntries"), "learner_activity_malformed_entry_count_missing", activityJsPath);
  check(js.includes("malformedEntries"), "learner_activity_malformed_entry_summary_missing", activityJsPath);
  check(js.includes("عناصر مستبعدة"), "learner_activity_malformed_entry_status_missing", activityJsPath);
  check(js.includes("coachMalformed"), "learner_activity_coach_malformed_guard_missing", activityJsPath);
  check(js.includes("if(!day||typeof day!==\"object\"||Array.isArray(day))"), "learner_activity_coach_day_guard_missing", activityJsPath);
  check(html.includes('href="./learner-activity.css"'), "learner_activity_styles_not_linked", activityHtmlPath);
  check(js.includes("function build()"), "learner_activity_builder_missing", activityJsPath);
  check(js.includes("function exportSummary()"), "learner_activity_export_missing", activityJsPath);
}

const contractPath = "preview/learner-storage-contract.json";
check(exists(contractPath), "learner_storage_contract_missing", contractPath);
if (exists(contractPath)) {
  const contract = read("learner-storage-contract.json");
  const expected = [
    "shatranj-course-lab-done-v1", "shatranj-assessment-history-v1",
    "shatranj-practice-history-v1", "shatranj-game-review-notes-v1",
    "shatranj-coach-plan-v1", "shatranj-spaced-review-v1",
    "shatranj-study-journal-v1", "shatranj.preview.study-planner.v1"
  ];
  const actual = contract.stores.map(x => x.key);
  check(actual.length === 8 && new Set(actual).size === 8, "learner_storage_contract_key_count", actual.join(","));
  check(expected.every(k => actual.includes(k)), "learner_storage_contract_keys_mismatch", actual.join(","));
  for (const store of contract.stores) {
    check(["array", "object"].includes(store.kind), "learner_storage_contract_kind_invalid", store.id);
    check(typeof store.owner === "string" && store.owner, "learner_storage_contract_owner_missing", store.id);
  }
  for (const pathName of ["preview/learner-data-center.js", "preview/data-audit.js", "preview/learner-activity.js"]) {
    if (exists(pathName)) {
      const source = fs.readFileSync(path.join(root, pathName), "utf8");
      for (const key of expected) check(source.includes(key), "learner_storage_contract_consumer_missing_key", pathName + " -> " + key);
    }
  }
}

const runtimeSmokePath = "scripts/test-learner-tools-runtime.mjs";
check(exists(runtimeSmokePath), "learner_runtime_smoke_missing", runtimeSmokePath);
if (exists(runtimeSmokePath)) {
  const runtime = fs.readFileSync(path.join(root, runtimeSmokePath), "utf8");
  check(runtime.includes("node:vm"), "learner_runtime_vm_missing", runtimeSmokePath);
  check(runtime.includes("unexpected storage write"), "learner_runtime_write_guard_missing", runtimeSmokePath);
  check(runtime.includes("storageUnchanged"), "learner_runtime_immutability_assertion_missing", runtimeSmokePath);
  check(runtime.includes("backup-preview-cancel"), "learner_runtime_cancel_case_missing", runtimeSmokePath);
  check(runtime.includes("backup-reject-incomplete-file"), "learner_runtime_invalid_backup_case_missing", runtimeSmokePath);
  check(runtime.includes("backup-reject-corrupt-json"), "learner_runtime_corrupt_json_case_missing", runtimeSmokePath);
  check(runtime.includes("backup-reject-duplicate-key"), "learner_runtime_duplicate_key_case_missing", runtimeSmokePath);
  check(runtime.includes("backup-restore-rollback"), "learner_runtime_rollback_case_missing", runtimeSmokePath);
  check(runtime.includes("allowWrites=false"), "learner_runtime_write_guard_reset_missing", runtimeSmokePath);
  for (const page of ["learner-data-center.js", "data-audit.js", "learner-activity.js"]) {
    check(runtime.includes(page), "learner_runtime_page_missing", page);
  }
}


const chessAtlasPath = "preview/chess-atlas.html";
check(exists(chessAtlasPath), "chess_atlas_page_missing", chessAtlasPath);
if (exists(chessAtlasPath)) {
  const atlas = fs.readFileSync(path.join(root, chessAtlasPath), "utf8");
  check(atlas.includes("CHESS TERMINOLOGY"), "chess_atlas_heading_missing", chessAtlasPath);
  check(atlas.includes('data-cat="tactics"'), "chess_atlas_category_filters_missing", chessAtlasPath);
  check(atlas.includes("function update()"), "chess_atlas_search_filter_missing", chessAtlasPath);
  check(atlas.includes("Threefold repetition"), "chess_atlas_bilingual_terms_missing", chessAtlasPath);
  check(atlas.includes("Zugzwang"), "chess_atlas_endgame_coverage_missing", chessAtlasPath);
}
const previewHomePath = "preview/index.html";
if (exists(previewHomePath)) {
  const home = fs.readFileSync(path.join(root, previewHomePath), "utf8");
  check(home.includes('href="./chess-atlas.html"'), "chess_atlas_home_link_missing", previewHomePath);
}
const summary = {
  gate: "SHAT-PRV-001 ecosystem integration",
  datasets: {
    pages: search.items.length,
    richContent: rich.items.length,
    lessons: courses.lessons.length,
    questions: bank.questions.length,
    tasks: tasksData.tasks.length,
    authoredMaterials: materials.items.length,
    knowledgeNodes: graph.nodes.length,
    knowledgeEdges: graph.edges.length
  },
  checks: {
    questionLessonReferences: bank.questions.every(q => lessonIds.has(q.lessonId)),
    taskCourseReferences: tasksData.tasks.every(t => courseIds.has(t.courseId)),
    graphEdgesResolved: graph.edges.every(e => nodeIds.has(e.from) && nodeIds.has(e.to)),
    questionAnswerIndexesValid: bank.questions.every(q => Array.isArray(q.options) && Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < q.options.length)
  },
  findingCount: findings.length,
  findings
};
console.log(JSON.stringify(summary, null, 2));
if (findings.length) process.exitCode = 1;
