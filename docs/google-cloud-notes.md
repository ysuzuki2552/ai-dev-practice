# 学習メモ: Firebase Hostingへの自動公開

学習ログアプリをネットに公開し、mainにマージするだけで更新されるようにしたときのメモ。
公開先: https://study-log-ysuzuki.web.app

## 全体像

```text
マージ → GitHub Actionsがテスト → Google Cloudに接続 → Firebase Hostingに公開
        (前からあったCI + PR #9)   (A〜Dで許可)        (PR #8で設定)
```

## Firebaseとは

Googleが提供する、Webアプリやスマホアプリを作る人向けのサービス集。ログイン機能、データベース、Web公開などがある。

今回使ったのは **Firebase Hosting** だけ。HTML・CSS・JavaScriptを置くと公開してくれる。
ACEで出てくる「Cloud Storageで静的サイトを公開する」と目的が近く、HTTPSのURLが最初から付く。

## プロジェクトは、ACEの「組織 > フォルダ > プロジェクト」と同じもの

Firebaseのプロジェクトの実体は、Google Cloudのプロジェクト。だから、Firebaseの画面で作ったプロジェクトを `gcloud` でも操作できる。

個人のGoogleアカウントで作ると、普通は上に組織もフォルダもなく、プロジェクトが単独で存在する。

## GitHubからGoogle Cloudへの接続(A〜D)

会社の入館にたとえると、次のようになる。

| | やったこと | たとえ | ACEの用語 |
| --- | --- | --- | --- |
| A | 使う機能をオンにする | 設備の電源を入れる | APIの有効化 |
| B | `github-deploy` を作り、公開に必要な権限を渡す | 公開作業だけができる社員証を作る | サービスアカウント、IAMロールの付与 |
| C | GitHubが発行する証明書を、条件つきで信じる | 受付を作り「このリポジトリのmainから来た人だけ通す」と決める | Workload Identityプールとプロバイダ |
| D | 通った相手に `github-deploy` の利用を許す | 受付を通った人に社員証を貸す | `roles/iam.workloadIdentityUser` |

### 一番大事な点: BとDは向きが違う

- **B**: サービスアカウントが**何をできるか**
- **D**: サービスアカウントを**誰が使えるか**

### サービスアカウントキーを使わない理由

C・Dの代わりに、キー(JSONファイル)をGitHubに登録する方法もある。ただ、キーは漏れると、無効にするまで他人に使われるおそれがある。
Workload Identity連携なら、短時間で切れる許可証を毎回発行するので、保管する鍵がない。

### 実行したコマンド

Cloud Shellで1回だけ実行した。もう一度実行する必要はない。

A. APIを有効にする

```bash
export PROJECT_ID=study-log-ysuzuki
export SA="github-deploy@${PROJECT_ID}.iam.gserviceaccount.com"
gcloud config set project "$PROJECT_ID"
gcloud services enable iam.googleapis.com cloudresourcemanager.googleapis.com iamcredentials.googleapis.com sts.googleapis.com firebasehosting.googleapis.com
```

B. サービスアカウントを作り、ロールを3つ付ける

```bash
gcloud iam service-accounts create github-deploy --display-name="GitHub Actions deploy"
for ROLE in roles/firebasehosting.admin roles/serviceusage.apiKeysViewer roles/serviceusage.serviceUsageConsumer; do
  gcloud projects add-iam-policy-binding "$PROJECT_ID" --member="serviceAccount:${SA}" --role="$ROLE" --condition=None
done
```

C. プールとプロバイダを作る。`--attribute-condition` が、リポジトリとブランチを絞る条件

```bash
gcloud iam workload-identity-pools create github --location=global --display-name="GitHub Actions"
gcloud iam workload-identity-pools providers create-oidc ai-dev-practice \
  --location=global --workload-identity-pool=github \
  --issuer-uri="https://token.actions.githubusercontent.com" \
  --attribute-mapping="google.subject=assertion.sub,attribute.repository_id=assertion.repository_id" \
  --attribute-condition="assertion.repository_owner_id == '271406145' && assertion.repository_id == '1515207745' && assertion.ref == 'refs/heads/main'"
```

名前ではなく番号で指定するのは、名前は手放したあとに他人が取れるが、番号は変わらないため。

D. プールを通った相手に、サービスアカウントの利用を許す

```bash
POOL=$(gcloud iam workload-identity-pools describe github --location=global --format="value(name)")
gcloud iam service-accounts add-iam-policy-binding "$SA" \
  --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/${POOL}/attribute.repository_id/1515207745"
```

### 設定を見る方法

- B: コンソールの「IAMと管理」→「IAM」で、`github-deploy` のロールを見る
- C: 「IAMと管理」→「Workload Identity 連携」。一覧では、プールID `github` ではなく**表示名の「GitHub Actions」**を探す。開いた先のプロバイダ `ai-dev-practice` の編集画面に、属性の条件がある

Cの条件は、Cloud Shellでも確かめられる。

```bash
gcloud iam workload-identity-pools providers describe ai-dev-practice \
  --project=study-log-ysuzuki --location=global --workload-identity-pool=github \
  --format="value(attributeCondition)"
```

## PR #8とPR #9の違い

| | 一言でいうと | 中身 |
| --- | --- | --- |
| PR #8 | **何を、どこに**公開するか | `firebase.json`(`dist` フォルダを公開)、`.firebaserc`(公開先のプロジェクト) |
| PR #9 | **いつ、誰が**公開するか | `ci.yml` の `deploy`(mainへのマージ後、テストに成功したらGitHub Actionsが公開) |

PR #8の時点では、手元で `firebase deploy` を打つ必要があった。PR #9で、同じコマンドをGitHub Actionsが代わりに打つようになった。
