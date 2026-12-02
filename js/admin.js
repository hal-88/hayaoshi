// 先生用画面：ランキング・プレイヤー・対戦の部屋を消す／ごほうび（称号・限定スキン）をわたす
(function () {
  const $ = (id) => document.getElementById(id);
  let db = null;
  let pane = 'ranking';
  let subject = 'kokugo';
  let players = {};
  let locks = {}; // あいことばが 決まっている名前

  function status(msg, isError) {
    const el = $('admin-status');
    el.textContent = msg || '';
    el.hidden = !msg;
    el.classList.toggle('error', !!isError);
  }

  function fmtDate(ms) {
    if (!ms) return '';
    const d = new Date(ms);
    const p = (n) => String(n).padStart(2, '0');
    return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function subjectLabel(key) {
    const s = Questions.getSubject(key);
    return s ? s.adminLabel || s.label : key;
  }

  // ---------- 先生のログイン ----------
  // 記録を消す・全員の名前を見る は、データベースのルールで「先生のアカウントだけ」にしてある。
  // この画面のログインは、その先生のアカウントでログインするためのもの。
  async function connect() {
    if (!Store.hasConfig()) throw new Error('Firebase の設定が まだです（js/firebase-config.js）');
    await Store.init({ anonymous: false }); // 先生用画面では、自動の匿名ログインをしない
    db = Store.db();
  }

  async function unlock() {
    const pw = $('pass-input').value;
    if (!pw) { showPassError('パスワードを 入れてください'); return; }
    $('btn-unlock').disabled = true;
    $('pass-error').hidden = true;
    status('ログインしています…');
    try {
      await connect();
      await Store.signInTeacher(pw);
    } catch (e) {
      $('btn-unlock').disabled = false;
      status('');
      const code = (e && e.code) || '';
      if (code === 'auth/operation-not-allowed') showPassError('Firebase で「メール/パスワード」のログインが まだ オンになっていません');
      else if (code === 'auth/too-many-requests') showPassError('何度も まちがえたので、しばらく ログインできません。時間をおいて ためしてください');
      else if (code.indexOf('auth/') === 0) showPassError('パスワードが ちがうか、先生のアカウントが まだ ありません');
      else showPassError('つながりませんでした：' + (e.message || e));
      return;
    }
    $('pass-input').value = '';
    openPanel();
  }

  function showPassError(msg) {
    $('pass-error').textContent = msg;
    $('pass-error').hidden = false;
  }

  function openPanel() {
    $('btn-unlock').disabled = false;
    status('');
    $('lock').hidden = true;
    $('panel').hidden = false;
    buildSubjects();
    buildGiftSubjects();
    showPane('ranking');
  }

  async function logout() {
    try { await Store.signOutTeacher(); } catch (e) { /* 何もしない */ }
    $('panel').hidden = true;
    $('lock').hidden = false;
    status('ログアウトしました');
  }

  // ---------- タブ ----------
  function showPane(name) {
    pane = name;
    document.querySelectorAll('.admin-tab').forEach((b) => b.classList.toggle('active', b.dataset.pane === name));
    ['ranking', 'players', 'rooms', 'gohoubi'].forEach((n) => { $('pane-' + n).hidden = n !== name; });
    reload();
  }

  function reload() {
    if (pane === 'ranking') loadRanking();
    else if (pane === 'players') loadPlayers();
    else if (pane === 'gohoubi') loadGift();
    else loadRooms();
  }

  function rowHtml() {
    return '<span class="admin-no"></span><span class="avatar-badge admin-avatar"></span>' +
      '<span class="admin-main"><b class="admin-name"></b><small class="admin-meta"></small></span>' +
      '<span class="admin-value"></span><button class="btn btn-small btn-danger admin-del">消す</button>';
  }

  function makeRow(o) {
    const row = document.createElement('div');
    row.className = 'admin-row';
    row.innerHTML = rowHtml();
    row.querySelector('.admin-no').textContent = o.no || '';
    if (!o.no) row.querySelector('.admin-no').remove();
    if (o.avatar) row.querySelector('.admin-avatar').innerHTML = Avatar.render(o.avatar);
    else row.querySelector('.admin-avatar').remove();
    row.querySelector('.admin-name').textContent = o.name;
    row.querySelector('.admin-meta').textContent = o.meta || '';
    row.querySelector('.admin-value').textContent = o.value || '';
    row.querySelector('.admin-del').addEventListener('click', o.onDelete);
    if (o.extra) {
      const b = document.createElement('button');
      b.className = 'btn btn-small admin-extra';
      b.textContent = o.extra.label;
      b.addEventListener('click', o.extra.onClick);
      row.querySelector('.admin-del').before(b);
    }
    return row;
  }

  function empty(el, msg) {
    el.innerHTML = '';
    const p = document.createElement('p');
    p.className = 'admin-empty';
    p.textContent = msg;
    el.appendChild(p);
  }

  async function run(fn, doneMsg) {
    status('消しています…');
    try {
      await fn();
      status(doneMsg);
    } catch (e) {
      status('消せませんでした：' + (e.message || e), true);
    }
    reload();
  }

  // ---------- ランキング ----------
  function buildSubjects() {
    const wrap = $('rank-subjects');
    wrap.innerHTML = '';
    Questions.SUBJECTS.filter((s) => !s.battleOnly).concat(Questions.EXTRA).forEach((s) => { // 歴史イベントのランキングも消せるように
      const b = document.createElement('button');
      b.className = 'rank-tab';
      b.dataset.key = s.key;
      b.style.setProperty('--c', s.color);
      b.textContent = s.adminLabel || s.label;
      b.addEventListener('click', () => { subject = s.key; loadRanking(); });
      wrap.appendChild(b);
    });
  }

  async function loadRanking() {
    $('rank-subjects').querySelectorAll('.rank-tab').forEach((b) => b.classList.toggle('active', b.dataset.key === subject));
    const rows = $('rank-rows');
    empty(rows, '読みこみ中…');
    let list;
    try {
      const v = (await db.ref('rankings/' + subject).get()).val() || {};
      list = Object.keys(v).map((k) => Object.assign({ key: k }, v[k]))
        .sort((a, b) => (b.best || 0) - (a.best || 0) || (a.updatedAt || 0) - (b.updatedAt || 0));
    } catch (e) {
      empty(rows, '読みこめませんでした');
      return;
    }
    const label = subjectLabel(subject);
    $('rank-count').textContent = label + '：' + list.length + '人の 記録（画面に出るのは 上位10人）';
    $('btn-rank-clear').disabled = !list.length;
    if (!list.length) { empty(rows, 'まだ 記録が ありません'); return; }
    rows.innerHTML = '';
    let rank = 0;
    let prev = null;
    list.forEach((r, i) => {
      if (r.best !== prev) rank = i + 1;
      prev = r.best;
      rows.appendChild(makeRow({
        no: rank + '位',
        avatar: r.avatar || Avatar.DEFAULT,
        name: r.name || r.key,
        meta: fmtDate(r.updatedAt),
        value: (r.best || 0) + '点',
        onDelete: () => {
          if (!confirm('「' + (r.name || r.key) + '」さんの ' + label + ' の記録（' + r.best + '点）を 消しますか？')) return;
          run(() => db.ref('rankings/' + subject + '/' + r.key).remove(), (r.name || r.key) + 'さんの 記録を 消しました');
        },
      }));
    });
  }

  function clearRanking() {
    const label = subjectLabel(subject);
    if (!confirm(label + ' のランキングを ぜんぶ 消しますか？')) return;
    if (!confirm('本当に 消しますか？ もとに もどせません。')) return;
    const s = subject;
    // ルールで1人ずつしか消せないので、全員分をまとめて消す
    run(async () => {
      const v = (await db.ref('rankings/' + s).get()).val() || {};
      const up = {};
      Object.keys(v).forEach((k) => { up['rankings/' + s + '/' + k] = null; });
      if (Object.keys(up).length) await db.ref().update(up);
    }, label + ' のランキングを ぜんぶ 消しました');
  }

  // ---------- プレイヤー ----------
  async function loadPlayers() {
    const rows = $('player-rows');
    empty(rows, '読みこみ中…');
    try {
      [players, locks] = await Promise.all([
        db.ref('players').get().then((s) => s.val() || {}),
        db.ref('locks').get().then((s) => s.val() || {}),
      ]);
    } catch (e) {
      empty(rows, '読みこめませんでした');
      return;
    }
    renderPlayers();
  }

  function renderPlayers() {
    const rows = $('player-rows');
    const q = $('player-search').value.normalize('NFKC').trim();
    const all = Object.keys(players).map((k) => Object.assign({ key: k }, players[k]))
      .sort((a, b) => String(a.name || a.key).localeCompare(String(b.name || b.key), 'ja'));
    const list = q ? all.filter((p) => String(p.name || p.key).normalize('NFKC').includes(q)) : all;
    $('player-count').textContent = all.length + '人' + (q ? '（' + list.length + '人が 見つかりました）' : '');
    if (!list.length) { empty(rows, q ? '見つかりません' : 'まだ だれも 登録していません'); return; }
    rows.innerHTML = '';
    list.forEach((p) => {
      const avatar = Object.assign({}, p.avatar || Avatar.DEFAULT, { equipped: p.equipped || {} });
      rows.appendChild(makeRow({
        avatar,
        name: p.name || p.key,
        meta: '最後に 遊んだ日 ' + fmtDate(p.updatedAt) + '・' + (locks[p.key] ? 'あいことば あり' : 'あいことば まだ'),
        extra: locks[p.key] ? {
          label: 'あいことばを 消す',
          onClick: () => {
            if (!confirm('「' + (p.name || p.key) + '」の あいことばを 消しますか？\n記録は そのまま残ります。つぎに 名前を入れたときに、新しい あいことばを 決めなおせます。')) return;
            const up = { ['secrets/' + p.key]: null, ['locks/' + p.key]: null, ['devices/' + p.key]: null };
            run(() => db.ref().update(up), '「' + (p.name || p.key) + '」の あいことばを 消しました');
          },
        } : null,
        value: 'ためた点 ' + (Number(p.totalPoints) || 0).toLocaleString() + '点',
        onDelete: () => {
          if (!confirm('「' + (p.name || p.key) + '」を 消しますか？\nためた点・アクセサリー・ランキングの記録も 消えます。')) return;
          const up = { ['players/' + p.key]: null, ['secrets/' + p.key]: null, ['locks/' + p.key]: null, ['devices/' + p.key]: null };
          Store.SUBJECT_KEYS.forEach((s) => { up['rankings/' + s + '/' + p.key] = null; });
          run(() => db.ref().update(up), '「' + (p.name || p.key) + '」を 消しました');
        },
      }));
    });
  }

  // ---------- 部屋 ----------
  const STATUS = { waiting: '待っている', playing: '対戦中', finished: '終わった' };

  async function loadRooms() {
    const rows = $('room-rows');
    empty(rows, '読みこみ中…');
    let rooms;
    try {
      rooms = (await db.ref('rooms').get()).val() || {};
    } catch (e) {
      empty(rows, '読みこめませんでした');
      return;
    }
    const codes = Object.keys(rooms).sort();
    $('room-count').textContent = codes.length + 'こ の部屋';
    $('btn-rooms-clear').disabled = !codes.length;
    $('btn-rooms-clear').dataset.codes = codes.join(',');
    if (!codes.length) { empty(rows, 'いまは 部屋が ありません'); return; }
    rows.innerHTML = '';
    codes.forEach((c) => {
      const r = rooms[c] || {};
      const ps = Object.values(r.players || {});
      const online = ps.filter((p) => p && p.online).length;
      rows.appendChild(makeRow({
        name: '部屋 ' + c,
        meta: (STATUS[r.status] || '') + '・作った時刻 ' + fmtDate(r.createdAt) + '・' + ps.map((p) => p.name).join('、'),
        value: online + '人 いる',
        onDelete: () => {
          if (!confirm('部屋 ' + c + ' を 消しますか？')) return;
          run(() => db.ref('rooms/' + c).remove(), '部屋 ' + c + ' を 消しました');
        },
      }));
    });
  }

  function clearRooms() {
    const codes = ($('btn-rooms-clear').dataset.codes || '').split(',').filter(Boolean);
    if (!codes.length) return;
    if (!confirm('部屋を ぜんぶ（' + codes.length + 'こ）消しますか？\n遊んでいる とちゅうの部屋も 消えます。')) return;
    const up = {};
    codes.forEach((c) => { up['rooms/' + c] = null; });
    run(() => db.ref().update(up), '部屋を ぜんぶ 消しました');
  }

  // ---------- ごほうび（称号・限定スキンを わたす）----------
  // 称号は いくつも 持てる。持っている称号は titleBox/{名前キー}/{称号}=true、
  // いま名前の前に つけている 1つは titles/{名前キー}（子どもが 自分で えらびなおせる）。
  // 限定スキンは players/{名前キー}/skins/{g_で始まるid} に入る。
  // わたすのは データベースのルールで「先生のアカウントだけ」。
  let giftSubject = 'kokugo';
  let giftList = []; // いま画面に出ている人（上から順）
  let giftTitles = {}; // いま つけている称号 { 名前キー: 称号 }
  let giftBox = {};    // 持っている称号 { 名前キー: { 称号: true } }
  const BAD_TITLE = /[.$#\[\]\/]/; // データベースの 名前に 使えない記号

  // その人が 持っている 称号（文字のならび）
  function giftTitlesOf(key) {
    return Object.keys(giftBox[key] || {});
  }

  function buildGiftSubjects() {
    const wrap = $('gift-subjects');
    wrap.innerHTML = '';
    Questions.EXTRA.concat(Questions.SUBJECTS.filter((s) => !s.battleOnly)).forEach((s) => {
      const b = document.createElement('button');
      b.className = 'rank-tab';
      b.dataset.key = s.key;
      b.style.setProperty('--c', s.color);
      b.textContent = s.adminLabel || s.label;
      b.addEventListener('click', () => { giftSubject = s.key; loadGift(); });
      wrap.appendChild(b);
    });
    const sel = $('gift-skin');
    sel.innerHTML = '';
    sel.add(new Option('わたさない', '')); // まちがえて わたさないよう、最初は「わたさない」
    Skins.inSet('gentei').forEach((x) => sel.add(new Option(x.name, x.id)));
    showGiftSkin();
  }

  function showGiftSkin() {
    const id = $('gift-skin').value;
    $('gift-skin-preview').innerHTML = id ? Skins.render(id) : '';
    $('gift-skin-preview').hidden = !id;
  }

  // その人が 持っている 限定スキン（g_ で始まるもの）
  function giftSkinsOf(key) {
    const own = (players[key] && players[key].skins) || {};
    return Object.keys(own).filter((id) => id.indexOf('g_') === 0);
  }

  async function loadGift() {
    $('gift-subjects').querySelectorAll('.rank-tab').forEach((b) => b.classList.toggle('active', b.dataset.key === giftSubject));
    const rows = $('gift-rows');
    empty(rows, '読みこみ中…');
    giftList = [];
    let ranking, titles, box;
    try {
      [ranking, titles, box, players] = await Promise.all([
        db.ref('rankings/' + giftSubject).get().then((s) => s.val() || {}),
        db.ref('titles').get().then((s) => s.val() || {}).catch(() => null), // ルールが まだのとき
        db.ref('titleBox').get().then((s) => s.val() || {}).catch(() => null), // ルールが まだのとき
        db.ref('players').get().then((s) => s.val() || {}),
      ]);
    } catch (e) {
      empty(rows, '読みこめませんでした');
      return;
    }
    $('btn-gift').disabled = !titles || !box;
    if (!titles || !box) {
      empty(rows, '称号の場所が まだ ありません。Firebase のルールを 新しいもの（database.rules.json）に はりかえてから、読みなおしてください。');
      $('gift-count').textContent = '';
      return;
    }
    // 前のしくみ（1人1つ）で わたした称号を、「持っている称号」にも 入れておく
    const fix = {};
    Object.keys(titles).forEach((k) => {
      const t = titles[k];
      if (typeof t !== 'string' || BAD_TITLE.test(t) || (box[k] && box[k][t])) return;
      fix['titleBox/' + k + '/' + t] = true;
      box[k] = Object.assign({}, box[k], { [t]: true });
    });
    if (Object.keys(fix).length) {
      try { await db.ref().update(fix); } catch (e) { /* 次に開いたとき もう一度 ためす */ }
    }
    giftTitles = titles;
    giftBox = box;
    const list = Object.keys(ranking).map((k) => Object.assign({ key: k }, ranking[k]))
      .filter((x) => typeof x.best === 'number')
      .sort((a, b) => b.best - a.best || (a.updatedAt || 0) - (b.updatedAt || 0));
    const label = subjectLabel(giftSubject);
    const word = (Questions.getSubject(giftSubject) || {}).label || '';
    $('gift-count').textContent = label + '：' + list.length + '人の 記録（上位10人を 出しています）';
    if (!list.length) { empty(rows, 'まだ 記録が ありません'); return; }
    rows.innerHTML = '';
    let rank = 0;
    let prev = null;
    list.forEach((r, i) => {
      if (r.best !== prev) rank = i + 1;
      prev = r.best;
      if (rank > 10) return;
      r.rank = rank;
      const cur = titles[r.key] || '';
      const mine = giftTitlesOf(r.key);
      const own = giftSkinsOf(r.key);
      const row = document.createElement('div');
      row.className = 'admin-row gift-row';
      row.innerHTML = '<input type="checkbox" class="gift-check" aria-label="わたす">' +
        '<span class="admin-no"></span><span class="avatar-badge admin-avatar"></span>' +
        '<span class="admin-main"><b class="admin-name"></b><small class="admin-meta"></small></span>' +
        '<span class="admin-value"></span>' +
        '<input type="text" class="gift-title" maxlength="12" placeholder="称号（なし）" aria-label="称号">' +
        '<button class="btn btn-small btn-ghost gift-undo">とりけす</button>';
      row.querySelector('.gift-check').checked = rank <= 5; // 上位5人（同じ点の人も）に 最初からチェック
      row.querySelector('.admin-no').textContent = rank + '位';
      row.querySelector('.admin-avatar').innerHTML = Avatar.render(r.avatar || Avatar.DEFAULT);
      row.querySelector('.admin-name').textContent = r.name || r.key;
      const has = [];
      mine.forEach((t) => has.push('称号「' + t + '」' + (t === cur ? '（つけている）' : '')));
      own.forEach((id) => has.push('スキン「' + ((Skins.get(id) || {}).name || id) + '」'));
      row.querySelector('.admin-meta').textContent = has.length ? 'わたしずみ：' + has.join('・') : 'まだ 何も わたしていません';
      row.querySelector('.admin-value').textContent = r.best + '点';
      row.querySelector('.gift-title').value = word ? word + (rank === 1 ? '王' : 'はかせ') : '';
      const undo = row.querySelector('.gift-undo');
      undo.disabled = !has.length;
      undo.addEventListener('click', () => undoGift(r));
      r.row = row;
      giftList.push(r);
      rows.appendChild(row);
    });
  }

  async function giveGift() {
    const skinId = $('gift-skin').value;
    const skinName = skinId ? (Skins.get(skinId) || {}).name || skinId : '';
    const up = {};
    const names = [];
    let noPlayer = 0;
    let bad = '';
    giftList.forEach((r) => {
      if (!r.row.querySelector('.gift-check').checked) return;
      const title = r.row.querySelector('.gift-title').value.trim().slice(0, 12);
      if (BAD_TITLE.test(title)) { bad = title; return; }
      if (title) {
        up['titleBox/' + r.key + '/' + title] = true;
        // まだ 何も つけていない人は、この称号を つけておく（つけている人は そのまま。自分で えらびなおせる）
        if (!giftTitles[r.key]) up['titles/' + r.key] = title;
      }
      if (skinId) {
        if (players[r.key]) up['players/' + r.key + '/skins/' + skinId] = true;
        else noPlayer++;
      }
      names.push(r.rank + '位 ' + (r.name || r.key) + (title ? '（' + title + '）' : ''));
    });
    if (bad) { status('称号「' + bad + '」には 使えない記号（ . $ # [ ] / ）が 入っています', true); return; }
    if (!names.length || !Object.keys(up).length) { status('わたす人に チェックを 入れてください', true); return; }
    if (!confirm(names.length + '人に わたしますか？\n\n' + names.join('\n') + '\n\n限定スキン：' + (skinName || 'わたさない'))) return;
    status('わたしています…');
    try {
      await db.ref().update(up);
      status(names.length + '人に わたしました' + (noPlayer ? '（' + noPlayer + '人は 名前の記録が なく、スキンは わたせませんでした）' : ''));
    } catch (e) {
      status('わたせませんでした。Firebase のルールが 新しいか たしかめてください：' + (e.message || e), true);
    }
    loadGift();
  }

  // まちがえて わたしたとき用：その行の らんに 書いてある称号と、上で えらんでいる限定スキンを もどす
  async function undoGift(r) {
    const title = r.row.querySelector('.gift-title').value.trim();
    const skinId = $('gift-skin').value;
    const mine = giftTitlesOf(r.key);
    const up = {};
    const what = [];
    if (title && !BAD_TITLE.test(title) && mine.indexOf(title) >= 0) {
      up['titleBox/' + r.key + '/' + title] = null;
      // つけていた称号を とりけすときは、のこりの称号（なければ なし）に つけかえる
      if (giftTitles[r.key] === title) up['titles/' + r.key] = mine.filter((t) => t !== title)[0] || null;
      what.push('称号「' + title + '」');
    }
    if (skinId && giftSkinsOf(r.key).indexOf(skinId) >= 0) {
      up['players/' + r.key + '/skins/' + skinId] = null;
      what.push('スキン「' + ((Skins.get(skinId) || {}).name || skinId) + '」');
    }
    if (!what.length) {
      status('とりけすものが ありません。称号の らんに とりけしたい称号を 書くか、上の「限定スキン」で とりけしたいスキンを えらんでください', true);
      return;
    }
    if (!confirm('「' + (r.name || r.key) + '」さんの ' + what.join(' と ') + ' を とりけしますか？')) return;
    status('とりけしています…');
    try {
      await db.ref().update(up);
      status((r.name || r.key) + 'さんの ごほうびを とりけしました');
    } catch (e) {
      status('とりけせませんでした：' + (e.message || e), true);
    }
    loadGift();
  }

  // ---------- はじめ ----------
  async function init() {
    $('teacher-email').textContent = window.TEACHER_EMAIL || '（js/firebase-config.js に TEACHER_EMAIL がありません）';
    $('btn-unlock').addEventListener('click', unlock);
    $('pass-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); unlock(); }
    });
    $('btn-logout').addEventListener('click', logout);
    document.querySelectorAll('.admin-tab').forEach((b) => b.addEventListener('click', () => showPane(b.dataset.pane)));
    $('btn-reload').addEventListener('click', () => { status(''); reload(); });
    $('btn-rank-clear').addEventListener('click', clearRanking);
    $('btn-rooms-clear').addEventListener('click', clearRooms);
    $('player-search').addEventListener('input', renderPlayers);
    $('gift-skin').addEventListener('change', showGiftSkin);
    $('btn-gift').addEventListener('click', giveGift);

    // もう先生のアカウントでログインしていれば、そのまま開く
    try {
      await connect();
      if (Store.isTeacher()) { openPanel(); return; }
    } catch (e) { /* ログインの画面を出す */ }
    setTimeout(() => { try { $('pass-input').focus(); } catch (e) { /* 何もしない */ } }, 200);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
