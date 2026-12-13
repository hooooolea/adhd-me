(function () {
  'use strict';

  /* =========================================================
     常量 & 状态
     ========================================================= */

  var STORE_KEY = 'adhdme.v1';
  var MAX_TEXTURE_BYTES = 1.5 * 1024 * 1024;

  var WEEKDAYS = {
    zh: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'],
    en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  };
  var CAL_WEEK = {
    zh: ['日', '一', '二', '三', '四', '五', '六'],
    en: ['S', 'M', 'T', 'W', 'T', 'F', 'S']
  };
  var MONTHS = {
    zh: ['1 月', '2 月', '3 月', '4 月', '5 月', '6 月', '7 月', '8 月', '9 月', '10 月', '11 月', '12 月'],
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  };

  var I18N = {
    zh: {
      appTitle: 'adhd-me · 每日计划',
      menu: '菜单',
      today: '回到今天',
      prevMonth: '上个月',
      nextMonth: '下个月',
      prevDay: '前一天',
      nextDay: '后一天',
      archive: '日期存档',
      appearance: '⚙ 设置',
      appearanceTitle: '纸张与字体',
      switchLang: '切换语言',
      collapseTab: '收起为侧边标签',
      pinTop: '置顶',
      tabHint: '点击展开 · 拖动移动',
      helpTitle: '使用帮助',
      help1: '按 N 或点右下角 ＋ 快速记一笔；Esc 关闭弹层。',
      help2: '条目右侧 → 单独迁移；To-Do 标题右侧「迁移」批量迁移未完成的事。',
      help3: '设置里：正文字体控制输入框，标题字体只控制分区标题。',
      help4: '本地始终保存；游客模式不同步云端；登录后同步到 adhd-me 云端，也建议偶尔导出 .json 备份。',
      help5: '侧栏底部或设置里可以切换 中文 / English。',
      versionLabel: '版本',
      noArchive: '还没有存档',
      searchPlaceholder: '搜索记录…',
      searchEmpty: '没有找到',
      searchLabel: '搜索记录',
      addTime: '添加时间条目',
      addTodo: '添加待办',
      addGoal: '添加目标',
      migrate: '迁移',
      migrateTitle: '迁移未完成的待办',
      emptyTime: '加一件要做的事吧',
      emptyGoal: '今天想达成点什么？',
      emptyTodo: '把要做的事写下来',
      phTitle: '做什么',
      phPeriods: '节',
      phGoal: '如 单词 5个',
      phTodo: '要做的事',
      phPeriodsExample: '如 3',
      phMotivation: '今天为什么值得……',
      phHappiness: '今天的小确幸……',
      quick: '快速记一笔（N）',
      done: '完成',
      del: '删除',
      migratedFrom: '迁移自 ',
      cancel: '取消',
      add: '添加',
      date: '日期',
      migrateTo: '迁到',
      selectAll: '全选 / 全不选',
      deferTitle: '迁移到哪一天？',
      quickTitle: '快速记一笔',
      phQuick: '随手写一句……',
      addHappiness: '加到 Happiness',
      addTodoBtn: '加到 To-Do',
      settingsTitle: '外观与设置',
      language: '语言',
      paper: '纸张',
      bodyFont: '正文字体（输入框）',
      headingFont: '标题字体（分区标题）',
      grain: '纸纹颗粒（代码生成，无图片）',
      texture: '纸纹图片叠加（可选）',
      chooseTexture: '选择图片',
      clear: '清除',
      textureHint: '默认的代码纸纹已经够用；想要真实扫描纸感时再上传一张无缝纹理。',
      dailyTemplate: '每日模板',
      noTemplate: '还没有模板',
      saveTemplate: '把当前页存为模板',
      applyTemplate: '套用到当前页',
      clearTemplate: '清空模板',
      autoTemplate: '打开空白的一天时自动套用',
      recurringTitle: '每日固定待办',
      recurringHint: '每行一条；只加到今天和以后的日子。',
      recurringPlaceholder: '每行一条，每天自动加到 To-Do',
      tplNamePlaceholder: '模板名称（可选）',
      defaultTemplate: '默认模板',
      backup: '数据备份',
      exportAll: '导出全部（.json）',
      exportDay: '导出当天（.md）',
      printPdf: '打印 / 保存为 PDF',
      importBackup: '导入备份',
      mergeImport: '合并导入',
      importMerged: '已合并 {n} 天',
      backupReminder: '记录有一阵没备份了，设置里可以导出 .json。',
      backupHint: '本地优先；登录后会同步到云端，也可以随时导出备份。',
      finish: '完成',
      paperGrid: '方格',
      paperLined: '横线',
      paperDot: '点阵',
      paperBlank: '米白',
      paperKraft: '牛皮',
      paperAged: '做旧',
      fontHand: '手写',
      fontSans: '清秀',
      fontSerif: '宋体',
      fontRound: '圆体',
      fontMono: '等宽',
      fontXingkai: '行楷',
      fontHannotate: '手札',
      fontHanzipen: '翩翩',
      fontBaoli: '报隶',
      fontWeibei: '魏碑',
      fontSame: '同正文',
      fontScript: '英文花体',
      fontBrush: '毛笔',
      start: '开始',
      item: '事项',
      periodsField: '节 / 时',
      content: '内容',
      name: '名称',
      type: '类型',
      check: '打卡',
      count: '计数',
      target: '目标值',
      toastBackup: '已导出备份',
      toastDay: '已导出当天',
      toastImport: '导入成功',
      importFail: '导入失败：',
      toastQuickTodo: '已加到今天的 To-Do',
      toastQuickHappy: '已记到今天的 Happiness',
      toastTemplateSaved: '已把今天存为模板',
      toastTemplateApplied: '已套用模板（新增 {n} 项）',
      toastTemplateAll: '模板里的内容都已在今天了',
      toastTemplateCleared: '已清空模板',
      alertNoTemplate: '还没有模板。先在某一天把想固定下来的内容「存为模板」。',
      alertNoContent: '今天还没有内容，先记点东西再存模板吧。',
      alertStorageFull: '浏览器本地存储已满，保存失败。可以换一张更小的纸纹图片，或清理一些旧记录。',
      alertTextureTooLarge: '纸纹图片太大了（上限 1.5 MB），请换一张更小的图片。',
      alertTextureType: '请选择图片文件（PNG / JPG / WebP / GIF）。',
      account: '账号',
      authTitle: '登录',
      authSub: '本地存储始终开启；登录后额外同步到 adhd-me 云端。注册后需点一次邮件确认，也可以游客模式使用。',
      authEmail: '邮箱',
      authPassword: '密码',
      authSignin: '登录',
      authSignup: '注册',
      authOffline: '游客模式（本地存储）',
      authSending: '正在处理…',
      authConfirmSent: '确认邮件已发送。请打开邮件里的确认链接，然后回来用邮箱和密码登录。',
      authBadLogin: '邮箱或密码不对。',
      authNeedConfirm: '邮箱还没确认，请先点邮件里的确认链接。',
      authExists: '这个邮箱已经注册，直接登录即可。',
      authNotSignedIn: '未登录（数据只在本机）',
      authSignedIn: '已登录，数据会同步到云端。',
      authLoginToSync: '登录以同步',
      authSignout: '退出登录',
      authSyncing: '同步中…',
      authSynced: '已同步',
      authSyncError: '同步失败，本地数据已保存。',
      authOfflineStatus: '游客模式：本地存储已开启；云端同步未开启。',
      authGuest: '游客模式（本地存储，云端未开启）',
      guestTitle: '游客模式',
      guestWarning: '游客模式会继续保存在这台设备的浏览器里（本地存储），但不会同步到 adhd-me 云端。清除浏览器数据、换设备或重装后无法恢复；登录后才会开启云端同步。',
      guestCancel: '去登录',
      guestContinue: '继续游客模式',
      guestChip: '游客 · 本地存储 · 登录',
      guestChipTitle: '登录后开启云端同步',
      guestEntered: '游客模式：内容保存在本机；登录后开启云端同步。',
      authCloudAsk: '云端已有数据。确定用云端覆盖本机吗？取消则用本机覆盖云端。',
      authPasswordShort: '密码至少 6 位。',
      authEmailInvalid: '请输入有效邮箱。',
      storageLocal: '本地',
      storageLocalDesc: '本机浏览器，游客也能存',
      storageCloud: '云端',
      storageCloudDesc: '登录后同步到 adhd-me 云端',
      storageHint: '本地始终写入本机浏览器；云端是 adhd-me 的 Supabase，只有登录后才会同步。',
      storageOn: '已开启',
      storageCloudOff: '登录后开启',
      storageCloudOn: '已开启 · 已同步',
      storageCloudSyncing: '已开启 · 同步中',
      storageCloudError: '已开启 · 同步失败',
      authChecking: '正在检查登录…',
      authShow: '显示密码',
      authForgot: '忘记密码？',
      authResend: '重发确认邮件',
      authResetTitle: '设置新密码',
      authResetHint: '输入新密码后保存。',
      authNewPassword: '新密码',
      authConfirmPassword: '确认密码',
      authSavePassword: '保存密码',
      authResetSent: '重置邮件已发送，请打开邮件里的链接。',
      authResendSent: '确认邮件已重新发送。',
      authEmailRequired: '请先填写邮箱。',
      authPasswordMismatch: '两次密码不一致。',
      authRetry: '重试同步',
      authSwitched: '已切换账号；上一个账号的本机数据已备份。',
      cloudChoiceTitle: '云端已有数据',
      cloudUseCloud: '使用云端',
      cloudUseLocal: '用本机覆盖云端',
      alertExportFail: '导出失败：',
      alertInvalidBackup: '不是有效的备份文件',
      confirmImport: '导入会覆盖当前所有记录和设置，确定吗？',
      confirmDelete: '删除这一条？',
      toastDeleted: '已删除',
      undo: '撤销',
      undoDone: '已撤销',
      noUnfinished: '今天没有未完成的待办',
      noSelection: '没有选中要迁移的待办',
      alertSameDay: '迁到同一天没有意义，选一个别的日期吧。',
      toastMigrated: '已迁移 {n} 项到 {d}',
      noContentLabel: '（无内容）',
      templateSummary: '目标 {g} · 待办 {t} · 时间 {i}',
      mdEmpty: '（空白）',
      mdNoItems: '（空）',
      mdPeriods: '（{n} 节）',
      mdTime: '## 时间',
      mdGoals: '## 目标',
      mdTodo: '## 待办',
      mdMotivation: '## 动力',
      mdHappiness: '## 小确幸'
    },
    en: {
      appTitle: 'adhd-me · Daily Planner',
      menu: 'Menu',
      today: 'Back to today',
      prevMonth: 'Previous month',
      nextMonth: 'Next month',
      prevDay: 'Previous day',
      nextDay: 'Next day',
      archive: 'Date archive',
      appearance: '⚙ Settings',
      appearanceTitle: 'Paper & fonts',
      switchLang: 'Switch language',
      collapseTab: 'Collapse to side tab',
      pinTop: 'Pin',
      tabHint: 'Click to expand · drag to move',
      helpTitle: 'Help',
      help1: 'Press N or tap ＋ to capture something; Esc closes dialogs.',
      help2: 'Tap → on an item to move it; the Migrate button in To-Do moves several at once.',
      help3: 'In Settings, Body font styles the inputs; Heading font only styles section titles.',
      help4: 'Everything stays on this device — export a .json backup now and then.',
      help5: 'Switch Chinese / English in Settings or from the sidebar footer.',
      noArchive: 'No saved days yet',
      searchPlaceholder: 'Search entries…',
      searchEmpty: 'No matches',
      searchLabel: 'Search entries',
      addTime: 'Add time entry',
      addTodo: 'Add to-do',
      addGoal: 'Add goal',
      migrate: 'Migrate',
      migrateTitle: 'Migrate unfinished to-dos',
      emptyTime: 'Add something to do',
      emptyGoal: 'What do you want to achieve today?',
      emptyTodo: 'Write down what to do',
      phTitle: 'What',
      phPeriods: 'per.',
      phGoal: 'e.g. 5 new words',
      phTodo: 'Something to do',
      phPeriodsExample: 'e.g. 3',
      phMotivation: 'Why is today worth it...',
      phHappiness: 'Small joys from today...',
      quick: 'Quick capture (N)',
      done: 'Done',
      del: 'Delete',
      migratedFrom: 'Migrated from ',
      cancel: 'Cancel',
      add: 'Add',
      date: 'Date',
      migrateTo: 'Move to',
      selectAll: 'Select all / none',
      deferTitle: 'Move to which day?',
      quickTitle: 'Quick capture',
      phQuick: 'Write a quick line...',
      addHappiness: 'Add to Happiness',
      addTodoBtn: 'Add to To-Do',
      settingsTitle: 'Appearance & settings',
      language: 'Language',
      paper: 'Paper',
      bodyFont: 'Body font (inputs)',
      headingFont: 'Heading font (sections)',
      grain: 'Paper grain (generated, no image)',
      texture: 'Paper texture overlay (optional)',
      chooseTexture: 'Choose image',
      clear: 'Clear',
      textureHint: 'The generated grain is enough; upload a seamless texture for a scanned-paper look.',
      dailyTemplate: 'Daily template',
      noTemplate: 'No template yet',
      saveTemplate: 'Save this day',
      applyTemplate: 'Apply to this day',
      clearTemplate: 'Clear template',
      autoTemplate: 'Apply automatically on a blank day',
      recurringTitle: 'Recurring to-dos',
      recurringHint: 'One per line; added to today and future days.',
      recurringPlaceholder: 'One per line, added to To-Do every day',
      tplNamePlaceholder: 'Template name (optional)',
      defaultTemplate: 'Default',
      backup: 'Data backup',
      exportAll: 'Export all (.json)',
      exportDay: 'Export this day (.md)',
      printPdf: 'Print / Save as PDF',
      importBackup: 'Import backup',
      mergeImport: 'Merge import',
      importMerged: 'Merged {n} days',
      backupReminder: 'It has been a while — export a .json backup in Settings.',
      backupHint: 'Local only; export a backup occasionally.',
      finish: 'Done',
      paperGrid: 'Grid',
      paperLined: 'Lined',
      paperDot: 'Dot grid',
      paperBlank: 'Cream',
      paperKraft: 'Kraft',
      paperAged: 'Aged',
      fontHand: 'Hand',
      fontSans: 'Sans',
      fontSerif: 'Serif',
      fontRound: 'Round',
      fontMono: 'Mono',
      fontXingkai: 'Xingkai',
      fontHannotate: 'Hannotate',
      fontHanzipen: 'HanziPen',
      fontBaoli: 'Baoli',
      fontWeibei: 'Weibei',
      fontSame: 'Same as body',
      fontScript: 'Script',
      fontBrush: 'Brush',
      start: 'Start',
      item: 'Task',
      periodsField: 'Periods',
      content: 'Content',
      name: 'Name',
      type: 'Type',
      check: 'Check-in',
      count: 'Count',
      target: 'Target',
      toastBackup: 'Backup exported',
      toastDay: 'Day exported',
      toastImport: 'Imported',
      importFail: 'Import failed: ',
      toastQuickTodo: "Added to today's To-Do",
      toastQuickHappy: "Added to today's Happiness",
      toastTemplateSaved: 'Saved today as a template',
      toastTemplateApplied: 'Template applied ({n} items added)',
      toastTemplateAll: 'Everything from the template is already here',
      toastTemplateCleared: 'Template cleared',
      alertNoTemplate: 'No template yet. Save a day as a template first.',
      alertNoContent: 'Today is empty — write something first.',
      alertStorageFull: 'Browser storage is full. Save failed. Try a smaller texture image or remove some old entries.',
      alertTextureTooLarge: 'That texture image is too large (1.5 MB limit). Please choose a smaller one.',
      alertTextureType: 'Please choose an image file (PNG / JPG / WebP / GIF).',
      account: 'Account',
      authTitle: 'Sign in',
      authSub: 'Local storage is always on; signing in adds sync to the adhd-me cloud. Confirm your email once after signing up, or continue as a guest.',
      authEmail: 'Email',
      authPassword: 'Password',
      authSignin: 'Sign in',
      authSignup: 'Sign up',
      authOffline: 'Guest mode (local storage)',
      authSending: 'Working…',
      authConfirmSent: 'Confirmation email sent. Open the link in that email, then come back and sign in with your email and password.',
      authBadLogin: 'Email or password is incorrect.',
      authNeedConfirm: 'Email is not confirmed yet. Open the confirmation link first.',
      authExists: 'This email is already registered — just sign in.',
      authNotSignedIn: 'Not signed in (data stays on this device)',
      authSignedIn: 'Signed in — data syncs to the cloud.',
      authLoginToSync: 'Sign in to sync',
      authSignout: 'Sign out',
      authSyncing: 'Syncing…',
      authSynced: 'Synced',
      authSyncError: 'Sync failed; local data is saved.',
      authOfflineStatus: 'Guest mode: local storage on; cloud sync off.',
      authGuest: 'Guest mode (local storage; cloud off)',
      guestTitle: 'Guest mode',
      guestWarning: 'Guest mode keeps saving in this browser (local storage), but does not sync to the adhd-me cloud. Clearing site data, switching devices or reinstalling loses it; sign in to enable cloud sync.',
      guestCancel: 'Sign in instead',
      guestContinue: 'Continue as guest',
      guestChip: 'Guest · local · sign in',
      guestChipTitle: 'Sign in to enable cloud sync',
      guestEntered: 'Guest mode: saved locally; sign in to enable cloud sync.',
      authCloudAsk: 'Cloud data exists. Use the cloud copy and overwrite this device? Cancel will upload this device and overwrite the cloud.',
      authPasswordShort: 'Password must be at least 6 characters.',
      authEmailInvalid: 'Enter a valid email address.',
      storageLocal: 'Local',
      storageLocalDesc: 'This browser; guests can save too',
      storageCloud: 'Cloud',
      storageCloudDesc: 'Sync to the adhd-me cloud after sign-in',
      storageHint: 'Local storage always writes to this browser; the cloud is the adhd-me Supabase project and only syncs after sign-in.',
      storageOn: 'On',
      storageCloudOff: 'Off until sign-in',
      storageCloudOn: 'On · synced',
      storageCloudSyncing: 'On · syncing',
      storageCloudError: 'On · sync failed',
      authChecking: 'Checking sign-in…',
      authShow: 'Show password',
      authForgot: 'Forgot password?',
      authResend: 'Resend confirmation',
      authResetTitle: 'Set a new password',
      authResetHint: 'Enter a new password, then save.',
      authNewPassword: 'New password',
      authConfirmPassword: 'Confirm password',
      authSavePassword: 'Save password',
      authResetSent: 'Reset email sent. Open the link in that email.',
      authResendSent: 'Confirmation email resent.',
      authEmailRequired: 'Enter your email first.',
      authPasswordMismatch: 'The two passwords do not match.',
      authRetry: 'Retry sync',
      authSwitched: 'Account switched; the previous account\'s local data was backed up.',
      cloudChoiceTitle: 'Cloud data exists',
      cloudUseCloud: 'Use cloud',
      cloudUseLocal: 'Overwrite cloud with this device',
      alertExportFail: 'Export failed: ',
      alertInvalidBackup: 'Not a valid backup file',
      confirmImport: 'Importing will overwrite all current data. Continue?',
      confirmDelete: 'Delete this item?',
      toastDeleted: 'Deleted',
      undo: 'Undo',
      undoDone: 'Undone',
      noUnfinished: 'No unfinished to-dos today',
      noSelection: 'No to-dos selected',
      alertSameDay: 'Pick a different day.',
      toastMigrated: 'Moved {n} item(s) to {d}',
      noContentLabel: '(no content)',
      templateSummary: 'Goals {g} · To-dos {t} · Time {i}',
      mdEmpty: '(empty)',
      mdNoItems: '(none)',
      mdPeriods: ' ({n} periods)',
      mdTime: '## Time',
      mdGoals: '## Goals',
      mdTodo: '## To-Do',
      mdMotivation: '## Motivation',
      mdHappiness: '## Happiness'
    }
  };

  var DEFAULT_SETTINGS = {
    lang: 'zh',
    paper: 'grid',
    font: 'hand',
    titleFont: '',
    grain: true,
    autoTemplate: false,
    recurringTodos: '',
    texture: ''
  };

  var store = { days: {}, settings: Object.assign({}, DEFAULT_SETTINGS), template: null, templates: [], activeTemplateId: null };
  var current = todayStr();
  var calY, calM;
  var addKind = null;
  var pendingDefer = null;
  var saveTimer = null;
  var quotaWarned = false;
  var lastUndo = null;
  var CLOUD_USER_KEY = 'adhdme.user';
  var CLOUD_AT_KEY = 'adhdme.cloudAt';
  var CLOUD_DIRTY_KEY = 'adhdme.cloudDirty';
  var OFFLINE_KEY = 'adhdme.offline';
  var PREVIOUS_KEY = 'adhdme.previous';
  var cloud = { client: null, session: null, ready: false, dirty: false, timer: null, userId: null, offline: false, suppress: false, error: false, lastPushedJson: null, switched: false, recovery: false };

  /* =========================================================
     日期工具
     ========================================================= */

  function pad2(n) { return String(n).padStart(2, '0'); }

  function toStr(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function todayStr() { return toStr(new Date()); }

  function parse(str) {
    var p = str.split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2]);
  }

  function addDays(str, n) {
    var d = parse(str);
    d.setDate(d.getDate() + n);
    return toStr(d);
  }

  function fmtMD(str) {
    var d = parse(str);
    return (d.getMonth() + 1) + '-' + d.getDate();
  }

  function L() { return store.settings.lang === 'en' ? 'en' : 'zh'; }

  function t(key) {
    var lang = L();
    var dict = I18N[lang] || I18N.zh;
    return dict[key] != null ? dict[key] : (I18N.zh[key] != null ? I18N.zh[key] : key);
  }

  function fill(key, vars) {
    var s = t(key);
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.split('{' + k + '}').join(vars[k]);
      });
    }
    return s;
  }

  function weekdayOf(str) { return WEEKDAYS[L()][parse(str).getDay()]; }

  function toMinutes(str) {
    var m = String(str || '').match(/^(\d{1,2})[:.：](\d{1,2})$/);
    if (!m) return Infinity;
    return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
  }

  function timeKey(str) {
    var v = toMinutes(str);
    return isFinite(v) ? v : 1e9;
  }

  function normTime(str) {
    var m = String(str || '').trim().match(/^(\d{1,2})[:.：](\d{1,2})$/);
    if (!m) return String(str || '').trim();
    var h = Math.min(23, parseInt(m[1], 10));
    var mi = Math.min(59, parseInt(m[2], 10));
    return pad2(h) + ':' + pad2(mi);
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* =========================================================
     存储
     ========================================================= */


  function str(v, max) {
    return (typeof v === 'string' ? v : (v == null ? '' : String(v))).slice(0, max || 2000);
  }

  function isDate(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s); }

  function normalizeDay(raw, strict) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      if (strict) throw new Error(t('alertInvalidBackup'));
      raw = {};
    }
    var out = blankDay('');
    var seen = {};
    function safe(id) {
      var v = typeof id === 'string' ? id : '';
      if (!/^[A-Za-z0-9_-]{1,64}$/.test(v) || seen[v]) v = uid();
      seen[v] = true;
      return v;
    }
    function arr(v) { return Array.isArray(v) ? v : []; }
    function obj(v) { return v && typeof v === 'object' && !Array.isArray(v); }

    out.time = arr(raw.time).filter(obj).map(function (x) {
      var item = { id: safe(x.id), start: str(x.start, 20), title: str(x.title, 500), periods: str(x.periods, 20), done: !!x.done };
      if (isDate(x.deferredFrom)) item.deferredFrom = x.deferredFrom;
      return item;
    });
    out.goals = arr(raw.goals).filter(obj).map(function (x) {
      var kind = x.kind === 'count' ? 'count' : 'check';
      var item = { id: safe(x.id), name: str(x.name, 500), kind: kind, done: !!x.done };
      if (kind === 'count') {
        item.target = Math.max(1, Math.min(100000, Number(x.target) || 1));
        item.progress = Math.max(0, Math.min(item.target, Number(x.progress) || 0));
      }
      if (isDate(x.deferredFrom)) item.deferredFrom = x.deferredFrom;
      return item;
    });
    out.todos = arr(raw.todos).filter(obj).map(function (x) {
      var item = { id: safe(x.id), text: str(x.text, 2000), done: !!x.done };
      if (isDate(x.deferredFrom)) item.deferredFrom = x.deferredFrom;
      return item;
    });
    out.deferredLog = arr(raw.deferredLog).filter(obj).map(function (x) {
      return { kind: x.kind === 'time' ? 'time' : 'todo', text: str(x.text, 500), to: isDate(x.to) ? x.to : '' };
    }).filter(function (x) { return x.to; });
    out.motivation = str(raw.motivation, 10000);
    out.happiness = str(raw.happiness, 10000);
    var skipped = arr(raw.skippedRecurring).filter(function (x) { return typeof x === 'string'; }).map(function (x) { return x.slice(0, 200); }).filter(Boolean);
    out.skippedRecurring = skipped.filter(function (x, i) { return skipped.indexOf(x) === i; });
    return out;
  }

  function normalizeSettings(raw) {
    var s = (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
    var out = Object.assign({}, DEFAULT_SETTINGS);
    out.lang = s.lang === 'en' ? 'en' : 'zh';
    out.paper = PAPERS.some(function (p) { return p.id === s.paper; }) ? s.paper : DEFAULT_SETTINGS.paper;
    out.font = FONTS.some(function (f) { return f.id === s.font; }) ? s.font : DEFAULT_SETTINGS.font;
    out.titleFont = TITLE_FONTS.some(function (f) { return f.id === (s.titleFont || ''); }) ? (s.titleFont || '') : '';
    out.grain = s.grain !== false;
    out.autoTemplate = !!s.autoTemplate;
    out.recurringTodos = str(s.recurringTodos, 5000);
    var tex = String(s.texture || '');
    out.texture = /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(tex) ? tex : '';
    return out;
  }

  function normalizeTemplate(raw, strict) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var d = normalizeDay(raw.day || raw, strict);
    return {
      id: (typeof raw.id === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(raw.id)) ? raw.id : uid(),
      name: str(raw.name, 80) || t('defaultTemplate'),
      day: { time: d.time, goals: d.goals, todos: d.todos, motivation: d.motivation, happiness: d.happiness, deferredLog: [] }
    };
  }

  function normalizeBackup(obj, strict) {
    if (!obj || !obj.days || typeof obj.days !== 'object' || Array.isArray(obj.days)) {
      if (strict) throw new Error(t('alertInvalidBackup'));
      obj = { days: {} };
    }
    var days = {};
    Object.keys(obj.days).forEach(function (ds) {
      if (!isDate(ds)) { if (strict) throw new Error(t('alertInvalidBackup')); return; }
      var raw = obj.days[ds];
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) { if (strict) throw new Error(t('alertInvalidBackup')); return; }
      days[ds] = normalizeDay(raw, strict);
    });
    var templates = [];
    if (Array.isArray(obj.templates)) {
      obj.templates.forEach(function (tpl) { var n = normalizeTemplate(tpl, strict); if (n) templates.push(n); });
    } else if (obj.template) {
      var legacy = normalizeTemplate({ name: t('defaultTemplate'), day: obj.template }, strict);
      if (legacy) templates.push(legacy);
    }
    var activeTemplateId = templates.some(function (tp) { return tp.id === obj.activeTemplateId; })
      ? obj.activeTemplateId
      : (templates[0] ? templates[0].id : null);
    var active = templates.filter(function (tp) { return tp.id === activeTemplateId; })[0];
    return {
      days: days,
      settings: normalizeSettings(obj.settings),
      templates: templates,
      activeTemplateId: activeTemplateId,
      template: active ? active.day : null,
      lastExport: isDate(obj.lastExport) ? obj.lastExport : ''
    };
  }

  function load() {
    var raw = null;
    try {
      raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var obj = JSON.parse(raw);
      var norm = normalizeBackup(obj, false);
      store.days = norm.days;
      store.settings = norm.settings;
      store.templates = norm.templates;
      store.activeTemplateId = norm.activeTemplateId;
      store.template = norm.template;
      store.lastExport = norm.lastExport;
    } catch (e) {
      console.warn('读取本地数据失败', e);
      try { if (raw) localStorage.setItem('adhdme.corrupt', raw); } catch (e2) {}
    }
  }

  function save() {
    try {
      Object.keys(store.days).forEach(function (ds) {
        if (!hasContent(store.days[ds])) delete store.days[ds];
      });
      localStorage.setItem(STORE_KEY, JSON.stringify(store));
      if (!cloud.suppress) scheduleCloud();
      return true;
    } catch (e) {
      console.warn('保存失败', e);
      if (!quotaWarned) {
        quotaWarned = true;
        alert(t('alertStorageFull'));
      }
      return false;
    }
  }

  function saveSoon() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      save();
      renderCal();
      renderRecent();
    }, 320);
  }

  /* =========================================================
     每日数据
     ========================================================= */

  function blankDay(date) {
    return {
      date: date,
      time: [],
      goals: [],
      todos: [],
      motivation: '',
      happiness: '',
      deferredLog: [],
      skippedRecurring: []
    };
  }

  function getDay(date, create) {
    var d = store.days[date];
    if (!d) {
      if (!create) return null;
      d = blankDay(date);
      store.days[date] = d;
    }
    d.time = d.time || [];
    d.goals = d.goals || [];
    d.todos = d.todos || [];
    d.deferredLog = d.deferredLog || [];
    d.motivation = d.motivation || '';
    d.happiness = d.happiness || '';
    return d;
  }

  function viewDay() { return getDay(current, false) || blankDay(current); }

  function hasContent(day) {
    if (!day) return false;
    return !!(
      (day.time && day.time.length) ||
      (day.goals && day.goals.length) ||
      (day.todos && day.todos.length) ||
      (day.deferredLog && day.deferredLog.length) ||
      (day.skippedRecurring && day.skippedRecurring.length) ||
      (day.motivation && day.motivation.trim()) ||
      (day.happiness && day.happiness.trim())
    );
  }

  /* =========================================================
     元素引用
     ========================================================= */

  var $ = function (id) { return document.getElementById(id); };
  var app = $('app');
  var sidebar = $('sidebar');
  var menuBtn = $('menu-btn');
  var calTitle = $('cal-title');
  var calGrid = $('cal-grid');
  var recentList = $('recent-list');
  var paper = $('paper');
  var paperTexture = $('paper-texture');
  var hdrDate = $('hdr-date');
  var hdrWeekday = $('hdr-weekday');
  var bodyTime = $('body-time');
  var bodyTodo = $('body-todo');
  var bodyGoals = $('body-goals');
  var motivationEl = $('motivation');
  var happinessEl = $('happiness');
  var addTitle = $('add-title');
  var addFields = $('add-fields');
  var deferDate = $('defer-date');
  var paperSwatches = $('paper-swatches');
  var fontOptions = $('font-options');
  var titleFontOptions = $('title-font-options');
  var langOptions = $('lang-options');
  var optGrain = $('opt-grain');
  var optTexture = $('opt-texture');
  var quickText = $('quick-text');
  var tplAuto = $('tpl-auto');
  var migrateList = $('migrate-list');
  var migrateDate = $('migrate-date');

  /* =========================================================
     渲染
     ========================================================= */

  function renderAll() {
    renderCal();
    renderRecent();
    renderTheme();
    renderMain();
  }

  function renderCal() {
    renderCalWeek();
    var first = new Date(calY, calM, 1);
    var startDow = first.getDay();
    var daysInMonth = new Date(calY, calM + 1, 0).getDate();
    calTitle.textContent = L() === 'en'
      ? (MONTHS.en[calM] + ' ' + calY)
      : (calY + ' 年 ' + (calM + 1) + ' 月');

    var html = '';
    for (var i = 0; i < startDow; i++) html += '<span class="cal-blank"></span>';
    for (var d = 1; d <= daysInMonth; d++) {
      var ds = calY + '-' + pad2(calM + 1) + '-' + pad2(d);
      var cls = ['cal-day'];
      if (ds === todayStr()) cls.push('is-today');
      if (ds === current) cls.push('is-sel');
      if (hasContent(store.days[ds])) cls.push('has-rec');
      html += '<button class="' + cls.join(' ') + '" data-date="' + ds + '">' + d + '</button>';
    }
    calGrid.innerHTML = html;
  }

  function renderCalWeek() {
    var el = $('cal-week');
    if (el) {
      el.innerHTML = CAL_WEEK[L()].map(function (w) { return '<span>' + w + '</span>'; }).join('');
    }
  }

  var searchQuery = '';

  function renderRecent() {
    if (searchQuery) { renderSearch(); return; }
    var dates = Object.keys(store.days)
      .filter(function (ds) { return hasContent(store.days[ds]); })
      .sort(function (a, b) { return a < b ? 1 : -1; })
      .slice(0, 10);

    if (!dates.length) {
      recentList.innerHTML = '<li class="empty">' + esc(t('noArchive')) + '</li>';
      return;
    }
    recentList.innerHTML = dates.map(function (ds) {
      var sel = ds === current ? ' class="sel"' : '';
      return '<li' + sel + '><button class="recent-item" data-date="' + ds + '">' +
        '<span class="ri-date">' + fmtMD(ds) + '</span>' +
        '<span class="ri-wd">' + weekdayOf(ds) + '</span>' +
        '</button></li>';
    }).join('');
  }

  function renderSearch() {
    var q = searchQuery.toLowerCase();
    var hits = [];
    Object.keys(store.days).forEach(function (ds) {
      var d = store.days[ds];
      if (!d) return;
      var parts = [ds];
      (d.time || []).forEach(function (it) { parts.push(it.start, it.title, it.periods); });
      (d.goals || []).forEach(function (g) { parts.push(g.name); });
      (d.todos || []).forEach(function (td) { parts.push(td.text); });
      parts.push(d.motivation, d.happiness);
      var hay = parts.join(' ').toLowerCase();
      if (hay.indexOf(q) < 0) return;
      var snippet = '';
      for (var i = 0; i < parts.length; i++) {
        if (String(parts[i] || '').toLowerCase().indexOf(q) >= 0) { snippet = String(parts[i]); break; }
      }
      if (snippet.length > 46) snippet = snippet.slice(0, 46) + '…';
      hits.push({ date: ds, snippet: snippet });
    });
    hits.sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    if (!hits.length) {
      recentList.innerHTML = '<li class="empty">' + esc(t('searchEmpty')) + '</li>';
      return;
    }
    recentList.innerHTML = hits.slice(0, 30).map(function (h) {
      return '<li><button class="recent-item search-hit" data-date="' + h.date + '">' +
        '<span class="ri-date">' + fmtMD(h.date) + '</span>' +
        '<span class="ri-snippet">' + esc(h.snippet) + '</span>' +
        '</button></li>';
    }).join('');
  }

  function renderMain() {
    var day = viewDay();
    hdrDate.textContent = current;
    hdrWeekday.textContent = weekdayOf(current);

    var timeSorted = day.time.slice().sort(function (a, b) {
      return timeKey(a.start) - timeKey(b.start);
    });

    bodyTime.innerHTML = renderTimeItems(timeSorted) + renderDeferLog(day.deferredLog, 'time');
    bodyGoals.innerHTML = renderGoals(day.goals);
    bodyTodo.innerHTML = renderTodos(day.todos) + renderDeferLog(day.deferredLog, 'todo');

    motivationEl.value = day.motivation;
    happinessEl.value = day.happiness;
  }

  function renderTimeItems(items) {
    if (!items.length) return '<div class="empty">' + esc(t('emptyTime')) + '</div>';
    return '<ul class="list">' + items.map(function (it) {
      return '<li class="item time-item' + (it.done ? ' done' : '') + '" data-id="' + esc(it.id) + '">' +
        '<button class="chk" data-act="toggle" title="' + esc(t('done')) + '">✓</button>' +
        '<input class="t-time" type="text" inputmode="numeric" data-f="start" placeholder="9:50" value="' + esc(it.start) + '">' +
        '<input class="t-title" type="text" data-f="title" placeholder="' + esc(t('phTitle')) + '" value="' + esc(it.title) + '">' +
        '<input class="t-periods" type="text" data-f="periods" placeholder="' + esc(t('phPeriods')) + '" value="' + esc(it.periods) + '">' +
        '<button class="mini" data-act="defer" title="' + esc(t('migrate')) + '">→</button>' +
        '<button class="mini del" data-act="del" title="' + esc(t('del')) + '">×</button>' +
        '</li>';
    }).join('') + '</ul>';
  }

  function renderGoals(goals) {
    if (!goals.length) return '<div class="empty">' + esc(t('emptyGoal')) + '</div>';
    return '<ul class="list">' + goals.map(function (g) {
      var isCount = g.kind === 'count';
      var reached = isCount ? (g.progress || 0) >= g.target : !!g.done;
      var prog = isCount ? '<span class="prog">' + (g.progress || 0) + '/' + g.target + '</span>' : '';
      var plus = isCount ? '<button class="mini plus" data-act="plus" title="+1">＋1</button>' : '';
      return '<li class="item goal-item' + (reached ? ' done' : '') + '" data-id="' + esc(g.id) + '">' +
        '<button class="chk" data-act="toggle" title="' + esc(t('done')) + '">✓</button>' +
        '<input class="g-name" type="text" data-f="name" value="' + esc(g.name) + '">' +
        prog + plus +
        '<button class="mini del" data-act="del" title="' + esc(t('del')) + '">×</button>' +
        '</li>';
    }).join('') + '</ul>';
  }

  function renderTodos(todos) {
    if (!todos.length) return '<div class="empty">' + esc(t('emptyTodo')) + '</div>';
    return '<ul class="list">' + todos.map(function (td) {
      var badge = td.deferredFrom
        ? '<span class="from-badge">' + esc(t('migratedFrom')) + fmtMD(td.deferredFrom) + '</span>'
        : '';
      return '<li class="item todo-item' + (td.done ? ' done' : '') + '" data-id="' + esc(td.id) + '">' +
        '<button class="chk" data-act="toggle" title="' + esc(t('done')) + '">✓</button>' +
        '<input class="td-text" type="text" data-f="text" value="' + esc(td.text) + '">' +
        badge +
        '<button class="mini" data-act="defer" title="' + esc(t('migrate')) + '">→</button>' +
        '<button class="mini del" data-act="del" title="' + esc(t('del')) + '">×</button>' +
        '</li>';
    }).join('') + '</ul>';
  }

  function renderDeferLog(log, kind) {
    var items = (log || []).filter(function (x) { return x.kind === kind; });
    if (!items.length) return '';
    return '<div class="defer-log">' + items.map(function (x) {
      return '<div class="dl-line"><s>' + esc(x.text) + '</s>' +
        '<span class="arrow">→ ' + fmtMD(x.to) + '</span></div>';
    }).join('') + '</div>';
  }

  function renderTheme() {
    paper.setAttribute('data-paper', store.settings.paper || 'grid');
    paper.setAttribute('data-font', store.settings.font || 'hand');
    paper.setAttribute('data-title-font', store.settings.titleFont || '');
    paper.classList.toggle('grain', !!store.settings.grain);

    if (store.settings.texture) {
      paperTexture.style.backgroundImage = 'url("' + store.settings.texture + '")';
      paperTexture.style.display = 'block';
    } else {
      paperTexture.style.backgroundImage = 'none';
      paperTexture.style.display = 'none';
    }
  }

  /* =========================================================
     设置面板
     ========================================================= */

  var PAPERS = [
    { id: 'grid', labelKey: 'paperGrid', style: 'background-color:#fcfbf5;background-image:linear-gradient(rgba(86,96,104,.2) 1px,transparent 1px),linear-gradient(90deg,rgba(86,96,104,.2) 1px,transparent 1px);background-size:11px 11px;' },
    { id: 'lined', labelKey: 'paperLined', style: 'background-color:#fdfcf6;background-image:repeating-linear-gradient(transparent 0 10px,rgba(86,96,104,.24) 10px 11px);' },
    { id: 'dot', labelKey: 'paperDot', style: 'background-color:#fcfbf5;background-image:radial-gradient(rgba(86,96,104,.42) 1px,transparent 1.4px);background-size:11px 11px;' },
    { id: 'blank', labelKey: 'paperBlank', style: 'background-color:#fbf7ea;' },
    { id: 'kraft', labelKey: 'paperKraft', style: 'background-color:#d8bd97;background-image:linear-gradient(115deg,rgba(160,120,72,.24),rgba(118,84,46,.22));' },
    { id: 'aged', labelKey: 'paperAged', style: 'background-color:#f2ead4;background-image:radial-gradient(140% 120% at 50% 0%,transparent 55%,rgba(126,98,52,.32) 100%);' }
  ];

  var FONTS = [
    { id: 'hand', labelKey: 'fontHand' },
    { id: 'sans', labelKey: 'fontSans' },
    { id: 'serif', labelKey: 'fontSerif' },
    { id: 'round', labelKey: 'fontRound' },
    { id: 'mono', labelKey: 'fontMono' },
    { id: 'xingkai', labelKey: 'fontXingkai' },
    { id: 'hannotate', labelKey: 'fontHannotate' },
    { id: 'hanzipen', labelKey: 'fontHanzipen' },
    { id: 'baoli', labelKey: 'fontBaoli' },
    { id: 'weibei', labelKey: 'fontWeibei' },
    { id: 'brush', labelKey: 'fontBrush' }
  ];

  var TITLE_FONTS = [
    { id: '', labelKey: 'fontSame' },
    { id: 'xingkai', labelKey: 'fontXingkai' },
    { id: 'hannotate', labelKey: 'fontHannotate' },
    { id: 'hanzipen', labelKey: 'fontHanzipen' },
    { id: 'baoli', labelKey: 'fontBaoli' },
    { id: 'weibei', labelKey: 'fontWeibei' },
    { id: 'script', labelKey: 'fontScript' },
    { id: 'brush', labelKey: 'fontBrush' }
  ];

  function renderSettingsUI() {
    paperSwatches.innerHTML = PAPERS.map(function (p) {
      var label = t(p.labelKey);
      var on = store.settings.paper === p.id ? ' is-on' : '';
      return '<button class="swatch' + on + '" data-paper="' + p.id + '" title="' + esc(label) + '">' +
        '<span class="sw-preview" style="' + p.style + '"></span>' +
        '<span class="sw-label">' + esc(label) + '</span></button>';
    }).join('');

    fontOptions.innerHTML = FONTS.map(function (f) {
      var on = store.settings.font === f.id ? ' is-on' : '';
      return '<button class="font-opt' + on + '" data-font="' + f.id + '">' + esc(t(f.labelKey)) + '</button>';
    }).join('');

    titleFontOptions.innerHTML = TITLE_FONTS.map(function (f) {
      var on = (store.settings.titleFont || '') === f.id ? ' is-on' : '';
      return '<button class="font-opt' + on + '" data-title-font="' + f.id + '">' + esc(t(f.labelKey)) + '</button>';
    }).join('');

    if (langOptions) {
      langOptions.innerHTML = ['zh', 'en'].map(function (id) {
        var on = L() === id ? ' is-on' : '';
        var label = id === 'zh' ? '中文' : 'English';
        return '<button class="font-opt' + on + '" data-lang="' + id + '">' + label + '</button>';
      }).join('');
    }

    var rec = $('recurring-todos');
    if (rec) rec.value = store.settings.recurringTodos || '';
    renderTemplatesUI();
    updateTemplateUI();
  }

  function openSettings() {
    optGrain.checked = !!store.settings.grain;
    if (tplAuto) tplAuto.checked = !!store.settings.autoTemplate;
    updateTemplateUI();
    renderSettingsUI();
    openModal('modal-settings');
  }

  function setPaper(id) {
    store.settings.paper = id;
    save();
    renderTheme();
    renderSettingsUI();
  }

  function setFont(id) {
    store.settings.font = id;
    save();
    renderTheme();
    renderSettingsUI();
  }

  function setTitleFont(id) {
    store.settings.titleFont = id || '';
    save();
    renderTheme();
    renderSettingsUI();
  }

  function setLang(id) {
    store.settings.lang = id === 'en' ? 'en' : 'zh';
    save();
    applyLanguage();
    renderSettingsUI();
  }

  function applyLanguage() {
    document.documentElement.lang = L() === 'en' ? 'en' : 'zh-CN';
    document.title = t('appTitle');

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
    });
    document.querySelectorAll('[data-i18n-title]').forEach(function (el) {
      var v = t(el.getAttribute('data-i18n-title'));
      el.setAttribute('title', v);
      el.setAttribute('aria-label', v);
    });

    var langBtn = $('btn-lang');
    if (langBtn) langBtn.textContent = L() === 'en' ? '中' : 'EN';
    renderCalWeek();
    renderAll();
    renderAccount();
  }

  /* =========================================================
     导出 / 导入
     ========================================================= */

  function download(filename, text, mime) {
    if (postShell({ cmd: 'save', filename: filename, mime: mime || '', text: text })) {
      return true;
    }
    try {
      var blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1200);
      return true;
    } catch (e) {
      alert(t('alertExportFail') + (e && e.message ? e.message : e));
      return false;
    }
  }

  function exportAll() {
    var payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      days: store.days,
      settings: store.settings,
      template: store.template,
      templates: store.templates,
      activeTemplateId: store.activeTemplateId,
      lastExport: store.lastExport || ''
    };
    if (download('adhd-me-backup-' + todayStr() + '.json', JSON.stringify(payload, null, 2), 'application/json')) {
      store.lastExport = todayStr();
      save();
      showToast(t('toastBackup'));
    }
  }

  function dayToMarkdown(dateStr) {
    var d = getDay(dateStr, false);
    var out = ['# ' + dateStr + ' ' + weekdayOf(dateStr), ''];
    if (!d || !hasContent(d)) { out.push(t('mdEmpty')); return out.join('\n'); }

    out.push(t('mdTime'));
    if (d.time.length) {
      d.time.slice().sort(function (a, b) { return timeKey(a.start) - timeKey(b.start); }).forEach(function (it) {
        var line = [it.start, it.title, it.periods ? fill('mdPeriods', { n: it.periods }) : ''].filter(Boolean).join(' ');
        out.push('- ' + line + (it.done ? ' ✓' : ''));
      });
    } else { out.push('- ' + t('mdNoItems')); }

    out.push('', t('mdGoals'));
    if (d.goals.length) {
      d.goals.forEach(function (g) {
        if (g.kind === 'count') {
          out.push('- ' + g.name + ' ' + (g.progress || 0) + '/' + g.target + ((g.progress || 0) >= g.target ? ' ✓' : ''));
        } else {
          out.push('- ' + g.name + (g.done ? ' ✓' : ''));
        }
      });
    } else { out.push('- ' + t('mdNoItems')); }

    out.push('', t('mdTodo'));
    if (d.todos.length) {
      d.todos.forEach(function (td) { out.push('- [' + (td.done ? 'x' : ' ') + '] ' + td.text); });
    } else { out.push('- ' + t('mdNoItems')); }

    out.push('', t('mdMotivation'), d.motivation || '');
    out.push('', t('mdHappiness'), d.happiness || '');
    return out.join('\n');
  }

  function exportDay() {
    if (download(current + '.md', dayToMarkdown(current), 'text/markdown;charset=utf-8')) {
      store.lastExport = todayStr();
      save();
      showToast(t('toastDay'));
    }
  }

  function importBackup(file) {
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var obj = JSON.parse(String(reader.result));
        var norm = normalizeBackup(obj, true);
        if (!confirm(t('confirmImport'))) return;
        var prev = store;
        store = norm;
        if (!save()) { store = prev; return; }
        applyLanguage();
        openSettings();
        showToast(t('toastImport'));
      } catch (e) {
        alert(t('importFail') + (e && e.message ? e.message : e));
      }
    };
    reader.readAsText(file);
  }

  function mergeBackup(file) {
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var obj = JSON.parse(String(reader.result));
        if (!obj || !obj.days || typeof obj.days !== 'object' || Array.isArray(obj.days)) throw new Error(t('alertInvalidBackup'));
        var count = 0;
        Object.keys(obj.days).forEach(function (ds) {
          if (!isDate(ds)) return;
          var inc = normalizeDay(obj.days[ds], false);
          var cur = getDay(ds, true);
          ['time', 'goals', 'todos', 'deferredLog'].forEach(function (k) {
            (inc[k] || []).forEach(function (item) {
              var dup = cur[k].some(function (x) {
                return (x.id && item.id && x.id === item.id) ||
                  (x.text && item.text && x.text === item.text) ||
                  (x.title && item.title && x.title === item.title && x.start === item.start) ||
                  (x.name && item.name && x.name === item.name);
              });
              if (!dup) cur[k].push(item);
            });
          });
          if (inc.motivation && inc.motivation !== cur.motivation) {
            cur.motivation = cur.motivation ? cur.motivation + '\n' + inc.motivation : inc.motivation;
          }
          if (inc.happiness && inc.happiness !== cur.happiness) {
            cur.happiness = cur.happiness ? cur.happiness + '\n' + inc.happiness : inc.happiness;
          }
          count++;
        });
        save();
        applyLanguage();
        openSettings();
        showToast(fill('importMerged', { n: count }));
      } catch (e) {
        alert(t('importFail') + (e && e.message ? e.message : e));
      }
    };
    reader.readAsText(file);
  }

  /* =========================================================
     快速记一笔
     ========================================================= */

  function openQuick() {
    if (quickText) quickText.value = '';
    openModal('modal-quick');
    setTimeout(function () { if (quickText) quickText.focus(); }, 30);
  }

  function submitQuick(dest) {
    var text = (quickText && quickText.value || '').trim();
    if (!text) { closeAllModals(); return; }
    var day = getDay(current, true);
    if (dest === 'happiness') {
      day.happiness = day.happiness ? day.happiness.replace(/\s+$/, '') + '\n' + text : text;
    } else {
      day.todos.push({ id: uid(), text: text, done: false });
    }
    save();
    closeAllModals();
    renderAll();
    showToast(dest === 'happiness' ? t('toastQuickHappy') : t('toastQuickTodo'));
  }

  var toastEl = null;
  function showToast(msg, actionLabel, actionFn) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = '';
    var span = document.createElement('span');
    span.textContent = msg;
    toastEl.appendChild(span);
    if (actionLabel && actionFn) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast-action';
      btn.textContent = actionLabel;
      btn.addEventListener('click', function () {
        clearTimeout(showToast._t);
        toastEl.classList.remove('show');
        actionFn();
      });
      toastEl.appendChild(btn);
    }
    toastEl.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () { toastEl.classList.remove('show'); }, actionLabel ? 6000 : 1900);
  }

  function undoDelete() {
    if (!lastUndo) return;
    var d = getDay(lastUndo.date, true);
    if (lastUndo.bucket === 'todos' && d.skippedRecurring) {
      d.skippedRecurring = d.skippedRecurring.filter(function (x) { return x !== lastUndo.item.text; });
    }
    var list = d[lastUndo.bucket] || (d[lastUndo.bucket] = []);
    var exists = list.some(function (x) { return x.id === lastUndo.item.id; });
    if (!exists) {
      var idx = Math.max(0, Math.min(lastUndo.index, list.length));
      list.splice(idx, 0, lastUndo.item);
    }
    lastUndo = null;
    save();
    renderAll();
    showToast(t('undoDone'));
  }

  /* =========================================================
     每日模板
     ========================================================= */

  function templateSummary() {
    var tpl = store.template;
    if (!tpl) return t('noTemplate');
    return fill('templateSummary', {
      g: (tpl.goals || []).length,
      t: (tpl.todos || []).length,
      i: (tpl.time || []).length
    });
  }

  function applyRecurring(dateStr) {
    if (dateStr < todayStr()) return;
    var lines = String(store.settings.recurringTodos || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    if (!lines.length) return;
    var day = getDay(dateStr, true);
    lines.forEach(function (text) {
      if (day.skippedRecurring && day.skippedRecurring.indexOf(text) >= 0) return;
      if (!day.todos.some(function (td) { return td.text === text; })) {
        day.todos.push({ id: uid(), text: text, done: false });
      }
    });
  }

  function renderTemplatesUI() {
    var sel = $('tpl-select');
    if (!sel) return;
    var list = store.templates || [];
    if (!list.length) {
      sel.innerHTML = '<option value="">' + esc(t('noTemplate')) + '</option>';
      return;
    }
    sel.innerHTML = list.map(function (tp) {
      return '<option value="' + tp.id + '"' + (tp.id === store.activeTemplateId ? ' selected' : '') + '>' + esc(tp.name) + '</option>';
    }).join('');
  }

  function updateTemplateUI() {
    var el = $('tpl-summary');
    if (el) el.textContent = templateSummary();
    var applyBtn = $('tpl-apply');
    var clearBtn = $('tpl-clear');
    if (applyBtn) applyBtn.disabled = !store.template;
    if (clearBtn) clearBtn.disabled = !store.template;
  }

  function saveTemplateFromToday() {
    var day = viewDay();
    if (!hasContent(day)) {
      alert(t('alertNoContent'));
      return;
    }
    var name = (val('tpl-name') || '').trim() || t('defaultTemplate');
    var snap = JSON.parse(JSON.stringify(day));
    var list = store.templates || (store.templates = []);
    var found = list.filter(function (tp) { return tp.name === name; })[0];
    if (found) {
      found.day = snap;
      store.activeTemplateId = found.id;
    } else {
      var id = uid();
      list.push({ id: id, name: name, day: snap });
      store.activeTemplateId = id;
    }
    store.template = snap;
    save();
    updateTemplateUI();
    renderTemplatesUI();
    showToast(t('toastTemplateSaved'));
  }

  function applyTemplateItems(dateStr) {
    var t = store.template;
    if (!t) return 0;
    var day = getDay(dateStr, true);
    var added = 0;

    (t.goals || []).forEach(function (g) {
      if (!g || !g.name) return;
      if (day.goals.some(function (x) { return x.name === g.name; })) return;
      if (g.kind === 'count') {
        day.goals.push({ id: uid(), name: g.name, kind: 'count', target: g.target || 1, progress: 0 });
      } else {
        day.goals.push({ id: uid(), name: g.name, kind: 'check', done: false });
      }
      added++;
    });

    (t.todos || []).forEach(function (td) {
      if (!td || !td.text) return;
      if (day.todos.some(function (x) { return x.text === td.text; })) return;
      day.todos.push({ id: uid(), text: td.text, done: false });
      added++;
    });

    (t.time || []).forEach(function (tt) {
      if (!tt || (!tt.title && !tt.start)) return;
      if (day.time.some(function (x) { return x.start === tt.start && x.title === tt.title; })) return;
      day.time.push({ id: uid(), start: tt.start || '', title: tt.title || '', periods: tt.periods || '', done: false });
      added++;
    });

    if (added) save();
    return added;
  }

  function applyTemplateTo(dateStr) {
    if (!store.template) {
      alert(t('alertNoTemplate'));
      return;
    }
    var added = applyTemplateItems(dateStr);
    renderAll();
    updateTemplateUI();
    showToast(added ? fill('toastTemplateApplied', { n: added }) : t('toastTemplateAll'));
  }

  function maybeAutoTemplate(dateStr) {
    if (!store.settings.autoTemplate || !store.template) return;
    if (store.days[dateStr]) return;
    applyTemplateItems(dateStr);
  }

  /* =========================================================
     弹层
     ========================================================= */

  function openModal(id) {
    var m = $(id);
    if (!m) return;
    m.classList.remove('hidden');
    var f = m.querySelector('input, select, textarea, button');
    if (f) setTimeout(function () { f.focus(); }, 30);
  }
  function closeAllModals() {
    document.querySelectorAll('.modal').forEach(function (m) { m.classList.add('hidden'); });
  }

  function val(id) {
    var el = $(id);
    return el ? el.value : '';
  }

  /* =========================================================
     添加条目
     ========================================================= */

  function openAddModal(kind) {
    addKind = kind;
    if (kind === 'time') {
      addTitle.textContent = t('addTime');
      addFields.innerHTML =
        '<label class="field"><span>' + esc(t('start')) + '</span><input type="text" inputmode="numeric" id="f-start" placeholder="9:50"></label>' +
        '<label class="field"><span>' + esc(t('item')) + '</span><input type="text" id="f-title" placeholder="' + esc(t('phTitle')) + '"></label>' +
        '<label class="field"><span>' + esc(t('periodsField')) + '</span><input type="text" id="f-periods" placeholder="' + esc(t('phPeriodsExample')) + '"></label>';
    } else if (kind === 'todo') {
      addTitle.textContent = t('addTodo');
      addFields.innerHTML =
        '<label class="field"><span>' + esc(t('content')) + '</span><input type="text" id="f-text" placeholder="' + esc(t('phTodo')) + '"></label>';
    } else {
      addTitle.textContent = t('addGoal');
      addFields.innerHTML =
        '<label class="field"><span>' + esc(t('name')) + '</span><input type="text" id="g-name" placeholder="' + esc(t('phGoal')) + '"></label>' +
        '<label class="field"><span>' + esc(t('type')) + '</span><select id="g-kind">' +
        '<option value="check">' + esc(t('check')) + '</option><option value="count">' + esc(t('count')) + '</option></select></label>' +
        '<label class="field" id="g-target-wrap" style="display:none"><span>' + esc(t('target')) + '</span>' +
        '<input type="number" id="g-target" min="1" value="5"></label>';
      var sel = $('g-kind');
      if (sel) {
        sel.addEventListener('change', function () {
          var wrap = $('g-target-wrap');
          if (wrap) wrap.style.display = sel.value === 'count' ? 'flex' : 'none';
        });
      }
    }
    openModal('modal-add');
    var first = addFields.querySelector('input, select');
    if (first) setTimeout(function () { first.focus(); }, 30);
  }

  function commitAdd() {
    var day = getDay(current, true);
    if (addKind === 'time') {
      var start = normTime(val('f-start'));
      var title = (val('f-title') || '').trim();
      var periods = (val('f-periods') || '').trim();
      if (!title && !start) { closeAllModals(); return; }
      day.time.push({ id: uid(), start: start, title: title, periods: periods, done: false });
    } else if (addKind === 'todo') {
      var text = (val('f-text') || '').trim();
      if (!text) { closeAllModals(); return; }
      day.todos.push({ id: uid(), text: text, done: false });
    } else {
      var name = (val('g-name') || '').trim();
      if (!name) { closeAllModals(); return; }
      var kind = val('g-kind') || 'check';
      if (kind === 'count') {
        var target = Math.max(1, Number(val('g-target')) || 1);
        day.goals.push({ id: uid(), name: name, kind: 'count', target: target, progress: 0 });
      } else {
        day.goals.push({ id: uid(), name: name, kind: 'check', done: false });
      }
    }
    addKind = null;
    closeAllModals();
    save();
    renderAll();
  }

  /* =========================================================
     条目操作
     ========================================================= */

  function onItemAction(btn) {
    var li = btn.closest('[data-id]');
    if (!li) return;
    var day = getDay(current, true);
    var id = li.dataset.id;
    var act = btn.dataset.act;

    var timeItem = day.time.filter(function (x) { return x.id === id; })[0];
    var goal = day.goals.filter(function (x) { return x.id === id; })[0];
    var todo = day.todos.filter(function (x) { return x.id === id; })[0];
    var item = timeItem || goal || todo;
    if (!item) return;

    if (act === 'del') {
      if (!confirm(t('confirmDelete'))) return;
      var bucket = timeItem ? 'time' : (goal ? 'goals' : 'todos');
      var bucketList = day[bucket];
      var bucketIndex = -1;
      for (var bi = 0; bi < bucketList.length; bi++) {
        if (bucketList[bi].id === id) { bucketIndex = bi; break; }
      }
      if (bucketIndex < 0) return;
      var deletedItem = bucketList[bucketIndex];
      var recurringTexts = String(store.settings.recurringTodos || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
      if (bucket === 'todos' && recurringTexts.indexOf(deletedItem.text) >= 0) {
        day.skippedRecurring = day.skippedRecurring || [];
        if (day.skippedRecurring.indexOf(deletedItem.text) < 0) day.skippedRecurring.push(deletedItem.text);
      }
      lastUndo = { date: current, bucket: bucket, index: bucketIndex, item: JSON.parse(JSON.stringify(deletedItem)) };
      day.time = day.time.filter(function (x) { return x.id !== id; });
      day.goals = day.goals.filter(function (x) { return x.id !== id; });
      day.todos = day.todos.filter(function (x) { return x.id !== id; });
      save();
      renderAll();
      showToast(t('toastDeleted'), t('undo'), undoDelete);
      return;
    }

    if (act === 'toggle') {
      if (goal) {
        if (goal.kind === 'count') {
          goal.progress = (goal.progress || 0) >= goal.target ? 0 : goal.target;
        } else {
          goal.done = !goal.done;
        }
      } else {
        item.done = !item.done;
      }
      save();
      renderAll();
      return;
    }

    if (act === 'plus') {
      if (goal) {
        var target = Number(goal.target) || 1;
        goal.progress = Math.min((goal.progress || 0) + 1, target);
        save();
        renderAll();
      }
      return;
    }

    if (act === 'defer') {
      openDeferModal(timeItem ? 'time' : 'todo', id);
    }
  }

  /* =========================================================
     单条迁移
     ========================================================= */

  function openDeferModal(kind, id) {
    pendingDefer = { kind: kind, id: id };
    deferDate.value = addDays(current, 1);
    openModal('modal-defer');
    setTimeout(function () { deferDate.focus(); }, 30);
  }

  function doDefer() {
    if (!pendingDefer) { closeAllModals(); return; }
    var kind = pendingDefer.kind;
    var id = pendingDefer.id;
    var to = deferDate.value;
    if (!to) return;
    if (to === current) { alert(t('alertSameDay')); return; }

    var src = getDay(current, true);
    var dst = getDay(to, true);
    var moved = false;

    if (kind === 'todo') {
      for (var i = 0; i < src.todos.length; i++) {
        if (src.todos[i].id === id) {
          var td = src.todos[i];
          src.todos.splice(i, 1);
          src.deferredLog.push({ kind: 'todo', text: td.text, to: to });
          dst.todos.unshift({ id: uid(), text: td.text, done: false, deferredFrom: current });
          moved = true;
          break;
        }
      }
    } else {
      for (var j = 0; j < src.time.length; j++) {
        if (src.time[j].id === id) {
          var it = src.time[j];
          src.time.splice(j, 1);
          src.deferredLog.push({ kind: 'time', text: it.title, to: to });
          dst.time.unshift({
            id: uid(), start: it.start, title: it.title,
            periods: it.periods, done: false, deferredFrom: current
          });
          moved = true;
          break;
        }
      }
    }

    pendingDefer = null;
    closeAllModals();
    if (moved) { save(); renderAll(); }
  }

  /* =========================================================
     批量迁移
     ========================================================= */

  function openMigrate() {
    var d = getDay(current, false);
    var items = d ? d.todos.filter(function (td) { return !td.done; }) : [];
    if (!items.length) {
      showToast(t('noUnfinished'));
      return;
    }
    migrateList.innerHTML = items.map(function (td) {
      return '<label class="migrate-item">' +
        '<input type="checkbox" data-mid="' + esc(td.id) + '" checked>' +
        '<span>' + esc(td.text || t('noContentLabel')) + '</span></label>';
    }).join('');
    migrateDate.value = addDays(current, 1);
    openModal('modal-migrate');
  }

  function toggleMigrateAll() {
    var boxes = migrateList.querySelectorAll('input[data-mid]');
    var allChecked = true;
    boxes.forEach(function (b) { if (!b.checked) allChecked = false; });
    boxes.forEach(function (b) { b.checked = !allChecked; });
  }

  function doMigrate() {
    var to = migrateDate.value;
    if (!to) return;
    if (to === current) { alert(t('alertSameDay')); return; }
    var ids = [];
    migrateList.querySelectorAll('input[data-mid]').forEach(function (b) {
      if (b.checked) ids.push(b.getAttribute('data-mid'));
    });
    if (!ids.length) { showToast(t('noSelection')); return; }

    var src = getDay(current, true);
    var dst = getDay(to, true);
    var moved = 0;
    ids.forEach(function (id) {
      var idx = -1;
      for (var i = 0; i < src.todos.length; i++) {
        if (src.todos[i].id === id) { idx = i; break; }
      }
      if (idx < 0) return;
      var td = src.todos[idx];
      src.todos.splice(idx, 1);
      src.deferredLog.push({ kind: 'todo', text: td.text, to: to });
      dst.todos.unshift({ id: uid(), text: td.text, done: false, deferredFrom: current });
      moved++;
    });

    save();
    closeAllModals();
    renderAll();
    showToast(fill('toastMigrated', { n: moved, d: fmtMD(to) }));
  }

  /* =========================================================
     日期切换
     ========================================================= */

  function selectDate(ds) {
    searchQuery = '';
    var si = document.getElementById('search-input');
    if (si) si.value = '';
    current = ds;
    var d = parse(ds);
    calY = d.getFullYear();
    calM = d.getMonth();
    sidebar.classList.remove('open');
    maybeAutoTemplate(current);
    applyRecurring(current);
    renderAll();
  }

  /* =========================================================
     事件绑定
     ========================================================= */

  document.addEventListener('click', function (e) {
    var el = e.target;
    if (!(el instanceof Element)) return;

    if (el.classList && el.classList.contains('modal')) { closeAllModals(); return; }
    if (el.closest('[data-close]')) { closeAllModals(); return; }

    var add = el.closest('[data-add]');
    if (add) { openAddModal(add.dataset.add); return; }

    var act = el.closest('[data-act]');
    if (act) { onItemAction(act); return; }

    var dateBtn = el.closest('[data-date]');
    if (dateBtn) { selectDate(dateBtn.dataset.date); return; }

    if (el.closest('#btn-today')) { selectDate(todayStr()); return; }
    if (el.closest('#cal-prev')) { calM--; if (calM < 0) { calM = 11; calY--; } renderCal(); return; }
    if (el.closest('#cal-next')) { calM++; if (calM > 11) { calM = 0; calY++; } renderCal(); return; }
    if (el.closest('#day-prev')) { selectDate(addDays(current, -1)); return; }
    if (el.closest('#day-next')) { selectDate(addDays(current, 1)); return; }
    if (el.closest('#tab-pin')) { postShell('pin'); return; }
    if (el.closest('#btn-tab')) { postShell('collapse'); return; }
    if (el.closest('#side-tab')) { postShell('expand'); return; }
    if (el.closest('#btn-help')) { openModal('modal-help'); return; }
    if (el.closest('#btn-lang')) { setLang(L() === 'en' ? 'zh' : 'en'); return; }
    if (el.closest('#btn-appearance')) { openSettings(); return; }
    if (el.closest('#menu-btn')) { sidebar.classList.toggle('open'); return; }

    if (el.closest('#quick-fab')) { openQuick(); return; }
    if (el.closest('#quick-todo')) { submitQuick('todo'); return; }
    if (el.closest('#quick-happiness')) { submitQuick('happiness'); return; }

    if (el.closest('[data-migrate]')) { openMigrate(); return; }
    if (el.closest('#migrate-toggle')) { toggleMigrateAll(); return; }
    if (el.closest('#migrate-ok')) { doMigrate(); return; }

    if (el.closest('#tpl-save')) { saveTemplateFromToday(); return; }
    if (el.closest('#tpl-apply')) { applyTemplateTo(current); return; }
    if (el.closest('#tpl-clear')) {
      store.templates = (store.templates || []).filter(function (tp) { return tp.id !== store.activeTemplateId; });
      store.activeTemplateId = store.templates[0] ? store.templates[0].id : null;
      store.template = store.templates[0] ? store.templates[0].day : null;
      save();
      updateTemplateUI();
      renderTemplatesUI();
      showToast(t('toastTemplateCleared'));
      return;
    }

    if (el.closest('#btn-print')) {
      if (!postShell({ cmd: 'pdf' })) window.print();
      return;
    }
    if (el.closest('#data-export')) { exportAll(); return; }
    if (el.closest('#day-export')) { exportDay(); return; }

    if (el.closest('#add-ok')) { commitAdd(); return; }
    if (el.closest('#defer-ok')) { doDefer(); return; }
    if (el.closest('#opt-texture-clear')) {
      store.settings.texture = '';
      save();
      renderTheme();
      return;
    }

    var sw = el.closest('[data-paper]');
    if (sw) { setPaper(sw.dataset.paper); return; }

    var tfo = el.closest('[data-title-font]');
    if (tfo) { setTitleFont(tfo.getAttribute('data-title-font')); return; }

    var langBtn = el.closest('[data-lang]');
    if (langBtn) { setLang(langBtn.getAttribute('data-lang')); return; }

    var fo = el.closest('[data-font]');
    if (fo) { setFont(fo.dataset.font); return; }
  });

  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!(el instanceof Element)) return;

    if (el.id === 'search-input') {
      searchQuery = el.value.trim();
      renderRecent();
      return;
    }

    if (el.id === 'motivation') {
      getDay(current, true).motivation = el.value;
      saveSoon();
      return;
    }
    if (el.id === 'happiness') {
      getDay(current, true).happiness = el.value;
      saveSoon();
      return;
    }
    var f = el.dataset.f;
    if (!f) return;
    var li = el.closest('[data-id]');
    if (!li) return;
    var day = getDay(current, true);
    var id = li.dataset.id;
    var item = day.time.filter(function (x) { return x.id === id; })[0] ||
               day.goals.filter(function (x) { return x.id === id; })[0] ||
               day.todos.filter(function (x) { return x.id === id; })[0];
    if (!item) return;

    if (f === 'start') item.start = el.value;
    else if (f === 'title') item.title = el.value;
    else if (f === 'periods') item.periods = el.value;
    else if (f === 'name') item.name = el.value;
    else if (f === 'text') item.text = el.value;
    saveSoon();
  });

  document.addEventListener('change', function (e) {
    var el = e.target;
    if (!(el instanceof Element)) return;

    if (el.id === 'tpl-select') {
      var picked = (store.templates || []).filter(function (tp) { return tp.id === el.value; })[0];
      store.activeTemplateId = picked ? picked.id : null;
      store.template = picked ? picked.day : null;
      save();
      updateTemplateUI();
      return;
    }

    if (el.id === 'recurring-todos') {
      store.settings.recurringTodos = el.value;
      saveSoon();
      applyRecurring(current);
      renderAll();
      return;
    }

    if (el.id === 'tpl-auto') {
      store.settings.autoTemplate = el.checked;
      save();
      return;
    }

    if (el.id === 'data-import') {
      var f = el.files && el.files[0];
      if (f) importBackup(f);
      el.value = '';
      return;
    }

    if (el.id === 'data-merge-import') {
      var mf = el.files && el.files[0];
      if (mf) mergeBackup(mf);
      el.value = '';
      return;
    }

    if (el.id === 'opt-grain') {
      store.settings.grain = el.checked;
      save();
      renderTheme();
      return;
    }

    if (el.id === 'opt-texture') {
      var file = el.files && el.files[0];
      if (!file) return;
      if (!file.type || file.type.indexOf('image/') !== 0) {
        alert(t('alertTextureType'));
        el.value = '';
        return;
      }
      if (file.size > MAX_TEXTURE_BYTES) {
        alert(t('alertTextureTooLarge'));
        el.value = '';
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        var prev = store.settings.texture;
        store.settings.texture = reader.result;
        if (save()) renderTheme();
        else { store.settings.texture = prev; renderTheme(); }
        el.value = '';
      };
      reader.readAsDataURL(file);
    }
  });

  document.addEventListener('blur', function (e) {
    var el = e.target;
    if (!(el instanceof Element)) return;
    if (!el.classList || !el.classList.contains('t-time')) return;
    var v = normTime(el.value);
    if (v === el.value) return;
    el.value = v;
    var li = el.closest('[data-id]');
    if (!li) return;
    var day = getDay(current, true);
    var item = day.time.filter(function (x) { return x.id === li.dataset.id; })[0];
    if (item) { item.start = v; save(); }
  }, true);

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || e.isComposing || e.keyCode === 229) return;
    var target = e.target;
    if (!target || !target.closest) return;
    if (target.tagName === 'TEXTAREA') {
      if (!(e.metaKey || e.ctrlKey)) return;
    } else if (!target.matches('input:not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="button"]):not([type="submit"])')) {
      return;
    }
    var modal = target.closest('.modal:not(.hidden)');
    if (!modal) return;
    if (target.id === 'quick-text') return;
    var primary = modal.querySelector('[data-enter-default]');
    if (!primary || primary.disabled) return;
    e.preventDefault();
    primary.click();
  });

  document.addEventListener('keydown', function (e) {
    var fileLabel = e.target && e.target.closest ? e.target.closest('.file-btn') : null;
    if (fileLabel && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      var fileInput = fileLabel.querySelector('input[type="file"]');
      if (fileInput) fileInput.click();
      return;
    }
    if (document.body.classList.contains('tab') && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      postShell('expand');
      return;
    }
    if (e.key === 'Escape') {
      if (document.querySelector('.modal:not(.hidden)')) {
        closeAllModals();
      } else if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.shell) {
        window.webkit.messageHandlers.shell.postMessage('hide');
      }
      return;
    }
    var target = e.target;
    var typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable);
    if (!typing && (e.key === 'n' || e.key === 'N') && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      openQuick();
    }
  });

  if (quickText) {
    quickText.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); submitQuick('todo'); }
    });
  }

  /* =========================================================
     启动
     ========================================================= */


  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    // Mac 壳里跳过：避免缓存住旧资源
    if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.shell) return;
    var secure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    if (!secure) return;
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }

  function postShell(msg) {
    if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.shell) {
      window.webkit.messageHandlers.shell.postMessage(msg);
      return true;
    }
    return false;
  }

  function playSplash() {
    var splash = $('splash');
    if (!splash) return;
    var reduce = false;
    try {
      reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) {}
    var seen = false;
    try {
      seen = sessionStorage.getItem('adhdme.splash') === '1';
    } catch (e) {}
    if (reduce || seen) { splash.remove(); return; }
    try { sessionStorage.setItem('adhdme.splash', '1'); } catch (e) {}
    setTimeout(function () {
      splash.classList.add('hide');
      setTimeout(function () { splash.remove(); }, 460);
    }, 1900);
  }

  function maybeRemindBackup() {
    var hasAny = Object.keys(store.days).some(function (ds) { return hasContent(store.days[ds]); });
    if (!hasAny) return;
    if (store.lastExport) {
      var diff = (parse(todayStr()) - parse(store.lastExport)) / 86400000;
      if (diff < 30) return;
    }
    try {
      if (sessionStorage.getItem('adhdme.backupRemind') === '1') return;
      sessionStorage.setItem('adhdme.backupRemind', '1');
    } catch (e) {}
    setTimeout(function () { showToast(t('backupReminder')); }, 2600);
  }


  /* =========================================================
     账号 / Supabase
     ========================================================= */

  function cloudAuthEnabled() {
    var c = window.ADHDME_CONFIG;
    return !!(c && c.supabaseUrl && c.supabaseKey && window.supabase && window.supabase.createClient);
  }

  function authDisabled() {
    try {
      return /(?:^|[?&])noauth=1(?:&|$)/.test(location.search || '') || localStorage.getItem('adhdme.noauth') === '1';
    } catch (e) { return false; }
  }

  function setAuthMsg(text, isError) {
    var el = $('auth-msg');
    if (!el) return;
    el.textContent = text || '';
    el.classList.toggle('error', !!isError);
  }

  function setCloudBusy() {
    cloud.error = false;
    var status = $('account-status');
    if (status) status.textContent = t('authSyncing');
  }

  function setCloudError() {
    cloud.error = true;
    renderAccount();
  }

  function setCloudOwner(uid) {
    try { localStorage.setItem(CLOUD_USER_KEY, uid); } catch (e) {}
  }

  function markCloudSwitched() {
    if (!cloud.switched) return;
    cloud.switched = false;
    showToast(t('authSwitched'));
  }

  function askCloudChoice() {
    return new Promise(function (resolve) {
      var box = $('cloud-choice');
      if (!box) { resolve('cloud'); return; }
      box.classList.remove('hidden');
      var use = $('cloud-use'), local = $('cloud-local');
      function done(v) {
        box.classList.add('hidden');
        if (use) use.onclick = null;
        if (local) local.onclick = null;
        resolve(v);
      }
      if (use) use.onclick = function () { done('cloud'); };
      if (local) local.onclick = function () { done('local'); };
    });
  }

  function renderAccount() {
    var email = $('account-email'), status = $('account-status');
    var loginBtn = $('account-login'), outBtn = $('auth-signout'), retryBtn = $('cloud-retry');
    if (email) {
      if (cloud.session && cloud.session.user) email.textContent = cloud.session.user.email || t('authSignedIn');
      else email.textContent = cloud.offline ? t('authGuest') : t('authNotSignedIn');
    }
    if (loginBtn) loginBtn.classList.toggle('hidden', !!cloud.session);
    if (outBtn) outBtn.classList.toggle('hidden', !cloud.session);
    if (retryBtn) retryBtn.classList.toggle('hidden', !(cloud.session && (cloud.error || cloud.dirty)));
    var chip = $('guest-chip');
    if (chip) chip.classList.toggle('hidden', !(cloud.offline && !cloud.session));
    var localStatus = $('storage-local-status'), cloudStatus = $('storage-cloud-status');
    if (localStatus) localStatus.textContent = t('storageOn');
    if (cloudStatus) {
      if (!cloud.session) cloudStatus.textContent = t('storageCloudOff');
      else if (cloud.error) cloudStatus.textContent = t('storageCloudError');
      else if (!cloud.ready || cloud.dirty) cloudStatus.textContent = t('storageCloudSyncing');
      else cloudStatus.textContent = t('storageCloudOn');
    }
    if (!status) return;
    if (!cloud.client) { status.textContent = ''; return; }
    if (!cloud.session) { status.textContent = cloud.offline ? t('authOfflineStatus') : ''; return; }
    if (cloud.error) { status.textContent = t('authSyncError'); return; }
    if (!cloud.ready || cloud.dirty) { status.textContent = t('authSyncing'); return; }
    status.textContent = t('authSynced');
  }

  function showAuth(force) {
    if (cloud.offline && !force) return;
    var el = $('auth-screen');
    if (!el) return;
    el.classList.remove('hidden');
    el.classList.remove('checking');
    renderAccount();
    if (!el.classList.contains('recovering')) {
      setTimeout(function () { var e = $('auth-email'); if (e) e.focus(); }, 80);
    }
  }

  function hideAuth() {
    var el = $('auth-screen');
    if (el) el.classList.add('hidden');
  }

  function authErrorText(err) {
    var m = String(err && err.message || err || '').toLowerCase();
    if (m.indexOf('invalid login') >= 0 || m.indexOf('invalid credentials') >= 0) return t('authBadLogin');
    if (m.indexOf('email not confirmed') >= 0) return t('authNeedConfirm');
    if (m.indexOf('already registered') >= 0 || m.indexOf('already exists') >= 0) return t('authExists');
    if (m.indexOf('password') >= 0 && m.indexOf('6') >= 0) return t('authPasswordShort');
    if (m.indexOf('invalid email') >= 0) return t('authEmailInvalid');
    return (err && err.message) || t('authSyncError');
  }

  function authSignIn() {
    if (!cloud.client) return;
    var email = (val('auth-email') || '').trim();
    var password = val('auth-password') || '';
    if (!email || email.indexOf('@') < 0) { setAuthMsg(t('authEmailInvalid'), true); return; }
    if (!password || password.length < 6) { setAuthMsg(t('authPasswordShort'), true); return; }
    setAuthMsg(t('authSending'));
    cloud.client.auth.signInWithPassword({ email: email, password: password }).then(function (res) {
      if (res.error) { setAuthMsg(authErrorText(res.error), true); return; }
      setAuthMsg('');
      hideAuth();
    }).catch(function (e) { setAuthMsg(authErrorText(e), true); });
  }

  function authSignUp() {
    if (!cloud.client) return;
    var email = (val('auth-email') || '').trim();
    var password = val('auth-password') || '';
    if (!email || email.indexOf('@') < 0) { setAuthMsg(t('authEmailInvalid'), true); return; }
    if (!password || password.length < 6) { setAuthMsg(t('authPasswordShort'), true); return; }
    setAuthMsg(t('authSending'));
    cloud.client.auth.signUp({ email: email, password: password, options: { emailRedirectTo: location.origin } }).then(function (res) {
      if (res.error) { setAuthMsg(authErrorText(res.error), true); return; }
      if (res.data && res.data.session) { setAuthMsg(''); hideAuth(); }
      else setAuthMsg(t('authConfirmSent'));
    }).catch(function (e) { setAuthMsg(authErrorText(e), true); });
  }


  function authForgot() {
    if (!cloud.client) return;
    var email = (val('auth-email') || '').trim();
    if (!email || email.indexOf('@') < 0) { setAuthMsg(t('authEmailRequired'), true); return; }
    setAuthMsg(t('authSending'));
    cloud.client.auth.resetPasswordForEmail(email, { redirectTo: location.origin }).then(function (res) {
      if (res.error) { setAuthMsg(authErrorText(res.error), true); return; }
      setAuthMsg(t('authResetSent'));
    }).catch(function (e) { setAuthMsg(authErrorText(e), true); });
  }

  function authResend() {
    if (!cloud.client) return;
    var email = (val('auth-email') || '').trim();
    if (!email || email.indexOf('@') < 0) { setAuthMsg(t('authEmailRequired'), true); return; }
    setAuthMsg(t('authSending'));
    cloud.client.auth.resend({ type: 'signup', email: email, options: { emailRedirectTo: location.origin } }).then(function (res) {
      if (res.error) { setAuthMsg(authErrorText(res.error), true); return; }
      setAuthMsg(t('authResendSent'));
    }).catch(function (e) { setAuthMsg(authErrorText(e), true); });
  }

  function authResetSave() {
    if (!cloud.client) return;
    var p = val('auth-new-password') || '';
    var c = val('auth-confirm-password') || '';
    if (!p || p.length < 6) { setAuthMsg(t('authPasswordShort'), true); return; }
    if (p !== c) { setAuthMsg(t('authPasswordMismatch'), true); return; }
    setAuthMsg(t('authSending'));
    cloud.client.auth.updateUser({ password: p }).then(function (res) {
      if (res.error) { setAuthMsg(authErrorText(res.error), true); return; }
      cloud.recovery = false;
      var scr = $('auth-screen');
      if (scr) scr.classList.remove('recovering');
      var reset = $('auth-reset');
      if (reset) reset.classList.add('hidden');
      setAuthMsg('');
      hideAuth();
      if (cloud.session) { cloud.ready = false; syncCloud(); }
    }).catch(function (e) { setAuthMsg(authErrorText(e), true); });
  }

  function handlePasswordRecovery(s) {
    if (s && s.user) {
      cloud.session = s;
      cloud.userId = s.user.id;
      cloud.offline = false;
      cloud.recovery = true;
      try { localStorage.removeItem(OFFLINE_KEY); } catch (e) {}
    }
    showAuth(true);
    var scr = $('auth-screen');
    if (scr) { scr.classList.remove('checking'); scr.classList.add('recovering'); }
    var reset = $('auth-reset');
    if (reset) reset.classList.remove('hidden');
    setAuthMsg('');
  }

  function enterGuestMode() {
    cloud.offline = true;
    try { localStorage.setItem(OFFLINE_KEY, '1'); } catch (e) {}
    var box = $('guest-choice');
    if (box) box.classList.add('hidden');
    hideAuth();
    renderAccount();
    showToast(t('guestEntered'));
  }

  function bindAuthUI() {
    var form = $('auth-form');
    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); authSignIn(); });
    var signup = $('auth-signup');
    if (signup) signup.addEventListener('click', authSignUp);
    var forgot = $('auth-forgot');
    if (forgot) forgot.addEventListener('click', authForgot);
    var resend = $('auth-resend');
    if (resend) resend.addEventListener('click', authResend);
    var resetSave = $('auth-reset-save');
    if (resetSave) resetSave.addEventListener('click', authResetSave);
    var show = $('auth-show');
    if (show) show.addEventListener('change', function () {
      var p = $('auth-password');
      if (p) p.type = show.checked ? 'text' : 'password';
    });
    function openLogin() {
      cloud.offline = false;
      try { localStorage.removeItem(OFFLINE_KEY); } catch (e) {}
      var box = $('guest-choice');
      if (box) box.classList.add('hidden');
      closeAllModals();
      showAuth(true);
    }
    var offline = $('auth-offline');
    if (offline) offline.addEventListener('click', function () {
      var box = $('guest-choice');
      if (box) box.classList.remove('hidden');
      else enterGuestMode();
    });
    var guestCancel = $('guest-cancel');
    if (guestCancel) guestCancel.addEventListener('click', function () {
      var box = $('guest-choice');
      if (box) box.classList.add('hidden');
    });
    var guestContinue = $('guest-continue');
    if (guestContinue) guestContinue.addEventListener('click', enterGuestMode);
    var login = $('account-login');
    if (login) login.addEventListener('click', openLogin);
    var chip = $('guest-chip');
    if (chip) chip.addEventListener('click', openLogin);
    var retry = $('cloud-retry');
    if (retry) retry.addEventListener('click', function () {
      if (!cloud.session) return;
      if (cloud.dirty) pushCloud(); else syncCloud();
    });
    var out = $('auth-signout');
    if (out) out.addEventListener('click', function () {
      if (!cloud.client) return;
      cloud.client.auth.signOut().then(function () {
        cloud.session = null; cloud.ready = false; cloud.userId = null; cloud.offline = false;
        try { localStorage.removeItem(OFFLINE_KEY); } catch (e) {}
        renderAccount(); showAuth(true); closeAllModals();
      });
    });
  }

  function hasAnyLocalData() {
    if (!store) return false;
    if (store.days && Object.keys(store.days).length) return true;
    if (store.template) return true;
    if (store.templates && store.templates.length) return true;
    if (store.settings && JSON.stringify(store.settings) !== JSON.stringify(DEFAULT_SETTINGS)) return true;
    return false;
  }

  function resetLocalStore() {
    store = { days: {}, settings: Object.assign({}, DEFAULT_SETTINGS), template: null, templates: [], activeTemplateId: null };
    lastUndo = null;
    cloud.lastPushedJson = null;
  }

  function applyCloudStore(norm, updatedAt) {
    cloud.suppress = true;
    store = {
      days: norm.days,
      settings: norm.settings,
      templates: norm.templates,
      activeTemplateId: norm.activeTemplateId,
      template: norm.template,
      lastExport: norm.lastExport
    };
    save();
    cloud.suppress = false;
    applyLanguage();
    renderAll();
    cloud.ready = true;
    cloud.dirty = false;
    cloud.error = false;
    cloud.updatedAt = updatedAt || null;
    try {
      if (updatedAt) localStorage.setItem(CLOUD_AT_KEY, updatedAt);
      localStorage.setItem(CLOUD_DIRTY_KEY, '0');
    } catch (e) {}
    try { cloud.lastPushedJson = JSON.stringify(store); } catch (e) {}
    if (cloud.session) setCloudOwner(cloud.session.user.id);
    markCloudSwitched();
    renderAccount();
  }

  function uploadLocalStore() {
    if (!cloud.client || !cloud.session) return;
    var uid = cloud.session.user.id;
    var snapshot;
    try { snapshot = JSON.stringify(store); } catch (e) { return; }
    setCloudBusy();
    cloud.client.from('planner').upsert({ user_id: uid, data: store }, { onConflict: 'user_id' }).select('updated_at').single().then(function (res) {
      if (res.error) { console.warn('cloud upload failed', res.error); setCloudError(); return; }
      cloud.ready = true; cloud.dirty = false; cloud.error = false;
      cloud.updatedAt = res.data && res.data.updated_at;
      cloud.lastPushedJson = snapshot;
      setCloudOwner(uid);
      try {
        if (cloud.updatedAt) localStorage.setItem(CLOUD_AT_KEY, cloud.updatedAt);
        localStorage.setItem(CLOUD_DIRTY_KEY, '0');
      } catch (e) {}
      try { if (JSON.stringify(store) !== snapshot) scheduleCloud(); } catch (e) {}
      markCloudSwitched();
      renderAccount();
    }).catch(function (e) { console.warn('cloud upload failed', e); setCloudError(); });
  }

  function syncCloud() {
    if (!cloud.client || !cloud.session) return;
    var uid = cloud.session.user.id;
    var owner = null, knownAt = null, dirty = false;
    try {
      owner = localStorage.getItem(CLOUD_USER_KEY);
      knownAt = localStorage.getItem(CLOUD_AT_KEY);
      dirty = localStorage.getItem(CLOUD_DIRTY_KEY) === '1';
    } catch (e) {}
    var switching = !!(owner && owner !== uid);
    if (switching) {
      if (hasAnyLocalData()) {
        try {
          localStorage.setItem(PREVIOUS_KEY, JSON.stringify({ owner: owner, at: new Date().toISOString(), store: store }));
        } catch (e) {}
      }
      cloud.switched = true;
      resetLocalStore();
      cloud.suppress = true;
      save();
      cloud.suppress = false;
      renderAll();
      renderAccount();
      knownAt = null;
      dirty = false;
      try { localStorage.removeItem(CLOUD_AT_KEY); localStorage.setItem(CLOUD_DIRTY_KEY, '0'); } catch (e) {}
    }
    setCloudBusy();
    cloud.client.from('planner').select('data, updated_at').eq('user_id', uid).maybeSingle().then(function (res) {
      if (res.error) { console.warn('cloud load failed', res.error); setCloudError(); return; }
      if (!res.data) {
        if (hasAnyLocalData() || dirty) uploadLocalStore();
        else {
          cloud.ready = true; cloud.dirty = false; cloud.error = false;
          setCloudOwner(uid);
          markCloudSwitched();
          try { cloud.lastPushedJson = JSON.stringify(store); } catch (e) {}
          renderAccount();
        }
        return;
      }
      var norm;
      try { norm = normalizeBackup(res.data.data, false); } catch (e) { console.warn('cloud data invalid', e); setCloudError(); return; }
      if (!hasAnyLocalData()) {
        applyCloudStore(norm, res.data.updated_at);
        return;
      }
      if (!dirty && knownAt && knownAt === res.data.updated_at) {
        cloud.ready = true; cloud.dirty = false; cloud.error = false; cloud.updatedAt = res.data.updated_at;
        setCloudOwner(uid);
        markCloudSwitched();
        try { cloud.lastPushedJson = JSON.stringify(store); localStorage.setItem(CLOUD_DIRTY_KEY, '0'); } catch (e) {}
        renderAccount();
        return;
      }
      askCloudChoice().then(function (choice) {
        if (choice === 'cloud') applyCloudStore(norm, res.data.updated_at);
        else uploadLocalStore();
      });
    }).catch(function (e) { console.warn('cloud load failed', e); setCloudError(); });
  }

  function scheduleCloud() {
    if (!cloud.client || !cloud.session || cloud.suppress) return;
    var snapshot;
    try { snapshot = JSON.stringify(store); } catch (e) { return; }
    if (cloud.lastPushedJson === snapshot) {
      cloud.dirty = false;
      try { localStorage.setItem(CLOUD_DIRTY_KEY, '0'); } catch (e) {}
      return;
    }
    cloud.dirty = true;
    try { localStorage.setItem(CLOUD_DIRTY_KEY, '1'); } catch (e) {}
    if (!cloud.ready) return;
    clearTimeout(cloud.timer);
    cloud.timer = setTimeout(pushCloud, 700);
  }

  function pushCloud() {
    if (!cloud.client || !cloud.session || !cloud.ready) return;
    if (!navigator.onLine) { cloud.dirty = true; renderAccount(); return; }
    var uid = cloud.session.user.id;
    var snapshot;
    try { snapshot = JSON.stringify(store); } catch (e) { return; }
    setCloudBusy();
    cloud.dirty = true;
    cloud.client.from('planner').upsert({ user_id: uid, data: store }, { onConflict: 'user_id' }).select('updated_at').single().then(function (res) {
      if (res.error) { console.warn('cloud save failed', res.error); setCloudError(); return; }
      cloud.dirty = false; cloud.error = false;
      cloud.updatedAt = res.data && res.data.updated_at;
      cloud.lastPushedJson = snapshot;
      try {
        if (cloud.updatedAt) localStorage.setItem(CLOUD_AT_KEY, cloud.updatedAt);
        localStorage.setItem(CLOUD_DIRTY_KEY, '0');
      } catch (e) {}
      try { if (JSON.stringify(store) !== snapshot) scheduleCloud(); } catch (e) {}
      renderAccount();
    }).catch(function (e) { console.warn('cloud save failed', e); setCloudError(); });
  }

  function handleCloudSession(s) {
    if (!s || !s.user) return;
    if (cloud.recovery) {
      cloud.session = s;
      cloud.userId = s.user.id;
      return;
    }
    if (cloud.userId === s.user.id) { cloud.session = s; return; }
    cloud.session = s;
    cloud.userId = s.user.id;
    cloud.offline = false;
    cloud.recovery = false;
    cloud.ready = false;
    cloud.dirty = false;
    cloud.error = false;
    try { localStorage.removeItem(OFFLINE_KEY); } catch (e) {}
    var scr = $('auth-screen');
    if (scr) scr.classList.remove('recovering');
    var reset = $('auth-reset');
    if (reset) reset.classList.add('hidden');
    hideAuth();
    renderAccount();
    syncCloud();
  }

  function initAuth() {
    if (!cloudAuthEnabled() || authDisabled()) {
      hideAuth();
      renderAccount();
      return;
    }
    try { cloud.offline = localStorage.getItem(OFFLINE_KEY) === '1'; } catch (e) { cloud.offline = false; }
    cloud.client = window.supabase.createClient(window.ADHDME_CONFIG.supabaseUrl, window.ADHDME_CONFIG.supabaseKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
    bindAuthUI();
    cloud.client.auth.getSession().then(function (res) {
      var s = res && res.data ? res.data.session : null;
      if (s) handleCloudSession(s);
      else if (cloud.offline) { hideAuth(); renderAccount(); }
      else showAuth();
    }).catch(function (e) { console.warn('auth init failed', e); if (cloud.offline) { hideAuth(); renderAccount(); } else showAuth(); });
    cloud.client.auth.onAuthStateChange(function (event, s) {
      if (event === 'PASSWORD_RECOVERY') { handlePasswordRecovery(s); return; }
      if (!s) {
        cloud.session = null; cloud.ready = false; cloud.userId = null;
        if (cloud.offline) { hideAuth(); renderAccount(); }
        else { renderAccount(); showAuth(true); }
      } else {
        handleCloudSession(s);
      }
    });
  }

  function init() {
    load();
    if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.shell) {
      document.body.classList.add('in-shell');
    }
    var d = parse(current);
    calY = d.getFullYear();
    calM = d.getMonth();
    maybeAutoTemplate(current);
    applyRecurring(current);
    applyLanguage();
    var appScript = document.querySelector('script[src*="app.js"]');
    var appVer = appScript && appScript.src.match(/[?&]v=(\d+)/);
    var appVerEl = $('app-version');
    if (appVer && appVerEl) appVerEl.textContent = 'v' + appVer[1];
    playSplash();
    registerSW();
    maybeRemindBackup();
    initAuth();
  }

  window.addEventListener('online', function () { if (cloud.dirty) pushCloud(); });
  window.addEventListener('pagehide', function () { save(); });
  window.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') save();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
