/* 하루 10분 · 90일 영·일 회화 마스터 — 프론트엔드 (정적 HTML + localStorage, 한도 0) */
(function () {
  'use strict';

  /* ───────── 기본 유틸 ───────── */
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.prototype.slice.call((el || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const lsDel = (k) => { try { localStorage.removeItem(k); } catch (e) {} };
  const lsJSON = (k, d) => { const v = lsGet(k); if (v == null) return d; try { return JSON.parse(v); } catch (e) { return d; } };
  const ssGet = (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  const ssSet = (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} };
  const shuffleArr = (arr) => { const r = arr.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = r[i]; r[i] = r[j]; r[j] = t; } return r; };

  const pad2 = (n) => String(n).padStart(2, '0');
  const dateStr = (d) => { d = d || new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); };
  const parseDate = (s) => { const a = s.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); };
  const addDays = (s, n) => { const d = parseDate(s); d.setDate(d.getDate() + n); return dateStr(d); };
  const diffDays = (a, b) => Math.round((parseDate(b) - parseDate(a)) / 86400000);

  /* ───────── UI 선 아이콘 ───────── */
  const svg = (inner) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
  const UI = {
    flame: svg('<path d="M12 3c1 3 4 4.6 4 8.5a4 4 0 0 1-8 0C8 9.2 9.6 7.6 10.2 5.5c.7 1 1.3 1.5 1.8 1.5.4-1.4 0-2.8 0-4z"/><path d="M12 20.5a6.5 6.5 0 0 0 6.5-6.5"/>'),
    cal: svg('<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
    today: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"/>'),
    list: svg('<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>'),
    chat: svg('<path d="M4 5h11a1.5 1.5 0 0 1 1.5 1.5v6A1.5 1.5 0 0 1 15 14H9l-3 3v-3H4a1.5 1.5 0 0 1-1.5-1.5v-6A1.5 1.5 0 0 1 4 5z"/><path d="M17 9h3a1.5 1.5 0 0 1 1.5 1.5v5A1.5 1.5 0 0 1 20 17h-1v3l-3-3h-3"/>'),
    book: svg('<path d="M4 5a2 2 0 0 1 2-2h12v14H6a2 2 0 0 0-2 2V5z"/><path d="M4 19a2 2 0 0 0 2 2h12"/><path d="M8 7h6M8 11h6"/>'),
    play: svg('<path d="M5 4.5v15l13-7.5-13-7.5z"/>'),
    stop: svg('<rect x="5.5" y="5.5" width="13" height="13" rx="2"/>'),
    vol: svg('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
    x: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    left: svg('<path d="M14.5 5l-7 7 7 7"/>'),
    flip: svg('<path d="M4 12a8 8 0 0 1 14-5.3L20 9"/><path d="M20 4v5h-5"/><path d="M20 12a8 8 0 0 1-14 5.3L4 15"/><path d="M4 20v-5h5"/>'),
    copy: svg('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
    search: svg('<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>'),
    check: svg('<path d="M5 12.5l4.2 4.2L19 6.8"/>'),
    timer: svg('<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 1.8M9.5 3h5"/>'),
    spark: svg('<path d="M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3z"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z"/>'),
    send: svg('<path d="M4 12l16-8-6 16-3-6-7-2z"/>'),
    target: svg('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>'),
    pen: svg('<path d="M4 20h4l11-11-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>'),
    redo: svg('<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 5v6h-6"/>'),
    chev: svg('<path d="M9 5l7 7-7 7"/>'),
    home: svg('<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/><path d="M10 20v-5h4v5"/>')
  };
  const iconSvg = (key) => {
    const map = window.LANG90_ICONS || {};
    const alias = window.LANG90_ICON_ALIAS || {};
    const inner = map[key] || map[alias[key]] || map.sparkle;
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
  };

  /* ───────── 상태 ───────── */
  const S = {
    lang: lsGet('lang90_lang') === 'ja' ? 'ja' : 'en',
    tab: 'today',
    rate: (function () { const r = parseFloat(ssGet('lang90_rate') || '1'); return [0.7, 0.85, 1, 1.15].indexOf(r) >= 0 ? r : 1; })(),
    pat: { stage: 0, status: 'all', q: '' },
    sheet: null,
    focus: null,
    rp: null,
    quiz: null,
    quizMode: 'scene',
    diaryFocus: 'a',
    diaryOpen: {},
    diaryCopyText: '',
    scrollDiary: false
  };

  const DATA = () => (S.lang === 'en' ? window.LANG90_EN : window.LANG90_JA) || [];
  const RP = () => (S.lang === 'en' ? window.LANG90_RP_EN : window.LANG90_RP_JA) || [];
  const L = () => S.lang;
  const K = (n) => 'lang90_' + n + '_' + L();                 // 언어별 설정 키
  const PK = (n, id) => 'lang90_' + n + '_' + L() + '_' + id;   // 항목별 키
  const todayStr = () => dateStr();
  const stageName = (st) => (st === 1 ? 'Stage 1 · 입 트이기' : st === 2 ? 'Stage 2 · 일상 연결' : 'Stage 3 · 자연스러운 대화');
  const stageShort = (st) => (st === 1 ? 'Stage 1' : st === 2 ? 'Stage 2' : 'Stage 3');
  const stageOfDay = (d) => (d <= 30 ? 1 : d <= 60 ? 2 : 3);

  function startDate() { return lsGet(K('start')) || ''; }
  function dayNum() {
    const st = startDate();
    if (!st) return 1;
    return Math.min(90, Math.max(1, diffDays(st, todayStr()) + 1));
  }
  function ensureStart() {
    if (!lsGet(K('start'))) lsSet(K('start'), todayStr());
  }
  function getLog(date) { return lsJSON(PK('log', date), { p: 0, sh: 0, qz: 0, dy: 0, rp: 0 }); }
  function getStreak() { return lsJSON(K('streak'), { n: 0, best: 0, last: '' }); }
  function touchStudy(step) {
    const t = todayStr();
    ensureStart();
    const log = getLog(t);
    if (step && !log[step]) { log[step] = 1; lsSet(PK('log', t), JSON.stringify(log)); }
    const st = getStreak();
    if (st.last !== t) {
      st.n = st.last && diffDays(st.last, t) === 1 ? (st.n || 0) + 1 : 1;
      st.last = t;
      st.best = Math.max(st.best || 0, st.n);
      lsSet(K('streak'), JSON.stringify(st));
    }
  }

  /* ───────── 패턴 상태 ───────── */
  const isDone = (id) => lsGet(PK('done', id)) === '1';
  const getShadow = (id) => parseInt(lsGet(PK('shadow', id)) || '0', 10) || 0;
  const getSrs = (id) => lsJSON(PK('srs', id), null);
  const LADDER = [1, 3, 7, 14, 30, 60];
  function markDone(id) {
    if (isDone(id)) return;
    lsSet(PK('done', id), '1');
    if (!getSrs(id)) lsSet(PK('srs', id), JSON.stringify({ step: 0, due: addDays(todayStr(), 1), last: todayStr(), g: -1 }));
    touchStudy('p');
  }
  function gradePattern(id, g) {
    const cur = getSrs(id) || { step: -1 };
    let step = typeof cur.step === 'number' ? cur.step : -1;
    if (g === 0) step = 0;
    else if (g === 1) step = Math.min((step < 0 ? 0 : step + 1), LADDER.length - 1);
    else step = Math.min((step < 0 ? 1 : step + 2), LADDER.length - 1);
    const due = addDays(todayStr(), LADDER[step]);
    lsSet(PK('srs', id), JSON.stringify({ step: step, due: due, last: todayStr(), g: g }));
    if (!isDone(id)) lsSet(PK('done', id), '1');
    touchStudy('qz');
  }
  function statusOf(p) {
    const s = getSrs(p.id);
    if (s && s.due <= todayStr()) return 'review';
    if (isDone(p.id)) return 'done';
    return 'new';
  }
  function dueList() {
    const t = todayStr();
    return DATA().filter((p) => { const s = getSrs(p.id); return s && s.due <= t; })
      .sort((a, b) => String(getSrs(a.id).due).localeCompare(String(getSrs(b.id).due)));
  }
  function todayPatterns() { return DATA().filter((p) => p.day === dayNum()); }

  /* ───────── 문장 만들기 ───────── */
  const blankTok = () => (L() === 'en' ? '___' : '＿＿');
  function slotPick(p, si, pick) {
    const g = p.sl[si]; if (!g) return '';
    const o = g.o[pick == null ? 0 : pick];
    return L() === 'en' ? String(o) : o.j;
  }
  function patHtml(p, picks) {
    const parts = p.p.split(blankTok());
    let html = esc(parts[0]);
    for (let i = 1; i < parts.length; i++) {
      if (picks && picks[i - 1] != null) html += '<span class="fill">' + esc(slotPick(p, i - 1, picks[i - 1])) + '</span>';
      else html += '<span class="blank">' + (L() === 'en' ? '___' : '＿＿') + '</span>';
      html += esc(parts[i]);
    }
    return html;
  }
  function patText(p, picks) {
    const tok = blankTok();
    let i = 0;
    return p.p.split(tok).reduce((acc, part, idx) => {
      if (idx === 0) return acc + part;
      const pick = picks && picks[i] != null ? picks[i] : 0;
      const out = acc + slotPick(p, i, pick) + part;
      i++;
      return out;
    }, '');
  }
  function patPlain(p) { // 목록용: 빈칸을 표시 그대로
    return p.p;
  }
  // JA 읽기 템플릿(p.k 히라가나 / p.r 한국어 발음)의 빈칸 토큰을 고른 슬롯 읽기로 채운다
  function fillJaReading(tmpl, p, picks, key) {
    const parts = String(tmpl || '').split(/[＿_]{2,}/);
    let out = parts[0] || '';
    for (let i = 1; i < parts.length; i++) {
      const pick = picks && picks[i - 1] != null ? picks[i - 1] : 0;
      const g = p.sl[i - 1]; const o = g && g.o && g.o[pick];
      out += (o ? (key === 'k' ? o.k : o.r) : '') + (parts[i] || '');
    }
    return out;
  }
  function slotPron(p, picks) { // JA 히라가나 읽기 합치기
    if (L() === 'en') return '';
    return fillJaReading(p.k, p, picks, 'k').replace(/、/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function slotPronKo(p, picks) { // JA 한국어 발음 합치기
    if (L() === 'en') return '';
    return fillJaReading(p.r, p, picks, 'r').replace(/[、。？]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function isDefaultPicks(p, picks) {
    if (!picks || !picks.length) return true;
    for (let i = 0; i < picks.length; i++) { if (picks[i] != null && picks[i] !== 0) return false; }
    return true;
  }

  /* ───────── 음성 재생: 실제 mp3(<audio>)만 사용. 920클립 전부 mp3 · 바꿔 끼운 문장만 글자 연습 ───────── */
  const NO_AUDIO_MSG = '이 문장 음성은 준비 중이에요.';
  const EXAMPLES_PENDING_MSG = '예문 음성은 아직 준비 중이라 패턴 대표 문장만 재생해요.';
  const PLAY = { token: 0, speaking: false, key: null, el: null, cleanup: null };

  const AUDIO_MAP = () => (window.LANG90_AUDIO || { groups: {}, clips: {} });
  function clipOf(key) {
    const m = AUDIO_MAP();
    return key && m.clips && m.clips[key] ? m.clips[key] : null;
  }
  function audioSrc(key) {
    const d = window.LANG90_AUDIO_CLIPS || {};
    return key && d[key] ? d[key] : '';
  }
  function hasAudio(key) { return !!(clipOf(key) && audioSrc(key)); }
  // 패턴 대표 mp3 키 — 기본 슬롯(0번이거나 비어 있음)일 때만 화면 문장과 1:1로 맞는다
  function patAudioKey(p, picks) {
    if (!p) return '';
    const isDefault = !picks || picks.every((x) => x == null || x === 0);
    if (!isDefault) return '';
    return (String(p.id).indexOf('ja-') === 0 ? 'ja' : 'en') + '_p' + p.no;
  }
  function patItem(p, picks) {
    const text = patText(p, picks);
    const k = patAudioKey(p, picks);
    return { text: text, akey: k && hasAudio(k) ? k : '' };
  }
  // 예문 mp3 키 — 모든 패턴(No.1~100)의 예문 3개 모두 들어 있다
  function exAudioKey(p, i) {
    if (!p) return '';
    return (String(p.id).indexOf('ja-') === 0 ? 'ja' : 'en') + '_ex' + p.no + '_' + (i + 1);
  }
  function exItem(p, i) {
    const ex = p.ex[i];
    const k = exAudioKey(p, i);
    return { text: L() === 'en' ? ex.e : ex.j, akey: hasAudio(k) ? k : '' };
  }
  // 롤플레이 mp3 키 — 10개 상황 모두(카페 포함 · NPC 5턴 + 마무리 1) 들어 있다
  function rpAudioKey(sc, kind, idx) {
    if (!sc) return '';
    const isJa = String(sc.id).indexOf('ja-') === 0;
    const n = parseInt(String(sc.id).replace(/^[a-z]+-rp-/, ''), 10);
    if (!(n >= 1)) return '';
    return (isJa ? 'ja' : 'en') + '_rp' + n + '_' + (kind === 'close' ? 'close' : 't' + (idx + 1));
  }
  function rpItem(sc, kind, idx) {
    const text = kind === 'close' ? sc.close : sc.turns[idx].say;
    const k = rpAudioKey(sc, kind, idx);
    return { text: text, akey: hasAudio(k) ? k : '' };
  }
  function audioEl() {
    if (!PLAY.el) {
      const a = document.createElement('audio');
      a.preload = 'auto';
      a.playsInline = true;
      try { a.setAttribute('playsinline', ''); } catch (e) {}
      try { a.setAttribute('webkit-playsinline', ''); } catch (e) {}
      try { a.preservesPitch = true; } catch (e) {}
      PLAY.el = a;
    }
    return PLAY.el;
  }
  function syncSpeakingUI() {
    $$('.speaking').forEach((el) => el.classList.remove('speaking'));
    if (PLAY.speaking && PLAY.key) $$('[data-key="' + PLAY.key + '"]').forEach((el) => el.classList.add('speaking'));
  }
  function setSpeaking(on, key) {
    PLAY.speaking = !!on; PLAY.key = on ? (key || null) : null;
    syncSpeakingUI();
  }
  function stopTts() {
    PLAY.token++;
    if (PLAY.cleanup) { try { PLAY.cleanup(); } catch (e) {} PLAY.cleanup = null; }
    if (PLAY.el) {
      try { PLAY.el.pause(); } catch (e) {}
    }
    if (PLAY.speaking) setSpeaking(false, null);
  }
  function applyRate() {
    if (PLAY.el) { try { PLAY.el.defaultPlaybackRate = S.rate; PLAY.el.playbackRate = S.rate; } catch (e) {} }
  }

  function playClips(keys, ctx) {
    const a = audioEl();
    const token = ctx.token, key = ctx.key, rate = ctx.rate, rep = ctx.rep;
    let i = 0, r = 0, stopped = false, gen = 0, timer = 0;

    const clearTimer = () => { if (timer) { clearTimeout(timer); timer = 0; } };
    const teardown = () => {
      stopped = true; gen++;
      if (PLAY.cleanup === teardown) PLAY.cleanup = null;
      clearTimer();
      a.removeEventListener('playing', onPlaying);
      a.removeEventListener('ended', onEnded);
      a.removeEventListener('error', onError);
      try { a.pause(); } catch (e) {}
    };
    const fail = (msg) => {
      if (stopped || token !== PLAY.token) return;
      teardown();
      setSpeaking(false, null);
      toast(msg || NO_AUDIO_MSG);
    };
    const onPlaying = () => {
      if (stopped || token !== PLAY.token) return;
      if (!PLAY.speaking || PLAY.key !== key) setSpeaking(true, key);
    };
    const onError = () => fail();
    const finish = () => {
      if (stopped || token !== PLAY.token) return;
      teardown();
      setSpeaking(false, null);
    };
    const advance = (g) => {
      if (stopped || token !== PLAY.token || g !== gen) return;
      gen++;
      clearTimer();
      try { a.pause(); } catch (e) {}
      timer = setTimeout(next, 130);
    };
    const onEnded = () => advance(gen);

    const next = () => {
      if (stopped || token !== PLAY.token) return;
      clearTimer();
      if (i >= keys.length) { r++; i = 0; if (r >= rep) { finish(); return; } }
      const ck = keys[i++];
      const src = audioSrc(ck);
      if (!src) { fail(); return; }
      const meta = clipOf(ck) || {};
      const g = ++gen;
      try {
        a.pause();
        a.src = src;
        try { a.load(); } catch (e) {}
        a.defaultPlaybackRate = rate;
        a.playbackRate = rate;
      } catch (e) { fail(); return; }
      // ended 이벤트가 어떤 이유로든 안 오면 큰 여유를 두고 다음으로 넘어간다
      const est = Math.max(600, ((meta.sec || 3) / Math.max(0.5, rate)) * 1000 + 1500);
      timer = setTimeout(() => { if (!stopped && token === PLAY.token && g === gen) advance(g); }, est);
      let pr = null;
      try { pr = a.play(); } catch (e) { fail(); return; }
      if (pr && typeof pr.catch === 'function') {
        pr.catch((err) => {
          if (stopped || token !== PLAY.token || g !== gen) return;
          if (err && err.name === 'NotAllowedError') {
            teardown(); setSpeaking(false, null);
            toast('소리가 막혔어요. 버튼을 한 번 더 눌러 주세요.');
          } else fail();
        });
      }
    };

    a.addEventListener('playing', onPlaying);
    a.addEventListener('ended', onEnded);
    a.addEventListener('error', onError);
    PLAY.cleanup = teardown;
    next();
  }

  function playSequence(items, opts) {
    opts = opts || {};
    items = (items || []).filter((it) => it && (it.akey || it.text));
    if (!items.length) return;
    const key = opts.key || ('t' + Date.now());
    if (PLAY.speaking && PLAY.key === key) { stopTts(); return; }
    stopTts();
    const token = ++PLAY.token;
    const ctx = { key: key, token: token, rate: opts.rate || S.rate, rep: Math.max(1, opts.repeat || 1) };
    const withAudio = items.filter((it) => it.akey);
    if (withAudio.length) {
      if (opts.includeExamples && items.length > withAudio.length) toast(EXAMPLES_PENDING_MSG);
      playClips(withAudio.map((it) => it.akey), ctx);
      return;
    }
    // mp3 클립이 없는 문장: 음성 호출을 시도하지 않고 '준비 중' 안내만 한다
    toast(opts.pendingMsg || NO_AUDIO_MSG);
  }

  function speakSeq(list, opts) {
    const items = (list || []).map((x) => (typeof x === 'string' ? { text: x, akey: '' } : (x || {}))).filter((x) => x.akey || x.text);
    if (!items.length) return;
    playSequence(items, opts || {});
  }
  function speakPat(id, repeat) {
    const p = DATA().find((x) => x.id === id); if (!p) return;
    const picks = S.sheet && S.sheet.id === id ? S.sheet.picks : null;
    if (!isDefaultPicks(p, picks)) {
      toast('바꿔 끼운 문장은 글자 연습이에요. 기본 문장 mp3로 재생할게요.');
      playSequence([patItem(p, null)], { key: 'pat-' + id, repeat: repeat || 1 });
      return;
    }
    playSequence([patItem(p, picks)], { key: 'pat-' + id, repeat: repeat || 1 });
  }
  function speakAll(id, repeat, includeExamples) {
    const p = DATA().find((x) => x.id === id); if (!p) return;
    const picks = S.sheet && S.sheet.id === id ? S.sheet.picks : null;
    let usePicks = picks;
    if (!isDefaultPicks(p, picks)) { usePicks = null; toast('바꿔 끼운 문장은 글자 연습이에요. 기본 문장과 예문으로 들려요.'); }
    const items = [patItem(p, usePicks)];
    const withEx = includeExamples !== false;
    if (withEx) p.ex.forEach((ex, i) => items.push(exItem(p, i)));
    playSequence(items, { key: 'all-' + id, repeat: repeat || 1, includeExamples: withEx });
  }

  /* ───────── 토스트 ───────── */
  let toastTimer = null;
  function toast(msg) {
    const host = $('#toastHost');
    host.innerHTML = '<div class="toast" role="status">' + esc(msg) + '</div>';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { host.innerHTML = ''; }, 2600);
  }

  /* ───────── prompt 연결 · 컨텍스트 저장 ───────── */
  function saveCtx(obj) {
    try { obj.at = new Date().toISOString(); lsSet('lang90_ctx', JSON.stringify(obj)); } catch (e) {}
  }
  function syncLock() {
    const on = !!(S.sheet || S.focus || S.rp);
    try { document.documentElement.style.overflow = on ? 'hidden' : ''; document.body.style.overflow = on ? 'hidden' : ''; } catch (e) {}
  }
  function mountPrompt(slotSel, key) {
    const slot = $(slotSel);
    const a = document.getElementById(key);
    if (!slot || !a) return;
    a.hidden = false;
    slot.appendChild(a);
  }

  /* ───────── 상단바 · 탭바 ───────── */
  function renderTop() {
    document.body.setAttribute('data-lang', S.lang);
    $('#segEn').classList.toggle('on', S.lang === 'en');
    $('#segJa').classList.toggle('on', S.lang === 'ja');
    $('#segEn').setAttribute('aria-pressed', S.lang === 'en' ? 'true' : 'false');
    $('#segJa').setAttribute('aria-pressed', S.lang === 'ja' ? 'true' : 'false');
    const st = getStreak();
    $('#streakStat').innerHTML = UI.flame + '<b>' + (st.n || 0) + '</b>';
    $('#dayStat').innerHTML = UI.cal + 'Day <b>' + dayNum() + '</b><small>/90</small>';
  }
  const TABS = [
    { id: 'today', label: '오늘', ic: 'today' },
    { id: 'patterns', label: '패턴 100', ic: 'list' },
    { id: 'roleplay', label: '롤플레이', ic: 'chat' },
    { id: 'review', label: '일기·복습', ic: 'book' }
  ];
  function renderTabs() {
    $('#tabs').innerHTML = TABS.map((t) =>
      '<button type="button" class="tabbtn' + (S.tab === t.id ? ' on' : '') + '" data-act="tab" data-tab="' + t.id + '" aria-current="' + (S.tab === t.id ? 'page' : 'false') + '">' + UI[t.ic] + '<span>' + t.label + '</span></button>'
    ).join('');
  }

  /* ───────── 오늘 탭 ───────── */
  function stepRow(n, title, mins, desc, done, act, label, data) {
    return '<div class="step' + (done ? ' done' : '') + '">' +
      '<span class="num">' + (done ? UI.check : n) + '</span>' +
      '<div class="grow"><div class="t">' + esc(title) + '<span class="step-min">약 ' + mins + '분</span></div><div class="d">' + esc(desc) + '</div></div>' +
      '<button type="button" class="btn sm ' + (done ? '' : 'soft') + '" ' + (data || '') + ' data-act="' + act + '">' + esc(label) + '</button>' +
      '</div>';
  }
  function renderToday() {
    const D = DATA();
    const day = dayNum();
    const t = todayStr();
    const tp = todayPatterns();
    const log = getLog(t);
    const doneCount = D.filter((p) => isDone(p.id)).length;
    const tpDone = tp.length > 0 && tp.every((p) => isDone(p.id));
    const shMax = tp.length ? Math.max.apply(null, tp.map((p) => getShadow(p.id))) : 0;
    const shDone = shMax >= 10 || !!log.sh;
    const qzDone = !!log.qz;
    const diary = lsJSON(PK('diary', t), { a: '', b: '', c: '' });
    const dyDone = !!(diary.a || diary.b || diary.c) || !!log.dy;
    const due = dueList();
    const firstTp = tp[0] || D[0];
    const nextTp = tp.find((p) => !isDone(p.id)) || firstTp;
    const stepFlags = [tpDone, shDone, qzDone, dyDone];
    const stepDone = stepFlags.filter(Boolean).length;
    const leftMin = (tpDone ? 0 : 2) + (shDone ? 0 : 3) + (qzDone ? 0 : 2) + (dyDone ? 0 : 3);

    const patCards = tp.map((p) => {
      const picks = null;
      const kanaLine = L() === 'ja' ? '<div class="kana">' + esc(p.k) + '</div><div class="pron">' + esc(p.r) + '</div>' : '<div class="pron">' + esc(p.t) + '</div>';
      return '<div class="card tight" style="border-radius:16px">' +
        '<div class="scene"><div class="scene-ic">' + iconSvg(p.ic) + '</div><div class="grow">' +
        '<div class="meta">No.' + p.no + ' · ' + stageShort(p.stage) + (isDone(p.id) ? ' · <b style="color:var(--good)">학습 완료</b>' : '') + '</div>' +
        '<div class="pat">' + patHtml(p, picks) + '</div>' + kanaLine +
        '<div class="mean">' + esc(p.m) + '</div>' +
        '</div></div>' +
        '<div class="scene" style="margin-top:10px"><div class="scene-txt">' + esc(p.sc) + '</div></div>' +
        '<div class="row" style="margin-top:10px">' +
        '<button type="button" class="btn primary sm" data-act="say-pat" data-id="' + p.id + '" data-key="pat-' + p.id + '">' + UI.vol + '듣기</button>' +
        '<button type="button" class="btn soft sm grow" data-act="open-pat" data-id="' + p.id + '">학습 카드 열기</button>' +
        '</div></div>';
    }).join('');

    $('#view').innerHTML =
      '<div class="today-grid">' +
        '<div class="stack">' +
          '<section class="card hero">' +
            '<div class="hero-top">' +
              '<div><div class="daybig">Day ' + day + '<small> / 90</small></div>' +
              '<div class="meta">' + stageName(stageOfDay(day)) + ' · 완료 ' + doneCount + '/100 패턴' + (startDate() ? ' · 시작일 ' + startDate() : '') + '</div></div>' +
              '<span class="pill accent">' + (L() === 'en' ? 'EN 영어' : 'JA 일본어') + '</span>' +
            '</div>' +
            '<div class="bar" aria-label="패턴 완료 진도"><i style="width:' + Math.min(100, doneCount) + '%"></i></div>' +
            '<div class="stack" style="gap:6px">' +
              '<div class="routine-top"><span class="meta" style="font-weight:800;color:var(--text)">오늘의 10분 루틴 ' + stepDone + '/4 단계</span><span class="meta">' + (leftMin ? '남은 시간 약 ' + leftMin + '분' : '오늘 루틴 완료!') + '</span></div>' +
              '<div class="bar" aria-label="오늘 루틴 완료율"><i style="width:' + (stepDone * 25) + '%"></i></div>' +
            '</div>' +
            '<div class="steps">' +
              stepRow('①', '오늘의 패턴 학습', '2', tp.length ? ('Day ' + day + ' 패턴 ' + tp.length + '개 — 장면·예문·단어 끼우기') : '오늘 배울 패턴', tpDone, 'open-pat', tpDone ? '복습' : '학습하기', 'data-id="' + nextTp.id + '"') +
              stepRow('②', '1분 쉐도잉 10회', '3', '따라 말하기 ' + Math.min(10, shMax) + '/10회 · 30초 집중 모드', shDone, 'focus-open', shDone ? '한 번 더' : '쉐도잉 시작', 'data-id="' + firstTp.id + '"') +
              stepRow('③', '장면 연상 퀴즈', '2', '3가지 모드(장면 말하기·듣고 맞히기·빈칸 완성) 5문제', qzDone, 'quiz-start', qzDone ? '한 판 더' : '퀴즈 풀기', '') +
              stepRow('④', '하루 3문장 내 일기', '3', '오늘 한 일 · 느낀 점 · 내일 할 일', dyDone, 'go-diary', dyDone ? '이어 쓰기' : '일기 쓰기', '') +
            '</div>' +
          '</section>' +
          '<section class="card stack">' +
            '<div class="sec-title">' + UI.spark + ' 오늘의 패턴 <span class="count">Day ' + day + '</span></div>' +
            (patCards || '<div class="muted">오늘 배울 패턴이 없어요. 패턴 100에서 복습해 보세요.</div>') +
          '</section>' +
        '</div>' +
        '<div class="stack">' +
          '<section class="card stack">' +
            '<div class="sec-title">' + UI.redo + ' 간격 복습 대기 <span class="count">' + due.length + '</span></div>' +
            (due.length
              ? '<div class="stack">' + due.slice(0, 4).map((p) => '<button type="button" class="pat-row" data-act="open-pat" data-id="' + p.id + '"><span class="mini-ic">' + iconSvg(p.ic) + '</span><span class="grow"><span class="pat-row-p" style="display:block;font-weight:700;font-size:14px">' + esc(patPlain(p)) + '</span><span class="pat-row-m" style="display:block;font-size:12.5px;color:var(--text-2)">' + esc(p.m) + '</span></span><span class="pill warn">복습</span></button>').join('') + '</div>' +
                (due.length > 4 ? '<div class="meta">외 ' + (due.length - 4) + '개 더 있어요.</div>' : '') +
                '<button type="button" class="btn primary block" data-act="quiz-start">' + UI.flip + ' 장면 퀴즈로 복습하기</button>'
              : '<div class="meta">지금은 복습 대기 중인 패턴이 없어요. 오늘 패턴을 학습 완료하면 내일·3일·7일·14일·30일 뒤에 자동으로 다시 나와요.</div>' +
                '<button type="button" class="btn block" data-act="quiz-start">' + UI.flip + ' 장면 연상 퀴즈 풀기</button>') +
          '</section>' +
          '<section class="card stack">' +
            '<div class="sec-title">' + UI.book + ' 90일 로드맵</div>' +
            '<div class="stack" style="gap:6px">' +
              '<div class="row"><span class="pill' + (stageOfDay(day) === 1 ? ' accent' : '') + '">1</span><span class="meta" style="flex:1">Day 1~30 · 인사·카페·식당·쇼핑·길·시간·감정</span></div>' +
              '<div class="row"><span class="pill' + (stageOfDay(day) === 2 ? ' accent' : '') + '">2</span><span class="meta" style="flex:1">Day 31~60 · 여행·공항·호텔·병원·스몰토크·부탁·거절</span></div>' +
              '<div class="row"><span class="pill' + (stageOfDay(day) === 3 ? ' accent' : '') + '">3</span><span class="meta" style="flex:1">Day 61~90 · 경험·이유·설득·전화·문제 해결·의견</span></div>' +
            '</div>' +
            '<div class="meta">학습 진도·스트릭·복습 일정·일기는 이 기기의 언어별 저장소에만 보관돼요. 서버 호출이 없어 한도를 쓰지 않아요.</div>' +
          '</section>' +
        '</div>' +
      '</div>';
  }

  /* ───────── 패턴 100 탭 ───────── */
  function filteredPatterns() {
    const q = S.pat.q.trim().toLowerCase();
    return DATA().filter((p) => {
      if (S.pat.stage && p.stage !== S.pat.stage) return false;
      const st = statusOf(p);
      if (S.pat.status === 'done' && st !== 'done') return false;
      if (S.pat.status === 'review' && st !== 'review') return false;
      if (S.pat.status === 'new' && st !== 'new') return false;
      if (q) {
        const hay = [p.p, p.m, p.k || '', p.r || '', p.sc, p.n].concat(p.ex.map((e) => (L() === 'en' ? e.e + ' ' + e.ko : e.j + ' ' + e.k + ' ' + e.ko))).join(' ').toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
  }
  function renderPatterns() {
    const D = DATA();
    const list = filteredPatterns();
    const doneCount = D.filter((p) => isDone(p.id)).length;
    const dueCount = dueList().length;
    const stChips = [[0, '전체'], [1, 'Stage 1'], [2, 'Stage 2'], [3, 'Stage 3']].map((a) =>
      '<button type="button" class="chip' + (S.pat.stage === a[0] ? ' on' : '') + '" data-act="stage-filter" data-stage="' + a[0] + '">' + a[1] + '</button>').join('');
    const st2 = [['all', '전체'], ['done', '완료 ' + doneCount], ['review', '복습 필요 ' + dueCount], ['new', '미학습 ' + (D.length - doneCount)]].map((a) =>
      '<button type="button" class="chip' + (S.pat.status === a[0] ? ' on' : '') + '" data-act="status-filter" data-status="' + a[0] + '">' + a[1] + '</button>').join('');
    const rows = list.map((p) => {
      const st = statusOf(p);
      const pill = st === 'done' ? '<span class="pill good">완료</span>' : st === 'review' ? '<span class="pill warn">복습</span>' : '';
      return '<button type="button" class="pat-row" data-act="open-pat" data-id="' + p.id + '">' +
        '<span class="no">' + p.no + '</span>' +
        '<span class="mini-ic">' + iconSvg(p.ic) + '</span>' +
        '<span class="body"><div class="p">' + esc(patPlain(p)) + '</div><div class="m">' + esc(p.m) + '</div></span>' +
        '<span class="st">' + pill + '</span></button>';
    }).join('');
    $('#view').innerHTML =
      '<div class="stack">' +
        '<section class="card stack">' +
          '<div class="row spread"><div class="sec-title">만능 패턴 100 <span class="count">' + doneCount + ' / 100 완료</span></div></div>' +
          '<div class="filterbar">' +
            '<div class="search">' + UI.search + '<input id="patSearch" class="field" type="search" inputmode="search" placeholder="패턴·뜻·장면 검색 (예: 카페, 추천, お願い)" value="' + esc(S.pat.q) + '" data-act="pat-q" aria-label="패턴 검색"></div>' +
            '<div class="scroll-x" role="group" aria-label="단계 필터">' + stChips + '</div>' +
            '<div class="scroll-x" role="group" aria-label="학습 상태 필터">' + st2 + '</div>' +
          '</div>' +
        '</section>' +
        '<div class="meta">' + list.length + '개 표시 중 · 누르면 장면·예문·단어 끼우기·쉐도잉 카드가 열려요</div>' +
        '<div class="pat-list pat-grid" style="display:grid;gap:8px">' + (rows || '<div class="card muted">검색 결과가 없어요. 다른 단어로 찾아보세요.</div>') + '</div>' +
      '</div>';
  }

  /* ───────── 패턴 상세 시트 ───────── */
  function sheetPicks() {
    const s = S.sheet;
    return s ? s.picks : null;
  }
  function sheetAudioSummary(p) {
    const patOk = hasAudio(patAudioKey(p, null));
    const total = p.ex.length;
    const exN = p.ex.filter((_, i) => hasAudio(exAudioKey(p, i))).length;
    if (patOk && exN === total) return '패턴 대표 문장과 예문 ' + total + '개 모두 실제 mp3로 들을 수 있어요.';
    if (patOk && exN > 0) return '패턴 대표 문장과 예문 ' + exN + '개는 실제 mp3로, 나머지 ' + (total - exN) + '개 예문은 아직 준비 중이에요.';
    if (patOk) return '패턴 대표 문장은 실제 mp3로 들을 수 있어요. 예문 음성은 아직 준비 중이에요.';
    return '이 패턴의 음성은 아직 준비 중이에요.';
  }
  function openSheet(id) {
    if (!id) return;
    stopTts();
    S.sheet = { id: id, picks: [], showKana: true };
    renderSheet();
    const ns = $('#sheetHost .sheet'); if (ns) ns.scrollTop = 0;
  }
  function renderSheet() {
    const host = $('#sheetHost');
    if (!S.sheet) { host.innerHTML = ''; syncLock(); return; }
    const D = DATA();
    const idx = D.findIndex((x) => x.id === S.sheet.id);
    const p = D[idx];
    if (!p) { S.sheet = null; host.innerHTML = ''; return; }
    const oldSheet = host.querySelector('.sheet');
    const oldScroll = oldSheet && oldSheet.getAttribute('data-sid') === p.id ? oldSheet.scrollTop : 0;
    const picks = S.sheet.picks;
    const notDefault = !isDefaultPicks(p, picks);
    const sh = getShadow(p.id);
    const done = isDone(p.id);
    const st = statusOf(p);
    const kana = S.sheet.showKana;
    const isJa = L() === 'ja';

    const rateChips = [0.7, 0.85, 1, 1.15].map((r) =>
      '<button type="button" class="chip rate' + (S.rate === r ? ' on' : '') + '" data-act="rate" data-rate="' + r + '">' + (r === 1 ? '1.0x' : r + 'x') + '</button>').join('');

    const slots = p.sl.map((g, si) =>
      '<div class="stack" style="gap:6px"><div class="meta"><b>' + esc(g.l) + '</b></div><div class="chips">' +
      g.o.map((o, oi) => {
        const label = isJa ? (o.j + (o.ko ? ' · ' + o.ko : '')) : o;
        const isBase = oi === 0;
        const tip = isBase ? '기본 문장 · mp3 재생' : '바꿔 끼운 문장 · 글자 연습';
        return '<button type="button" class="chip slot' + (picks[si] === oi ? ' on' : '') + (isBase ? ' base' : '') + '" data-act="slot" data-si="' + si + '" data-oi="' + oi + '" title="' + tip + '" aria-label="' + esc(label) + ' — ' + tip + '">' +
          (isBase ? '<span class="chip-tag">🔊 기본</span>' : '') + esc(label) + '</button>';
      }).join('') + '</div></div>').join('');

    const exs = p.ex.map((ex, i) => {
      const hasEx = hasAudio(exAudioKey(p, i));
      const exBtn = hasEx
        ? '<button type="button" class="btn sm soft" data-act="say-ex" data-id="' + p.id + '" data-ei="' + i + '" data-key="ex-' + p.id + '-' + i + '" aria-label="예문 듣기">' + UI.vol + '듣기</button>'
        : '<button type="button" class="btn sm ghost tbd" data-act="say-ex" data-id="' + p.id + '" data-ei="' + i + '" data-key="ex-' + p.id + '-' + i + '" aria-label="예문 듣기 — 음성 준비 중">' + UI.vol + '<span class="tbd-tag">준비 중</span></button>';
      if (isJa) {
        return '<div class="ex"><div class="ex-head"><div class="grow"><div class="e">' + esc(ex.j) + '</div>' +
          (kana ? '<div class="kana">' + esc(ex.k) + '</div>' : '') +
          '<div class="pron">' + esc(ex.r) + '</div><div class="ko">' + esc(ex.ko) + '</div></div>' +
          exBtn + '</div></div>';
      }
      return '<div class="ex"><div class="ex-head"><div class="grow"><div class="e">' + esc(ex.e) + '</div>' +
        '<div class="ko">' + esc(ex.ko) + '</div><div class="tip">' + esc(ex.tip) + '</div></div>' +
        exBtn + '</div></div>';
    }).join('');
    const exAudioN = p.ex.filter((_, i) => hasAudio(exAudioKey(p, i))).length;

    const dots = Array.from({ length: 10 }).map((_, i) => '<i class="' + (i < sh ? 'on' : '') + '"></i>').join('');
    const anyPick = picks.some((x) => x != null);

    const kanaBlock = isJa
      ? '<div class="row wrap" style="margin-top:6px">' +
          (kana ? '<div class="kana">' + esc(anyPick ? slotPron(p, picks) : p.k) + '</div>' : '<div class="meta">히라가나 숨김</div>') +
          '<button type="button" class="btn sm ghost" data-act="toggle-kana">' + (kana ? '히라가나 숨기기' : '히라가나 보기') + '</button></div>' +
        '<div class="pron">' + esc(anyPick ? slotPronKo(p, picks) : p.r) + '</div>'
      : '<div class="pron" style="color:var(--accent)">발음 포인트 · ' + esc(p.t) + '</div>';

    const nuanceBlock = isJa
      ? '<div class="meta" style="font-weight:700;color:var(--text-2)">정중체 ↔ 친구 말투</div>' +
        '<div class="mean" style="color:var(--text)">' + esc(p.n) + '</div>' +
        '<div class="stack" style="gap:8px;margin-top:8px">' +
          '<div class="row"><span class="pill accent">정중체</span><span class="grow" style="font-weight:700">' + esc(patText(p, picks)) + '</span>' +
            '<button type="button" class="btn icon sm soft" data-act="say-pat" data-id="' + p.id + '" data-key="pat-' + p.id + '" aria-label="정중체 듣기">' + UI.vol + '</button></div>' +
          (kana ? '<div class="kana" style="margin-top:-4px">' + esc(anyPick ? slotPron(p, picks) : p.k) + '</div>' : '') +
          '<div class="row"><span class="pill">친구용</span><span class="grow" style="font-weight:700">' + esc(p.c.j) + '</span>' +
            '<button type="button" class="btn sm ghost tbd" data-act="say-text" data-text="' + esc(p.c.j) + '" data-key="cas-' + p.id + '" aria-label="친구 말투 듣기 — 음성 준비 중">' + UI.vol + '<span class="tbd-tag">준비 중</span></button></div>' +
          '<div class="kana" style="margin-top:-4px">' + esc(p.c.k) + ' · ' + esc(p.c.r) + '</div>' +
        '</div>'
      : '<div class="meta" style="font-weight:700;color:var(--text-2)">뉘앙스 · 언제 쓰나요</div>' +
        '<div class="mean" style="color:var(--text)">' + esc(p.n) + '</div>';

    const prev = idx > 0 ? D[idx - 1] : null;
    const next = idx >= 0 && idx < D.length - 1 ? D[idx + 1] : null;

    host.innerHTML = '<div class="sheet-wrap" data-act="backdrop">' +
      '<div class="sheet" data-sid="' + p.id + '" role="dialog" aria-modal="true" aria-label="패턴 상세">' +
        '<div class="sheet-head">' +
          '<button type="button" class="btn icon ghost" data-act="close-sheet" aria-label="닫기">' + UI.x + '</button>' +
          '<div class="ttl">No.' + p.no + ' · Day ' + p.day + ' · ' + stageShort(p.stage) + '</div>' +
          (st === 'done' ? '<span class="pill good">완료</span>' : st === 'review' ? '<span class="pill warn">복습 필요</span>' : '<span class="pill">새 표현</span>') +
        '</div>' +
        '<div class="pat-nav">' +
          '<button type="button" class="btn sm" data-act="pat-prev" data-id="' + (prev ? prev.id : '') + '"' + (prev ? '' : ' disabled') + '>' + UI.left + '이전 패턴</button>' +
          '<span class="meta">' + (idx + 1) + ' / ' + D.length + '</span>' +
          '<button type="button" class="btn sm" data-act="pat-next" data-id="' + (next ? next.id : '') + '"' + (next ? '' : ' disabled') + '>다음 패턴' + UI.chev + '</button>' +
        '</div>' +
        '<div class="sheet-body">' +
          '<div class="row wrap"><span class="meta">속도</span>' + rateChips + '</div>' +
          '<div class="block accent"><div class="scene"><div class="scene-ic big">' + iconSvg(p.ic) + '</div><div class="grow">' +
            '<div class="meta" style="font-weight:700">장면으로 기억하기</div><div class="scene-txt" style="font-size:15px;color:var(--text);font-weight:700">' + esc(p.sc) + '</div></div></div></div>' +
          '<div class="block">' +
            '<div class="pat lg">' + patHtml(p, picks) + '</div>' + kanaBlock +
            '<div class="mean" style="font-weight:700;color:var(--text)">' + esc(p.m) + '</div>' +
            '<div class="row" style="margin-top:10px">' +
              '<button type="button" class="btn primary" data-act="say-pat" data-id="' + p.id + '" data-key="pat-' + p.id + '">' + UI.vol + '패턴 듣기</button>' +
              '<button type="button" class="btn soft" data-act="say-all" data-id="' + p.id + '" data-rep="1" data-key="all-' + p.id + '">' + UI.play + '예문까지 전체 듣기</button>' +
            '</div>' +
            '<div class="row wrap" style="margin-top:8px">' +
              '<button type="button" class="btn sm" data-act="say-all" data-id="' + p.id + '" data-rep="3" data-key="all-' + p.id + '">3회 반복</button>' +
              '<button type="button" class="btn sm" data-act="say-all" data-id="' + p.id + '" data-rep="5" data-key="all-' + p.id + '">5회 반복</button>' +
              '<button type="button" class="btn sm ghost" data-act="stop">정지</button>' +
            '</div>' +
            '<div class="meta" id="sheetAudioNote" style="margin-top:8px">' + esc(sheetAudioSummary(p)) + '</div>' +
          '</div>' +
          '<div class="block soft">' + nuanceBlock + '</div>' +
          '<div class="block">' +
            '<div class="sec-title">단어 갈아 끼우기</div>' +
            '<div class="meta" style="margin-bottom:8px">칩을 누르면 문장이 바뀌어요. <b>🔊 기본</b> 칩(첫 번째)만 실제 mp3로 들려요. 바꿔 끼운 문장은 글자 연습이에요.</div>' +
            '<div class="stack" style="gap:10px">' + slots + '</div>' +
            (notDefault
              ? '<div class="block accent stack" style="gap:8px;margin-top:10px">' +
                  '<div class="meta" style="font-weight:800;color:var(--text)">지금은 바꿔 끼운 문장이에요. 바꿔 끼운 문장은 글자 연습이에요.</div>' +
                  '<button type="button" class="btn primary sm" data-act="say-base" data-id="' + p.id + '">' + UI.vol + '기본 문장 mp3로 듣기</button>' +
                '</div>'
              : '') +
            (anyPick ? '<button type="button" class="btn sm ghost" style="margin-top:8px" data-act="slot-reset">' + UI.redo + '기본 문장으로 되돌리기</button>' : '') +
          '</div>' +
          '<div class="block"><div class="sec-title">실전 예문 3 <span class="count">' + (exAudioN === p.ex.length ? '예문 음성 포함' : exAudioN > 0 ? '예문 음성 ' + exAudioN + '/' + p.ex.length : '음성 준비 중') + '</span></div>' + exs + '</div>' +
          '<div class="block">' +
            '<div class="sec-title">1분 쉐도잉 <span class="count">' + Math.min(10, sh) + ' / 10</span></div>' +
            '<div class="row spread" style="margin:6px 0 8px"><div class="counter-big">' + Math.min(10, sh) + '<small>/10</small></div>' + (sh >= 10 ? '<span class="stamp">' + UI.check + ' 10회 완료!</span>' : '<span class="meta">듣고 → 따라 말하고 → +1</span>') + '</div>' +
            '<div class="dots" aria-hidden="true">' + dots + '</div>' +
            '<div class="row wrap" style="margin-top:10px">' +
              '<button type="button" class="btn primary grow" data-act="shadow-add" data-id="' + p.id + '">따라 말했어요 +1</button>' +
              '<button type="button" class="btn soft" data-act="focus-open" data-id="' + p.id + '">' + UI.timer + '30초 집중 모드</button>' +
            '</div>' +
          '</div>' +
          '<div class="meta">아래 고정 바의 <b>완료</b>를 누르면 학습 완료로 표시되고 내일 첫 복습이 자동 예약돼요.</div>' +
          '<div id="patPromptSlot" style="display:flex"></div>' +
        '</div>' +
        '<div class="sheet-foot">' +
          '<button type="button" class="btn primary grow" data-act="shadow-add" data-id="' + p.id + '">쉐도잉 +1 (' + Math.min(10, sh) + '/10)</button>' +
          '<button type="button" class="btn soft" data-act="focus-open" data-id="' + p.id + '">30초 집중</button>' +
          '<button type="button" class="btn' + (done ? '' : ' primary') + '" data-act="done-toggle" data-id="' + p.id + '">' + (done ? '✓ 완료됨' : '완료') + '</button>' +
        '</div>' +
      '</div></div>';
    saveCtx({ lang: L(), kind: 'pattern', patternId: p.id, no: p.no, pattern: patText(p, null), meaning: p.m, scene: p.sc });
    mountPrompt('#patPromptSlot', L() === 'en' ? 'prPatEn' : 'prPatJa');
    const ns = host.querySelector('.sheet');
    if (ns && oldScroll) ns.scrollTop = oldScroll;
    syncLock();
  }

  /* ───────── 30초 집중 모드 ───────── */
  let focusTimer = null;
  function focusAudio(id) {
    const p = DATA().find((x) => x.id === id);
    if (!p) return;
    const it = patItem(p, null);
    if (!it.akey) return;
    playSequence([it], { key: 'focus-audio-' + id, repeat: 40 });
  }
  function renderFocus() {
    const host = $('#overlayHost');
    if (!S.focus) { if (focusTimer) { clearInterval(focusTimer); focusTimer = null; } if (!S.rp) host.innerHTML = ''; syncLock(); return; }
    const p = DATA().find((x) => x.id === S.focus.id);
    if (!p) { S.focus = null; host.innerHTML = ''; return; }
    const f = S.focus;
    const sh = getShadow(p.id);
    const min = Math.min(10, sh);
    const isJa = L() === 'ja';
    const rateChips = [0.7, 0.85, 1, 1.15].map((r) =>
      '<button type="button" class="chip rate' + (S.rate === r ? ' on' : '') + '" data-act="rate" data-rate="' + r + '">' + (r === 1 ? '1.0x' : r + 'x') + '</button>').join('');
    const phaseTitle = f.phase === 'follow' ? '지금 소리 내서 따라 말하세요!' : f.phase === 'done' ? '30초 집중 완료!' : '① 듣기 — 귀에 문장을 붙여요';
    const phaseSub = f.phase === 'follow' ? '② 따라 말하기 30초 — 큰 글씨를 보며 입으로 그대로 말해요.'
      : f.phase === 'done' ? '잘했어요! 아래 +1 버튼으로 쉐도잉 횟수를 채워 두세요.'
      : (f.running ? '② MP3가 자동으로 반복 재생돼요. 귀만 쓰세요.' : '타이머 시작을 누르면 30초 동안 MP3가 반복 재생돼요.');
    const pct = f.phase === 'done' ? 100 : Math.max(0, Math.min(100, Math.round((30 - f.left) / 30 * 100)));
    const runLabel = f.running ? '일시정지' : (f.phase === 'follow' ? '따라 말하기 시작' : '타이머 시작');
    host.innerHTML = '<div class="focus ' + f.phase + '" role="dialog" aria-modal="true" aria-label="30초 집중 모드">' +
      '<div class="f-top">' +
        '<button type="button" class="btn icon ghost" data-act="focus-close" aria-label="닫기">' + UI.x + '</button>' +
        '<div class="f-title">30초 집중 모드</div><span></span>' +
      '</div>' +
      '<div class="scroll-x f-rate">' + rateChips + '</div>' +
      '<div class="f-main">' +
        '<div class="scene-ic big" style="margin:0 auto">' + iconSvg(p.ic) + '</div>' +
        '<div class="scene-txt" style="text-align:center">' + esc(p.sc) + '</div>' +
        '<div class="f-pat">' + patHtml(p, null) + '</div>' +
        (isJa ? '<div class="f-kana">' + esc(p.k) + '</div><div class="f-pron">' + esc(p.r) + '</div>' : '<div class="f-pron">' + esc(p.t) + '</div>') +
        '<div class="mean">' + esc(p.m) + '</div>' +
        '<div class="f-phase-box ' + f.phase + '"><div class="phase">' + phaseTitle + '</div><div class="meta">' + phaseSub + '</div></div>' +
        (f.phase !== 'done' ? '<div class="timer" id="focusTimer">' + f.left + '</div>' : '<div><span class="stamp">' + UI.check + ' 완료</span></div>') +
        '<div class="bar" aria-label="30초 진행"><i style="width:' + pct + '%"></i></div>' +
        '<div class="row" style="justify-content:center;gap:10px;flex-wrap:wrap">' +
          (f.phase !== 'done'
            ? '<button type="button" class="btn primary" data-act="focus-run">' + runLabel + '</button>'
            : '<button type="button" class="btn primary" data-act="shadow-add" data-id="' + p.id + '">따라 말했어요 +1 (' + min + '/10)</button>') +
          '<button type="button" class="btn soft" data-act="say-pat" data-id="' + p.id + '" data-rep="1" data-key="pat-' + p.id + '">' + UI.vol + '패턴 듣기</button>' +
          (f.phase !== 'done' ? '<button type="button" class="btn" data-act="shadow-add" data-id="' + p.id + '">+1 (' + min + '/10)</button>' : '') +
          '<button type="button" class="btn ghost" data-act="focus-reset">' + UI.redo + '다시</button>' +
        '</div>' +
        '<div class="meta">① 30초 듣기(MP3 자동 반복) → ② 30초 따라 말하기 → 완료하면 +1로 횟수를 채워요.</div>' +
      '</div></div>';
    syncLock();
  }
  function focusTick() {
    if (!S.focus || !S.focus.running) return;
    S.focus.left--;
    if (S.focus.left <= 0) {
      if (S.focus.phase === 'listen') { S.focus.phase = 'follow'; S.focus.left = 30; stopTts(); }
      else if (S.focus.phase === 'follow') { S.focus.phase = 'done'; S.focus.left = 0; S.focus.running = false; if (focusTimer) { clearInterval(focusTimer); focusTimer = null; } stopTts(); }
    }
    renderFocus();
  }

  /* ───────── 롤플레이 ───────── */
  function renderRoleplay() {
    const list = RP();
    const cards = list.map((sc) => {
      const rec = lsJSON(PK('rp', sc.key), null);
      return '<button type="button" class="rp-card" data-act="rp-open" data-id="' + sc.id + '">' +
        '<span class="scene-ic">' + iconSvg(sc.ic) + '</span>' +
        '<span class="grow"><div class="t">' + esc(sc.title) + '</div><div class="s">' + esc(sc.sub) + '</div>' +
        '<div class="meta">' + esc(sc.lv) + ' · ' + sc.turns.length + '턴' + (rpHasAudio(sc) ? ' · 🔊 mp3' : '') + (rec && rec.done ? ' · <b style="color:var(--good)">완료</b>' : '') + '</div></span>' +
        '<span class="pill' + (rec && rec.done ? ' good' : ' accent') + '">' + (rec && rec.done ? '다시' : '시작') + '</span>' +
        '</button>';
    }).join('');
    const doneN = list.filter((sc) => { const r = lsJSON(PK('rp', sc.key), null); return r && r.done; }).length;
    $('#view').innerHTML = '<div class="stack">' +
      '<section class="card stack">' +
        '<div class="sec-title">5분 실전 롤플레이 <span class="count">' + doneN + ' / ' + list.length + ' 완료</span></div>' +
        '<div class="meta">미션 카드로 목표를 보고 시작해요. 매 턴 보기 <b>A·B·C</b> 위치가 섞여 나오고, 답을 고르면 뉘앙스 배지와 표현 비교 카드로 더 자연스러운 말을 확인해요. 5턴을 마치면 전체 대화 대본이 정리돼요.</div>' +
      '</section>' +
      '<div class="rp-list">' + cards + '</div>' +
    '</div>';
  }
  function rpNow() {
    if (!S.rp) return null;
    const sc = RP().find((x) => x.id === S.rp.id);
    return sc ? { sc: sc, st: S.rp } : null;
  }
  function rpHasAudio(sc) { return !!sc && hasAudio(rpAudioKey(sc, 'turn', 0)); }
  function rpHasAllAudio(sc) {
    if (!sc || !sc.turns || !sc.turns.length) return false;
    for (let i = 0; i < sc.turns.length; i++) { if (!hasAudio(rpAudioKey(sc, 'turn', i))) return false; }
    return hasAudio(rpAudioKey(sc, 'close', 0));
  }
  function rpSpeechNote(sc) {
    return rpHasAudio(sc)
      ? '이 상황은 원어민 대사 5턴과 마무리 멘트를 실제 mp3로 들을 수 있어요.'
      : '이 상황의 원어민 대사 mp3는 아직 준비 중이에요. 대사는 글자로 보며 진행해요.';
  }
  function rpChoiceBadge(lv) {
    if (lv === '원어민') return '<span class="pill good">⭐ 원어민 추천</span>';
    if (lv === '초급') return '<span class="pill">초급 직역</span>';
    return '<span class="pill accent">정중·응용</span>';
  }
  function rpKeywords(t) {
    const text = String(t || '');
    if (L() === 'en') {
      const stop = { i: 1, a: 1, an: 1, the: 1, to: 1, of: 1, for: 1, is: 1, am: 1, are: 1, it: 1, this: 1, that: 1, my: 1, your: 1, me: 1, and: 1, or: 1, in: 1, on: 1, at: 1, with: 1, can: 1, could: 1, would: 1, do: 1, does: 1, be: 1, have: 1, has: 1, get: 1, please: 1, thanks: 1, thank: 1, you: 1, we: 1, he: 1, she: 1, they: 1, "i'm": 1, "it's": 1, there: 1, here: 1, some: 1, any: 1, not: 1 };
      const ws = text.toLowerCase().match(/[a-z']+/g) || [];
      const seen = {}; let out = [];
      ws.forEach((w) => { if (w.length < 3 || stop[w] || seen[w]) return; seen[w] = 1; out.push(w); });
      if (!out.length) {
        const stop2 = { to: 1, i: 1, a: 1, an: 1, the: 1, is: 1, am: 1, are: 1, it: 1, my: 1, your: 1, me: 1, on: 1, at: 1, in: 1, of: 1, and: 1, or: 1, do: 1, be: 1, we: 1, "i'm": 1, "it's": 1 };
        ws.forEach((w) => { if (w.length < 2 || stop2[w] || seen[w]) return; seen[w] = 1; out.push(w); });
      }
      return out.sort((a, b) => b.length - a.length).slice(0, 3);
    }
    const ws = text.match(/[ァ-ヶー]{2,}|[一-龥]{2,}|[ぁ-ん]{3,}/g) || [];
    const seen = {}; const out = [];
    ws.forEach((w) => { if (seen[w]) return; seen[w] = 1; out.push(w); });
    return out.slice(0, 3);
  }
  function rpKeywordFeedback(input, bestText) {
    const kws = rpKeywords(bestText);
    if (!kws.length) return { kws: [], hit: 0, all: true };
    const norm = String(input || '').toLowerCase().replace(/\s+/g, ' ');
    let hit = 0;
    const res = kws.map((k) => { const ok = norm.indexOf(k.toLowerCase()) >= 0; if (ok) hit++; return { k: k, ok: ok }; });
    return { kws: res, hit: hit, all: hit === kws.length };
  }
  function rpListenBtn(sc, kind, idx, key, label) {
    const it = rpItem(sc, kind, idx);
    const cls = it.akey ? 'btn sm soft' : 'btn sm ghost tbd';
    const tag = it.akey ? '' : '<span class="tbd-tag">준비 중</span>';
    const aria = it.akey ? label : label + ' — 음성 준비 중';
    return '<button type="button" class="' + cls + '" data-act="say-rp" data-id="' + esc(sc.id) + '" data-rp="' + kind + '" data-turn="' + idx + '" data-key="' + key + '" aria-label="' + aria + '">' + UI.vol + label + tag + '</button>';
  }
  function rpMissionHtml(sc, turns) {
    const isJa = L() === 'ja';
    const previews = [turns[0], turns[1] || turns[0]].filter(Boolean)
      .map((t) => t.ch.find((c) => c.best) || t.ch[1]).filter(Boolean);
    return '<div class="card stack" style="text-align:left">' +
      '<div class="rp-mission-ic"><div class="scene-ic big">' + iconSvg(sc.ic) + '</div></div>' +
      '<div class="pat lg" style="text-align:center">' + esc(sc.title) + '</div>' +
      '<div class="meta" style="text-align:center">' + esc(sc.lv) + ' · ' + turns.length + '턴 · ' + esc(sc.sub) + '</div>' +
      '<div class="sec-title">' + UI.target + ' 오늘의 미션</div>' +
      '<div class="mission-goal">' +
        '<div class="mission-step"><b>1</b><span>목표: ' + esc(sc.desc) + '</span></div>' +
        '<div class="mission-step"><b>2</b><span>매 턴 보기 A·B·C 중 하나로 답하거나 직접 입력해요. 보기 위치는 매번 섞여요.</span></div>' +
        '<div class="mission-step"><b>3</b><span>5턴 완주 후 전체 대화 대본과 핵심 표현으로 복습해요.</span></div>' +
      '</div>' +
      '<div class="sec-title">' + UI.spark + ' 핵심 사용 패턴 미리보기</div>' +
      '<div class="pat-preview">' + previews.map((x) => '<div class="pv">' + esc(x.t) + (isJa && x.r ? '<div class="kana">' + esc(x.r) + '</div>' : '') + '</div>').join('') + '</div>' +
      '<div class="meta">' + esc(rpSpeechNote(sc)) + '</div>' +
      '<button type="button" class="btn primary block" data-act="rp-begin">' + UI.play + '롤플레이 시작</button>' +
      '<button type="button" class="btn ghost block" data-act="rp-close">다른 상황 고르기</button>' +
    '</div>';
  }
  function renderRp() {
    const host = $('#overlayHost');
    if (!S.rp) { host.innerHTML = ''; syncLock(); return; }
    const ctx = rpNow();
    if (!ctx) { S.rp = null; host.innerHTML = ''; return; }
    const sc = ctx.sc, st = ctx.st;
    const isJa = L() === 'ja';
    const turns = sc.turns;
    const done = st.phase === 'done';
    const mission = st.phase === 'mission';
    const prog = turns.map((_, i) => '<i class="' + (i < st.turn || done ? 'on' : '') + '"></i>').join('');
    let body = '';

    if (mission) {
      body += rpMissionHtml(sc, turns);
    } else {
      // 지난 대화 기록
      st.history.forEach((h) => {
        body += '<div class="bubble"><div class="who">' + esc(h.s) + '</div><div class="say">' + esc(h.say) + '</div>' +
          (h.kana ? '<div class="kana">' + esc(h.kana) + '</div>' : '') +
          (h.r ? '<div class="pron">' + esc(h.r) + '</div>' : '') +
          '<div class="ko">' + esc(h.ko) + '</div></div>' +
          '<div class="mine"><div class="say">' + esc(h.mine) + '</div>' + (h.mineR ? '<div class="r meta">' + esc(h.mineR) + '</div>' : '') + '</div>';
      });

      if (!done) {
        const t = turns[st.turn];
        body += '<div class="bubble"><div class="who">' + esc(t.s) + '</div><div class="say">' + esc(t.say) + '</div>' +
          (isJa ? '<div class="kana">' + esc(t.kana || '') + '</div><div class="pron">' + esc(t.r || '') + '</div>' : '') +
          '<div class="ko">' + esc(t.ko) + '</div>' +
          (t.tip ? '<div class="tip">' + esc(t.tip) + '</div>' : '') +
          '<div class="row" style="margin-top:8px">' +
            rpListenBtn(sc, 'turn', st.turn, 'rp-npc-' + st.turn, '다시 듣기') +
          '</div></div>';

        if (st.phase === 'choose') {
          if (!st.order) st.order = shuffleArr(t.ch.map((_, i) => i));
          body += '<div class="meta" style="font-weight:700;color:var(--text-2)">내 차례 — 어떻게 말할까요? (보기 위치는 매번 섞여요)</div>' +
            st.order.map((ci, pos) => {
              const c = t.ch[ci];
              return '<button type="button" class="choice" data-act="rp-choice" data-i="' + ci + '">' +
                '<span class="lvl-tag">보기 ' + ('ABC'.charAt(pos) || (pos + 1)) + '</span><span class="t">' + esc(c.t) + '</span>' +
                (isJa && c.r ? '<span class="r">' + esc(c.r) + '</span>' : '') + '</button>';
            }).join('') +
            '<div class="block soft stack" style="gap:8px">' +
              '<div class="meta" style="font-weight:700">직접 타이핑해서 말해 보기 — 추천 표현과 키워드를 비교해 드려요</div>' +
              '<div class="row"><input id="rpFree" class="field grow" type="text" placeholder="' + (isJa ? '일본어로 직접 입력…' : '영어로 직접 입력…') + '" aria-label="직접 답변 입력">' +
                '<button type="button" class="btn primary" data-act="rp-free">말하기</button></div>' +
            '</div>';
        } else if (st.phase === 'feedback') {
          const fb = st.fb;
          body += '<div class="mine"><div class="say">' + esc(st.mine) + '</div></div>' +
            '<div class="fb ' + (fb.cls === 'good' ? 'good' : 'warn') + '">' +
              '<div class="h">' + esc(fb.h) + '</div><div class="b">' + esc(fb.b) + '</div>' +
              (fb.kw ? '<div class="kw-list" style="margin-top:8px">' + fb.kw.kws.map((k) => '<span class="kw ' + (k.ok ? 'ok' : 'no') + '">' + (k.ok ? '✓ ' : '✗ ') + esc(k.k) + '</span>').join('') + '</div>' : '') +
              (fb.kw ? '<div class="meta" style="margin-top:6px">' + (fb.kw.all ? '핵심 표현을 모두 넣었어요!' : '빠진 핵심 표현: ' + fb.kw.kws.filter((k) => !k.ok).map((k) => k.k).join(', ')) + '</div>' : '') +
            '</div>' +
            '<div class="sec-title">' + UI.flip + ' 표현 비교</div>' +
            '<div class="stack" style="gap:6px">' +
              st.order.map((ci) => {
                const c = t.ch[ci];
                return '<div class="cmp' + (c.best ? ' best' : '') + (ci === st.pickIdx ? ' picked' : '') + '">' +
                  '<div class="row1">' + rpChoiceBadge(c.lv) + (ci === st.pickIdx ? '<span class="pill accent">내 선택</span>' : '') + '</div>' +
                  '<div class="t">' + esc(c.t) + '</div>' + (isJa && c.r ? '<div class="kana">' + esc(c.r) + '</div>' : '') +
                  '<div class="fb">' + esc(c.fb) + '</div></div>';
              }).join('') +
            '</div>' +
            '<div class="row"><button type="button" class="btn primary block" data-act="rp-next">' + (st.turn + 1 >= turns.length ? '롤플레이 마치기' : '다음 턴으로') + '</button></div>';
        }
      } else {
        const allAudio = rpHasAllAudio(sc);
        body += '<div class="card stack" style="text-align:center">' +
          '<div><span class="stamp">' + UI.check + ' 5턴 롤플레이 완료!</span></div>' +
          '<div class="pat lg">' + esc(sc.title) + '</div>' +
          '<div class="meta">원어민 추천 선택 ' + st.best + ' / ' + turns.length + ' · ' + esc(sc.lv) + '</div>' +
        '</div>' +
        '<div class="sec-title">' + UI.chat + ' 전체 대화 대본 다시 보기</div>' +
        '<div class="recap">' +
          st.history.map((h) => '<div class="bubble"><div class="who">' + esc(h.s) + '</div><div class="say">' + esc(h.say) + '</div>' +
            (h.kana ? '<div class="kana">' + esc(h.kana) + '</div>' : '') +
            (h.r ? '<div class="pron">' + esc(h.r) + '</div>' : '') +
            '<div class="ko">' + esc(h.ko) + '</div></div>' +
            '<div class="mine"><div class="say">' + esc(h.mine) + '</div></div>').join('') +
          '<div class="bubble"><div class="who">' + esc(turns[turns.length - 1].s) + '</div><div class="say">' + esc(sc.close) + '</div>' +
            (hasAudio(rpAudioKey(sc, 'close', 0)) ? '<div class="row" style="margin-top:8px">' + rpListenBtn(sc, 'close', 0, 'rp-close-' + sc.id, '마무리 듣기') + '</div>' : '') +
            '<div class="ko">' + esc(sc.closeKo) + '</div></div>' +
        '</div>' +
        '<div class="row wrap" style="justify-content:center">' +
          (allAudio ? '<button type="button" class="btn soft" data-act="say-rp-all" data-id="' + sc.id + '" data-key="rpall-' + sc.id + '">' + UI.vol + '전체 대화 mp3 연속 듣기</button>' : '') +
          '<button type="button" class="btn" data-act="rp-restart">' + UI.redo + '다시 도전(선택지 섞기)</button>' +
        '</div>' +
        '<div id="rpPromptSlot" style="display:flex;justify-content:center"></div>';
      }
    }

    host.innerHTML = '<div class="rp-overlay" role="dialog" aria-modal="true" aria-label="롤플레이 시뮬레이터">' +
      '<div class="rp-head">' +
        '<button type="button" class="btn icon ghost" data-act="rp-close" aria-label="닫기">' + UI.x + '</button>' +
        '<div class="ttl">' + esc(sc.title) + ' · ' + esc(sc.sub) + '</div>' +
        '<div class="rp-prog" aria-hidden="true">' + prog + '</div>' +
      '</div>' +
      '<div class="rp-body">' + body + '</div></div>';
    if (done) {
      saveCtx({ lang: L(), kind: 'roleplay', scenarioKey: sc.key, title: sc.title, sub: sc.sub, turns: turns.length, best: st.best });
      mountPrompt('#rpPromptSlot', L() === 'en' ? 'prRpEn' : 'prRpJa');
    }
    syncLock();
  }
  function rpAutoSpeak() {
    const ctx = rpNow(); if (!ctx) return;
    const st = ctx.st;
    if (st.phase !== 'choose') return;
    const it = rpItem(ctx.sc, 'turn', st.turn);
    if (!it.akey) return;
    playSequence([it], { key: 'rp-npc-' + st.turn, repeat: 1 });
  }
  function rpBegin() {
    const ctx = rpNow(); if (!ctx) return;
    const st = ctx.st, sc = ctx.sc;
    stopTts();
    st.phase = 'choose'; st.turn = 0;
    st.order = shuffleArr(sc.turns[0].ch.map((_, i) => i));
    renderRp();
    rpAutoSpeak();
  }
  function rpChoose(i) {
    const st = S.rp; if (!st || st.phase !== 'choose') return;
    const ctx = rpNow(); const t = ctx.sc.turns[st.turn];
    const c = t.ch[i]; if (!c) return;
    const best = t.ch.find((x) => x.best) || t.ch[1];
    st.pickIdx = i;
    st.mine = c.t;
    st.mineR = c.r || '';
    st.phase = 'feedback';
    if (c.best) { st.best++; st.fb = { h: '딱 원어민 표현이에요!', cls: 'good', b: c.fb }; }
    else { st.fb = { h: '이렇게 말하면 더 자연스러워요!', cls: 'warn', b: c.fb }; }
    renderRp();
  }
  function rpFree() {
    const st = S.rp; if (!st || st.phase !== 'choose') return;
    const inp = $('#rpFree');
    const val = inp ? inp.value.trim() : '';
    if (!val) { toast('한 문장이라도 직접 입력해 보세요.'); if (inp) inp.focus(); return; }
    const ctx = rpNow(); const t = ctx.sc.turns[st.turn];
    const best = t.ch.find((x) => x.best) || t.ch[1];
    const kw = rpKeywordFeedback(val, best.t);
    const hasKw = kw.kws.length > 0;
    st.pickIdx = -1;
    st.mine = val;
    st.mineR = '';
    st.phase = 'feedback';
    st.fb = { h: (hasKw && kw.all) ? '핵심 표현을 다 넣었어요! 좋아요.' : '직접 말해 봤어요! 좋은 도전이에요.', cls: (hasKw && kw.all) ? 'good' : 'warn', b: hasKw ? best.fb : best.fb + ' (짧은 표현이라 키워드 대신 추천 표현과 비교해 보세요.)', rec: best.t, recR: best.r || '', kw: hasKw ? kw : null };
    renderRp();
  }
  function rpNext() {
    const st = S.rp; if (!st) return;
    const ctx = rpNow(); const sc = ctx.sc;
    const t = sc.turns[st.turn];
    st.history.push({ s: t.s, say: t.say, kana: t.kana, r: t.r, ko: t.ko, mine: st.mine, mineR: st.mineR });
    if (st.turn + 1 >= sc.turns.length) {
      st.phase = 'done';
      lsSet(PK('rp', sc.key), JSON.stringify({ done: 1, at: todayStr(), best: st.best }));
      touchStudy('rp');
      renderRp(); renderTop();
      return;
    }
    st.turn++; st.phase = 'choose'; st.mine = ''; st.mineR = ''; st.fb = null; st.pickIdx = -1;
    st.order = shuffleArr(sc.turns[st.turn].ch.map((_, i) => i));
    renderRp(); renderTop();
    rpAutoSpeak();
  }
  function rpOpen(id) {
    const sc = RP().find((x) => x.id === id); if (!sc) return;
    stopTts();
    S.rp = { id: id, turn: 0, phase: 'mission', best: 0, mine: '', mineR: '', fb: null, history: [], order: null, pickIdx: -1 };
    saveCtx({ lang: L(), kind: 'roleplay', scenarioKey: sc.key, title: sc.title, sub: sc.sub, turns: sc.turns.length, best: 0 });
    renderRp();
  }
  function rpRestart() {
    if (!S.rp) return;
    const id = S.rp.id;
    const sc = RP().find((x) => x.id === id); if (!sc) return;
    stopTts();
    S.rp = { id: id, turn: 0, phase: 'choose', best: 0, mine: '', mineR: '', fb: null, history: [], order: shuffleArr(sc.turns[0].ch.map((_, i) => i)), pickIdx: -1 };
    renderRp();
    rpAutoSpeak();
  }

  /* ───────── 일기·복습 탭 ───────── */
  function diaryOf(date) { return lsJSON(PK('diary', date), { a: '', b: '', c: '' }); }
  const QUIZ_N = 5;
  const QUIZ_MODES = [
    { id: 'scene', label: '장면 보고 말하기' },
    { id: 'listen', label: '소리 듣고 맞히기' },
    { id: 'blank', label: '빈칸 패턴 완성' }
  ];
  const QUIZ_DESC = {
    scene: '장면 그림과 상황 설명만 보고 원어로 떠올려요. 한국어 뜻은 기본 숨김, 필요하면 1·2단계 힌트를 쓰세요.',
    listen: '원어민 mp3를 듣고 4지선다 한국어 뜻을 골라요. 듣기 반응 속도를 길러요.',
    blank: '문장 속 핵심 빈칸에 들어갈 말을 4지선다로 완성해요. 정답을 고르면 바로 mp3로 확인해요.'
  };
  function quizModeLabel(m) { const x = QUIZ_MODES.find((z) => z.id === m); return x ? x.label : '장면 보고 말하기'; }
  function quizQueue() {
    const t = todayStr();
    const due = dueList();
    let q = due.slice();
    const seen = {}; q.forEach((p) => { seen[p.id] = 1; });
    const extra = DATA().filter((p) => !seen[p.id] && (isDone(p.id) || p.day <= dayNum())).slice(-14).reverse();
    q = q.concat(extra);
    q.forEach((p) => { seen[p.id] = 1; });
    if (q.length < 10) {
      DATA().forEach((p) => { if (q.length < 10 && !seen[p.id]) { seen[p.id] = 1; q.push(p); } });
    }
    return q.slice(0, 12).map((p) => p.id);
  }
  function newQuiz(mode, queue) {
    return { mode: mode || 'scene', queue: queue.slice(0, QUIZ_N), i: 0, revealed: false, hint: 0, hideKo: true,
      autoPlay: true, answered: false, chosen: -1, correctN: 0, gradedN: 0, missed: [], finished: false, card: null };
  }
  function makeQuizCard(p, mode) {
    if (mode === 'listen') {
      const uniq = Array.from(new Set(DATA().filter((x) => x.id !== p.id && x.m !== p.m).map((x) => x.m)));
      const wrong = [];
      while (wrong.length < 3 && uniq.length) { const k = Math.floor(Math.random() * uniq.length); wrong.push(uniq.splice(k, 1)[0]); }
      const opts = shuffleArr([{ t: p.m, ok: true }].concat(wrong.map((t) => ({ t: t, ok: false }))));
      return { kind: 'listen', opts: opts, correctIdx: opts.findIndex((o) => o.ok) };
    }
    // blank: 첫 번째 슬롯의 기본 답을 빈칸으로
    const si = 0;
    const g = p.sl[si];
    const baseText = slotPick(p, si, 0);
    const texts = [baseText];
    g.o.forEach((_, oi) => { if (oi > 0) { const v = slotPick(p, si, oi); if (texts.indexOf(v) < 0) texts.push(v); } });
    const pool = [];
    DATA().forEach((x) => { if (x.id === p.id) return; x.sl.forEach((gg) => gg.o.forEach((_, oi) => { const v = slotPick(x, 0, oi); if (v && v.length <= 24) pool.push(v); })); });
    const uniq = Array.from(new Set(pool)).filter((v) => texts.indexOf(v) < 0);
    while (texts.length < 4 && uniq.length) { const k = Math.floor(Math.random() * uniq.length); texts.push(uniq.splice(k, 1)[0]); }
    const opts = shuffleArr(texts.slice(0, 4).map((t) => ({ t: t, ok: t === baseText })));
    return { kind: 'blank', opts: opts, correctIdx: opts.findIndex((o) => o.ok), slotIdx: si };
  }
  function patBlankHtml(p, si) {
    const tok = blankTok(); const parts = p.p.split(tok);
    let html = esc(parts[0]);
    for (let i = 1; i < parts.length; i++) {
      if (i - 1 === si) html += '<span class="blank">' + (L() === 'en' ? '_____' : '＿＿＿') + '</span>';
      else html += '<span class="fill">' + esc(slotPick(p, i - 1, 0)) + '</span>';
      html += esc(parts[i]);
    }
    return html;
  }
  function startQuiz(mode) {
    const m = mode || S.quizMode || 'scene';
    S.quizMode = m;
    S.quiz = newQuiz(m, quizQueue());
    S.tab = 'review';
    renderTabs();
    render();
    quizAutoplay();
  }
  function quizAutoplay() {
    const q = S.quiz; if (!q || q.finished || !q.autoPlay) return;
    if (q.mode !== 'listen' || q.answered) return;
    const p = DATA().find((x) => x.id === q.queue[q.i]); if (!p) return;
    const it = patItem(p, null);
    if (it.akey) playSequence([it], { key: 'quiz-q-' + p.id, repeat: 1 });
  }
  function quizSceneHint(p, level) {
    if (level === 1) {
      if (L() === 'en') { const w = patText(p, null).split(/\s+/)[0] || ''; return '첫 단어: ' + w; }
      const h = String(p.k || '').replace(/[＿_]+/g, '').slice(0, 2);
      return '첫 글자: ' + h + '…';
    }
    if (L() === 'en') return '발음 힌트: ' + p.t;
    return '발음 힌트: ' + p.r;
  }
  function quizModeChips(cur) {
    return QUIZ_MODES.map((m) => '<button type="button" class="chip' + (cur === m.id ? ' on' : '') + '" data-act="quiz-mode" data-m="' + m.id + '">' + esc(m.label) + '</button>').join('');
  }
  function renderQuizBlock() {
    const q = S.quiz;
    if (!q) {
      const mode = S.quizMode || 'scene';
      return '<section class="card stack" id="quizSec">' +
        '<div class="sec-title">' + UI.flip + ' 장면 연상 퀴즈 <span class="count">복습 대기 ' + dueList().length + '</span></div>' +
        '<div class="quiz-modes" role="group" aria-label="퀴즈 학습 모드">' + quizModeChips(mode) + '</div>' +
        '<div class="meta">' + esc(QUIZ_DESC[mode] || '') + '</div>' +
        '<div class="meta">한 판에 <b>5문제</b> · 결과에 따라 1→3→7→14→30일 간격 복습이 자동으로 다시 잡혀요.</div>' +
        '<button type="button" class="btn primary block" data-act="quiz-start">' + UI.flip + esc(quizModeLabel(mode)) + ' 시작</button>' +
      '</section>';
    }
    if (q.finished) {
      const pct = q.gradedN ? Math.round(q.correctN / q.gradedN * 100) : 0;
      const missedHtml = q.missed.length
        ? '<div class="block soft stack" style="gap:0;text-align:left"><div class="sec-title">' + UI.spark + ' 헷갈린 표현 <span class="count">' + q.missed.length + '</span></div>' +
            q.missed.map((id) => {
              const p = DATA().find((x) => x.id === id); if (!p) return '';
              return '<div class="miss-row"><span class="mini-ic" style="width:34px;height:34px;border-radius:10px;background:var(--accent-soft);color:var(--accent);display:grid;place-items:center;flex:none">' + iconSvg(p.ic) + '</span>' +
                '<span class="grow"><b style="display:block;font-size:14px">' + esc(patPlain(p)) + '</b><span class="meta">' + esc(p.m) + '</span></span></div>';
            }).join('') +
          '</div>'
        : '<div class="meta">헷갈린 표현이 없어요. 완벽해요!</div>';
      return '<section class="card stack" id="quizSec" style="text-align:center">' +
        '<div><span class="stamp">' + UI.check + ' ' + esc(quizModeLabel(q.mode)) + ' 완료!</span></div>' +
        '<div class="pat lg">정답 ' + q.correctN + ' / ' + q.gradedN + ' · ' + pct + '%</div>' +
        '<div class="bar" aria-label="정답률"><i style="width:' + pct + '%"></i></div>' +
        missedHtml +
        '<div class="meta">헷갈린 표현은 내일, 맞힌 표현은 3·7·14·30일 간격으로 복습에 자동 예약됐어요.</div>' +
        '<div class="row wrap" style="justify-content:center">' +
          (q.missed.length ? '<button type="button" class="btn primary" data-act="quiz-wrong-again">' + UI.redo + '틀린 것만 다시 풀기</button>' : '') +
          '<button type="button" class="btn grow" data-act="quiz-restart">' + UI.redo + '한 번 더</button>' +
          '<button type="button" class="btn grow" data-act="quiz-exit">오늘 탭으로</button>' +
        '</div>' +
      '</section>';
    }
    const p = DATA().find((x) => x.id === q.queue[q.i]);
    if (!p) { S.quiz = null; return renderQuizBlock(); }
    const isJa = L() === 'ja';
    const total = q.queue.length;
    const doneN = q.i + (q.answered && q.mode !== 'scene' ? 1 : 0);
    const pctBar = Math.round(doneN / total * 100);

    let cardHtml = '';
    if (q.mode === 'scene') {
      if (!q.revealed) {
        cardHtml = '<div class="scene-ic big">' + iconSvg(p.ic) + '</div>' +
          '<div class="sc">' + esc(p.sc) + '</div>' +
          '<div class="meta">' + stageShort(p.stage) + ' · No.' + p.no + (q.hideKo ? '' : ' · ' + esc(p.m)) + '</div>' +
          '<div class="meta" style="color:var(--accent);font-weight:700">' + (q.hideKo ? '뜻은 숨김 — 장면을 보고 원어로 떠올려 봐요' : '뜻을 보며 문장을 떠올려 봐요') + '</div>' +
          '<div class="row wrap" style="justify-content:center">' +
            '<button type="button" class="btn sm' + (q.hint >= 1 ? ' soft' : '') + '" data-act="quiz-hint" data-h="1">① 힌트 첫 단어</button>' +
            '<button type="button" class="btn sm' + (q.hint >= 2 ? ' soft' : '') + '" data-act="quiz-hint" data-h="2">② 힌트 발음</button>' +
          '</div>' +
          (q.hint >= 1 ? '<div class="block soft hint-box">' + esc(quizSceneHint(p, 1)) + '</div>' : '') +
          (q.hint >= 2 ? '<div class="block soft hint-box">' + esc(quizSceneHint(p, 2)) + '</div>' : '') +
          '<button type="button" class="btn primary block" data-act="quiz-flip">' + UI.flip + '뒤집어서 확인</button>';
      } else {
        cardHtml = '<div class="scene-ic big">' + iconSvg(p.ic) + '</div>' +
          '<div class="ans">' + patHtml(p, null) + '</div>' +
          (isJa ? '<div class="kana">' + esc(p.k) + '</div><div class="pron">' + esc(p.r) + '</div>' : '<div class="pron">' + esc(p.t) + '</div>') +
          '<div class="mean" style="font-weight:700;color:var(--text)">' + esc(p.m) + '</div>' +
          '<div class="block soft" style="text-align:left">' +
            '<div class="e" style="font-weight:700">' + esc(isJa ? p.ex[0].j : p.ex[0].e) + '</div>' +
            (isJa ? '<div class="kana">' + esc(p.ex[0].k) + '</div><div class="pron">' + esc(p.ex[0].r) + '</div>' : '<div class="tip" style="color:var(--accent);font-size:12.5px">' + esc(p.ex[0].tip) + '</div>') +
            '<div class="ko" style="font-size:13.5px;color:var(--text-2)">' + esc(p.ex[0].ko) + '</div></div>' +
          '<div class="grade">' +
            '<button type="button" class="btn hard" data-act="quiz-grade" data-g="0">아직 헷갈려<small>내일 다시</small></button>' +
            '<button type="button" class="btn mid" data-act="quiz-grade" data-g="1">알았어<small>간격 늘리기</small></button>' +
            '<button type="button" class="btn easy" data-act="quiz-grade" data-g="2">완전 자동!<small>더 멀리</small></button>' +
          '</div>' +
          '<button type="button" class="btn sm soft" data-act="say-pat" data-id="' + p.id + '" data-key="pat-' + p.id + '">' + UI.vol + '원어로 듣기</button>';
      }
    } else {
      if (!q.card) q.card = makeQuizCard(p, q.mode);
      const cd = q.card;
      const chosenOk = q.answered && cd.opts[q.chosen] && cd.opts[q.chosen].ok;
      const optBtns = cd.opts.map((o, i) => {
        let cls = 'btn quiz-opt';
        if (q.answered) { if (o.ok) cls += ' correct'; else if (i === q.chosen) cls += ' wrong'; }
        return '<button type="button" class="' + cls + '" data-act="quiz-pick" data-i="' + i + '"' + (q.answered ? ' disabled' : '') + '>' + esc(o.t) + '</button>';
      }).join('');
      const fbHtml = q.answered ? ('<div class="quiz-fb ' + (chosenOk ? 'good' : 'bad') + '">' +
        (chosenOk ? '정답! ' : '아쉬워요 — 정답은 「' + esc(cd.opts[cd.correctIdx].t) + '」. ') +
        (q.mode === 'blank' ? esc(isJa ? p.k + ' · ' + p.r : p.m) : '') + '</div>') : '';
      const nextBtn = q.answered ? '<button type="button" class="btn primary block" data-act="quiz-next">' + (q.i + 1 >= total ? '결과 보기' : '다음 문제') + '</button>' : '';
      if (q.mode === 'listen') {
        cardHtml = '<div class="scene-ic big" style="margin:0 auto">' + iconSvg(p.ic) + '</div>' +
          '<div class="sc">' + esc(p.sc) + '</div>' +
          '<div class="meta">' + stageShort(p.stage) + ' · No.' + p.no + ' · 소리를 듣고 한국어 뜻을 고르세요</div>' +
          '<div class="row" style="justify-content:center"><button type="button" class="btn soft" data-act="say-pat" data-id="' + p.id + '" data-key="pat-' + p.id + '">' + UI.vol + '다시 듣기</button></div>' +
          '<div class="quiz-opts">' + optBtns + '</div>' + fbHtml + nextBtn;
      } else {
        cardHtml = '<div class="scene-ic big" style="margin:0 auto">' + iconSvg(p.ic) + '</div>' +
          '<div class="sc">' + esc(p.sc) + '</div>' +
          '<div class="ans">' + patBlankHtml(p, cd.slotIdx || 0) + '</div>' +
          '<div class="mean" style="font-weight:700;color:var(--text)">' + esc(p.m) + '</div>' +
          '<div class="meta">' + stageShort(p.stage) + ' · No.' + p.no + ' · 빈칸에 들어갈 말을 고르세요</div>' +
          '<div class="quiz-opts">' + optBtns + '</div>' + fbHtml + nextBtn;
      }
    }

    return '<section class="card stack" id="quizSec">' +
      '<div class="row spread"><div class="sec-title">' + UI.flip + ' 장면 연상 퀴즈 <span class="count">' + (q.i + 1) + ' / ' + total + '</span></div>' +
        '<button type="button" class="chip' + (q.autoPlay ? ' on' : '') + '" data-act="quiz-auto">' + (q.autoPlay ? '🔊 mp3 자동 ON' : '🔇 mp3 자동 OFF') + '</button></div>' +
      '<div class="quiz-prog"><div class="bar" aria-label="퀴즈 진행"><i style="width:' + pctBar + '%"></i></div><span class="meta">' + doneN + '/' + total + '</span></div>' +
      '<div class="quiz-modes">' + quizModeChips(q.mode) + '</div>' +
      (q.mode === 'scene' ? '<div class="row" style="justify-content:flex-end"><button type="button" class="chip' + (q.hideKo ? ' on' : '') + '" data-act="quiz-hideko">' + (q.hideKo ? '뜻 숨김 ON' : '뜻 표시 ON') + '</button></div>' : '') +
      '<div class="flash">' + cardHtml + '</div>' +
      '<button type="button" class="btn ghost" data-act="quiz-exit">퀴즈 그만두기</button>' +
    '</section>';
  }
  function diaryChips() {
    const tp = todayPatterns();
    const extra = DATA().filter((p) => isDone(p.id) && tp.indexOf(p) < 0).slice(-2);
    const list = tp.concat(extra).slice(0, 4);
    return list.map((p) => '<button type="button" class="chip slot" data-act="diary-insert" data-id="' + p.id + '">＋ ' + esc(patText(p, null)) + '</button>').join('');
  }
  function renderReview() {
    const t = todayStr();
    const diary = diaryOf(t);
    const isJa = L() === 'ja';
    const due = dueList();
    const dueHtml = due.length ? '<div class="chips">' + due.slice(0, 6).map((p) => '<button type="button" class="chip" data-act="open-pat" data-id="' + p.id + '">' + esc(patPlain(p)) + ' · ' + esc(p.m) + '</button>').join('') + (due.length > 6 ? '<span class="pill">+' + (due.length - 6) + '</span>' : '') + '</div>' : '<div class="meta">복습 대기 중인 패턴이 없어요. 오늘 배운 패턴을 완료하면 내일부터 간격 복습이 시작돼요.</div>';

    // 일기 아카이브
    const arch = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        const pre = PK('diary', '');
        if (key && key.indexOf(pre) === 0) {
          const date = key.slice(pre.length);
          const d = lsJSON(key, { a: '', b: '', c: '' });
          if (d.a || d.b || d.c) arch.push({ date: date, d: d });
        }
      }
    } catch (e) {}
    arch.sort((a, b) => b.date.localeCompare(a.date));
    const archHtml = arch.map((it) => {
      const open = !!S.diaryOpen[it.date];
      const first = it.d.a || it.d.b || it.d.c;
      return '<div class="arch-item"><button type="button" class="row spread" style="width:100%;min-height:44px;border:0;background:transparent;text-align:left;padding:0" data-act="diary-arch" data-date="' + it.date + '">' +
        '<span class="grow"><b style="font-size:13.5px">' + it.date + '</b><span class="meta" style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(first) + '</span></span>' + (open ? '접기' : '보기') + '</button>' +
        (open ? '<div class="stack" style="gap:4px;margin-top:6px"><div class="meta">① ' + esc(it.d.a) + '</div><div class="meta">② ' + esc(it.d.b) + '</div><div class="meta">③ ' + esc(it.d.c) + '</div></div>' : '') +
      '</div>';
    }).join('') || '<div class="meta">아직 저장한 일기가 없어요. 오늘부터 3문장씩 남겨 보세요.</div>';

    // 90일 히트맵
    const st = startDate();
    const curDay = dayNum();
    let heat = '';
    for (let d = 1; d <= 90; d++) {
      let lv = 0, cls = '', title = 'Day ' + d;
      if (st) {
        const date = addDays(st, d - 1);
        const log = lsJSON(PK('log', date), null);
        if (log) { const c = (log.p ? 1 : 0) + (log.sh ? 1 : 0) + (log.qz ? 1 : 0) + (log.dy ? 1 : 0) + (log.rp ? 1 : 0); lv = Math.min(4, c); title = 'Day ' + d + ' · ' + date + ' · ' + c + '단계'; }
        if (date > t) cls = 'future';
        if (date === t) cls = 'today';
      }
      heat += '<i data-lv="' + lv + '" class="' + cls + '" title="' + esc(title) + '" aria-label="' + esc(title) + '"></i>';
    }
    const streak = getStreak();

    $('#view').innerHTML = '<div class="stack">' +
      '<section class="card stack">' +
        '<div class="row spread"><div class="sec-title">' + UI.flip + ' 간격 복습 대기 <span class="count">' + due.length + '</span></div>' +
          (due.length ? '<button type="button" class="btn sm primary" data-act="quiz-start">장면 퀴즈로 복습</button>' : '') + '</div>' +
        dueHtml +
      '</section>' +
      renderQuizBlock() +
      '<section class="card stack" id="diarySec">' +
        '<div class="sec-title">' + UI.pen + ' 하루 3문장 내 일기 <span class="count">' + esc(t) + '</span></div>' +
        '<div class="meta">' + (isJa ? '일본어' : '영어') + '로 오늘을 3문장으로 중얼거려 보세요. 아래 오늘의 패턴 칩을 누르면 문장 뼈대가 바로 들어가요. 입력하면 자동 저장돼요.</div>' +
        '<div class="chips">' + diaryChips() + '</div>' +
        '<div class="diary-blk"><div class="lb"><b>1</b>오늘 한 일</div><textarea id="diaryA" class="field" rows="2" data-diary="a" placeholder="' + (isJa ? '例：今日は倉庫で在庫を確認しました。' : 'e.g. I checked the stock at work today.') + '">' + esc(diary.a) + '</textarea></div>' +
        '<div class="diary-blk"><div class="lb"><b>2</b>느낀 점</div><textarea id="diaryB" class="field" rows="2" data-diary="b" placeholder="' + (isJa ? '例：少し疲れましたが、楽しかったです。' : 'e.g. I was a little tired, but it was fun.') + '">' + esc(diary.b) + '</textarea></div>' +
        '<div class="diary-blk"><div class="lb"><b>3</b>내일 할 일</div><textarea id="diaryC" class="field" rows="2" data-diary="c" placeholder="' + (isJa ? '例：明日は早く起きて、復習します。' : 'e.g. I\'ll get up early and review tomorrow.') + '">' + esc(diary.c) + '</textarea></div>' +
        '<div class="row wrap"><span class="pill good" id="diarySaved">' + ((diary.a || diary.b || diary.c) ? '저장됨' : '아직 비어 있어요') + '</span>' +
          '<button type="button" class="btn sm" data-act="diary-copy">' + UI.copy + '3문장 복사</button>' +
          '<span id="diaryPromptSlot" style="display:inline-flex"></span></div>' +
        (S.diaryCopyText ? '<div class="block soft"><div class="meta">복사할 문장 — 길게 눌러 전체 선택 후 복사하세요</div><div id="diaryCopyBox" style="white-space:pre-wrap;font-size:14px;line-height:1.6">' + esc(S.diaryCopyText) + '</div></div>' : '') +
      '</section>' +
      '<section class="card stack">' +
        '<div class="sec-title">' + UI.book + ' 90일 완주 캘린더</div>' +
        '<div class="row wrap"><span class="pill accent">연속 ' + (streak.n || 0) + '일</span><span class="pill">최고 ' + (streak.best || 0) + '일</span><span class="pill">Day ' + curDay + ' / 90</span></div>' +
        '<div class="heat" role="img" aria-label="90일 학습 히트맵">' + heat + '</div>' +
        '<div class="meta">칸이 진할수록 그날 채운 단계(패턴·쉐도잉·퀴즈·일기·롤플레이)가 많아요. 오늘 칸에는 테두리가 생겨요.</div>' +
      '</section>' +
      '<section class="card stack">' +
        '<div class="sec-title">' + UI.pen + ' 지난 일기 <span class="count">' + arch.length + '일</span></div>' +
        archHtml +
      '</section>' +
    '</div>';
    mountPrompt('#diaryPromptSlot', isJa ? 'prDiaryJa' : 'prDiaryEn');
  }
  function diaryPromptLink() {
    const txt = L() === 'en'
      ? '90일 영·일 회화 앱에 오늘 내가 적은 영어 일기 3문장을 원어민처럼 자연스럽게 교정해 주고, 더 자연스러운 표현 3개를 알려 줘.'
      : '90일 영·일 회화 앱에 오늘 내가 적은 일본어 일기 3문장을 원어민처럼 자연스럽게 교정해 주고, 더 자연스러운 표현 3개를 알려 줘.';
    return 'prompt:' + txt;
  }
  function saveDiaryField(field, value) {
    const t = todayStr();
    const d = diaryOf(t);
    d[field] = value;
    lsSet(PK('diary', t), JSON.stringify(d));
    S.diaryFocus = field;
    S.diaryCopyText = '';
    const any = !!(d.a || d.b || d.c);
    const saved = $('#diarySaved');
    if (saved) saved.textContent = any ? '저장됨 · ' + new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }) : '아직 비어 있어요';
    if (any) { touchStudy('dy'); saveCtx({ lang: L(), kind: 'diary', date: t, diary: d }); }
  }

  /* ───────── 렌더 ───────── */
  function render() {
    renderTop();
    renderTabs();
    if (S.tab === 'today') renderToday();
    else if (S.tab === 'patterns') renderPatterns();
    else if (S.tab === 'roleplay') renderRoleplay();
    else renderReview();
    renderSheet();
    renderFocus();
    if (S.rp) renderRp(); else if ($('.rp-overlay')) $('#overlayHost').innerHTML = '';
  }

  /* ───────── 클릭 처리 ───────── */
  document.addEventListener('click', function (ev) {
    const el = ev.target.closest ? ev.target.closest('[data-act]') : null;
    if (!el) return;
    const act = el.getAttribute('data-act');
    if (act === 'backdrop') { if (ev.target === el) { S.sheet = null; renderSheet(); } return; }

    switch (act) {
      case 'lang': {
        const l = el.getAttribute('data-lang');
        if (l === S.lang) return;
        stopTts();
        S.lang = l; lsSet('lang90_lang', l);
        S.sheet = null; S.focus = null; S.rp = null; S.quiz = null; S.diaryOpen = {};
        render();
        return;
      }
      case 'tab': {
        S.tab = el.getAttribute('data-tab');
        stopTts();
        render();
        window.scrollTo(0, 0);
        return;
      }
      case 'go-diary': {
        S.tab = 'review'; stopTts(); render();
        setTimeout(() => { const d = $('#diarySec'); if (d) d.scrollIntoView({ block: 'start' }); const a = $('#diaryA'); if (a) a.focus({ preventScroll: true }); }, 60);
        return;
      }
      case 'open-pat': {
        const id = el.getAttribute('data-id');
        if (!id) return;
        openSheet(id);
        return;
      }
      case 'pat-prev': { const id = el.getAttribute('data-id'); if (id) openSheet(id); return; }
      case 'pat-next': { const id = el.getAttribute('data-id'); if (id) openSheet(id); return; }
      case 'close-sheet': stopTts(); S.sheet = null; renderSheet(); if (S.tab === 'patterns') renderPatterns(); if (S.tab === 'today') renderToday(); return;
      case 'slot': {
        if (!S.sheet) return;
        const si = +el.getAttribute('data-si'), oi = +el.getAttribute('data-oi');
        S.sheet.picks[si] = S.sheet.picks[si] === oi ? null : oi;
        renderSheet();
        const p = DATA().find((x) => x.id === S.sheet.id);
        // 기본 문장으로 돌아왔을 때만 mp3 재생. 바꿔 끼운 문장은 음성이 없으므로 재생을 시도하지 않는다
        if (p && isDefaultPicks(p, S.sheet.picks)) { const it = patItem(p, null); if (it.akey) playSequence([it], { key: 'pat-' + p.id, repeat: 1 }); }
        return;
      }
      case 'slot-reset': if (S.sheet) { S.sheet.picks = []; renderSheet(); } return;
      case 'say-base': {
        const p = DATA().find((x) => x.id === el.getAttribute('data-id'));
        if (!p) return;
        playSequence([patItem(p, null)], { key: 'pat-' + p.id, repeat: +(el.getAttribute('data-rep') || 1) });
        return;
      }
      case 'rate': {
        S.rate = parseFloat(el.getAttribute('data-rate'));
        ssSet('lang90_rate', String(S.rate));
        syncRateUI();
        applyRate();
        return;
      }
      case 'stop': stopTts(); return;
      case 'say-pat': speakPat(el.getAttribute('data-id'), +(el.getAttribute('data-rep') || 1)); return;
      case 'say-all': speakAll(el.getAttribute('data-id'), +(el.getAttribute('data-rep') || 1), true); return;
      case 'say-ex': {
        const p = DATA().find((x) => x.id === el.getAttribute('data-id'));
        const ei = +el.getAttribute('data-ei');
        if (!p || !p.ex[ei]) return;
        playSequence([exItem(p, ei)], { key: el.getAttribute('data-key'), repeat: 1 });
        return;
      }
      case 'say-rp': {
        const sc = RP().find((x) => x.id === el.getAttribute('data-id'));
        if (!sc) return;
        const kind = el.getAttribute('data-rp') === 'close' ? 'close' : 'turn';
        const idx = +(el.getAttribute('data-turn') || 0);
        playSequence([rpItem(sc, kind, idx)], { key: el.getAttribute('data-key') || ('rp-' + kind), repeat: +(el.getAttribute('data-rep') || 1) });
        return;
      }
      case 'say-rp-all': {
        const sc = RP().find((x) => x.id === el.getAttribute('data-id'));
        if (!sc) return;
        const items = [];
        sc.turns.forEach((_, i) => items.push(rpItem(sc, 'turn', i)));
        items.push(rpItem(sc, 'close', 0));
        playSequence(items, { key: el.getAttribute('data-key') || ('rpall-' + sc.id), repeat: 1 });
        return;
      }
      case 'say-text': {
        const text = el.getAttribute('data-text');
        speakSeq([text], { key: el.getAttribute('data-key') || ('txt-' + text.slice(0, 8)), repeat: +(el.getAttribute('data-rep') || 1) });
        return;
      }
      case 'toggle-kana': if (S.sheet) { S.sheet.showKana = !S.sheet.showKana; renderSheet(); } return;
      case 'shadow-add': {
        const id = el.getAttribute('data-id');
        let n = getShadow(id) + 1;
        if (n > 999) n = 999;
        lsSet(PK('shadow', id), String(n));
        if (n >= 10) touchStudy('sh');
        if (S.sheet && S.sheet.id === id) renderSheet();
        if (S.focus && S.focus.id === id) renderFocus();
        renderTop();
        const p = DATA().find((x) => x.id === id);
        if (n === 10) toast('쉐도잉 10회 완료! 입 근육이 기억했어요.');
        // 기본 문장 mp3만 재생 (바꿔 끼운 문장은 음성이 없음)
        if (p && S.focus && S.focus.running && S.focus.phase === 'listen') return;
        if (p) { const base = patItem(p, null); if (base.akey) playSequence([base], { key: 'pat-' + id, repeat: 1 }); }
        return;
      }
      case 'focus-open': {
        const id = el.getAttribute('data-id');
        stopTts();
        const fp = DATA().find((x) => x.id === id);
        if (S.sheet && S.sheet.id === id && fp && !isDefaultPicks(fp, S.sheet.picks)) {
          S.sheet.picks = [];
          toast('바꿔 끼운 문장은 글자 연습이에요. 기본 문장으로 열었어요.');
          renderSheet();
        }
        S.focus = { id: id, phase: 'listen', left: 30, running: false };
        renderFocus();
        return;
      }
      case 'focus-close': stopTts(); S.focus = null; if (focusTimer) { clearInterval(focusTimer); focusTimer = null; } renderFocus(); if (S.sheet) renderSheet(); renderTop(); return;
      case 'focus-run': {
        const f = S.focus; if (!f || f.phase === 'done') return;
        f.running = !f.running;
        if (f.running) {
          if (!focusTimer) focusTimer = setInterval(focusTick, 1000);
          if (f.phase === 'listen') focusAudio(f.id);
        } else stopTts();
        renderFocus();
        return;
      }
      case 'focus-reset': if (S.focus) { stopTts(); S.focus.phase = 'listen'; S.focus.left = 30; S.focus.running = false; if (focusTimer) { clearInterval(focusTimer); focusTimer = null; } renderFocus(); } return;
      case 'done-toggle': {
        const id = el.getAttribute('data-id');
        if (isDone(id)) { toast('이미 학습 완료예요. 장면 퀴즈로 복습해 보세요.'); return; }
        markDone(id);
        renderSheet(); renderTop();
        toast('학습 완료! 내일 첫 복습으로 다시 만나요.');
        return;
      }
      case 'stage-filter': S.pat.stage = +el.getAttribute('data-stage'); renderPatterns(); return;
      case 'status-filter': S.pat.status = el.getAttribute('data-status'); renderPatterns(); return;
      case 'quiz-start': stopTts(); startQuiz(S.quizMode); setTimeout(() => { const q = $('#quizSec'); if (q) q.scrollIntoView({ block: 'start' }); }, 60); return;
      case 'quiz-mode': {
        const m = el.getAttribute('data-m');
        if (!QUIZ_MODES.some((x) => x.id === m)) return;
        S.quizMode = m;
        if (S.quiz && !S.quiz.finished) {
          stopTts();
          S.quiz = newQuiz(m, quizQueue());
          render();
          quizAutoplay();
          toast(quizModeLabel(m) + ' 모드로 새 세션을 시작했어요.');
        } else { S.quiz = null; render(); }
        return;
      }
      case 'quiz-auto': if (S.quiz) { S.quiz.autoPlay = !S.quiz.autoPlay; render(); } return;
      case 'quiz-hint': if (S.quiz && !S.quiz.revealed) { S.quiz.hint = Math.max(S.quiz.hint, +el.getAttribute('data-h') || 1); render(); } return;
      case 'quiz-restart': { stopTts(); const m = S.quiz ? S.quiz.mode : S.quizMode; S.quiz = newQuiz(m, quizQueue()); render(); quizAutoplay(); return; }
      case 'quiz-wrong-again': {
        if (!S.quiz) return;
        stopTts();
        const m = S.quiz.mode; const q = S.quiz.missed.slice();
        if (!q.length) return;
        S.quiz = newQuiz(m, q);
        render(); quizAutoplay();
        return;
      }
      case 'quiz-exit': S.quiz = null; S.tab = 'today'; stopTts(); render(); window.scrollTo(0, 0); return;
      case 'quiz-hideko': if (S.quiz) { S.quiz.hideKo = !S.quiz.hideKo; render(); } return;
      case 'quiz-flip': {
        if (!S.quiz || S.quiz.revealed || S.quiz.mode !== 'scene') return;
        S.quiz.revealed = true;
        render();
        const q = S.quiz; const p = DATA().find((x) => x.id === q.queue[q.i]);
        if (p && q.autoPlay) { const it = patItem(p, null); if (it.akey) playSequence([it], { key: 'pat-' + p.id, repeat: 1 }); }
        return;
      }
      case 'quiz-grade': {
        if (!S.quiz || !S.quiz.revealed) return;
        const g = +el.getAttribute('data-g');
        const id = S.quiz.queue[S.quiz.i];
        gradePattern(id, g);
        S.quiz.gradedN++;
        if (g > 0) S.quiz.correctN++; else S.quiz.missed.push(id);
        S.quiz.i++; S.quiz.revealed = false; S.quiz.hint = 0;
        if (S.quiz.i >= S.quiz.queue.length) S.quiz.finished = true;
        render();
        return;
      }
      case 'quiz-pick': {
        const q = S.quiz;
        if (!q || q.answered || q.mode === 'scene' || !q.card) return;
        const i = +el.getAttribute('data-i'); const o = q.card.opts[i]; if (!o) return;
        q.chosen = i; q.answered = true; q.gradedN++;
        const id = q.queue[q.i];
        if (o.ok) q.correctN++; else q.missed.push(id);
        gradePattern(id, o.ok ? 1 : 0);
        render();
        const p = DATA().find((x) => x.id === id);
        if (p && q.autoPlay) { const it = patItem(p, null); if (it.akey) playSequence([it], { key: 'quiz-a-' + p.id, repeat: 1 }); }
        return;
      }
      case 'quiz-next': {
        const q = S.quiz; if (!q || !q.answered) return;
        stopTts();
        q.i++; q.answered = false; q.chosen = -1; q.card = null; q.revealed = false; q.hint = 0;
        if (q.i >= q.queue.length) q.finished = true;
        render();
        if (!q.finished) quizAutoplay();
        return;
      }
      case 'diary-insert': {
        const p = DATA().find((x) => x.id === el.getAttribute('data-id'));
        if (!p) return;
        const field = S.diaryFocus || 'a';
        const ta = $('#diary' + field.toUpperCase());
        if (!ta) return;
        const add = patText(p, null);
        ta.value = ta.value ? (ta.value.replace(/\s+$/, '') + ' ' + add) : add;
        saveDiaryField(field, ta.value);
        ta.focus();
        return;
      }
      case 'diary-copy': {
        const t = todayStr(); const d = diaryOf(t);
        if (!(d.a || d.b || d.c)) { toast('먼저 일기를 한 줄이라도 적어 주세요.'); return; }
        S.diaryCopyText = '[90일 회화 ' + t + ']\n1. ' + (d.a || '-') + '\n2. ' + (d.b || '-') + '\n3. ' + (d.c || '-');
        renderReview();
        toast('복사할 문장을 아래에 펼쳤어요. 길게 눌러 복사하세요.');
        return;
      }
      case 'diary-open-prompt': {
        const t = todayStr(); const d = diaryOf(t);
        if (!(d.a || d.b || d.c)) { toast('먼저 일기를 한 줄이라도 적어 주세요.'); const a = $('#diaryA'); if (a) a.focus(); return; }
        const a = document.createElement('a');
        a.href = diaryPromptLink();
        // prompt 링크는 실제 <a href>만 동작하므로 숨은 링크를 눌러 준다
        let hidden = $('#diaryPromptReal');
        if (!hidden) { hidden = document.createElement('a'); hidden.id = 'diaryPromptReal'; hidden.style.display = 'none'; hidden.textContent = 'prompt'; document.body.appendChild(hidden); }
        hidden.href = diaryPromptLink();
        hidden.click();
        return;
      }
      case 'diary-arch': {
        const date = el.getAttribute('data-date');
        S.diaryOpen[date] = !S.diaryOpen[date];
        renderReview();
        return;
      }
      case 'rp-open': stopTts(); rpOpen(el.getAttribute('data-id')); return;
      case 'rp-begin': rpBegin(); return;
      case 'rp-close': stopTts(); S.rp = null; renderRp(); renderTop(); return;
      case 'rp-choice': rpChoose(+el.getAttribute('data-i')); return;
      case 'rp-free': rpFree(); return;
      case 'rp-next': stopTts(); rpNext(); return;
      case 'rp-restart': rpRestart(); return;
    }
  });

  function syncRateUI() {
    $$('[data-act="rate"]').forEach((b) => b.classList.toggle('on', parseFloat(b.getAttribute('data-rate')) === S.rate));
  }

  document.addEventListener('focusin', function (ev) {
    const t = ev.target;
    if (t && t.getAttribute && t.getAttribute('data-diary')) S.diaryFocus = t.getAttribute('data-diary');
  });
  document.addEventListener('input', function (ev) {
    const t = ev.target;
    if (!t || !t.getAttribute) return;
    if (t.getAttribute('data-act') === 'pat-q') {
      S.pat.q = t.value;
      renderPatterns();
      const inp = $('#patSearch'); if (inp) { inp.focus(); try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) {} }
      return;
    }
    const d = t.getAttribute('data-diary');
    if (d) { saveDiaryField(d, t.value); return; }
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') {
      if (S.focus) { stopTts(); S.focus = null; if (focusTimer) { clearInterval(focusTimer); focusTimer = null; } renderFocus(); return; }
      if (S.rp) { stopTts(); S.rp = null; renderRp(); return; }
      if (S.sheet) { stopTts(); S.sheet = null; renderSheet(); return; }
    }
    if (ev.key === 'Enter' && ev.target && ev.target.id === 'rpFree') { ev.preventDefault(); rpFree(); }
  });

  /* ───────── 시작 ───────── */
  render();
})();
