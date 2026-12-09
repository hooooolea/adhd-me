(function () {
  'use strict';

  /* =========================================================
     常量 & 状态
     ========================================================= */

  var STORE_KEY = 'adhdme.v1';
  var WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  var DEFAULT_SETTINGS = {
    paper: 'grid',
    font: 'hand',
    titleFont: '',
    grain: true,
    autoTemplate: false,
    texture: ''
  };

  var store = { days: {}, settings: Object.assign({}, DEFAULT_SETTINGS), template: null };
  var current = todayStr();
  var calY, calM;
  var addKind = null;
  var pendingDefer = null;
  var saveTimer = null;
  var quotaWarned = false;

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

  function weekdayOf(str) { return WEEKDAYS[parse(str).getDay()]; }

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

  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var obj = JSON.parse(raw);
      store.days = obj.days || {};
      store.settings = Object.assign({}, DEFAULT_SETTINGS, obj.settings || {});
      store.template = obj.template || null;
    } catch (e) {
      console.warn('读取本地数据失败', e);
    }
  }

  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(store));
      return true;
    } catch (e) {
      console.warn('保存失败', e);
      if (!quotaWarned) {
        quotaWarned = true;
        alert('浏览器本地存储已满，保存失败。可以换一张更小的纸纹图片，或清理一些旧记录。');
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
      deferredLog: []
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
    var first = new Date(calY, calM, 1);
    var startDow = first.getDay();
    var daysInMonth = new Date(calY, calM + 1, 0).getDate();
    calTitle.textContent = calY + ' 年 ' + (calM + 1) + ' 月';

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

  function renderRecent() {
    var dates = Object.keys(store.days)
      .filter(function (ds) { return hasContent(store.days[ds]); })
      .sort(function (a, b) { return a < b ? 1 : -1; })
      .slice(0, 10);

    if (!dates.length) {
      recentList.innerHTML = '<li class="empty">还没有存档</li>';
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
    if (!items.length) return '<div class="empty">加一件要做的事吧</div>';
    return '<ul class="list">' + items.map(function (it) {
      return '<li class="item time-item' + (it.done ? ' done' : '') + '" data-id="' + it.id + '">' +
        '<button class="chk" data-act="toggle" title="完成">✓</button>' +
        '<input class="t-time" type="text" inputmode="numeric" data-f="start" placeholder="9:50" value="' + esc(it.start) + '">' +
        '<input class="t-title" type="text" data-f="title" placeholder="做什么" value="' + esc(it.title) + '">' +
        '<input class="t-periods" type="text" data-f="periods" placeholder="节" value="' + esc(it.periods) + '">' +
        '<button class="mini" data-act="defer" title="迁移">→</button>' +
        '<button class="mini del" data-act="del" title="删除">×</button>' +
        '</li>';
    }).join('') + '</ul>';
  }

  function renderGoals(goals) {
    if (!goals.length) return '<div class="empty">今天想达成点什么？</div>';
    return '<ul class="list">' + goals.map(function (g) {
      var isCount = g.kind === 'count';
      var reached = isCount ? (g.progress || 0) >= g.target : !!g.done;
      var prog = isCount ? '<span class="prog">' + (g.progress || 0) + '/' + g.target + '</span>' : '';
      var plus = isCount ? '<button class="mini plus" data-act="plus" title="+1">＋1</button>' : '';
      return '<li class="item goal-item' + (reached ? ' done' : '') + '" data-id="' + g.id + '">' +
        '<button class="chk" data-act="toggle" title="完成">✓</button>' +
        '<input class="g-name" type="text" data-f="name" value="' + esc(g.name) + '">' +
        prog + plus +
        '<button class="mini del" data-act="del" title="删除">×</button>' +
        '</li>';
    }).join('') + '</ul>';
  }

  function renderTodos(todos) {
    if (!todos.length) return '<div class="empty">把要做的事写下来</div>';
    return '<ul class="list">' + todos.map(function (t) {
      var badge = t.deferredFrom
        ? '<span class="from-badge">迁移自 ' + fmtMD(t.deferredFrom) + '</span>'
        : '';
      return '<li class="item todo-item' + (t.done ? ' done' : '') + '" data-id="' + t.id + '">' +
        '<button class="chk" data-act="toggle" title="完成">✓</button>' +
        '<input class="td-text" type="text" data-f="text" value="' + esc(t.text) + '">' +
        badge +
        '<button class="mini" data-act="defer" title="迁移">→</button>' +
        '<button class="mini del" data-act="del" title="删除">×</button>' +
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
    { id: 'grid', label: '方格', style: 'background-color:#fcfbf5;background-image:linear-gradient(rgba(86,96,104,.2) 1px,transparent 1px),linear-gradient(90deg,rgba(86,96,104,.2) 1px,transparent 1px);background-size:11px 11px;' },
    { id: 'lined', label: '横线', style: 'background-color:#fdfcf6;background-image:repeating-linear-gradient(transparent 0 10px,rgba(86,96,104,.24) 10px 11px);' },
    { id: 'dot', label: '点阵', style: 'background-color:#fcfbf5;background-image:radial-gradient(rgba(86,96,104,.42) 1px,transparent 1.4px);background-size:11px 11px;' },
    { id: 'blank', label: '米白', style: 'background-color:#fbf7ea;' },
    { id: 'kraft', label: '牛皮', style: 'background-color:#d8bd97;background-image:linear-gradient(115deg,rgba(160,120,72,.24),rgba(118,84,46,.22));' },
    { id: 'aged', label: '做旧', style: 'background-color:#f2ead4;background-image:radial-gradient(140% 120% at 50% 0%,transparent 55%,rgba(126,98,52,.32) 100%);' }
  ];

  var FONTS = [
    { id: 'hand', label: '手写' },
    { id: 'sans', label: '清秀' },
    { id: 'serif', label: '宋体' },
    { id: 'round', label: '圆体' },
    { id: 'mono', label: '等宽' },
    { id: 'xingkai', label: '行楷' },
    { id: 'hannotate', label: '手札' },
    { id: 'hanzipen', label: '翩翩' },
    { id: 'baoli', label: '报隶' },
    { id: 'weibei', label: '魏碑' }
  ];

  var TITLE_FONTS = [
    { id: '', label: '同正文' },
    { id: 'xingkai', label: '行楷' },
    { id: 'hannotate', label: '手札' },
    { id: 'hanzipen', label: '翩翩' },
    { id: 'baoli', label: '报隶' },
    { id: 'weibei', label: '魏碑' },
    { id: 'script', label: '英文花体' }
  ];

  function renderSettingsUI() {
    paperSwatches.innerHTML = PAPERS.map(function (p) {
      var on = store.settings.paper === p.id ? ' is-on' : '';
      return '<button class="swatch' + on + '" data-paper="' + p.id + '" title="' + p.label + '">' +
        '<span class="sw-preview" style="' + p.style + '"></span>' +
        '<span class="sw-label">' + p.label + '</span></button>';
    }).join('');

    fontOptions.innerHTML = FONTS.map(function (f) {
      var on = store.settings.font === f.id ? ' is-on' : '';
      return '<button class="font-opt' + on + '" data-font="' + f.id + '">' + f.label + '</button>';
    }).join('');

    titleFontOptions.innerHTML = TITLE_FONTS.map(function (f) {
      var on = (store.settings.titleFont || '') === f.id ? ' is-on' : '';
      return '<button class="font-opt' + on + '" data-title-font="' + f.id + '">' + f.label + '</button>';
    }).join('');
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

  /* =========================================================
     导出 / 导入
     ========================================================= */

  function download(filename, text, mime) {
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
      alert('导出失败：' + (e && e.message ? e.message : e));
      return false;
    }
  }

  function exportAll() {
    var payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      days: store.days,
      settings: store.settings,
      template: store.template
    };
    if (download('adhd-me-backup-' + todayStr() + '.json', JSON.stringify(payload, null, 2), 'application/json')) {
      showToast('已导出备份');
    }
  }

  function dayToMarkdown(dateStr) {
    var d = getDay(dateStr, false);
    var out = ['# ' + dateStr + ' ' + weekdayOf(dateStr), ''];
    if (!d || !hasContent(d)) { out.push('（空白）'); return out.join('\n'); }

    out.push('## Time');
    if (d.time.length) {
      d.time.slice().sort(function (a, b) { return timeKey(a.start) - timeKey(b.start); }).forEach(function (it) {
        var line = [it.start, it.title, it.periods ? '（' + it.periods + '节）' : ''].filter(Boolean).join(' ');
        out.push('- ' + line + (it.done ? ' ✓' : ''));
      });
    } else { out.push('- （空）'); }

    out.push('', '## Goals');
    if (d.goals.length) {
      d.goals.forEach(function (g) {
        if (g.kind === 'count') {
          out.push('- ' + g.name + ' ' + (g.progress || 0) + '/' + g.target + ((g.progress || 0) >= g.target ? ' ✓' : ''));
        } else {
          out.push('- ' + g.name + (g.done ? ' ✓' : ''));
        }
      });
    } else { out.push('- （空）'); }

    out.push('', '## To-Do');
    if (d.todos.length) {
      d.todos.forEach(function (t) { out.push('- [' + (t.done ? 'x' : ' ') + '] ' + t.text); });
    } else { out.push('- （空）'); }

    out.push('', '## Motivation', d.motivation || '');
    out.push('', '## Happiness', d.happiness || '');
    return out.join('\n');
  }

  function exportDay() {
    if (download(current + '.md', dayToMarkdown(current), 'text/markdown;charset=utf-8')) {
      showToast('已导出当天');
    }
  }

  function importBackup(file) {
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var obj = JSON.parse(String(reader.result));
        if (!obj || !obj.days || typeof obj.days !== 'object') throw new Error('不是有效的备份文件');
        if (!confirm('导入会覆盖当前所有记录和设置，确定吗？')) return;
        store.days = obj.days || {};
        store.settings = Object.assign({}, DEFAULT_SETTINGS, obj.settings || {});
        store.template = obj.template || null;
        if (!save()) return;
        renderAll();
        openSettings();
        showToast('导入成功');
      } catch (e) {
        alert('导入失败：' + (e && e.message ? e.message : e));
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
    showToast(dest === 'happiness' ? '已记到今天的 Happiness' : '已加到今天的 To-Do');
  }

  var toastEl = null;
  function showToast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () { toastEl.classList.remove('show'); }, 1900);
  }

  /* =========================================================
     每日模板
     ========================================================= */

  function templateSummary() {
    var t = store.template;
    if (!t) return '还没有模板';
    return '目标 ' + ((t.goals || []).length) + ' · 待办 ' + ((t.todos || []).length) + ' · 时间 ' + ((t.time || []).length);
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
    var d = getDay(current, false);
    if (!d || !hasContent(d)) {
      alert('今天还没有内容，先记点东西再存模板吧。');
      return;
    }
    store.template = {
      goals: (d.goals || []).map(function (g) {
        return { name: g.name, kind: g.kind, target: g.kind === 'count' ? g.target : undefined };
      }),
      todos: (d.todos || []).map(function (t) { return { text: t.text }; }),
      time: (d.time || []).map(function (t) {
        return { start: t.start, title: t.title, periods: t.periods };
      })
    };
    save();
    updateTemplateUI();
    showToast('已把今天存为模板');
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
      alert('还没有模板。先在某一天把想固定下来的内容「存为模板」。');
      return;
    }
    var added = applyTemplateItems(dateStr);
    renderAll();
    updateTemplateUI();
    showToast(added ? ('已套用模板（新增 ' + added + ' 项）') : '模板里的内容都已在今天了');
  }

  function maybeAutoTemplate(dateStr) {
    if (!store.settings.autoTemplate || !store.template) return;
    if (store.days[dateStr]) return;
    applyTemplateItems(dateStr);
  }

  /* =========================================================
     弹层
     ========================================================= */

  function openModal(id) { $(id).classList.remove('hidden'); }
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
      addTitle.textContent = '添加时间条目';
      addFields.innerHTML =
        '<label class="field"><span>开始</span><input type="text" inputmode="numeric" id="f-start" placeholder="9:50"></label>' +
        '<label class="field"><span>事项</span><input type="text" id="f-title" placeholder="做什么"></label>' +
        '<label class="field"><span>节 / 时</span><input type="text" id="f-periods" placeholder="如 3"></label>';
    } else if (kind === 'todo') {
      addTitle.textContent = '添加待办';
      addFields.innerHTML =
        '<label class="field"><span>内容</span><input type="text" id="f-text" placeholder="要做的事"></label>';
    } else {
      addTitle.textContent = '添加目标';
      addFields.innerHTML =
        '<label class="field"><span>名称</span><input type="text" id="g-name" placeholder="如 单词 5个"></label>' +
        '<label class="field"><span>类型</span><select id="g-kind">' +
        '<option value="check">打卡</option><option value="count">计数</option></select></label>' +
        '<label class="field" id="g-target-wrap" style="display:none"><span>目标值</span>' +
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
      day.time = day.time.filter(function (x) { return x.id !== id; });
      day.goals = day.goals.filter(function (x) { return x.id !== id; });
      day.todos = day.todos.filter(function (x) { return x.id !== id; });
      save();
      renderAll();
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
    if (!to || to === current) { pendingDefer = null; closeAllModals(); return; }

    var src = getDay(current, true);
    var dst = getDay(to, true);
    var moved = false;

    if (kind === 'todo') {
      for (var i = 0; i < src.todos.length; i++) {
        if (src.todos[i].id === id) {
          var t = src.todos[i];
          src.todos.splice(i, 1);
          src.deferredLog.push({ kind: 'todo', text: t.text, to: to });
          dst.todos.unshift({ id: uid(), text: t.text, done: false, deferredFrom: current });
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
    var items = d ? d.todos.filter(function (t) { return !t.done; }) : [];
    if (!items.length) {
      showToast('今天没有未完成的待办');
      return;
    }
    migrateList.innerHTML = items.map(function (t) {
      return '<label class="migrate-item">' +
        '<input type="checkbox" data-mid="' + t.id + '" checked>' +
        '<span>' + esc(t.text || '（无内容）') + '</span></label>';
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
    if (to === current) { alert('迁到同一天没有意义，选一个别的日期吧。'); return; }
    var ids = [];
    migrateList.querySelectorAll('input[data-mid]').forEach(function (b) {
      if (b.checked) ids.push(b.getAttribute('data-mid'));
    });
    if (!ids.length) { showToast('没有选中要迁移的待办'); return; }

    var src = getDay(current, true);
    var dst = getDay(to, true);
    var moved = 0;
    ids.forEach(function (id) {
      var idx = -1;
      for (var i = 0; i < src.todos.length; i++) {
        if (src.todos[i].id === id) { idx = i; break; }
      }
      if (idx < 0) return;
      var t = src.todos[idx];
      src.todos.splice(idx, 1);
      src.deferredLog.push({ kind: 'todo', text: t.text, to: to });
      dst.todos.unshift({ id: uid(), text: t.text, done: false, deferredFrom: current });
      moved++;
    });

    save();
    closeAllModals();
    renderAll();
    showToast('已迁移 ' + moved + ' 项到 ' + fmtMD(to));
  }

  /* =========================================================
     日期切换
     ========================================================= */

  function selectDate(ds) {
    current = ds;
    var d = parse(ds);
    calY = d.getFullYear();
    calM = d.getMonth();
    sidebar.classList.remove('open');
    maybeAutoTemplate(current);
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
      store.template = null;
      save();
      updateTemplateUI();
      showToast('已清空模板');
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

    var fo = el.closest('[data-font]');
    if (fo) { setFont(fo.dataset.font); return; }
  });

  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!(el instanceof Element)) return;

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

    if (el.id === 'opt-grain') {
      store.settings.grain = el.checked;
      save();
      renderTheme();
      return;
    }

    if (el.id === 'opt-texture') {
      var file = el.files && el.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        store.settings.texture = reader.result;
        if (save()) renderTheme();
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
    if (e.key === 'Escape') {
      if (document.querySelector('.modal:not(.hidden)')) {
        closeAllModals();
      } else if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.shell) {
        window.webkit.messageHandlers.shell.postMessage('hide');
      }
      return;
    }
    var t = e.target;
    var typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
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

  function init() {
    load();
    var d = parse(current);
    calY = d.getFullYear();
    calM = d.getMonth();
    maybeAutoTemplate(current);
    renderAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
