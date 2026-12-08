const { ItemView, Plugin, PluginSettingTab, Setting, Notice, openExternal } = require('obsidian');

const VIEW_TYPE = 'itsuyaki-erp-view';
const DEFAULT_URL = 'https://itsuyaki-erp.itsuyaki-warehouse.workers.dev/erp/';
const DEFAULT_SETTINGS = { erpUrl: DEFAULT_URL };

function validateErpUrl(value) {
  try {
    const url = new URL(String(value || '').trim());
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password || url.search || url.hash) return null;
    return url.toString();
  } catch {
    return null;
  }
}

class ErpView extends ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.frame = null;
  }

  getViewType() { return VIEW_TYPE; }
  getDisplayText() { return 'ITSUYAKI ERP'; }
  getIcon() { return 'layout-dashboard'; }

  async onOpen() {
    const root = this.containerEl.children[1];
    root.empty();
    root.addClass('itsuyaki-erp-view');

    const toolbar = root.createDiv({ cls: 'itsuyaki-erp-toolbar' });
    const brand = toolbar.createDiv({ cls: 'itsuyaki-erp-brand' });
    brand.createDiv({ cls: 'itsuyaki-erp-brand-mark', text: 'I' });
    const title = brand.createDiv({ cls: 'itsuyaki-erp-brand-copy' });
    title.createEl('strong', { text: 'ITSUYAKI ERP' });
    title.createEl('span', { text: '仓储与门店工作台' });

    const actions = toolbar.createDiv({ cls: 'itsuyaki-erp-actions' });
    const refresh = actions.createEl('button', { cls: 'itsuyaki-erp-icon-button', attr: { type: 'button', 'aria-label': '刷新 ERP' } });
    refresh.setText('↻');
    refresh.addEventListener('click', () => this.loadFrame());
    const external = actions.createEl('button', { cls: 'itsuyaki-erp-open-button', text: '在浏览器打开' });
    external.type = 'button';
    external.addEventListener('click', () => {
      try { openExternal(this.plugin.settings.erpUrl); }
      catch { new Notice('无法打开系统浏览器，请检查 Obsidian 的链接设置。'); }
    });

    const body = root.createDiv({ cls: 'itsuyaki-erp-body' });
    this.frame = body.createEl('iframe', {
      cls: 'itsuyaki-erp-frame',
      attr: {
        title: 'ITSUYAKI ERP',
        referrerpolicy: 'no-referrer',
        loading: 'eager',
        sandbox: 'allow-forms allow-scripts allow-same-origin allow-downloads allow-popups allow-popups-to-escape-sandbox'
      }
    });
    this.loadFrame();
  }

  loadFrame() {
    if (this.frame) this.frame.src = this.plugin.settings.erpUrl;
  }

  async onClose() {
    if (this.frame) this.frame.src = 'about:blank';
    this.frame = null;
  }
}

class ErpSettingsTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl('h2', { text: 'ITSUYAKI ERP 设置' });
    containerEl.createEl('p', {
      text: '配置 ERP 工作台地址。登录由 ERP 自己处理；插件不会保存账号密码或访问令牌。',
      cls: 'setting-item-description'
    });

    new Setting(containerEl)
      .setName('ERP 地址')
      .setDesc('必须使用 HTTPS，且不能包含登录令牌、查询参数或密码。')
      .addText(text => text
        .setPlaceholder(DEFAULT_URL)
        .setValue(this.plugin.settings.erpUrl)
        .onChange(async value => {
          const url = validateErpUrl(value);
          if (!url) {
            text.inputEl.setCustomValidity('请输入有效的 HTTPS 地址，不要附加令牌或查询参数。');
            text.inputEl.reportValidity();
            return;
          }
          text.inputEl.setCustomValidity('');
          this.plugin.settings.erpUrl = url;
          await this.plugin.saveData(this.plugin.settings);
          this.plugin.refreshViews();
        }));
  }
}

module.exports = class ItsuyakiErpPlugin extends Plugin {
  async onload() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    const validUrl = validateErpUrl(this.settings.erpUrl);
    if (!validUrl) this.settings.erpUrl = DEFAULT_URL;
    else this.settings.erpUrl = validUrl;

    this.registerView(VIEW_TYPE, leaf => new ErpView(leaf, this));
    this.addRibbonIcon('layout-dashboard', '打开 ITSUYAKI ERP', () => this.openErpView());
    this.addCommand({
      id: 'open-erp-workspace',
      name: '打开 ERP 工作台',
      callback: () => this.openErpView()
    });
    this.addSettingTab(new ErpSettingsTab(this.app, this));
  }

  async onunload() {
    this.app.workspace.detachLeavesOfType(VIEW_TYPE);
  }

  async openErpView() {
    const existing = this.app.workspace.getLeavesOfType(VIEW_TYPE)[0];
    if (existing) {
      await this.app.workspace.revealLeaf(existing);
      return;
    }
    const leaf = this.app.workspace.getRightLeaf(false);
    if (!leaf) {
      new Notice('无法打开 ERP 面板，请先打开一个侧边栏。');
      return;
    }
    await leaf.setViewState({ type: VIEW_TYPE, active: true });
    await this.app.workspace.revealLeaf(leaf);
  }

  refreshViews() {
    for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE)) {
      const view = leaf.view;
      if (view instanceof ErpView) view.loadFrame();
    }
  }
};
