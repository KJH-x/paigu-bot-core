(function () {
  'use strict';

  var P = window.PAIGU;

  function $(id) { return document.getElementById(id); }

  var state = {
    source: 'local',
    apiBase: P.resolveApiBase(),
    remoteBase: P.resolveRemoteBase(),
    refreshMs: P.INLINE.refreshMs || 5000,
    roundId: P.qs('round') || '',
    boardRoundId: '',
    version: 0,
    meta: null,
    config: null,
    items: [],
    messages: [],
    whoWhats: [],
    status: {},
    timer: null,
    inFlight: false,
    generation: 0,
    liveGeneration: null,
    lastSeq: 0,
    failures: 0,
    loaded: false,
    lastUpdate: 0
  };

  var boardEl, boardEmpty, messagesEl, whoEls, statusEl, boardRenderer, smart, msglog;

  function store(key, val) {
    try { window.localStorage.setItem('paigu.display.' + key, val); } catch (e) { /* ignore */ }
  }
  function readStore(key) {
    try { return window.localStorage.getItem('paigu.display.' + key); } catch (e) { return null; }
  }

  function showBanner(msg, bad) {
    var b = $('banner');
    b.textContent = msg;
    b.className = 'banner show' + (bad ? ' bad' : '');
  }
  function hideBanner() { $('banner').className = 'banner'; }

  function setConn(kind, text) {
    var el = $('conn-badge');
    el.className = 'status-badge ' + (kind || '');
    el.innerHTML = '<span class="dot"></span>' + P.esc(text);
  }

  function setVersion(v) {
    if (v == null) return;
    state.version = v;
    $('version-badge').textContent = '版本 #' + v;
  }

  function setRound(title) {
    $('round-title').textContent = title || '排谷现场';
  }

  function showWorkflow(wf) {
    var local = state.source === 'local';
    var phase = local && wf ? window.PAIGU_SHELL.phaseText(wf) : '';
    if (local && wf && wf.phase && !wf.locked) {
      var now = Date.parse(wf.updated_at);
      var current = (wf.phases || []).find(function (p) { return now >= p.start_ms && now < p.end_ms; });
      if (current) phase += ' · ' + window.PAIGU_SHELL.relDay(current.end_ms) + ' 结束';
    }
    $('live-phase').textContent = phase;
    $('live-clients').textContent = local && wf && wf.gateway
      ? (wf.gateway.clients ? 'NapCat 已连接 · ' + wf.gateway.clients : 'NapCat 未连接') : '';
    if (local && wf) setRound(wf.title || wf.round_id);
    showBoardOrigin(wf);
  }

  function showBoardOrigin(wf) {
    var active = (wf && wf.round_id) || (state.meta && state.meta.round.round_id);
    $('board-origin').textContent = state.source === 'local' && active && state.boardRoundId && active !== state.boardRoundId
      ? '排位来自「' + state.boardRoundId + '」' : '';
  }

  function countSlots(items) {
    var n = 0;
    for (var i = 0; i < items.length; i++) {
      for (var b = 0; b < items[i].boxes.length; b++) {
        var slots = items[i].boxes[b].slots;
        for (var s = 0; s < slots.length; s++) {
          if (slots[s].user && slots[s].status !== 'empty') n++;
        }
      }
      for (var g = 0; g < items[i].singles.length; g++) n += items[i].singles[g].quantity;
    }
    return n;
  }

  function renderBoard(items, changeMap) {
    boardRenderer.render(items, changeMap);
    $('board-count').textContent = items.length ? ('共 ' + countSlots(items) + ' 件已排') : '';
    boardEmpty.hidden = items.length > 0;
  }

  function createMsg() {
    var el = document.createElement('div');
    el.className = 'msg';
    el.innerHTML = '<span class="avatar" aria-hidden="true"></span>' +
      '<div class="byline"><span class="who"></span><span class="seq"></span></div>' +
      '<span class="txt"></span><span class="st"></span>' +
      '<details class="detail"><summary>处理详情</summary><span></span></details>';
    el.__avatar = el.querySelector('.avatar');
    el.__seq = el.querySelector('.seq');
    el.__who = el.querySelector('.who');
    el.__txt = el.querySelector('.txt');
    el.__st = el.querySelector('.st');
    el.__detail = el.querySelector('.detail');
    return el;
  }

  function updateMsg(node, m) {
    node.__avatar.textContent = Array.from(String(m.display || '?'))[0];
    var seqText = m.seq != null ? '#' + m.seq : '';
    if (node.__seq.textContent !== seqText) node.__seq.textContent = seqText;
    if (node.__who.textContent !== m.display) node.__who.textContent = m.display;
    if (node.__txt.textContent !== m.text) node.__txt.textContent = m.text;
    var st = m.status || '';
    var label = P.statusLabel(st);
    if (node.__st.textContent !== label) node.__st.textContent = label;
    node.__st.title = st;
    var stCls = 'st' + (st ? ' ' + String(st).toLowerCase() : '');
    if (node.__st.className !== stCls) node.__st.className = stCls;
    var detail = m.detail || '';
    node.__detail.hidden = !detail;
    if (node.__detail.lastChild.textContent !== detail) node.__detail.lastChild.textContent = detail;
  }

  function renderMessages(incoming, replace, initial) {
    var wasNear = smart.begin();
    var prevCount = state.messages.length;
    if (replace) {
      state.messages = incoming.slice();
    } else {
      var index = {};
      for (var i = 0; i < state.messages.length; i++) index[state.messages[i].key] = i;
      for (var j = 0; j < incoming.length; j++) {
        var m = incoming[j];
        if (index[m.key] != null) state.messages[index[m.key]] = m;
        else { state.messages.push(m); index[m.key] = state.messages.length - 1; }
      }
      state.messages.sort(function (a, b) {
        if (a.seq != null && b.seq != null) return a.seq - b.seq;
        return 0;
      });
    }
    P.syncKeyedChildren(messagesEl, state.messages, function (m) { return m.key; }, createMsg, updateMsg);
    $('msg-empty').hidden = !!state.messages.length;
    $('msg-count').textContent = state.messages.length ? state.messages.length + ' 条' : '';
    var added = state.messages.length - prevCount;
    if (initial) smart.scrollToBottom();
    else smart.end(wasNear, added > 0 ? added : 0);
  }

  function renderWhoWhats(list) {
    P.syncKeyedChildren(whoEls, list, function (w) { return w.display; }, function () {
      var tr = document.createElement('tr');
      tr.innerHTML = '<td class="ww-display"></td><td class="ww-identity"></td><td class="ww-items"></td>';
      tr.__d = tr.querySelector('.ww-display');
      tr.__i = tr.querySelector('.ww-identity');
      tr.__it = tr.querySelector('.ww-items');
      return tr;
    }, function (tr, w) {
      if (tr.__d.textContent !== w.display) tr.__d.textContent = w.display;
      if (tr.__i.textContent !== w.identity) tr.__i.textContent = w.identity;
      var detail = w.items.map(function (it) { return it.name + ' ×' + it.qty; }).join('、');
      if (tr.__it.textContent !== detail) tr.__it.textContent = detail;
    });
    $('ww-count').textContent = list.length ? list.length + ' 人' : '';
    $('ww-empty').hidden = list.length > 0;
  }

  function createKv() {
    var wrap = document.createElement('div');
    wrap.style.display = 'contents';
    var k = document.createElement('div');
    k.className = 'k';
    var v = document.createElement('div');
    v.className = 'v';
    wrap.appendChild(k);
    wrap.appendChild(v);
    wrap.__kEl = k;
    wrap.__vEl = v;
    return wrap;
  }

  function renderStatus(status) {
    var rows = [];
    var keys = Object.keys(status || {});
    for (var i = 0; i < keys.length; i++) {
      var v = status[keys[i]];
      var text;
      if (v == null) text = '—';
      else if (Array.isArray(v)) text = v.map(function (x) { return typeof x === 'object' ? JSON.stringify(x) : String(x); }).join('、');
      else if (typeof v === 'object') text = JSON.stringify(v);
      else text = String(v);
      if (typeof v === 'boolean') text = v ? '是' : '否';
      rows.push({ k: keys[i], v: text });
    }
    if (!rows.length) {
      if (statusEl.__empty !== true) { statusEl.__empty = true; statusEl.textContent = '暂无状态'; }
      return;
    }
    if (statusEl.__empty) { statusEl.__empty = false; statusEl.textContent = ''; }
    P.syncKeyedChildren(statusEl, rows, function (r) { return r.k; }, createKv, function (node, r) {
      var titles = { bound_addr: '监听地址', clients: '连接数', last_error: '最近错误', listening: '正在监听',
        round_id: '轮次标识', title: '轮次名', status: '快照状态', updated_at: '快照时间', warnings: '提醒数' };
      node.__kEl.textContent = titles[r.k] || r.k;
      if (node.__vEl.textContent !== r.v) node.__vEl.textContent = r.v;
    });
  }

  function markUpdated() {
    state.lastUpdate = Date.now();
    $('board-updated').textContent = '更新 ' + new Date(state.lastUpdate).toLocaleTimeString();
    $('poll-info').textContent = '每 ' + Math.round(state.refreshMs / 1000) + 's 轮询';
  }

  function applyPayload(payload) {
    if (!payload) return;
    var replaced = state.liveGeneration != null && payload.generation !== state.liveGeneration;
    state.liveGeneration = payload.generation;
    if (replaced) {
      state.loaded = false;
      state.lastSeq = 0;
      smart.reset();
    }
    if (state.loaded && payload.changed === false && payload.version != null && payload.version === state.version) {
      state.status = P.normalizeStatus(payload);
      renderStatus(state.status);
      return;
    }
    state.boardRoundId = payload.board && payload.board.round_id;
    showBoardOrigin(window.PAIGU_SHELL.getState().workflow);
    var nextItems = P.normalizeBoard(payload, state.meta);
    var changeMap = state.loaded && payload.version !== state.version ? P.normalizeChanged(payload) : {};
    var auto = P.diffBoardItems(state.items, nextItems);
    for (var k in auto) {
      if (!changeMap[k] || !changeMap[k].reason) changeMap[k] = auto[k];
    }
    state.items = nextItems;
    renderBoard(nextItems, state.loaded ? changeMap : {});

    if (payload.messages !== undefined) {
      var incoming = P.normalizeMessages(payload);
      incoming.forEach(function (m) { state.lastSeq = Math.max(state.lastSeq, m.seq || 0); });
      renderMessages(incoming, replaced, !state.loaded);
    }

    if (payload.who_whats !== undefined) {
      state.whoWhats = P.normalizeWhoWhats(payload);
      renderWhoWhats(state.whoWhats);
    } else if (!state.loaded) {
      state.whoWhats = P.deriveWhoWhats(nextItems);
      renderWhoWhats(state.whoWhats);
    }

    state.status = P.normalizeStatus(payload);
    renderStatus(state.status);
    setVersion(payload.version);
    state.loaded = true;
    markUpdated();
  }

  function applyRemote(snap) {
    if (!snap) return;
    var nextItems = P.normalizeBoard(snap);
    var changeMap = P.diffBoardItems(state.items, nextItems);
    state.items = nextItems;
    renderBoard(nextItems, state.loaded ? changeMap : {});

    if (snap.messages !== undefined) renderMessages(P.normalizeMessages(snap), true, !state.loaded);
    else if (!state.loaded) renderMessages([], true, true);

    var ww = P.normalizeWhoWhats(snap);
    if (!ww.length) ww = P.deriveWhoWhats(nextItems);
    state.whoWhats = ww;
    renderWhoWhats(ww);

    state.status = {
      round_id: snap.round_id,
      title: snap.title,
      status: snap.status,
      updated_at: snap.updated_at,
      warnings: (snap.warnings || []).length
    };
    renderStatus(state.status);
    setRound(snap.title || snap.round_id);
    setVersion(snap.version);
    state.loaded = true;
    $('board-updated').textContent = snap.updated_at ? '快照 ' + snap.updated_at : '';
    $('poll-info').textContent = '每 ' + Math.round(state.refreshMs / 1000) + 's 轮询';
  }

  function schedule() {
    if (state.timer) { window.clearTimeout(state.timer); state.timer = null; }
    if (document.hidden) return;
    state.timer = window.setTimeout(pollOnce, state.refreshMs);
  }

  function pollOnce() {
    if (state.inFlight) return;
    var generation = state.generation;

    if (state.source === 'remote') {
      if (!state.remoteBase) {
        showBanner('请在右上角「工具」中填写远程快照地址。', true);
        setConn('bad', '未配置远程');
        schedule();
        return;
      }
      state.inFlight = true;
      P.loadRemote(state.remoteBase, state.roundId).then(function (snap) {
        if (generation !== state.generation) return;
        applyRemote(snap);
        state.failures = 0;
        hideBanner();
        setConn('ok', '远程快照');
      }).catch(function (err) {
        if (generation !== state.generation) return;
        state.failures++;
        showBanner('远程快照加载失败：' + P.errorText(err) + '（重试中…）', true);
        setConn('bad', '远程失败');
      }).then(function () {
        if (generation !== state.generation) return;
        state.inFlight = false;
        schedule();
      });
      return;
    }

    state.inFlight = true;
    var query = '/api/display?since=' + state.lastSeq;
    if (state.liveGeneration != null) query += '&generation=' + state.liveGeneration;
    P.get(query).then(function (payload) {
      if (generation !== state.generation) return;
      applyPayload(payload);
      state.failures = 0;
      hideBanner();
      setConn('ok', 'API 正常');
    }).catch(function (err) {
      if (generation !== state.generation) return;
      state.failures++;
      showBanner('API 未就绪：' + P.errorText(err) + '。请确认本地服务已在 ' + state.apiBase + ' 运行（自动重试中…）', true);
      setConn('bad', state.failures > 3 ? '离线' : '连接中…');
    }).then(function () {
      if (generation !== state.generation) return;
      state.inFlight = false;
      schedule();
    });
  }

  function restart(resetVersion) {
    if (resetVersion) {
      state.generation++;
      state.inFlight = false;
      boardEmpty.hidden = true;
      setConn('', '连接中…');
      state.version = 0;
      state.lastSeq = 0;
      state.liveGeneration = null;
      state.boardRoundId = '';
      $('board-origin').textContent = '';
      if (state.source === 'local') msglog.load();
      state.items = [];
      state.messages = [];
      state.whoWhats = [];
      state.loaded = false;
      boardRenderer.clear();
      while (messagesEl.firstChild) messagesEl.removeChild(messagesEl.firstChild);
      while (whoEls.firstChild) whoEls.removeChild(whoEls.firstChild);
      smart.reset();
      $('version-badge').textContent = '版本 —';
      $('msg-count').textContent = '';
      $('board-count').textContent = '';
      $('board-updated').textContent = '';
      $('ww-count').textContent = '';
      $('ww-empty').hidden = false;
      $('msg-empty').hidden = false;
      renderStatus({});
    }
    if (state.timer) { window.clearTimeout(state.timer); state.timer = null; }
    pollOnce();
  }

  function toggleSourceFields() {
    var remote = state.source === 'remote';
    $('wf-status').hidden = remote;
    $('sec-msglog').hidden = remote;
    $('api-wrap').classList.toggle('hidden', remote);
    setRound(remote ? '远程快照' : state.meta && state.meta.round.title);
    showWorkflow(window.PAIGU_SHELL.getState().workflow);
    $('remote-wrap').classList.toggle('hidden', !remote);
  }

  function loadConfig() {
    return P.get('/api/config').then(function (res) {
      var cfg = res && res.config ? res.config : res;
      if (!cfg) return;
      state.config = cfg;
      state.meta = P.buildMeta(cfg);
      var d = cfg.display || {};
      if (d.refresh_ms && !P.INLINE.refreshMs) state.refreshMs = d.refresh_ms;
      if (!P.resolveSource() && !readStore('source') && d.data_source) state.source = d.data_source;
      if (!P.resolveRemoteBase() && !readStore('remote') && d.remote_base_url) state.remoteBase = d.remote_base_url;
      if (!P.qs('round') && state.meta.round && state.meta.round.round_id) state.roundId = state.meta.round.round_id;
      if (state.meta.round && state.meta.round.title) setRound(state.meta.round.title);
      $('remote').value = state.remoteBase;
      $('source').value = state.source;
      toggleSourceFields();
    }).catch(function () { /* config is optional for display */ });
  }

  function init() {
    boardEl = $('board');
    boardEmpty = $('board-empty');
    messagesEl = $('messages');
    whoEls = $('who-whats');
    statusEl = $('status');

    msglog = window.PAIGU_MSGLOG.create({
      tbody: 'pf-msg-body', empty: 'pf-msg-empty', info: 'pf-msg-info', refresh: 'pf-msg-refresh',
      getRevision: function () { return null; },
      onBanner: function (msg, bad) {
        if (state.source !== 'local') return;
        if (msg) showBanner(msg, bad);
        else hideBanner();
      },
      onToast: P.toast
    });
    boardRenderer = P.createBoardRenderer(boardEl, { tabs: $('item-tabs') });
    window.PAIGU_SHELL.onWorkflow(showWorkflow);
    smart = P.createSmartScroll({ container: messagesEl, button: $('new-content'), threshold: 60 });
    renderStatus({});

    state.source = P.resolveSource() || readStore('source') || P.INLINE.dataSource || 'local';
    if (!P.qs('remote')) {
      var storedRemote = readStore('remote');
      if (storedRemote) state.remoteBase = P.stripSlash(storedRemote);
    }

    $('remote').value = state.remoteBase;
    $('source').value = state.source;
    toggleSourceFields();

    $('source').addEventListener('change', function (e) {
      state.source = e.target.value;
      store('source', state.source);
      toggleSourceFields();
      restart(true);
    });
    $('remote').addEventListener('change', function (e) {
      state.remoteBase = P.stripSlash(e.target.value);
      store('remote', state.remoteBase);
      restart(true);
    });
    $('refresh').addEventListener('click', function () { restart(false); });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (state.timer) { window.clearTimeout(state.timer); state.timer = null; }
      } else {
        pollOnce();
      }
    });

    loadConfig().then(function () {
      restart(true);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
