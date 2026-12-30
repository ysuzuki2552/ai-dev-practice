import {
  filterByTopic,
  parseStudyLog,
  sortByDateDesc,
  totalMinutes,
  totalMinutesByTopic,
} from "./studyLog.js";

const STORAGE_KEY = "study-logs";

const form = document.querySelector("#log-form");
const errorList = document.querySelector("#errors");
const totalsBody = document.querySelector("#totals");
const totalMinutesText = document.querySelector("#total-minutes");
const topicFilter = document.querySelector("#topic-filter");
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

function createOption(value, label) {
  const option = createElement("option", label);
  option.value = value;
  return option;
}

function renderTopicFilter(logs) {
  // 選択肢を作り直すと選択が消えるので、控えておいて戻す
  const selected = topicFilter.value;
  const topics = [...new Set(logs.map((log) => log.topic))].sort((a, b) =>
    a.localeCompare(b, "ja"),
  );
  topicFilter.replaceChildren(
    createOption("", "すべて"),
    ...topics.map((topic) => createOption(topic, topic)),
  );
  // 別のタブなどで記録が消えていたら、空欄にせず「すべて」に戻す
  topicFilter.value = topics.includes(selected) ? selected : "";
}

function render(logs) {
  renderTopicFilter(logs);

  totalsBody.replaceChildren(
    ...totalMinutesByTopic(logs).map((total) =>
      createRow([total.topic, total.minutes]),
    ),
  );
  totalMinutesText.textContent = totalMinutes(logs);
  logsBody.replaceChildren(
    ...sortByDateDesc(filterByTopic(logs, topicFilter.value)).map((log) =>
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

topicFilter.addEventListener("change", () => render(loadLogs()));

render(loadLogs());
