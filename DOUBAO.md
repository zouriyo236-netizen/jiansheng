# 豆包（火山方舟）接入说明

## 1. 开通账号

1. 打开 [火山方舟控制台](https://console.volcengine.com/ark)
2. 用火山引擎账号登录（新用户一般有免费推理额度）
3. 左侧 **API Key 管理** → 创建 Key，复制保存

## 2. 开通视觉模型

任选一种方式：

- **方式 A**：模型广场 → 搜索「视觉」→ 开通 `doubao-1-5-vision-pro` 等 → 把模型名填到 `src/config/doubao.js` 的 `DOUBAO_MODEL`
- **方式 B**：在线推理 → 创建推理接入点 → 选择视觉模型 → 复制 `ep-xxxxxxxx` 填到 `DOUBAO_MODEL`

## 3. 填写配置

编辑 `src/config/doubao.js`：

```js
export const DOUBAO_API_KEY = '你的_API_Key'
export const DOUBAO_MODEL = 'ep-xxxxxxxx'  // 或 doubao-1-5-vision-pro-32k-250115
```

## 4. 微信小程序域名

开发阶段：开发者工具勾选 **不校验合法域名**。

正式上线：在微信公众平台 → 开发管理 → 服务器域名 → `request 合法域名` 添加：

```
https://ark.cn-beijing.volces.com
```

## 5. 重新编译

```bash
npm run dev:weapp
```

在开发者工具中刷新后，上传饭菜照片测试识别。
