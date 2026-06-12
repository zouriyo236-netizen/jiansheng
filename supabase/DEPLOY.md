# Supabase Edge Function 部署指南

> **若小程序提示「云端 analyze-food 未部署」或请求 404，说明必须先完成下方部署。**

## 1. 安装 Supabase CLI

```bash
npm install -g supabase
```

## 2. 登录并关联项目

```bash
supabase login
supabase link --project-ref hartbjadukzekucezydj
```

## 3. 设置 Gemini 密钥（切勿写入前端或 Git）

```bash
supabase secrets set GEMINI_API_KEY=你的_Gemini_API_Key
```

## 4. 部署 analyze-food 函数

```bash
supabase functions deploy analyze-food
```

## 5. 微信小程序域名白名单

在微信公众平台 → 开发管理 → 开发设置 → 服务器域名，添加：

- `https://hartbjadukzekucezydj.supabase.co`

本地调试可在微信开发者工具 → 详情 → 本地设置 → 勾选「不校验合法域名」。

## 6. 接口地址

```
POST https://hartbjadukzekucezydj.supabase.co/functions/v1/analyze-food
Header: Authorization: Bearer <SUPABASE_ANON_KEY>
        apikey: <SUPABASE_ANON_KEY>
Body: { "imageBase64": "...", "userNote": "..." }
```
