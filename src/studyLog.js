// 計算と入力チェック。画面(DOM)や保存先(localStorage)には触れない。

export const MAX_TOPIC_LENGTH = 50;
export const MAX_MINUTES = 1440;

function isRealDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const date = new Date(`${text}T00:00:00Z`);
  // 2月30日のような日付は、翌月にずれるか無効になるので、元の文字と比べて見つける
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
}

/**
 * フォームの入力(すべて文字列)を確かめ、保存できる形にする。
 * errors が空なら log に記録が入り、空でなければ log は null。
 */
export function parseStudyLog(input) {
  const date = input.date.trim();
  const topic = input.topic.trim();
  const minutesText = input.minutes.trim();
  const minutes = Number(minutesText);
  const errors = [];

  if (!isRealDate(date)) {
    errors.push("日付を正しく入力してください");
  }
  if (topic === "") {
    errors.push("テーマを入力してください");
  } else if (topic.length > MAX_TOPIC_LENGTH) {
    errors.push(`テーマは${MAX_TOPIC_LENGTH}文字以内で入力してください`);
  }
  if (!/^\d+$/.test(minutesText) || minutes < 1 || minutes > MAX_MINUTES) {
    errors.push(`時間は1〜${MAX_MINUTES}の整数で入力してください`);
  }

  return {
    errors,
    log: errors.length === 0 ? { date, topic, minutes } : null,
  };
}

/** 日付の新しい順に並べた、新しい配列を返す。 */
export function sortByDateDesc(logs) {
  return [...logs].sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * 選んだテーマの記録だけを、新しい配列で返す。topic が空文字なら全件を返す。
 * 空のテーマは登録できないので、空文字なら実在のテーマ名と重ならない。
 */
export function filterByTopic(logs, topic) {
  return logs.filter((log) => topic === "" || log.topic === topic);
}

/** 全テーマを合わせた合計時間(分)を返す。 */
export function totalMinutes(logs) {
  return logs.reduce((sum, log) => sum + log.minutes, 0);
}

/** テーマごとの合計時間を、多い順に返す。 */
export function totalMinutesByTopic(logs) {
  const totals = new Map();
  for (const { topic, minutes } of logs) {
    totals.set(topic, (totals.get(topic) ?? 0) + minutes);
  }
  return [...totals]
    .map(([topic, minutes]) => ({ topic, minutes }))
    .sort((a, b) => b.minutes - a.minutes);
}
