import {
  parseStudyLog,
  sortByDateDesc,
  totalMinutesByTopic,
} from "./studyLog.js";

const STORAGE_KEY = "study-logs";

const form = document.querySelector("#log-form");
const errorList = document.querySelector("#errors");
const totalsBody = document.querySelector("#totals");
const logsBody = document.querySelector("#logs");

function loadLogs() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
}

function saveLogs(logs) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
}

// 入力された文字をHTMLとして解釈させないため、innerHTMLではなくtextContentを使う
function createElement(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

function createRow(values) {
  const row = document.createElement("tr");
  row.append(...values.map((value) => createElement("td", value)));
  return row;
}

function render(logs) {
  totalsBody.replaceChildren(
    ...totalMinutesByTopic(logs).map((total) =>
      createRow([total.topic, total.minutes]),
    ),
  );
  logsBody.replaceChildren(
    ...sortByDateDesc(logs).map((log) =>
      createRow([log.date, log.topic, log.minutes]),
    ),
  );
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const { errors, log } = parseStudyLog(Object.fromEntries(new FormData(form)));
  errorList.replaceChildren(
    ...errors.map((message) => createElement("li", message)),
  );
  if (!log) return;

  const logs = [...loadLogs(), log];
  saveLogs(logs);
  render(logs);
  form.elements.topic.value = "";
  form.elements.minutes.value = "";
  form.elements.topic.focus();
});

render(loadLogs());
