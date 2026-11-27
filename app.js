(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const STORAGE_KEY = "gradepilot-history-v1";

  const schemeData = {
    first: [
      { id: "hybrid", name: "Provided hybrid model", icon: "▤", meta: "12 rows · 100 weighted marks", desc: "10 internal components · theory 25 · practical 20", internalMax: 55, type: "detailed" },
      { id: "theory", name: "Theory — Model 1", icon: "▥", meta: "7 rows · 100 weighted marks", desc: "50 internal components · external theory 50", internalMax: 50, type: "detailed-theory" },
      { id: "practical", name: "Practical subjects", icon: "⚙", meta: "5 components · 100 total", desc: "Continuous practical assessment and external viva", internalMax: 100, type: "total" }
    ],
    second: [
      { id: "hybrid", name: "Provided hybrid model", icon: "▤", meta: "12 rows · 100 weighted marks", desc: "10 internal components · theory 25 · practical 20", internalMax: 55, type: "detailed" },
      { id: "theory", name: "Theory — Model 1", icon: "▥", meta: "7 rows · 100 weighted marks", desc: "50 internal components · external theory 50", internalMax: 50, type: "detailed-theory" },
      { id: "soft", name: "Soft Skills — Model 1", icon: "✧", meta: "10 rows · 100 weighted marks", desc: "60 continuous assessment · external viva 40", internalMax: 60, type: "detailed-soft" }
    ]
  };

  const state = {
    panel: "overview",
    year: "second",
    scheme: "hybrid",
    subjects: Array.from({ length: 6 }, () => ({ name: "", credits: "", gp: "" })),
    semesters: Array.from({ length: 8 }, (_, i) => ({ name: "Semester " + (i + 1), sgpa: "", credits: "" })),
    history: loadHistory(),
    lastInternal: null,
    lastSGPA: null,
    lastCGPA: null
  };

  function loadHistory() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  }

  function persistHistory() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.history));
    } catch {
      toast("Your browser could not save local history.");
    }
    updateHistoryCount();
  }

  function toast(message) {
    const node = $("#toast");
    node.textContent = message;
    node.classList.add("show");
    window.clearTimeout(toast.timer);
    toast.timer = window.setTimeout(() => node.classList.remove("show"), 2400);
  }

  function navigate(panel) {
    if (!["overview", "internal", "sgpa", "cgpa", "saved"].includes(panel)) return;
    state.panel = panel;
    $$("[data-panel]").forEach(node => node.classList.toggle("active", node.dataset.panel === panel));
    $$("[data-panel-link]").forEach(node => node.classList.toggle("active", node.dataset.panelLink === panel));
    const names = { overview: "Overview", internal: "Internal marks", sgpa: "SGPA calculator", cgpa: "CGPA calculator", saved: "Saved results" };
    $("#page-name").textContent = names[panel];
    $("#sidebar").classList.remove("open");
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (panel === "saved") renderHistory();
  }

  function currentScheme() {
    return schemeData[state.year].find(item => item.id === state.scheme) || schemeData[state.year][0];
  }

  function renderSchemes() {
    const selected = currentScheme();
    $("#scheme-choices").innerHTML = schemeData[state.year].map(item => {
      return '<button class="scheme-btn ' + (item.id === selected.id ? "selected" : "") + '" data-scheme="' + item.id + '">' +
        '<span class="scheme-icon">' + item.icon + '</span><strong>' + item.name + '</strong><small>' + item.meta + '</small></button>';
    }).join("");
    renderInternalFields();
  }

  function renderInternalFields() {
    const scheme = currentScheme();
    $("#internal-form-title").textContent = scheme.name;
    $("#internal-result-content").classList.add("hidden");
    $(".result-placeholder", $("#internal-result")).classList.remove("hidden");
    state.lastInternal = null;
    $("#target-output").textContent = "Enter your marks above to simulate a target.";
    $("#target-score").value = "75";

    if (["detailed", "detailed-theory", "detailed-soft"].includes(scheme.type)) {
      const isHybrid = scheme.type === "detailed";
      const isTheory = scheme.type === "detailed-theory";
      const isSoft = scheme.type === "detailed-soft";
      $("#internal-form-note").textContent = isHybrid
        ? "Enter raw marks for each assessment. Each row is converted to the exact weighted marks from your Hybrid evaluation table."
        : isTheory
          ? "Enter raw marks for each assessment. Each row is converted to the exact weighted marks from your Theory Model 1 evaluation table."
          : "Enter raw marks for each assessment. Each row is converted to the exact weighted marks from your Soft Skills evaluation table.";

      const hybridComponents = [
        { id: "component-attendance", label: "Attendance Marks", max: 2, weight: 2 },
        { id: "component-mst1", label: "MST-1 Hybrid", max: 20, weight: 5 },
        { id: "component-mst2", label: "MST-2 Hybrid", max: 20, weight: 5 },
        { id: "component-practical1", label: "Practical assessment-1", max: 30, weight: 7.5 },
        { id: "component-practical2", label: "Practical assessment-2", max: 30, weight: 7.5 },
        { id: "component-practical3", label: "Practical assessment-3 / Project Evaluation", max: 30, weight: 7.5 },
        { id: "component-case-study", label: "Case Study or Course Project", max: 20, weight: 5 },
        { id: "component-practical-mid", label: "Practical Mid Term", max: 30, weight: 7.5 },
        { id: "component-quiz", label: "Surprise Test or Quiz", max: 12, weight: 3 },
        { id: "component-assignment", label: "Assignment Mark", max: 12, weight: 5 }
      ];
      const theoryComponents = [
        { id: "component-attendance", label: "Attendance Marks", max: 2, weight: 2 },
        { id: "component-mst1", label: "Mid-Semester Test-1", max: 20, weight: 10 },
        { id: "component-mst2", label: "Mid-Semester Test-2", max: 20, weight: 10 },
        { id: "component-assignment", label: "Assignment", max: 12, weight: 12 },
        { id: "component-quiz", label: "Surprise Test/Quiz", max: 12, weight: 6 },
        { id: "component-case-study", label: "Case Study/Course Project", max: 20, weight: 10 }
      ];
      const softComponents = [
        { id: "component-write-x", label: "Write X (Soft Skills)", max: 10, weight: 10 },
        { id: "component-presentation", label: "Presentation (Soft Skills)", max: 10, weight: 10 },
        { id: "component-attendance-lms", label: "Attendance and Engagement Score (LMS)", max: 4, weight: 4 },
        { id: "component-quiz1", label: "Quiz-1 (Unit-1)", max: 6, weight: 2 },
        { id: "component-quiz2", label: "Quiz-2 (Unit-2)", max: 6, weight: 2 },
        { id: "component-quiz3", label: "Quiz-3 (Unit-3)", max: 6, weight: 2 },
        { id: "component-live-assignment1", label: "Live Assignment-1 (Unit-1)", max: 30, weight: 10 },
        { id: "component-live-assignment2", label: "Live Assignment-2 (Unit-2)", max: 30, weight: 10 },
        { id: "component-live-assignment3", label: "Live Assignment-3 (Unit-3)", max: 30, weight: 10 }
      ];
      const internalComponents = isHybrid ? hybridComponents : isTheory ? theoryComponents : softComponents;

      const makeInput = (field, group) =>
        '<div class="component-field"><label class="field-label" for="' + field.id + '">' + field.label + '<span>MAX ' + field.max + ' · WEIGHT ' + field.weight + '</span></label>' +
        '<input class="text-input internal-input" id="' + field.id + '" type="number" min="0" max="' + field.max + '" step="0.5" inputmode="decimal" placeholder="0 – ' + field.max + '" data-max="' + field.max + '" data-weight="' + field.weight + '" data-group="' + group + '" data-label="' + field.label + '" /></div>';

      const internalWeight = isHybrid ? 55 : isTheory ? 50 : 60;
      const externalTitle = isHybrid ? "End-term examinations" : isTheory ? "External examination" : "External viva / voce";
      const externalWeight = isHybrid ? 45 : isTheory ? 50 : 40;
      const externalInputs = isHybrid
        ? makeInput({ id: "theory-score", label: "End Term Theory Exam", max: 60, weight: 25 }, "theory") +
          makeInput({ id: "practical-score", label: "Practical End Term", max: 40, weight: 20 }, "practical")
        : isTheory
          ? makeInput({ id: "theory-score", label: "External Theory", max: 60, weight: 50 }, "theory")
          : makeInput({ id: "theory-score", label: "External Viva / Voce", max: 40, weight: 40 }, "theory");

      $("#internal-fields").innerHTML =
        '<div class="field-section"><div class="field-section-title"><strong>' + (isSoft ? "Continuous assessment" : "Internal / continuous assessment") + '</strong><span>' + internalWeight + ' weighted marks</span></div><div class="component-grid">' +
        internalComponents.map(field => makeInput(field, "internal")).join("") +
        '</div></div>' +
        '<div class="field-section"><div class="field-section-title"><strong>' + externalTitle + '</strong><span>' + externalWeight + ' weighted marks</span></div><div class="component-grid">' +
        externalInputs +
        '</div></div>';

      $("#target-box").classList.remove("hidden");
      return;
    }

    let note = "";
    let fields = [];
    if (scheme.type === "theory") {
      note = "Enter the weighted internal subtotal and your raw external theory marks. The external paper is converted from 60 raw marks to 50 weighted marks.";
      fields = [
        { id: "internal-score", label: "Weighted continuous assessment", max: 50, hint: "50 weighted marks", step: "0.5" },
        { id: "theory-score", label: "External theory exam", max: 60, hint: "Raw marks out of 60", step: "0.5" }
      ];
    } else {
      note = state.year === "first"
        ? "The first-year practical scheme is described as 5 components across 100 weighted marks. Enter the combined weighted practical assessment total."
        : "The second-year soft-skills scheme is described as 10 continuous-evaluation components across 100 weighted marks. Enter the combined weighted internal total.";
      fields = [
        { id: "internal-score", label: state.year === "first" ? "Weighted practical assessment total" : "Weighted continuous evaluation total", max: 100, hint: "100 weighted marks", step: "0.5" }
      ];
    }

    $("#internal-form-note").textContent = note;
    $("#internal-fields").innerHTML = fields.map(field =>
      '<div class="field-row"><div><label class="field-label" for="' + field.id + '">' + field.label + '</label><div class="field-hint">' + field.hint + '</div></div>' +
      '<input class="text-input internal-input" id="' + field.id + '" type="number" min="0" max="' + field.max + '" step="' + field.step + '" placeholder="0 – ' + field.max + '" inputmode="decimal" data-max="' + field.max + '" /></div>'
    ).join("");
    $("#target-box").classList.toggle("hidden", scheme.type === "total");
  }

  function readField(id) {
    const input = $("#" + id);
    if (!input || input.value.trim() === "") return null;
    const value = Number(input.value);
    if (!Number.isFinite(value)) return null;
    return value;
  }

  function validateInternalFields() {
    for (const input of $$(".internal-input")) {
      if (input.value.trim() === "") continue;
      const value = Number(input.value);
      const max = Number(input.dataset.max);
      if (!Number.isFinite(value) || value < 0 || value > max) {
        input.setCustomValidity("Enter a value from 0 to " + max + ".");
        input.reportValidity();
        input.setCustomValidity("");
        return false;
      }
    }
    return true;
  }

  function calculateInternal() {
    if (!validateInternalFields()) {
      state.lastInternal = null;
      $("#internal-result-content").classList.add("hidden");
      $(".result-placeholder", $("#internal-result")).classList.remove("hidden");
      return null;
    }
    const scheme = currentScheme();
    const inputs = $$(".internal-input");
    const hasAny = inputs.some(input => input.value.trim() !== "");
    if (!hasAny) {
      state.lastInternal = null;
      $("#internal-result-content").classList.add("hidden");
      $(".result-placeholder", $("#internal-result")).classList.remove("hidden");
      toast("Enter your marks first.");
      return null;
    }

    let total = 0;
    const parts = [];
    let internalWeighted = 0;
    let practicalWeighted = 0;
    const theory = readField("theory-score");
    const practical = readField("practical-score");
    let theoryWeight = 0;

    if (["detailed", "detailed-theory", "detailed-soft"].includes(scheme.type)) {
      inputs.forEach(input => {
        const raw = input.value.trim() === "" ? null : Number(input.value);
        const max = Number(input.dataset.max);
        const weight = Number(input.dataset.weight);
        const contribution = raw === null ? 0 : raw / max * weight;
        total += contribution;
        if (input.dataset.group === "internal") internalWeighted += contribution;
        if (input.dataset.group === "practical") practicalWeighted = contribution;
        if (input.dataset.group === "theory") theoryWeight = weight;
        parts.push({
          label: input.dataset.label || input.id,
          value: contribution,
          note: (raw === null ? "not entered" : raw + " / " + max + " raw") + " · weight " + weight
        });
      });
    } else {
      const internal = readField("internal-score");
      if (internal !== null) {
        total += internal;
        internalWeighted = internal;
        parts.push({ label: scheme.type === "total" ? "Weighted assessment" : "Internal subtotal", value: internal });
      }
      if (scheme.type === "theory" && theory !== null) {
        const weighted = theory * 50 / 60;
        total += weighted;
        theoryWeight = 50;
        parts.push({ label: "Theory contribution", value: weighted, note: theory + " / 60 raw" });
      }
    }

    total = Math.max(0, Math.min(100, total));
    const result = {
      total, parts, year: state.year, scheme: scheme.name, type: scheme.type,
      internal: internalWeighted, theory, practical, practicalWeighted, theoryWeight
    };
    state.lastInternal = result;
    showInternalResult(result);
    updateTarget();
    return result;
  }

  function showInternalResult(result) {
    $(".result-placeholder", $("#internal-result")).classList.add("hidden");
    $("#internal-result-content").classList.remove("hidden");
    $("#internal-total").textContent = result.total.toFixed(2).replace(/\.00$/, "");
    $("#internal-progress").style.width = Math.min(100, result.total) + "%";
    const target = readField("target-score");
    const status = target === null ? "Weighted marks calculated" : result.total >= target ? "Your current score meets the target" : (target - result.total).toFixed(2) + " marks below your target";
    $("#internal-status").textContent = status;
    $("#internal-breakdown").innerHTML = result.parts.map(part =>
      '<div class="breakdown-row"><span>' + part.label + (part.note ? " <span style=\"color:#8090a5\">(" + part.note + ")</span>" : "") + '</span><strong>' + part.value.toFixed(2) + '</strong></div>'
    ).join("");
  }

  function updateTarget() {
    const result = state.lastInternal;
    if (!result) {
      $("#target-output").textContent = "Enter your marks above to simulate a target.";
      return;
    }
    const target = readField("target-score");
    if (target === null || target < 0 || target > 100) {
      $("#target-output").textContent = "Enter a target between 0 and 100.";
      return;
    }
    let needed;
    let examMax = result.type === "detailed-soft" ? 40 : 60;
    let examLabel = result.type === "detailed-soft" ? "external viva / voce" : "theory exam";
    if (["detailed", "detailed-theory", "detailed-soft"].includes(result.type)) {
      needed = (target - result.internal - result.practicalWeighted) * examMax / result.theoryWeight;
    } else if (result.type === "theory") {
      needed = (target - result.internal) * 60 / 50;
    } else {
      return;
    }

    if (needed <= 0) {
      $("#target-output").textContent = "Your entered weighted marks already meet this target.";
    } else if (needed > examMax) {
      $("#target-output").textContent = "This target is not reachable with the remaining " + examLabel + " alone (maximum " + examMax + " raw marks).";
    } else {
      $("#target-output").textContent = "You need at least " + (Math.ceil(needed * 100) / 100).toFixed(2) + " / " + examMax + " raw marks in the " + examLabel + ".";
    }
  }

  function resetInternal() {
    renderInternalFields();
    toast("Internal marks cleared.");
  }

  function updateHistoryCount() {
    $("#saved-count").textContent = state.history.length;
    $("#history-heading").textContent = state.history.length ? "Your saved calculations (" + state.history.length + ")" : "Your saved calculations";
  }

  function saveResult(type, title, value, subtitle) {
    const record = {
      id: Date.now() + "-" + Math.floor(Math.random() * 10000),
      type,
      title,
      value: Number(value).toFixed(2),
      subtitle,
      savedAt: new Date().toISOString()
    };
    state.history.unshift(record);
    state.history = state.history.slice(0, 80);
    persistHistory();
    toast("Result saved on this device.");
  }

  function renderCourseRows() {
    $("#sgpa-rows").innerHTML = state.subjects.map((row, index) =>
      '<tr data-row="' + index + '">' +
      '<td><input class="table-input subject-name" type="text" maxlength="50" placeholder="Subject ' + (index + 1) + '" aria-label="Subject name" data-field="name" data-index="' + index + '" value="' + escapeAttr(row.name) + '"></td>' +
      '<td><input class="table-input" type="number" min="0.5" max="30" step="0.5" placeholder="0" aria-label="Credits" data-field="credits" data-index="' + index + '" value="' + escapeAttr(row.credits) + '"></td>' +
      '<td><input class="table-input" type="number" min="0" max="10" step="0.01" placeholder="0.00" aria-label="Grade point" data-field="gp" data-index="' + index + '" value="' + escapeAttr(row.gp) + '"></td>' +
      '<td class="credit-points" data-points="' + index + '">—</td>' +
      '<td><button class="remove-row" type="button" data-remove-subject="' + index + '" aria-label="Remove subject">×</button></td></tr>'
    ).join("");
    $("#sgpa-subject-count").textContent = state.subjects.length + (state.subjects.length === 1 ? " SUBJECT" : " SUBJECTS");
    updateSGPA();
  }

  function escapeAttr(value) {
    return String(value ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function readTableNumber(input, min, max) {
    if (input.value.trim() === "") return null;
    const value = Number(input.value);
    if (!Number.isFinite(value) || value < min || value > max) return NaN;
    return value;
  }

  function updateSGPA() {
    let creditSum = 0;
    let pointSum = 0;
    let counted = 0;
    let partial = 0;
    let invalid = false;

    state.subjects.forEach((row, index) => {
      const creditInput = $('[data-index="' + index + '"][data-field="credits"]', $("#sgpa-rows"));
      const gpInput = $('[data-index="' + index + '"][data-field="gp"]', $("#sgpa-rows"));
      const credit = creditInput ? readTableNumber(creditInput, 0.5, 30) : null;
      const gp = gpInput ? readTableNumber(gpInput, 0, 10) : null;
      const pointCell = $('[data-points="' + index + '"]', $("#sgpa-rows"));
      if (Number.isNaN(credit) || Number.isNaN(gp)) {
        invalid = true;
        if (pointCell) pointCell.textContent = "Check value";
      } else if (credit !== null && gp !== null) {
        const points = credit * gp;
        creditSum += credit;
        pointSum += points;
        counted++;
        if (pointCell) pointCell.textContent = points.toFixed(2);
      } else {
        if ((credit !== null) !== (gp !== null)) partial++;
        if (pointCell) pointCell.textContent = "—";
      }
    });

    const result = counted > 0 && !invalid ? pointSum / creditSum : null;
    state.lastSGPA = result === null ? null : { value: result, credits: creditSum, points: pointSum, counted, partial };
    $("#sgpa-value").textContent = result === null ? "—" : result.toFixed(2);
    $("#sgpa-progress").style.width = result === null ? "0%" : Math.min(100, result * 10) + "%";
    $("#sgpa-credits").textContent = Number.isInteger(creditSum) ? creditSum : creditSum.toFixed(1);
    $("#sgpa-points").textContent = pointSum.toFixed(2);
    $("#sgpa-caption").textContent = result === null
      ? (invalid ? "Check the values marked in the table." : "Add subject credits and grade points.")
      : partial ? "Calculated from " + counted + " complete subject rows. Finish " + partial + " partial row(s) to include them."
      : "Based on " + counted + " completed subject" + (counted === 1 ? "." : "s.");
    if (invalid) state.lastSGPA = null;
  }

  function resetSGPA() {
    state.subjects = Array.from({ length: 6 }, () => ({ name: "", credits: "", gp: "" }));
    renderCourseRows();
    toast("SGPA table reset.");
  }

  function renderSemesterRows() {
    $("#cgpa-rows").innerHTML = state.semesters.map((row, index) =>
      '<tr data-semester-row="' + index + '">' +
      '<td><input class="table-input subject-name" type="text" maxlength="30" aria-label="Semester name" data-sem-field="name" data-index="' + index + '" value="' + escapeAttr(row.name) + '"></td>' +
      '<td><input class="table-input" type="number" min="0" max="10" step="0.01" placeholder="0.00" aria-label="SGPA" data-sem-field="sgpa" data-index="' + index + '" value="' + escapeAttr(row.sgpa) + '"></td>' +
      '<td><input class="table-input" type="number" min="0.5" max="300" step="0.5" placeholder="0" aria-label="Total credits" data-sem-field="credits" data-index="' + index + '" value="' + escapeAttr(row.credits) + '"></td>' +
      '<td class="credit-points" data-sem-points="' + index + '">—</td>' +
      '<td><button class="remove-row" type="button" data-remove-semester="' + index + '" aria-label="Remove semester">×</button></td></tr>'
    ).join("");
    updateCGPA();
  }

  function updateCGPA() {
    let creditSum = 0;
    let pointSum = 0;
    let counted = 0;
    let partial = 0;
    let invalid = false;

    state.semesters.forEach((row, index) => {
      const sgpaInput = $('[data-index="' + index + '"][data-sem-field="sgpa"]', $("#cgpa-rows"));
      const creditInput = $('[data-index="' + index + '"][data-sem-field="credits"]', $("#cgpa-rows"));
      const sgpa = sgpaInput ? readTableNumber(sgpaInput, 0, 10) : null;
      const credits = creditInput ? readTableNumber(creditInput, 0.5, 300) : null;
      const pointCell = $('[data-sem-points="' + index + '"]', $("#cgpa-rows"));
      if (Number.isNaN(sgpa) || Number.isNaN(credits)) {
        invalid = true;
        if (pointCell) pointCell.textContent = "Check value";
      } else if (sgpa !== null && credits !== null) {
        const points = sgpa * credits;
        creditSum += credits;
        pointSum += points;
        counted++;
        if (pointCell) pointCell.textContent = points.toFixed(2);
      } else {
        if ((sgpa !== null) !== (credits !== null)) partial++;
        if (pointCell) pointCell.textContent = "—";
      }
    });

    const result = counted > 0 && !invalid ? pointSum / creditSum : null;
    state.lastCGPA = result === null ? null : { value: result, credits: creditSum, points: pointSum, counted, partial };
    $("#cgpa-value").textContent = result === null ? "—" : result.toFixed(2);
    $("#cgpa-progress").style.width = result === null ? "0%" : Math.min(100, result * 10) + "%";
    $("#cgpa-credits").textContent = Number.isInteger(creditSum) ? creditSum : creditSum.toFixed(1);
    $("#cgpa-points").textContent = pointSum.toFixed(2);
    $("#cgpa-caption").textContent = result === null
      ? (invalid ? "Check the values marked in the table." : "Add semester SGPA and credits.")
      : partial ? "Calculated from " + counted + " complete semesters. Finish " + partial + " partial row(s) to include them."
      : "Based on " + counted + " completed semester" + (counted === 1 ? "." : "s.");
    if (invalid) state.lastCGPA = null;
  }

  function resetCGPA() {
    state.semesters = Array.from({ length: 8 }, (_, i) => ({ name: "Semester " + (i + 1), sgpa: "", credits: "" }));
    renderSemesterRows();
    toast("CGPA table reset.");
  }

  function renderHistory() {
    updateHistoryCount();
    if (!state.history.length) {
      $("#history-list").innerHTML = '<div class="empty-history"><b>No saved calculations yet</b><span>Save an internal marks, SGPA or CGPA result to see it here.</span></div>';
      return;
    }
    $("#history-list").innerHTML = state.history.map(item => {
      const date = new Date(item.savedAt);
      const dateText = Number.isNaN(date.getTime()) ? "" : date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
      const symbol = item.type === "internal" ? "▤" : item.type === "sgpa" ? "◈" : "▦";
      const suffix = item.type === "internal" ? " / 100" : " / 10";
      return '<article class="history-item"><div class="history-symbol">' + symbol + '</div><div class="history-main"><strong>' + escapeHtml(item.title) + '</strong><small>' + escapeHtml(item.subtitle || "") + (dateText ? " · " + dateText : "") + '</small></div><div class="history-score">' + Number(item.value).toFixed(2) + '<small>' + suffix + '</small></div><button class="history-delete" type="button" data-delete-history="' + escapeAttr(item.id) + '" aria-label="Delete saved result">×</button></article>';
    }).join("");
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function bindEvents() {
    $$("[data-panel-link]").forEach(button => button.addEventListener("click", () => navigate(button.dataset.panelLink)));
    $$("[data-go]").forEach(button => button.addEventListener("click", () => navigate(button.dataset.go)));
    $("#mobile-menu").addEventListener("click", () => $("#sidebar").classList.toggle("open"));

    $("#year-choices").addEventListener("click", event => {
      const button = event.target.closest("[data-year]");
      if (!button) return;
      state.year = button.dataset.year;
      state.scheme = "hybrid";
      $$("[data-year]").forEach(node => node.classList.toggle("selected", node === button));
      renderSchemes();
    });
    $("#scheme-choices").addEventListener("click", event => {
      const button = event.target.closest("[data-scheme]");
      if (!button) return;
      state.scheme = button.dataset.scheme;
      renderSchemes();
    });
    $("#calculate-internal").addEventListener("click", calculateInternal);
    $("#reset-internal").addEventListener("click", resetInternal);
    $("#internal-fields").addEventListener("input", () => {
      if (state.lastInternal) calculateInternal();
      else updateTarget();
    });
    $("#target-score").addEventListener("input", () => {
      if (state.lastInternal) showInternalResult(state.lastInternal);
      updateTarget();
    });
    $("#save-internal").addEventListener("click", () => {
      const result = state.lastInternal || calculateInternal();
      if (!result) return;
      saveResult("internal", result.year === "first" ? "First year · " + result.scheme : "Second year · " + result.scheme, result.total, "Weighted internal and external assessment");
    });

    $("#sgpa-rows").addEventListener("input", event => {
      const input = event.target.closest("[data-field]");
      if (!input) return;
      const index = Number(input.dataset.index);
      const field = input.dataset.field;
      if (!state.subjects[index]) return;
      state.subjects[index][field] = input.value;
      updateSGPA();
    });
    $("#sgpa-rows").addEventListener("click", event => {
      const button = event.target.closest("[data-remove-subject]");
      if (!button) return;
      state.subjects.splice(Number(button.dataset.removeSubject), 1);
      renderCourseRows();
    });
    $("#add-subject").addEventListener("click", () => {
      state.subjects.push({ name: "", credits: "", gp: "" });
      renderCourseRows();
      $("#sgpa-rows tr:last-child input").focus();
    });
    $("#clear-subjects").addEventListener("click", () => {
      state.subjects = [];
      renderCourseRows();
    });
    $("#reset-sgpa").addEventListener("click", resetSGPA);
    $("#save-sgpa").addEventListener("click", () => {
      updateSGPA();
      if (!state.lastSGPA) {
        toast("Complete at least one valid subject row before saving.");
        return;
      }
      const result = state.lastSGPA;
      saveResult("sgpa", "Semester SGPA", result.value, result.credits + " total credits · " + result.counted + " subjects");
    });

    $("#cgpa-rows").addEventListener("input", event => {
      const input = event.target.closest("[data-sem-field]");
      if (!input) return;
      const index = Number(input.dataset.index);
      const field = input.dataset.semField;
      if (!state.semesters[index]) return;
      state.semesters[index][field] = input.value;
      updateCGPA();
    });
    $("#cgpa-rows").addEventListener("click", event => {
      const button = event.target.closest("[data-remove-semester]");
      if (!button) return;
      state.semesters.splice(Number(button.dataset.removeSemester), 1);
      renderSemesterRows();
    });
    $("#add-semester").addEventListener("click", () => {
      if (state.semesters.length >= 12) {
        toast("You can add up to 12 semesters.");
        return;
      }
      state.semesters.push({ name: "Semester " + (state.semesters.length + 1), sgpa: "", credits: "" });
      renderSemesterRows();
      $("#cgpa-rows tr:last-child input").focus();
    });
    $("#clear-semesters").addEventListener("click", () => {
      state.semesters = [];
      renderSemesterRows();
    });
    $("#reset-cgpa").addEventListener("click", resetCGPA);
    $("#save-cgpa").addEventListener("click", () => {
      updateCGPA();
      if (!state.lastCGPA) {
        toast("Complete at least one valid semester row before saving.");
        return;
      }
      const result = state.lastCGPA;
      saveResult("cgpa", "Cumulative CGPA", result.value, result.credits + " total credits · " + result.counted + " semesters");
    });

    $("#history-list").addEventListener("click", event => {
      const button = event.target.closest("[data-delete-history]");
      if (!button) return;
      state.history = state.history.filter(item => String(item.id) !== button.dataset.deleteHistory);
      persistHistory();
      renderHistory();
      toast("Saved result removed.");
    });
    $("#clear-history").addEventListener("click", () => {
      if (!state.history.length) {
        toast("There are no saved results to clear.");
        return;
      }
      state.history = [];
      persistHistory();
      renderHistory();
      toast("Saved history cleared.");
    });
  }

  function init() {
    renderSchemes();
    renderCourseRows();
    renderSemesterRows();
    updateHistoryCount();
    bindEvents();
  }

  init();

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js").catch(() => {});
    }, { once: true });
  }
})();