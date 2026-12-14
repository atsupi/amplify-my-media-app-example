# amplify-my-media-app-example

[![CI](https://github.com/atsupi/amplify-my-media-app-example/actions/workflows/ci.yml/badge.svg)](https://github.com/atsupi/amplify-my-media-app-example/actions/workflows/ci.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)
![AWS Amplify](https://img.shields.io/badge/AWS-Amplify-FF9900?logo=awsamplify&logoColor=white)

React + TypeScript + Vite フロントエンドと AWS Amplify（Cognito / AppSync / DynamoDB / S3）で構成したメディア管理フルスタックアプリケーションの実装例です。

## Tech Stack

- **Frontend:** React, TypeScript (Strict Mode), Vite
- **Backend / Cloud:** AWS Amplify, Amazon Cognito, AWS AppSync, Amazon DynamoDB, Amazon S3
- **Testing & CI:** Vitest, GitHub Actions

## Getting Started

```bash
# 依存パッケージのインストール
npm install

# 開発サーバーの起動
npm run dev

# 型チェック & 単体テストの実行
npx tsc --noEmit && npx vitest run
```
