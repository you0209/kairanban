# デジタル回覧板

自治会向けのデジタル回覧板アプリです。紙の回覧板をWebアプリに置き換え、既読確認・アンケート収集・Web Push通知を実現します。

## 機能

- **住民向け**
  - LINE Loginでログイン（パスワード不要）
  - 回覧板の閲覧・既読管理（世帯単位）
  - アンケートへの回答（世帯単位で1回のみ）
  - Web Push通知の受信

- **役員向け**
  - 回覧板の作成・投稿
  - アンケートの添付（選択肢形式・テキスト入力形式）
  - 既読状況・アンケート回答の確認
  - 招待コードの発行・管理
  - 役員権限の付与・剥奪

## 技術スタック

| 項目 | 技術 |
|---|---|
| フロント・API | Next.js 16 (App Router) |
| 認証 | NextAuth.js v5 + LINE Login |
| DB | Supabase (PostgreSQL) |
| ホスティング | Vercel |
| 通知 | Web Push API |
| スタイリング | Tailwind CSS |

## セットアップ

### 1. 環境変数の設定

```bash
cp .env.local.example .env.local
```

`.env.local` に各サービスの認証情報を記入してください。

### 2. VAPID Keysの生成

```bash
npx web-push generate-vapid-keys
```

### 3. Supabaseのテーブル作成

Supabaseのダッシュボード（SQL Editor）で `supabase/schema.sql` の内容を実行してください。

### 4. LINE Loginの設定

LINE Developers Console で Callback URL を設定してください：
- 開発時：`http://localhost:3000/api/auth/callback/line`
- 本番時：`https://your-domain.vercel.app/api/auth/callback/line`

### 5. 開発サーバーの起動

```bash
npm install
npm run dev
```

### 初期セットアップ（最初の役員登録）

1. Supabase の SQL Editor で手動でhouseholdsレコードと役員ユーザーを作成します
2. またはSupabase管理画面から直接 `users` テーブルの `is_officer` を `true` に変更します

## デプロイ

GitHubリポジトリをVercelに接続するだけで自動デプロイされます。環境変数をVercelのダッシュボードに設定してください。
