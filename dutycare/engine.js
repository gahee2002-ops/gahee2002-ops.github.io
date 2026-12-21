/* 듀티케어 예시 웹앱 — 근무표 편성·검증 엔진 (순수 자바스크립트) */
(function (root) {
  'use strict';

  var DC_START = '2026-12-21';

  var DC_PRESETS = {
    care: {
      id: 'care',
      cellMode: 'code',
      name: '요양·복지',
      desc: '2·3교대 혼합 — 데이 2명, 이브닝·나이트 각 1명 기준',
      shifts: [
        { key: 'D', label: '데이', time: '07–15' },
        { key: 'E', label: '이브닝', time: '15–23' },
        { key: 'N', label: '나이트', time: '23–07' }
      ],
      nightKey: 'N',
      nightLabel: '나이트',
      min: { D: 2, E: 1, N: 1 },
      blockedAfterNight: ['D', 'E']
    },
    postpartum: {
      id: 'postpartum',
      cellMode: 'code',
      name: '산후조리원',
      desc: '24시간 상시 대응 — 데이·이브닝 2명, 나이트 1명 기준',
      shifts: [
        { key: 'D', label: '데이', time: '07–15' },
        { key: 'E', label: '이브닝', time: '15–23' },
        { key: 'N', label: '나이트', time: '23–07' }
      ],
      nightKey: 'N',
      nightLabel: '나이트',
      min: { D: 2, E: 2, N: 1 },
      blockedAfterNight: ['D', 'E']
    },
    security: {
      id: 'security',
      cellMode: 'code',
      name: '관제·보안·물류',
      desc: '24시간 관제 — 야간 2명 필수, 데이·이브닝 각 1명 기준',
      shifts: [
        { key: 'D', label: '데이', time: '08–16' },
        { key: 'E', label: '이브닝', time: '16–24' },
        { key: 'N', label: '나이트', time: '00–08' }
      ],
      nightKey: 'N',
      nightLabel: '나이트',
      min: { D: 1, E: 1, N: 2 },
      blockedAfterNight: ['D', 'E']
    },
    store: {
      id: 'store',
      cellMode: 'label',
      name: '매장·카페',
      desc: '오픈·미들·마감 3교대 — 마감 다음 날 오픈 금지 (마감은 야간으로 계산)',
      shifts: [
        { key: 'O', label: '오픈', time: '07–15' },
        { key: 'M', label: '미들', time: '11–19' },
        { key: 'C', label: '마감', time: '15–23' }
      ],
      nightKey: 'C',
      nightLabel: '마감',
      min: { O: 2, M: 1, C: 1 },
      blockedAfterNight: ['O']
    }
  };

  var DC_SAMPLE = {
    care: [
      { name: '김민지', role: '요양보호사', prefs: [6, 7] },
      { name: '박서준', role: '요양보호사', prefs: [13, 14] },
      { name: '이하나', role: '요양보호사', prefs: [3] },
      { name: '최유진', role: '요양보호사', prefs: [21, 22] },
      { name: '정우성', role: '간호조무사', prefs: [] },
      { name: '강소라', role: '간호조무사', prefs: [10] },
      { name: '윤도현', role: '사회복지사', prefs: [] },
      { name: '한지민', role: '조리원', nightExempt: true, prefs: [] },
      { name: '오세훈', role: '사무원', prefs: [] }
    ],
    postpartum: [
      { name: '강지우', role: '산모케어', prefs: [6, 7] },
      { name: '윤하늘', role: '신생아실 간호사', prefs: [] },
      { name: '임서연', role: '신생아실 간호사', prefs: [] },
      { name: '백소민', role: '산후조리사', prefs: [] },
      { name: '조은별', role: '산후조리사', prefs: [13, 14] },
      { name: '김태윤', role: '시설관리', prefs: [20] },
      { name: '신유리', role: '영양사', nightExempt: true, prefs: [] },
      { name: '최도윤', role: '행정', prefs: [5] },
      { name: '정다은', role: '산모케어', prefs: [] }
    ],
    security: [
      { name: '이준혁', role: '관제요원', prefs: [] },
      { name: '박성민', role: '관제요원', prefs: [6, 7] },
      { name: '최강일', role: '보안요원', prefs: [] },
      { name: '정도윤', role: '보안요원', prefs: [] },
      { name: '한서진', role: '물류검수', prefs: [12] },
      { name: '김하준', role: '물류검수', prefs: [] },
      { name: '오지훈', role: '출입관리', prefs: [19, 20] },
      { name: '문세아', role: '상황실', prefs: [3, 4] },
      { name: '배현우', role: '순찰지원', nightExempt: true, prefs: [] }
    ],
    store: [
      { name: '박하늘', role: '바리스타', prefs: [] },
      { name: '김유나', role: '바리스타', prefs: [6] },
      { name: '이지호', role: '바리스타', prefs: [] },
      { name: '최서아', role: '바리스타', prefs: [20, 21] },
      { name: '정민준', role: '스태프', prefs: [] },
      { name: '강채원', role: '스태프', prefs: [13] },
      { name: '윤시우', role: '매장관리', prefs: [7] },
      { name: '한소희', role: '파트너', prefs: [] },
      { name: '오유빈', role: '파트너', prefs: [10] }
    ]
  };

  function dcDate(d) {
    var p = DC_START.split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2] + d);
  }

  function dcWeek(d) {
    return ['일', '월', '화', '수', '목', '금', '토'][dcDate(d).getDay()];
  }

  function dcIsWeekend(d) {
    var g = dcDate(d).getDay();
    return g === 0 || g === 6;
  }

  function dcFmt(d) {
    var dt = dcDate(d);
    return (dt.getMonth() + 1) + '/' + dt.getDate();
  }

  function dcFmtLong(d) {
    var dt = dcDate(d);
    return (dt.getMonth() + 1) + '월 ' + dt.getDate() + '일 (' + dcWeek(d) + ')';
  }

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ── 자동 편성 ─────────────────────────────────────────────
     규칙:
       ① 희망휴무(OFF)는 반드시 존중 (하드 제약)
       ② 야간(N/마감) 다음 날은 휴무 또는 같은 야간만
       ③ 야간 3일 연속 금지
       ④ 하루 최소 필요 인원 충족 시도 (부족하면 shortage로 집계)
       ⑤ 야간·주말·총 근무 횟수를 직원 간 균형 배분 (점수 최소화 + 여러 번 시도 후 최선 선택)
  */
  function dcGenerate(presetId, mins, staff, days) {
    var P = DC_PRESETS[presetId];
    var nk = P.nightKey;
    var shiftKeys = P.shifts.map(function (s) { return s.key; });
    var dayKeys = shiftKeys.filter(function (k) { return k !== nk; });
    var k0 = dayKeys[0];
    var k1 = dayKeys[1];
    var needN = mins[nk] || 0;
    var need0 = mins[k0] || 0;
    var need1 = mins[k1] || 0;

    var best = null;
    var attempts = 60;

    for (var a = 0; a < attempts; a++) {
      var rng = mulberry32(20261221 + a * 7919 + days * 131 + staff.length * 17);
      var rows = {};
      var st = {};
      for (var i = 0; i < staff.length; i++) {
        var e0 = staff[i];
        rows[e0.id] = new Array(days).fill('OFF');
        st[e0.id] = { n: 0, w: 0, we: 0, s0: 0, s1: 0, streakN: 0, streakW: 0, prev: 'OFF', prefOff: false };
      }
      var shortage = 0;

      for (var d = 0; d < days; d++) {
        var weekend = dcIsWeekend(d);

        for (var j = 0; j < staff.length; j++) {
          var ej = staff[j];
          var sj = st[ej.id];
          sj.prefOff = ej.prefs.indexOf(d + 1) >= 0;
          sj.canNight = !sj.prefOff && !ej.nightExempt && !(sj.prev === nk && sj.streakN >= 2);
        }

        /* 1) 야간 배정: 야간 횟수가 적고 연속 야간이 없는 직원부터 */
        var nc = [];
        for (var x = 0; x < staff.length; x++) {
          var ex = staff[x];
          if (st[ex.id].canNight) {
            var sx = st[ex.id];
            nc.push({ e: ex, k: sx.n * 10 + sx.streakN * 26 + (weekend ? sx.we * 14 : 0) + rng() * 3 });
          }
        }
        nc.sort(function (p, q) { return p.k - q.k; });
        var gotN = 0;
        for (var n1 = 0; n1 < nc.length && gotN < needN; n1++) {
          var en = nc[n1].e;
          var sn = st[en.id];
          rows[en.id][d] = nk;
          sn.n++; sn.w++; if (weekend) sn.we++;
          sn.streakN = sn.prev === nk ? sn.streakN + 1 : 1;
          sn.streakW = sn.prev === 'OFF' ? 1 : sn.streakW + 1;
          sn.prev = nk;
          gotN++;
        }
        shortage += Math.max(0, needN - gotN);

        /* 2) 데이/오픈, 이브닝/미들 배정 */
        for (var sIdx = 0; sIdx < 2; sIdx++) {
          var sk = sIdx === 0 ? k0 : k1;
          var need = sIdx === 0 ? need0 : need1;
          for (var q = 0; q < need; q++) {
            var cands = [];
            for (var c = 0; c < staff.length; c++) {
              var ec = staff[c];
              var sc = st[ec.id];
              if (rows[ec.id][d] !== 'OFF') continue;
              if (sc.prefOff) continue;
              if (sc.prev === nk && P.blockedAfterNight.indexOf(sk) >= 0) continue;
              cands.push({
                e: ec,
                k: sc.w * 10
                  + (weekend ? sc.we * 22 : 0)
                  + (sc.streakW >= 6 ? 45 : sc.streakW >= 5 ? 15 : 0)
                  + (sIdx === 0 ? sc.s0 * 4 : sc.s1 * 4)
                  + rng() * 4
              });
            }
            if (!cands.length) { shortage++; continue; }
            cands.sort(function (p, q2) { return p.k - q2.k; });
            var ep = cands[0].e;
            var sp = st[ep.id];
            rows[ep.id][d] = sk;
            sp.w++; if (weekend) sp.we++;
            if (sIdx === 0) sp.s0++; else sp.s1++;
            sp.streakW = sp.prev === 'OFF' ? 1 : sp.streakW + 1;
            sp.streakN = 0;
            sp.prev = sk;
          }
        }

        /* 3) 남은 직원은 휴무 */
        for (var o = 0; o < staff.length; o++) {
          var eo = staff[o];
          if (rows[eo.id][d] === 'OFF') {
            var so = st[eo.id];
            so.prev = 'OFF';
            so.streakN = 0;
            so.streakW = 0;
          }
        }
      }

      /* 시도별 점수: 인원 부족을 가장 무겁게, 다음으로 야간·주말·근무일 편차 */
      var spread = function (arr) {
        if (!arr.length) return 0;
        return Math.max.apply(null, arr) - Math.min.apply(null, arr);
      };
      var ns = [], ws = [], wes = [];
      for (var m = 0; m < staff.length; m++) {
        var em = staff[m];
        ws.push(st[em.id].w);
        if (!em.nightExempt) { ns.push(st[em.id].n); wes.push(st[em.id].we); }
      }
      var nightSpread = spread(ns);
      var workSpread = spread(ws);
      var weSpread = spread(wes);
      var score = -(shortage * 1000 + nightSpread * 25 + weSpread * 10 + workSpread * 4);

      if (!best || score > best.score) {
        best = {
          rows: rows, shortage: shortage, score: score,
          nightSpread: nightSpread, workSpread: workSpread, weSpread: weSpread
        };
      }
    }

    return best;
  }

  /* ── 실시간 규칙 검증 ───────────────────────────────────── */
  function dcAnalyze(presetId, mins, staff, rows, days) {
    var P = DC_PRESETS[presetId];
    var nk = P.nightKey;
    var cells = {};
    var violList = [];
    var shortageByDay = {};
    var violationCount = 0;

    var labelOf = function (k) {
      if (k === 'OFF') return 'OFF';
      for (var i = 0; i < P.shifts.length; i++) {
        if (P.shifts[i].key === k) return P.shifts[i].label;
      }
      return k;
    };

    for (var i = 0; i < staff.length; i++) {
      var e = staff[i];
      var row = rows[e.id] || [];
      for (var d = 0; d < days; d++) {
        var c = row[d] || 'OFF';
        var msgs = [];
        if (e.prefs.indexOf(d + 1) >= 0 && c !== 'OFF') msgs.push('희망휴무 위반');
        if (c === nk && e.nightExempt) msgs.push('야간 제외 직원 배정');
        if (d > 0 && row[d - 1] === nk && c !== nk && c !== 'OFF' && P.blockedAfterNight.indexOf(c) >= 0) {
          msgs.push(P.nightLabel + ' 다음 날 ' + labelOf(c) + ' 배정');
        }
        if (c === nk && d >= 2 && row[d - 1] === nk && row[d - 2] === nk) {
          msgs.push(P.nightLabel + ' 3일 연속 금지');
        }
        if (msgs.length) {
          cells[e.id + '|' + d] = msgs;
          for (var g = 0; g < msgs.length; g++) {
            violationCount++;
            violList.push({ kind: 'viol', d: d, id: e.id, name: e.name, msg: msgs[g] });
          }
        }
      }
    }

    for (var dd = 0; dd < days; dd++) {
      var counts = {};
      for (var s = 0; s < P.shifts.length; s++) counts[P.shifts[s].key] = 0;
      for (var k = 0; k < staff.length; k++) {
        var code = (rows[staff[k].id] || [])[dd];
        if (code && code !== 'OFF' && counts[code] !== undefined) counts[code]++;
      }
      var lacks = [];
      for (var t = 0; t < P.shifts.length; t++) {
        var sh = P.shifts[t];
        var need = mins[sh.key] || 0;
        var have = counts[sh.key] || 0;
        if (have < need) lacks.push({ key: sh.key, label: sh.label, have: have, need: need });
      }
      if (lacks.length) shortageByDay[dd] = lacks;
    }

    violList.sort(function (a, b) { return a.d - b.d; });

    return {
      cells: cells,
      violList: violList,
      violationCount: violationCount,
      shortageByDay: shortageByDay,
      shortageDays: Object.keys(shortageByDay).map(Number).sort(function (a, b) { return a - b; })
    };
  }

  /* ── 직원별 통계 ────────────────────────────────────────── */
  function dcStats(presetId, staff, rows, days) {
    var P = DC_PRESETS[presetId];
    var nk = P.nightKey;
    return staff.map(function (e) {
      var row = rows[e.id] || [];
      var work = 0, night = 0, off = 0, we = 0;
      for (var d = 0; d < days; d++) {
        var c = row[d] || 'OFF';
        if (c === 'OFF') { off++; continue; }
        work++;
        if (c === nk) night++;
        if (dcIsWeekend(d)) we++;
      }
      return {
        id: e.id, name: e.name, role: e.role, nightExempt: !!e.nightExempt,
        work: work, night: night, off: off, we: we
      };
    });
  }

  var api = {
    START: DC_START,
    PRESETS: DC_PRESETS,
    SAMPLE: DC_SAMPLE,
    date: dcDate,
    week: dcWeek,
    isWeekend: dcIsWeekend,
    fmt: dcFmt,
    fmtLong: dcFmtLong,
    generate: dcGenerate,
    analyze: dcAnalyze,
    stats: dcStats
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.DC = api;
})(typeof window !== 'undefined' ? window : globalThis);
