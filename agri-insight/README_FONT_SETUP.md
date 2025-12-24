# 設定 PDF 中文字型

由於網路防火牆限制，無法從外部 CDN 下載字型。請按照以下步驟手動設定：

## 步驟 1: 下載中文字型

請下載以下任一字型檔案（建議使用第一個）：

### 選項 1: Noto Sans TC (推薦)
- 下載連結: https://fonts.google.com/noto/specimen/Noto+Sans+TC
- 點擊「Download family」下載
- 解壓縮後找到 `NotoSansTC-Regular.ttf`
  
### 選項 2: 文泉驛正黑
- 下載連結: https://sourceforge.net/projects/wqy/files/wqy-zenhei/
- 下載 `wqy-zenhei-0.9.45.ttf`

### 選項 3: 思源黑體
- 下載連結: https://github.com/adobe-fonts/source-han-sans/releases
- 下載 Traditional Chinese 版本的 TTF 檔案

## 步驟 2: 放置字型檔案

1. 將下載的 TTF 字型檔案**重新命名**為：`chinese-font.ttf`
2. 放入專案路徑：`d:/Project1/agri-insight/public/fonts/chinese-font.ttf`

## 步驟 3: 驗證設定

1. 確認檔案路徑正確：`public/fonts/chinese-font.ttf`
2. 重新整理瀏覽器
3. 再次嘗試生成 PDF

## 完整路徑範例

```
d:/Project1/agri-insight/
├── public/
│   └── fonts/
│       └── chinese-font.ttf  <--- 字型放這裡
├── src/
│   └── pages/
│       └── Reports.jsx
└── package.json
```

## 如果還是無法下載字型

如果您無法訪問上述下載連結，請告訴我，我會提供其他替代方案。
