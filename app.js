// Put your own values here. Use ONLY the publishable (anon) key.
const SUPABASE_URL = "https://wztrkubclwfmwfymxosc.supabase.co";
const SUPABASE_KEY = "sb_publishable_-h1P80mKGz0J958Z1J3KNQ_pqc93B2C";

const $ = (id) => document.getElementById(id);
let db;

// textContent keeps user text from running as HTML
function el(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function showMessage(text, type) {
  $("message").textContent = text;
  $("message").className = type;
}

function showAverages(reports) {
  $("averages").replaceChildren(...districtAverages(reports).map((row, i) => {
    const level = row.average === null ? null : getLevel(row.average);
    const card = el("article", "", level ? level.color : "");
    const worst = i === 0 && level;
    card.append(el("h3", row.district + (worst ? " (worst district)" : "")));
    if (level) {
      card.append(el("b", row.average), el("strong", level.name), el("p", level.advice),
        el("small", `Reports: ${row.count}`));
    } else {
      card.append(el("p", "No reports yet."));
    }
    return card;
  }));
}

function showCity(reports) {
  if (!reports.length) return;
  const average = Math.round(reports.reduce((sum, r) => sum + r.aqi, 0) / reports.length);
  const level = getLevel(average);
  $("cityValue").textContent = average;
  $("cityName").textContent = level.name;
  $("city").className = level.color;
}

function showList(reports) {
  $("list").replaceChildren(...reports.map((r) => {
    const level = getLevel(r.aqi);
    const item = el("li", "", level.color);
    item.append(
      el("strong", `${r.district}: AQI ${r.aqi}, ${level.name}`),
      el("p", level.advice)
    );
    if (r.comment) item.append(el("p", `“${r.comment}”`));
    item.append(el("small", new Date(r.created_at).toLocaleString("en-GB")));
    return item;
  }));
}

async function loadReports() {
  $("state").textContent = "Loading reports…";
  const { data, error } = await db.from("reports").select("*")
    .order("created_at", { ascending: false });
  if (error) {
    $("state").textContent = "Could not load reports: " + error.message;
    return;
  }
  $("state").textContent = data.length ? "" : "No reports yet. Send the first one.";
  showCity(data);
  showAverages(data);
  showList(data);
}

$("form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const district = $("district").value;
  const aqi = $("aqi").value;
  const problem = $("aqi").validity.badInput ? "AQI must be a number." : validateReport(district, aqi);
  if (problem) return showMessage(problem, "error");

  $("send").disabled = true;
  showMessage("Saving…", "");
  const { error } = await db.from("reports")
    .insert({ district, aqi: Number(aqi), comment: $("comment").value.trim() });
  $("send").disabled = false;
  if (error) return showMessage("Not saved: " + error.message, "error");

  $("form").reset();
  showMessage("Report saved. " + getLevel(Number(aqi)).advice, "success");
  loadReports();
});

DISTRICTS.forEach((name) => $("district").add(new Option(name, name)));
try {
  db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  loadReports();
} catch (error) {
  $("state").textContent = "Database is not connected: " + error.message;
}
