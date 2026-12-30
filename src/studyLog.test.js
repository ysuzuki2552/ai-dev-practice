import { describe, expect, it } from "vitest";
import {
  filterByTopic,
  parseStudyLog,
  sortByDateDesc,
  totalMinutes,
  totalMinutesByTopic,
} from "./studyLog.js";

const validInput = { date: "2026-01-15", topic: "Git", minutes: "30" };

describe("parseStudyLog", () => {
  it("正しい入力を記録に変換する", () => {
    expect(parseStudyLog({ ...validInput, topic: " Git " })).toEqual({
      errors: [],
      log: { date: "2026-01-15", topic: "Git", minutes: 30 },
    });
  });

  it.each(["", "2026-02-30", "2026-13-01", "2026/01/15"])(
    "日付「%s」はエラーになる",
    (date) => {
      const result = parseStudyLog({ ...validInput, date });
      expect(result.errors).toEqual(["日付を正しく入力してください"]);
      expect(result.log).toBeNull();
    },
  );

  it("空白だけのテーマはエラーになる", () => {
    expect(parseStudyLog({ ...validInput, topic: "  " }).errors).toEqual([
      "テーマを入力してください",
    ]);
  });

  it("テーマは50文字まで登録できる", () => {
    const parse = (length) =>
      parseStudyLog({ ...validInput, topic: "あ".repeat(length) });
    expect(parse(50).errors).toEqual([]);
    expect(parse(51).errors).toEqual(["テーマは50文字以内で入力してください"]);
  });

  it.each(["1", "1440"])("時間「%s」は登録できる", (minutes) => {
    expect(parseStudyLog({ ...validInput, minutes }).errors).toEqual([]);
  });

  it.each(["", "0", "-5", "1.5", "1441", "abc"])(
    "時間「%s」はエラーになる",
    (minutes) => {
      expect(parseStudyLog({ ...validInput, minutes }).errors).toEqual([
        "時間は1〜1440の整数で入力してください",
      ]);
    },
  );

  it("間違いが複数あれば、すべて返す", () => {
    const result = parseStudyLog({ date: "", topic: "", minutes: "" });
    expect(result.errors).toHaveLength(3);
  });
});

describe("sortByDateDesc", () => {
  it("新しい順に並べ、元の配列は変えない", () => {
    const logs = [{ date: "2026-01-01" }, { date: "2026-02-01" }];
    expect(sortByDateDesc(logs).map((log) => log.date)).toEqual([
      "2026-02-01",
      "2026-01-01",
    ]);
    expect(logs[0].date).toBe("2026-01-01");
  });
});

describe("filterByTopic", () => {
  const logs = [
    { topic: "Git", minutes: 30 },
    { topic: "GitHub", minutes: 50 },
    { topic: "すべて", minutes: 20 },
    { topic: "Git", minutes: 40 },
  ];

  it("完全に一致するテーマの記録だけを返し、元の配列は変えない", () => {
    const original = structuredClone(logs);
    expect(filterByTopic(logs, "Git")).toEqual([logs[0], logs[3]]);
    expect(logs).toEqual(original);
  });

  it("空文字なら全件を新しい配列で返す", () => {
    const result = filterByTopic(logs, "");
    expect(result).toEqual(logs);
    expect(result).not.toBe(logs);
  });

  it("「すべて」という名前のテーマでも、その記録だけに絞れる", () => {
    expect(filterByTopic(logs, "すべて")).toEqual([logs[2]]);
  });

  it("一致する記録がなければ空の配列を返す", () => {
    expect(filterByTopic(logs, "CI")).toEqual([]);
  });

  it.each(["", "Git"])("記録が0件なら「%s」でも空の配列を返す", (topic) => {
    expect(filterByTopic([], topic)).toEqual([]);
  });
});

describe("totalMinutes", () => {
  it("記録がなければ0を返す", () => {
    expect(totalMinutes([])).toBe(0);
  });

  it("記録が1件なら、その時間を返す", () => {
    expect(totalMinutes([{ topic: "Git", minutes: 30 }])).toBe(30);
  });

  it("テーマが同じでも違っても、すべて足す", () => {
    const logs = [
      { topic: "Git", minutes: 30 },
      { topic: "CI", minutes: 50 },
      { topic: "Git", minutes: 40 },
    ];
    expect(totalMinutes(logs)).toBe(120);
  });
});

describe("totalMinutesByTopic", () => {
  it("テーマごとに合計し、多い順に返す", () => {
    const logs = [
      { topic: "Git", minutes: 30 },
      { topic: "CI", minutes: 50 },
      { topic: "Git", minutes: 40 },
    ];
    expect(totalMinutesByTopic(logs)).toEqual([
      { topic: "Git", minutes: 70 },
      { topic: "CI", minutes: 50 },
    ]);
  });

  it("記録がなければ空の配列を返す", () => {
    expect(totalMinutesByTopic([])).toEqual([]);
  });
});
