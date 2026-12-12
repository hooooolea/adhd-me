const fs = require('fs');
const path = require('path').join(__dirname, '..');
const { JSDOM } = require('jsdom');

const html = fs.readFileSync(path + '/index.html', 'utf8').replace(/<script src="app\.js[^"]*"><\/script>/, '');
const js = fs.readFileSync(path + '/app.js', 'utf8');

const dom = new JSDOM(html, { url: 'http://localhost/', runScripts: 'outside-only', pretendToBeVisual: true });
const { window } = dom;
window.alert = (m) => { throw new Error('ALERT: ' + m); };
window.eval(js);
window.document.dispatchEvent(new window.Event('DOMContentLoaded', { bubbles: true }));

const $ = (s) => window.document.querySelector(s);
const $$ = (s) => Array.from(window.document.querySelectorAll(s));
const click = (el) => el.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
let pass = 0, fail = 0;
function ok(cond, name) { if (cond) { pass++; console.log('  ✓ ' + name); } else { fail++; console.log('  ✗ ' + name); } }

console.log('1. 初始渲染');
ok(!!$('#hdr-date').textContent, '页眉日期已渲染: ' + $('#hdr-date').textContent);
ok($('#paper').getAttribute('data-paper') === 'grid', '默认方格纸');
ok($('#paper').getAttribute('data-font') === 'hand', '默认手写体');

console.log('2. 添加待办 + 勾选');
click($('[data-add="todo"]'));
ok(!$('#modal-add').classList.contains('hidden'), '打开添加弹层');
$('#f-text').value = 'Web前端作业';
click($('#add-ok'));
ok($('#body-todo input.td-text') && $('#body-todo input.td-text').value === 'Web前端作业', '待办已出现');
const chk = $('#body-todo .chk');
click(chk);
ok($('#body-todo .todo-item').classList.contains('done'), '勾选后置为 done');

console.log('3. 添加计数目标 +1');
click($('[data-add="goal"]'));
$('#g-name').value = '单词 5个';
const kindSel = $('#g-kind');
kindSel.value = 'count';
kindSel.dispatchEvent(new window.Event('change', { bubbles: true }));
$('#g-target').value = '5';
click($('#add-ok'));
ok($('#body-goals input.g-name') && $('#body-goals input.g-name').value === '单词 5个', '目标已出现');
ok($('#body-goals').textContent.includes('0/5'), '初始进度 0/5');
click($('#body-goals .plus'));
ok($('#body-goals').textContent.includes('1/5'), '+1 后 1/5');
for (let i = 0; i < 10; i++) click($('#body-goals .plus'));
ok($('#body-goals').textContent.includes('5/5'), '封顶 5/5');

console.log('4. 添加时间条目');
click($('[data-add="time"]'));
$('#f-start').value = '09:50';
$('#f-title').value = '马原';
$('#f-periods').value = '3';
click($('#add-ok'));
ok($('#body-time input.t-title') && $('#body-time input.t-title').value === '马原', '时间条目已出现');

console.log('5. 顺延到今天之后');
const before = $('#hdr-date').textContent;
click($('#body-todo .todo-item [data-act="defer"]'));
ok(!$('#modal-defer').classList.contains('hidden'), '打开顺延弹层');
const deferDate = $('#defer-date');
const [y, m, d] = before.split('-').map(Number);
const nd = new Date(y, m - 1, d + 1);
const nds = nd.getFullYear() + '-' + String(nd.getMonth() + 1).padStart(2, '0') + '-' + String(nd.getDate()).padStart(2, '0');
deferDate.value = nds;
click($('#defer-ok'));
ok($('#body-todo .defer-log') && $('#body-todo .defer-log').textContent.includes('→'), '原处留下顺延痕迹: ' + ($('#body-todo .defer-log')||{}).textContent);
click($('#day-next'));
ok($('#hdr-date').textContent === nds, '切到明天');
ok($('#body-todo input.td-text') && $('#body-todo input.td-text').value === 'Web前端作业', '明天出现该待办');
ok($('#body-todo .from-badge'), '带“顺延自”标记');

console.log('6. 切换纸张与字体');
click($('#btn-appearance'));
ok(!$('#modal-settings').classList.contains('hidden'), '打开设置');
click($('[data-paper="kraft"]'));
ok($('#paper').getAttribute('data-paper') === 'kraft', '纸张切到牛皮');
click($('[data-font="serif"]'));
ok($('#paper').getAttribute('data-font') === 'serif', '字体切到宋体');
ok($('#paper-swatches .is-on'), '设置面板高亮当前纸张');

console.log('7. 本地保存');
const raw = window.localStorage.getItem('adhdme.v1');
ok(!!raw, 'localStorage 有数据');
const parsed = JSON.parse(raw);
ok(Object.keys(parsed.days).length >= 2, '至少两天有记录');
ok(parsed.settings.paper === 'kraft', '设置已持久化');


console.log('8. 快速记一笔');
click($('#quick-fab'));
ok(!$('#modal-quick').classList.contains('hidden'), '打开快速记一笔');
$('#quick-text').value = '随手记一条待办';
click($('#quick-todo'));
ok($$('#body-todo input.td-text').some(function(i){return i.value==='随手记一条待办';}), '待办已加入');
click($('#quick-fab'));
$('#quick-text').value = '今天天气不错';
click($('#quick-happiness'));
ok(($('#happiness').value||'').includes('今天天气不错'), 'Happiness 已追加');

console.log('9. 每日模板');
click($('#btn-appearance'));
click($('#tpl-save'));
const st = JSON.parse(window.localStorage.getItem('adhdme.v1'));
ok(!!st.template, '已保存模板');
ok(st.template.todos.some(function(t){return t.text==='Web前端作业';}), '模板含今天的待办');
click($('[data-close]'));
click($('#day-next'));
click($('#btn-appearance'));
click($('#tpl-apply'));
ok($$('#body-todo input.td-text').some(function(i){return i.value==='Web前端作业';}), '空白日套用了模板待办');

console.log('10. 迁移');
click($('[data-migrate]'));
ok(!$('#modal-migrate').classList.contains('hidden'), '打开迁移弹层');
ok($$('#migrate-list input[data-mid]').length >= 1, '列出未完成待办');
const migCur = $('#hdr-date').textContent;
const migParts = migCur.split('-').map(Number);
const migNext = new Date(migParts[0], migParts[1]-1, migParts[2]+1);
const targetDate = migNext.getFullYear()+'-'+String(migNext.getMonth()+1).padStart(2,'0')+'-'+String(migNext.getDate()).padStart(2,'0');
$('#migrate-date').value = targetDate;
click($('#migrate-ok'));
ok($('#body-todo .defer-log') && $('#body-todo .defer-log').textContent.includes('→'), '原处留下迁移痕迹');
click($('#day-next'));
ok($$('#body-todo input.td-text').some(function(i){return i.value==='Web前端作业';}), '目标日出现迁移的待办');
ok(!!$('#body-todo .from-badge'), '带“迁移自”标记');

console.log('11. 导出');
let blobs = [];
window.URL.createObjectURL = function(b){ blobs.push(b); return 'blob:test'; };
window.URL.revokeObjectURL = function(){};
window.HTMLAnchorElement.prototype.click = function(){};
click($('#data-export'));
click($('#day-export'));
ok(blobs.length === 2, '导出了两个文件');
ok(!!window.document.querySelector('.toast'), '有导出提示');




console.log('12. 语言切换');
click($('#btn-appearance'));
ok(!!$('#modal-settings [data-lang="en"]'), '有语言按钮');
click($('#modal-settings [data-lang="en"]'));
ok($('#btn-today').textContent === 'Back to today', '切到英文');
ok($('#tpl-save').textContent === 'Save this day', '英文设置文案');
click($('#modal-settings [data-lang="zh"]'));
ok($('#btn-today').textContent === '回到今天', '切回中文');
ok(window.document.title === 'adhd-me · 每日计划', '标题切回中文');


console.log('13. 搜索');
window.document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape' }));
const si = $('#search-input');
si.value = 'Web';
si.dispatchEvent(new window.Event('input', { bubbles: true }));
ok($$('#recent-list .search-hit').length >= 1, '搜索到结果');
ok($('#recent-list').textContent.includes('Web'), '结果含关键词');
si.value = '';
si.dispatchEvent(new window.Event('input', { bubbles: true }));

console.log('14. 帮助');
click($('#btn-help'));
ok(!$('#modal-help').classList.contains('hidden'), '打开帮助');
click($('#modal-help [data-close]'));

console.log('15. 模板与每日固定');
click($('#btn-appearance'));
$('#tpl-name').value = '模板A';
click($('#tpl-save'));
ok($('#tpl-select').textContent.includes('模板A'), '模板A已保存');
$('#tpl-name').value = '模板B';
click($('#tpl-save'));
ok($('#tpl-select').textContent.includes('模板B'), '模板B已保存');
$('#recurring-todos').value = '拉伸';
$('#recurring-todos').dispatchEvent(new window.Event('change', { bubbles: true }));
click($('#modal-settings [data-close]'));
click($('#day-next'));
ok($$('#body-todo input.td-text').some(function (i) { return i.value === '拉伸'; }), '每日固定待办已加入');

console.log('16. 撤销删除');
window.confirm = function () { return true; };
const delBtn = $('#body-todo .todo-item .del');
if (delBtn) {
  const before = $$('#body-todo input.td-text').length;
  click(delBtn);
  ok($$('#body-todo input.td-text').length < before, '删除生效');
  const undo = $('.toast-action');
  if (undo) {
    click(undo);
    ok($$('#body-todo input.td-text').some(function (i) { return i.value === '拉伸'; }), '撤销恢复');
  } else {
    ok(false, '撤销按钮不存在');
  }
} else {
  ok(false, '找不到待办');
}



console.log('16b. 撤销不覆盖其他编辑');
click($('[data-add="todo"]'));
$('#f-text').value = 'UndoA';
click($('#add-ok'));
click($('[data-add="todo"]'));
$('#f-text').value = 'UndoB';
click($('#add-ok'));
const undoInputs = $$('#body-todo input.td-text');
const bIn = undoInputs.filter(function (i) { return i.value === 'UndoB'; })[0];
bIn.value = 'UndoB-edited';
bIn.dispatchEvent(new window.Event('input', { bubbles: true }));
const aIn = $$('#body-todo input.td-text').filter(function (i) { return i.value === 'UndoA'; })[0];
click(aIn.closest('.todo-item').querySelector('.del'));
click($('.toast-action'));
ok($$('#body-todo input.td-text').some(function (i) { return i.value === 'UndoA'; }), '撤销恢复 A');
ok($$('#body-todo input.td-text').some(function (i) { return i.value === 'UndoB-edited'; }), 'B 的编辑保留');

console.log('17. 导入数据安全');
function freshDom(seed) {
  const d = new JSDOM(html, { url: 'http://localhost/', runScripts: 'outside-only', pretendToBeVisual: true });
  d.window.alert = function () {};
  d.window.confirm = function () { return true; };
  'dummy';
  d.window.localStorage.setItem('adhdme.v1', JSON.stringify(seed));
  d.window.eval(js);
  d.window.document.dispatchEvent(new d.window.Event('DOMContentLoaded', { bubbles: true }));
  return d;
}
const dnow = new Date();
const freshToday = dnow.getFullYear() + '-' + String(dnow.getMonth() + 1).padStart(2, '0') + '-' + String(dnow.getDate()).padStart(2, '0');
const evilSeed = {
  days: { [freshToday]: {
    time: [], goals: [],
    todos: [{ id: '"><b id="pwn">X</b><span data-id="', text: 'safe', done: false }],
    motivation: '<img src=x onerror=alert(1)>', happiness: '', deferredLog: []
  } },
  settings: { lang: 'zh', paper: 'grid', font: 'hand', titleFont: '', texture: 'http://evil.example/x.png' }
};
const evilDom = freshDom(evilSeed);
ok(!evilDom.window.document.getElementById('pwn'), '恶意 id 未被注入');
const evTodo = evilDom.window.document.querySelector('.td-text');
ok(!!evTodo && evTodo.value === 'safe', '合法内容保留');
ok(!String(evilDom.window.document.getElementById('paper-texture').style.backgroundImage).includes('evil.example'), '远程纹理被丢弃');

let brokenThrew = false;
let brokenDom = null;
try {
  brokenDom = freshDom({ days: { [freshToday]: { time: 'not-an-array', goals: null, todos: {} } }, settings: {} });
} catch (e) { brokenThrew = true; }
ok(!brokenThrew, '坏数据不抛异常');
ok(!!brokenDom && !!brokenDom.window.document.querySelector('#body-time'), '坏数据仍能渲染');


console.log('18. 递归待办与纸纹限制');
function qAll(dom, sel) { return Array.prototype.slice.call(dom.window.document.querySelectorAll(sel)); }
const recDom = freshDom({ days: {}, settings: { lang: 'zh', recurringTodos: '拉伸' } });
const recInput = recDom.window.document.querySelector('.td-text');
ok(!!recInput && recInput.value === '拉伸', '递归待办自动加入');
if (recInput) {
  const recDel = recInput.closest('.todo-item').querySelector('.del');
  recDel.dispatchEvent(new recDom.window.MouseEvent('click', { bubbles: true }));
}
ok(!qAll(recDom, '.td-text').some(function (i) { return i.value === '拉伸'; }), '删除后当前页不再出现');
const recSaved = JSON.parse(recDom.window.localStorage.getItem('adhdme.v1') || '{}');
ok(!!(recSaved.days && recSaved.days[freshToday] && recSaved.days[freshToday].skippedRecurring &&
  recSaved.days[freshToday].skippedRecurring.indexOf('拉伸') >= 0), '记录当天跳过');
const recReload = freshDom(recSaved);
ok(!qAll(recReload, '.td-text').some(function (i) { return i.value === '拉伸'; }), '重载后不会自动回来');

const texDom = freshDom({ days: {}, settings: { lang: 'zh' } });
const texAlerts = [];
texDom.window.alert = function (m) { texAlerts.push(String(m)); };
const texInput = texDom.window.document.getElementById('opt-texture');
const bigFile = new texDom.window.File([new texDom.window.Uint8Array(10)], 'big.png', { type: 'image/png' });
Object.defineProperty(bigFile, 'size', { value: 2 * 1024 * 1024 });
Object.defineProperty(texInput, 'files', { value: [bigFile], configurable: true });
texInput.dispatchEvent(new texDom.window.Event('change', { bubbles: true }));
ok(texAlerts.some(function (m) { return m.indexOf('1.5') >= 0; }), '超限纹理有提示');
ok(!String(texDom.window.document.getElementById('paper-texture').style.backgroundImage).includes('data:image'), '超限纹理未应用');


console.log('19. 回车确定');
click($('[data-add="todo"]'));
ok(!$('#modal-add').classList.contains('hidden'), '添加弹层已打开');
const enterInput = $('#f-text');
enterInput.value = 'Enter task';
enterInput.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
ok($('#modal-add').classList.contains('hidden'), '回车关闭添加弹层');
ok($$('#body-todo input.td-text').some(function (i) { return i.value === 'Enter task'; }), '回车添加条目');

click($('[data-add="todo"]'));
const imeInput = $('#f-text');
imeInput.value = 'IME task';
const imeEvent = new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true });
Object.defineProperty(imeEvent, 'isComposing', { value: true });
imeInput.dispatchEvent(imeEvent);
ok(!$('#modal-add').classList.contains('hidden'), '输入法选词时不提交');
click($('#modal-add [data-close]'));

console.log('\n结果: ' + pass + ' 通过, ' + fail + ' 失败');
process.exit(fail ? 1 : 0);
