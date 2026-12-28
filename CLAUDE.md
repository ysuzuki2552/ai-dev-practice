# ai-dev-practice

学習ログを記録する小さなWebアプリ。Vite + 素のJavaScript + Vitest。保存先はlocalStorage。

## 約束

- 日本語で返答する
- mainに直接コミットしない。作業用のブランチを作る
- コードを書く・直す前に [docs/coding-rules.md](docs/coding-rules.md) を読み、従う
- 完了を伝える前に `npm run check` を実行し、結果を伝える。失敗したまま完了にしない
- 公開リポジトリの想定なので、秘密情報や仕事のコード・資料を入れない

## コマンド

- `npm run dev`: 画面を動かす
- `npm run check`: lint・整形・テスト・ビルドをまとめて確認する
- `npm run format`: 整形を直す

## Windowsでの注意

作業パスのドライブ文字が小文字(`c:\`)だと、Vitestが `reading 'config'` のエラーで落ちる。
コードを疑う前に、大文字のパスへ移動して実行し直す。

- Git Bash: `cd /c/Users/...`
- PowerShell: `Set-Location C:\Users\...`
