const API = "api.php";

// Daily macro goals (simple fixed values)
const GOALS = { calories: 2200, protein: 165, carbs: 220, fats: 73 };

// ── Utility ───────────────────────────────────────────────────

function today() {
  return new Date().toISOString().split("T")[0];
}

function toast(msg, isError = false) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.className = "toast" + (isError ? " error" : "");
  el.classList.remove("hidden");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.add("hidden"), 2500);
}

async function api(method, resource, params = {}, body = null) {
  const url = new URL(API, location.href);
  url.searchParams.set("resource", resource);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);

  const opts = { method, headers: { "Content-Type": "application/json" } };
  if (body) opts.body = JSON.stringify(body);

  const res = await fetch(url, opts);
  return res.json();
}

// ── Tab navigation ────────────────────────────────────────────

function showTab(name) {
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
  document.getElementById("tab-" + name).classList.add("active");
  event.currentTarget.classList.add("active");

  if (name === "macros")   loadMacros();
  if (name === "progress") loadProgress();
}

// ═══════════════════════════════════════════════
//  MEALS — CRUD
// ═══════════════════════════════════════════════

function loadMeals() {
  const date = document.getElementById("meal-date-filter").value || today();
  api("GET", "meals", { date }).then(meals => {
    const tbody = document.getElementById("meals-body");

    if (!meals.length) {
      tbody.innerHTML = `<tr><td colspan="7" class="empty">No meals logged for this date.</td></tr>`;
      document.getElementById("totals-bar").classList.add("hidden");
      return;
    }

    tbody.innerHTML = meals.map(m => `
      <tr>
        <td><strong>${esc(m.food_name)}</strong></td>
        <td>${m.calories}</td>
        <td>${parseFloat(m.protein).toFixed(1)}g</td>
        <td>${parseFloat(m.carbs).toFixed(1)}g</td>
        <td>${parseFloat(m.fats).toFixed(1)}g</td>
        <td>${m.meal_date}</td>
        <td class="action-cell">
          <button class="btn-edit" onclick="editMeal(${m.id}, '${esc(m.food_name)}', ${m.calories}, ${m.protein}, ${m.carbs}, ${m.fats}, '${m.meal_date}')">✏️ Edit</button>
          <button class="btn-del"  onclick="deleteMeal(${m.id})">🗑 Del</button>
        </td>
      </tr>`).join("");

    // Show totals
    const cal  = meals.reduce((s, m) => s + +m.calories, 0);
    const pro  = meals.reduce((s, m) => s + +m.protein,  0);
    const carb = meals.reduce((s, m) => s + +m.carbs,    0);
    const fat  = meals.reduce((s, m) => s + +m.fats,     0);

    document.getElementById("t-cal").textContent  = `🔥 ${cal} kcal`;
    document.getElementById("t-pro").textContent  = `🥩 ${pro.toFixed(1)}g protein`;
    document.getElementById("t-carb").textContent = `🌾 ${carb.toFixed(1)}g carbs`;
    document.getElementById("t-fat").textContent  = `🥑 ${fat.toFixed(1)}g fats`;
    document.getElementById("totals-bar").classList.remove("hidden");
  });
}

function submitMeal(e) {
  e.preventDefault();
  const id   = document.getElementById("edit-id").value;
  const body = {
    food_name: document.getElementById("food_name").value,
    calories:  document.getElementById("calories").value,
    protein:   document.getElementById("protein").value,
    carbs:     document.getElementById("carbs").value,
    fats:      document.getElementById("fats").value,
    meal_date: document.getElementById("meal_date").value,
  };

  const method   = id ? "PUT" : "POST";
  const params   = id ? { id } : {};

  api(method, "meals", params, body).then(r => {
    toast(id ? "✅ Meal updated!" : "✅ Meal added!");
    cancelEdit();
    loadMeals();
    loadMacros();
  });
}

function editMeal(id, name, cal, pro, carb, fat, date) {
  document.getElementById("edit-id").value   = id;
  document.getElementById("food_name").value = name;
  document.getElementById("calories").value  = cal;
  document.getElementById("protein").value   = pro;
  document.getElementById("carbs").value     = carb;
  document.getElementById("fats").value      = fat;
  document.getElementById("meal_date").value = date;

  document.getElementById("form-title").textContent = "Edit Meal";
  document.getElementById("submit-btn").textContent = "💾 Save Changes";
  document.getElementById("cancel-btn").classList.remove("hidden");

  document.getElementById("meal-form").scrollIntoView({ behavior: "smooth" });
}

function cancelEdit() {
  document.getElementById("meal-form").reset();
  document.getElementById("edit-id").value = "";
  document.getElementById("meal_date").value = document.getElementById("meal-date-filter").value || today();
  document.getElementById("form-title").textContent = "Add Meal";
  document.getElementById("submit-btn").textContent = "➕ Add Meal";
  document.getElementById("cancel-btn").classList.add("hidden");
}

function deleteMeal(id) {
  if (!confirm("Delete this meal?")) return;
  api("DELETE", "meals", { id }).then(() => {
    toast("🗑 Meal deleted");
    loadMeals();
    loadMacros();
  });
}

// ═══════════════════════════════════════════════
//  MACROS — Read + calculated display
// ═══════════════════════════════════════════════

function loadMacros() {
  const date = document.getElementById("macro-date").value || today();
  api("GET", "summary", { date }).then(s => {
    document.getElementById("m-cal").textContent  = Math.round(s.total_calories);
    document.getElementById("m-pro").textContent  = parseFloat(s.total_protein).toFixed(1)  + "g";
    document.getElementById("m-carb").textContent = parseFloat(s.total_carbs).toFixed(1)    + "g";
    document.getElementById("m-fat").textContent  = parseFloat(s.total_fats).toFixed(1)     + "g";

    const bars = [
      { label: "🔥 Calories", val: s.total_calories, goal: GOALS.calories, unit: "kcal", color: "#ff9100" },
      { label: "🥩 Protein",  val: s.total_protein,  goal: GOALS.protein,  unit: "g",    color: "#ff5252" },
      { label: "🌾 Carbs",    val: s.total_carbs,     goal: GOALS.carbs,    unit: "g",    color: "#00b0ff" },
      { label: "🥑 Fats",     val: s.total_fats,      goal: GOALS.fats,     unit: "g",    color: "#ffca28" },
    ];

    document.getElementById("macro-bars").innerHTML = bars.map(b => {
      const pct = Math.min(100, Math.round(b.val / b.goal * 100));
      return `
        <div class="bar-row">
          <label>
            <span>${b.label}</span>
            <span>${parseFloat(b.val).toFixed(b.unit === "kcal" ? 0 : 1)}${b.unit} / ${b.goal}${b.unit} (${pct}%)</span>
          </label>
          <div class="bar-track">
            <div class="bar-fill" style="width:${pct}%; background:${b.color}"></div>
          </div>
        </div>`;
    }).join("");
  });
}

// ═══════════════════════════════════════════════
//  PROGRESS — CRUD
// ═══════════════════════════════════════════════

function loadProgress() {
  api("GET", "progress").then(rows => {
    const tbody = document.getElementById("progress-body");
    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="5" class="empty">No entries yet.</td></tr>`;
      return;
    }
    tbody.innerHTML = rows.map(r => `
      <tr>
        <td>${r.log_date}</td>
        <td>${r.weight} kg</td>
        <td>${r.body_fat ? r.body_fat + "%" : "—"}</td>
        <td>${esc(r.notes || "—")}</td>
        <td class="action-cell">
          <button class="btn-edit" onclick="editProgress(${r.id}, '${r.log_date}', ${r.weight}, '${r.body_fat || ""}', '${esc(r.notes || "")}')">✏️ Edit</button>
          <button class="btn-del"  onclick="deleteProgress(${r.id})">🗑 Del</button>
        </td>
      </tr>`).join("");
  });
}

function submitProgress(e) {
  e.preventDefault();
  const id   = document.getElementById("prog-edit-id").value;
  const body = {
    weight:   document.getElementById("prog_weight").value,
    body_fat: document.getElementById("prog_bf").value || null,
    log_date: document.getElementById("prog_date").value,
    notes:    document.getElementById("prog_notes").value || null,
  };

  const method = id ? "PUT" : "POST";
  const params = id ? { id } : {};

  api(method, "progress", params, body).then(() => {
    toast(id ? "✅ Entry updated!" : "✅ Progress logged!");
    cancelProgressEdit();
    loadProgress();
  });
}

function editProgress(id, date, weight, bf, notes) {
  document.getElementById("prog-edit-id").value  = id;
  document.getElementById("prog_date").value      = date;
  document.getElementById("prog_weight").value    = weight;
  document.getElementById("prog_bf").value        = bf;
  document.getElementById("prog_notes").value     = notes;

  document.getElementById("prog-form-title").textContent   = "Edit Entry";
  document.getElementById("prog-submit-btn").textContent   = "💾 Save Changes";
  document.getElementById("prog-cancel-btn").classList.remove("hidden");
  document.getElementById("progress-form").scrollIntoView({ behavior: "smooth" });
}

function cancelProgressEdit() {
  document.getElementById("progress-form").reset();
  document.getElementById("prog-edit-id").value  = "";
  document.getElementById("prog_date").value     = today();
  document.getElementById("prog-form-title").textContent  = "Log Progress";
  document.getElementById("prog-submit-btn").textContent  = "➕ Log Entry";
  document.getElementById("prog-cancel-btn").classList.add("hidden");
}

function deleteProgress(id) {
  if (!confirm("Delete this entry?")) return;
  api("DELETE", "progress", { id }).then(() => {
    toast("🗑 Entry deleted");
    loadProgress();
  });
}

// ── Escape HTML output ────────────────────────────────────────
function esc(str) {
  return String(str).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

// ── Init ──────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  const t = today();
  document.getElementById("meal-date-filter").value = t;
  document.getElementById("meal_date").value        = t;
  document.getElementById("macro-date").value       = t;
  document.getElementById("prog_date").value        = t;
  loadMeals();
  loadMacros();
});
