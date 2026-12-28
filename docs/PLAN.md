# AI駆動開発環境を小さく自作する計画

## Context

仕事ではAI駆動開発の環境を「使う側」。将来「構築する側」になるため、自宅で小さく一周を作る。
添付一覧の約30項目のうち、最初に作るのは**核になる4つ(CLAUDE.md・規約・CI・スキル1つ)だけ**にする。

**ゴール:** GitHubのIssueを1件書き、`/implement-issue 番号` を実行すると、Claudeが実装・テスト・PR作成まで行い、CIが自動でチェックし、自分がマージする。

決定済み: 題材はSalesforce以外の小さなWebアプリ / 最小の一周 / 1つずつ解説つき

## 題材と場所

- **学習ログのWeb版**(日付・テーマ・時間の登録、一覧、テーマ別の合計)。要件を把握済みなので、仕組みづくりに集中できる
- Vite + 素のJavaScript + Vitest、保存先はブラウザのlocalStorage。サーバー・DB・APIキーは不要
- 新しいフォルダ `ai-dev-practice` と、新しいGitHubリポジトリに作る。
- リポジトリは**公開**の想定(無料プランでは、ブランチ保護に公開が必要)

## 今回作るもの

| 今回作るもの | その説明 |
| --- | --- |
| `CLAUDE.md` | Claudeが会話の最初に読む、このリポジトリの約束とコマンド |
| `docs/coding-rules.md` | コードを書くときの規約(5項目程度)と、その理由 |
| `.github/workflows/ci.yml` | PRとmainへのpushのたびに、GitHub上で `npm run check` を自動実行する |
| `.github/pull_request_template.md` | PRの説明欄に最初から入る見出し。目的や確かめたことの書き漏れを防ぐ |
| ブランチ保護 | CIが成功したPRだけをmainにマージできるようにするGitHubの設定 |
| GitHub Issues | やりたいことを1件ずつ書く場所。作業の出発点になる |
| `.claude/skills/implement-issue/SKILL.md` | Issueを読んで計画・実装・テスト・PR作成まで進める手順書 |

## 進め方

各ステップは「Claudeが目的を説明 → 作る → あなたが動かして確かめる → コミット」で区切り、確認が済むまで次へ進まない。

| # | 作るもの | あなたが確かめること |
| --- | --- | --- |
| 0 | フォルダ、git、この計画の写し `docs/PLAN.md`。GitHub CLI(`gh`、未導入)の導入 | `gh auth login` を自分で実行。以後は新フォルダをVSCodeで開いて続ける |
| 1 | 最小アプリ。計算と入力チェックは `src/studyLog.js` に分け、テストを書く。`package.json` に `lint` / `format:check` / `test` / `build` と、全部を流す `check` | `npm run dev` で画面が動き、`npm run check` が通る |
| 2 | `CLAUDE.md`(日本語で返答、mainに直接コミットしない、完了前に `npm run check`)と `docs/coding-rules.md` | 新しい会話で小さな修正を頼み、約束が守られるか見る |
| 3 | `ci.yml`: PRとmainへのpushで `npm ci` → `npm run check`。PRテンプレート | **わざとテストを壊したPR**を出し、CIが赤になること、直すと緑になることを見る |
| 4 | ブランチ保護(画面で自分が設定、手順はClaudeが案内): PR必須、CI成功必須 | CIが赤のPRはマージできない |
| 5 | スキル `implement-issue`: Issueを読む → 計画を見せて承認を待つ → ブランチ → 実装とテスト → `check` → PR作成。マージはしない | `/implement-issue 番号` で起動する |
| 6 | 一周。Issue例「テーマで一覧を絞り込めるようにする」 | Issueからマージまで通す。困った点を1つ、規約かスキルに書き足す |

ステップ6の「困った点を書き足す」が、構築担当の日常業務に一番近い練習になる。

## 今回やらないこと(一周できたあとの候補)

1. 自動公開(GitHub Pages): CI/CDのCDにあたる部分
2. `/review` スキル: `coding-rules.md` を基準にレビュー
3. `/detailed-design`、`/unit-test-spec`: 仕事の担当工程に直結

MCP接続、E2Eテスト、複数環境は、必要になるまで入れない。

## 実装時の注意

- Actions・Node・ライブラリの版は、作る時点の公式情報で確認する
- `package-lock.json` をコミットする(`npm ci` に必要)
- Windowsでは、作業パスのドライブ文字が小文字(`c:\`)だとVitestが `reading 'config'` のエラーで落ちる。`cd /c/Users/...`(PowerShellは `C:\Users\...`)で移動してから実行する。ステップ2で `CLAUDE.md` に書く
- `ci.yml` の権限は `contents: read` のみ。Secretsは使わない
- リポジトリ作成とpushは外部公開になるため、直前に確認を取る

## 完了の確認

- 手元とGitHub上の両方で `npm run check` が成功する
- 失敗するPRはマージできず、直すとマージできる
- 新しい会話で `/implement-issue` を実行し、承認後にPRができてCIが緑になる
- 4つの核それぞれについて「なぜ必要か、ないと何が起きるか」を自分の言葉で説明できる

## 進捗

ステップが終わるたびに更新する。

- [x] 0. フォルダ、git、GitHub CLI(ログイン済み)
- [x] 1. 最小アプリ
- [x] 2. CLAUDE.md と規約
- [ ] 3. CI
- [ ] 4. ブランチ保護
- [ ] 5. スキル
- [ ] 6. 一周
