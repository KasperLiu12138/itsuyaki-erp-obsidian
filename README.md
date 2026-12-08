# ITSUYAKI ERP for Obsidian

在 Obsidian 侧边栏打开 ITSUYAKI ERP 工作台。插件通过 HTTPS 加载现有 ERP，不复制业务数据、不保存 ERP 密码或访问令牌。

## 功能

- 通过侧边栏图标或命令面板打开 ERP。
- 在面板内查看仓库和门店工作台。
- 一键刷新，或在系统浏览器中打开完整页面。
- 在插件设置中更换 ERP HTTPS 地址。

## 安装

### 手动安装

1. 从 GitHub Releases 下载 `itsuyaki-erp.zip`。
2. 解压到库的 `.obsidian/plugins/itsuyaki-erp/` 目录。
3. 确认该目录直接包含 `main.js`、`manifest.json` 和 `styles.css`。
4. 在 Obsidian「设置 → 第三方插件」中启用 ITSUYAKI ERP。
5. 点击左侧功能区的 ERP 图标，或在命令面板运行「打开 ERP 工作台」。

### 社区插件目录

社区目录审核通过后，可在「设置 → 第三方插件 → 浏览」中搜索 ITSUYAKI ERP。

## 登录

登录由 ERP 页面处理。若 Obsidian 内嵌页面受到浏览器 Cookie 或组织策略限制，可点「在浏览器打开」并在系统浏览器登录。插件不要求把密码或令牌粘贴到设置中。

## 网络与账号

插件需要联网，并要求你拥有 ERP 账号。面板会加载设置中的 HTTPS 地址；登录、库存、出入库和订货操作均由该 ERP 服务处理。离线时无法使用。

## 隐私

插件只保存配置的 ERP HTTPS 地址，不保存账号密码或访问令牌，也不读取 Obsidian 库或笔记文件。

## 开发

插件使用 Obsidian 原生插件 API，以 JavaScript 运行。仓库中的 GitHub Actions 工作流会校验版本、生成安装 ZIP，并把 Obsidian 所需文件上传到 GitHub Release。

## License

MIT
