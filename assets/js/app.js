(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };

  /* 판매가에 포함된 세금 비율
     - 일반과세자: 판매가에 부가세 10% 포함 → 10/110
     - 간이과세자: 업종별 부가가치율 × 10%. 음식점·소매업 15%면 매출의 1.5%
     - 면세사업자: 0 */
  var VAT = {
    general: 10 / 110,
    simple: 0.015,
    exempt: 0
  };
  var SIMPLE_RATE_DEFAULT = 15;

  function taxRate(tax, prefix) {
    if (tax === 'simple') {
      var el = $('#' + prefix + '-simple-rate');
      var raw = el ? String(el.value || '').trim() : '';
      if (!raw) return SIMPLE_RATE_DEFAULT / 1000;
      var pct = num(el);
      if (!isFinite(pct) || pct < 0) pct = SIMPLE_RATE_DEFAULT;
      return pct / 1000; /* 부가가치율(%) × 부가세율 10% */
    }
    return VAT[tax] || 0;
  }

  function simpleValue(prefix) {
    var el = $('#' + prefix + '-simple-rate');
    var raw = el ? String(el.value || '').trim() : '';
    if (!raw) return SIMPLE_RATE_DEFAULT;
    var pct = num(el);
    return (!isFinite(pct) || pct < 0) ? SIMPLE_RATE_DEFAULT : pct;
  }

  /* 금액 × 퍼센트(예: 1,000원 × 1.45%)를 10진 소수 그대로 반올림한다.
     예: 1000 * 1.45 / 100 = 14.499999999999998 같은 부동소수점 오차 방지 */
  function roundPct(amount, pct) {
    var scaled = Math.round(pct * 10000); /* 퍼센트를 소수 4자리 정수로 */
    var prod = amount * scaled;
    if (Math.abs(prod) <= 9007199254740000) {
      return Math.floor((prod + 500000) / 1000000);
    }
    return Math.round(amount * pct / 100);
  }

  function vatAmount(P, tax, prefix) {
    if (tax === 'general') return Math.round(P * 10 / 110);
    if (tax === 'simple') return roundPct(P, simpleValue(prefix) / 10);
    return 0;
  }

  function syncTaxFields() {
    var mTax = $('input[name="m-tax"]:checked');
    var mField = $('#m-simple-field');
    if (mField) mField.hidden = !mTax || mTax.value !== 'simple';
    var dTax = $('input[name="d-tax"]:checked');
    var dField = $('#d-simple-field');
    if (dField) dField.hidden = !dTax || dTax.value !== 'simple';
  }

  var DEFAULTS = {
    'm-price': '10,000',
    'm-cost': '3,000',
    'm-fee': '1.5',
    'm-simple-rate': String(SIMPLE_RATE_DEFAULT),
    'd-price': '15,000',
    'd-fee-rate': '6.8',
    'd-pay': '3.0',
    'd-deliver': '2,900',
    'd-cost': '4,500',
    'd-store-price': '12,000',
    'd-store-fee': '1.5',
    'd-simple-rate': String(SIMPLE_RATE_DEFAULT),
    'b-rent': '2,500,000',
    'b-mgmt': '300,000',
    'b-labor': '2,200,000',
    'b-etc': '200,000',
    'b-var': '45',
    'b-ticket': '12,000',
    'b-days': '26'
  };

  var DEFAULTS_TAX = { 'm-tax': 'general', 'd-tax': 'general', 'd-fee-vat': 'exclusive' };
  var DEFAULTS_PLATFORM = 'baemin1';

  function num(el) {
    if (!el) return 0;
    var raw = String(el.value || '').replace(/[^0-9.\-]/g, '');
    var n = parseFloat(raw);
    return isFinite(n) ? n : 0;
  }

  function fmt(n) {
    return Math.round(Math.abs(n) + 1e-9).toLocaleString('ko-KR');
  }

  function won(n) {
    return (n < 0 ? '−' : '') + fmt(n) + '원';
  }

  function rate(n) {
    var sign = n < 0 ? -1 : 1;
    var tenths = Math.floor(Math.abs(n) * 10 + 0.5 + 1e-9);
    return (sign * tenths / 10).toFixed(1) + '%';
  }

  function setText(sel, text) {
    var el = $(sel);
    if (el) el.textContent = text;
  }

  function setRow(sel, n) {
    var el = $(sel);
    if (!el) return;
    el.textContent = n === 0 ? '0원' : won(n);
  }

  function setNeg(sel, isNeg) {
    var el = $(sel);
    if (el) el.classList.toggle('is-neg', !!isNeg);
  }

  /* ---------- 숫자 입력 콤마 처리 ---------- */

  function attachMoneyFormat(el) {
    el.addEventListener('input', function () {
      var raw = el.value;
      var caret = el.selectionStart === null ? raw.length : el.selectionStart;
      var digitsBefore = raw.slice(0, caret).replace(/\D/g, '').length;
      var digits = raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
      if (digits.length > 12) digits = digits.slice(0, 12);
      var out = digits ? Number(digits).toLocaleString('ko-KR') : '';
      el.value = out;

      var pos = out.length;
      if (digitsBefore === 0) {
        pos = 0;
      } else {
        var seen = 0;
        for (var i = 0; i < out.length; i++) {
          if (out.charAt(i) >= '0' && out.charAt(i) <= '9') {
            seen++;
            if (seen === digitsBefore) { pos = i + 1; break; }
          }
        }
      }
      try { el.setSelectionRange(pos, pos); } catch (e) { /* ignore */ }
    });
  }

  function attachPercentFilter(el) {
    el.addEventListener('input', function () {
      var cleaned = el.value.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');
      if (cleaned.length > 6) cleaned = cleaned.slice(0, 6);
      if (cleaned !== el.value) el.value = cleaned;
    });
  }

  /* ---------- 탭 ---------- */

  var tabButtons = $$('.tab');
  var panels = $$('.tab-panel');

  function selectTab(name, updateHash) {
    if (!panels.length) return;
    var found = false;
    panels.forEach(function (p) {
      var on = p.id === 'panel-' + name;
      if (on) found = true;
      p.hidden = !on;
    });
    if (!found) return;
    tabButtons.forEach(function (b) {
      var on = b.getAttribute('data-tab') === name;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
    if (updateHash !== false && window.history && window.history.replaceState) {
      window.history.replaceState(null, '', '#' + name);
    }
  }

  tabButtons.forEach(function (btn, idx) {
    btn.addEventListener('click', function () {
      selectTab(btn.getAttribute('data-tab'));
    });
    btn.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') next = (idx + 1) % tabButtons.length;
      if (e.key === 'ArrowLeft') next = (idx - 1 + tabButtons.length) % tabButtons.length;
      if (e.key === 'Home') next = 0;
      if (e.key === 'End') next = tabButtons.length - 1;
      if (next !== null) {
        e.preventDefault();
        tabButtons[next].focus();
        selectTab(tabButtons[next].getAttribute('data-tab'));
      }
    });
  });

  /* ---------- 칩 버튼 ---------- */

  $$('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var target = $('#' + chip.getAttribute('data-for'));
      if (!target) return;
      if (chip.hasAttribute('data-add')) {
        var base = num(target);
        var next = Math.max(0, base + Number(chip.getAttribute('data-add')));
        target.value = next ? next.toLocaleString('ko-KR') : '';
      } else if (chip.hasAttribute('data-set')) {
        target.value = chip.getAttribute('data-set');
      }
      target.dispatchEvent(new Event('input', { bubbles: true }));
      recalc();
      target.focus();
    });
  });

  /* ---------- 초기화 ---------- */

  $$('[data-reset]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      Object.keys(DEFAULTS).forEach(function (id) {
        var el = $('#' + id);
        if (el) el.value = DEFAULTS[id];
      });
      Object.keys(DEFAULTS_TAX).forEach(function (name) {
        var el = $('input[name="' + name + '"][value="' + DEFAULTS_TAX[name] + '"]');
        if (el) el.checked = true;
      });
      var platform = $('input[name="d-platform"][value="' + DEFAULTS_PLATFORM + '"]');
      if (platform) platform.checked = true;
      recalc();
    });
  });

  /* ---------- 배달앱 프리셋 ---------- */

  var PLATFORM_FEES = { baemin1: '6.8', coupang: '6.8', yogiyo: '9.7' };
  var feeRateInput = $('#d-fee-rate');

  $$('input[name="d-platform"]').forEach(function (radio) {
    radio.addEventListener('change', function () {
      var key = radio.value;
      if (PLATFORM_FEES[key] && feeRateInput) {
        feeRateInput.value = PLATFORM_FEES[key];
        recalc();
      }
    });
  });

  if (feeRateInput) {
    feeRateInput.addEventListener('input', function () {
      var current = $('input[name="d-platform"]:checked');
      var key = current ? current.value : '';
      if (PLATFORM_FEES[key] && PLATFORM_FEES[key] !== feeRateInput.value) {
        var custom = $('input[name="d-platform"][value="custom"]');
        if (custom) custom.checked = true;
      }
    });
  }

  /* ---------- 계산: 마진 ---------- */

  function calcMargin() {
    var P = num($('#m-price'));
    var C = num($('#m-cost'));
    var feePct = num($('#m-fee'));
    var taxEl = $('input[name="m-tax"]:checked');
    var tax = taxEl ? taxEl.value : 'general';
    var vatRate = taxRate(tax, 'm');

    var vat = vatAmount(P, tax, 'm');
    var fee = roundPct(P, feePct);
    var profit = P - vat - fee - C;
    var margin = P > 0 ? (profit / P) * 100 : 0;
    var costRate = P > 0 ? (C / P) * 100 : 0;

    setText('#m-profit', P > 0 ? (profit < 0 ? '−' : '') + fmt(profit) : '—');
    var mBox = $('.result-main[data-result="margin"]');
    if (mBox) {
      mBox.classList.toggle('is-neg', P > 0 && profit < 0);
      mBox.classList.toggle('is-empty', P <= 0);
    }

    setRow('#m-row-price', P);
    setRow('#m-row-vat', -vat);
    var feeLabel = $('#m-row-fee-k');
    if (feeLabel) feeLabel.textContent = '카드·결제 수수료 (' + rate(feePct) + ')';
    setRow('#m-row-fee', -fee);
    setRow('#m-row-cost', -C);
    setRow('#m-row-total', vat + fee);

    setText('#m-margin', rate(margin));
    setText('#m-costrate', rate(costRate));
    setText('#m-sub', '판매가에서 부가세·수수료·원가 ' + fmt(vat + fee + C) + '원을 뺄 금액');

    var msg;
    if (P <= 0) {
      msg = '판매가를 입력하면 바로 계산됩니다.';
    } else if (profit < 0) {
      var denom = 1 - vatRate - feePct / 100;
      var breakEven = denom > 0 ? C / denom : 0;
      var breakEvenUp = breakEven > 0 ? Math.ceil(breakEven / 100) * 100 : 0;
      /* 원 단위 반올림 때문에 100원 경계에서 1원 손해가 남지 않도록 확인 */
      while (breakEvenUp > 0 && (breakEvenUp - vatAmount(breakEvenUp, tax, 'm') - roundPct(breakEvenUp, feePct) - C) < 0) {
        breakEvenUp += 100;
      }
      msg = '지금 조건으로는 한 건에 <strong>' + fmt(profit) + '원 손해</strong>입니다. ' +
        (breakEvenUp > 0
          ? '본전을 넘기려면 판매가를 <strong>' + fmt(breakEvenUp) + '원</strong> 이상으로 받거나 원가를 줄여야 합니다.'
          : '수수료율이 너무 높아 판매가를 올려도 본전이 되지 않습니다.');
    } else {
      var P2 = P + 1000;
      var profit2 = P2 - vatAmount(P2, tax, 'm') - roundPct(P2, feePct) - C;
      var delta = profit2 - profit;
      msg = '판매가를 1,000원 올리면 건당 실수익이 <strong>+' + fmt(delta) + '원</strong> 늘어 ' +
        fmt(profit2) + '원이 됩니다. 하루 30건이면 한 달(26일) <strong>+' + fmt(delta * 30 * 26) + '원</strong> 차이입니다.';
    }
    var insight = $('#m-insight');
    if (insight) insight.innerHTML = msg;
  }

  /* ---------- 계산: 배달앱 ---------- */

  function deliveryFeeVatOn() {
    var el = $('input[name="d-fee-vat"]:checked');
    return !el || el.value !== 'included';
  }

  /* 매출 부가세와 원가를 빼기 전, 배달 주문에서 실제로 남는 금액 */
  function deliveryBeforeCost(P, feePct, payPct, deliver, tax, prefix, feeVatOn) {
    var comm = roundPct(P, feePct);
    var pay = roundPct(P, payPct);
    var feeBase = comm + pay + deliver;
    var feeVat = feeVatOn ? roundPct(feeBase, 10) : 0;
    return P - feeBase - feeVat - vatAmount(P, tax, prefix);
  }

  function calcDelivery() {
    var P = num($('#d-price'));
    var feePct = num($('#d-fee-rate'));
    var payPct = num($('#d-pay'));
    var deliver = num($('#d-deliver'));
    var C = num($('#d-cost'));
    var taxEl = $('input[name="d-tax"]:checked');
    var tax = taxEl ? taxEl.value : 'general';
    var vatRate = taxRate(tax, 'd');
    var feeVatOn = deliveryFeeVatOn();

    var comm = roundPct(P, feePct);
    var pay = roundPct(P, payPct);
    var feeBase = comm + pay + deliver;
    /* 중개·결제 수수료와 점주 부담 배달비는 부가세 별도가 일반적이라 10%를 더해 뺀다. */
    var feeVat = feeVatOn ? roundPct(feeBase, 10) : 0;
    var bank = P - feeBase - feeVat;
    var vat = vatAmount(P, tax, 'd');
    var net = bank - C - vat;
    var margin = P > 0 ? (net / P) * 100 : 0;
    var take = P > 0 ? ((feeBase + feeVat) / P) * 100 : 0;

    setText('#d-profit', P > 0 ? (net < 0 ? '−' : '') + fmt(net) : '—');
    var dBox = $('.result-main[data-result="delivery"]');
    if (dBox) {
      dBox.classList.toggle('is-neg', P > 0 && net < 0);
      dBox.classList.toggle('is-empty', P <= 0);
    }
    setText('#d-bank', won(bank));

    setRow('#d-row-price', P);
    var commK = $('#d-row-comm-k');
    if (commK) commK.textContent = '중개수수료 (' + rate(feePct) + ')';
    setRow('#d-row-comm', -comm);
    var payK = $('#d-row-pay-k');
    if (payK) payK.textContent = '결제 수수료 (' + rate(payPct) + ')';
    setRow('#d-row-pay', -pay);
    setRow('#d-row-deliver', -deliver);
    setRow('#d-row-feevat', -feeVat);
    setRow('#d-row-bank', bank);
    setRow('#d-row-cost', -C);
    setRow('#d-row-vat', -vat);

    setText('#d-margin', rate(margin));
    setText('#d-take', rate(take));

    var msg;
    if (P <= 0) {
      msg = '메뉴 판매가를 입력하면 정산 금액이 계산됩니다.';
    } else if (net < 0) {
      var factor = feeVatOn ? 1.1 : 1;
      var denom = 1 - (feePct / 100 + payPct / 100) * factor - vatRate;
      var be = denom > 0 ? (C + deliver * factor) / denom : 0;
      var beUp = be > 0 ? Math.ceil(be / 100) * 100 : 0;
      /* 반올림 오차로 경계 가격에서 손해가 남으면 100원씩 올려 실제 손익으로 확인 */
      while (beUp > 0 && (deliveryBeforeCost(beUp, feePct, payPct, deliver, tax, 'd', feeVatOn) - C) < 0) {
        beUp += 100;
      }
      msg = '이 조건이면 한 건에 <strong>' + fmt(net) + '원 손해</strong>입니다. ' +
        (beUp > 0
          ? '손해를 면하려면 배달 메뉴를 <strong>' + fmt(beUp) + '원</strong> 이상 받아야 합니다.'
          : '수수료·배달비 비중이 너무 높아 계산이 되지 않습니다. 수수료율을 확인해 주세요.');
    } else {
      msg = '한 건당 <strong>' + fmt(net) + '원</strong>이 남습니다. 하루 10건이면 한 달(26일) ' +
        fmt(net * 10 * 26) + '원입니다. 통장에 찍히는 ' + fmt(bank) + '원에서 원가와 부가세를 한 번 더 빼야 실제 이익입니다.';
    }
    var insight = $('#d-insight');
    if (insight) insight.innerHTML = msg;

    /* 역산: 매장 판매와 같은 수익을 내려면 */
    var storeP = num($('#d-store-price'));
    var storeFee = num($('#d-store-fee'));
    var target = storeP - roundPct(storeP, storeFee) - vatAmount(storeP, tax, 'd');
    var factor = feeVatOn ? 1.1 : 1;
    var revDenom = 1 - (feePct / 100 + payPct / 100) * factor - vatRate;
    var revEl = $('#d-rev-price');
    var diffEl = $('#d-rev-diff');

    if (storeP <= 0) {
      if (revEl) revEl.textContent = '—';
      if (diffEl) diffEl.textContent = '매장 판매가를 입력해 주세요.';
    } else if (revDenom <= 0.05) {
      if (revEl) revEl.textContent = '계산 불가';
      if (diffEl) diffEl.textContent = '수수료율 합계가 너무 높습니다.';
    } else {
      var need = (target + deliver * factor) / revDenom;
      var needUp = Math.max(0, Math.ceil(need / 100) * 100);
      /* 원 단위 반올림 뒤 매장 순액에 못 미치면 100원씩 올려 맞춘다. */
      while (needUp > 0 && deliveryBeforeCost(needUp, feePct, payPct, deliver, tax, 'd', feeVatOn) < target) {
        needUp += 100;
      }
      var diff = needUp - storeP;
      var diffPct = storeP > 0 ? (diff / storeP) * 100 : 0;
      if (revEl) revEl.textContent = fmt(needUp) + '원';
      if (diffEl) {
        diffEl.textContent = diff > 0
          ? '매장가보다 ' + fmt(diff) + '원(' + diffPct.toFixed(1).replace('-', '') + '%) 높게'
          : '매장가보다 ' + fmt(diff) + '원 낮게 받아도 같습니다';
      }
    }
  }

  /* ---------- 계산: 손익분기 ---------- */

  function calcBep() {
    var rent = num($('#b-rent'));
    var mgmt = num($('#b-mgmt'));
    var labor = num($('#b-labor'));
    var etc = num($('#b-etc'));
    var fixed = rent + mgmt + labor + etc;
    var v = num($('#b-var'));
    var ticket = num($('#b-ticket'));
    var days = num($('#b-days'));

    setText('#b-fixed', won(fixed));

    var month = 0, day = 0, orders = 0, contrib = 0;
    if (v < 100) {
      month = fixed / (1 - v / 100);
      day = days > 0 ? month / days : 0;
      orders = ticket > 0 && day > 0 ? Math.ceil(day / ticket) : 0;
      contrib = ticket * (1 - v / 100);
    }

    setText('#b-month', fmt(month));
    setRow('#b-row-day', Math.round(day));
    setText('#b-orders', orders > 0 ? orders.toLocaleString('ko-KR') + '건' : '—');
    setText('#b-contrib', contrib > 0 ? won(Math.round(contrib)) : '—');
    setText('#b-margin', v < 100 ? rate(100 - v) : '—');
    setRow('#b-row-fixed', fixed);

    var msg;
    if (fixed <= 0) {
      msg = '월 고정비를 입력하면 하루 목표 매출이 계산됩니다.';
    } else if (v >= 100) {
      msg = '변동비율이 100% 이상이면 <strong>팔수록 손해</strong>라 고정비를 회수할 수 없습니다. 원가·수수료 구조를 먼저 점검해 주세요.';
    } else if (days <= 0 || ticket <= 0) {
      msg = '영업일수와 객단가를 입력하면 하루에 필요한 주문 건수까지 계산됩니다.';
    } else {
      msg = '한 달 <strong>' + fmt(month) + '원</strong>을 넘기면 그 뒤 매출의 ' + rate(100 - v) +
        '가 남습니다. 하루 ' + fmt(Math.round(day)) + '원, 객단가 ' + fmt(ticket) + '원 기준 <strong>' + orders + '건</strong>입니다.';
    }
    var insight = $('#b-insight');
    if (insight) insight.innerHTML = msg;
  }

  /* ---------- 실행 ---------- */

  var hasMargin = !!$('#m-price');
  var hasDelivery = !!$('#d-price');
  var hasBep = !!$('#b-rent');

  function recalc() {
    syncTaxFields();
    if (hasMargin) calcMargin();
    if (hasDelivery) calcDelivery();
    if (hasBep) calcBep();
  }

  $$('input[data-money], input[data-percent], input[type="radio"]').forEach(function (el) {
    if (el.hasAttribute('data-money')) attachMoneyFormat(el);
    if (el.hasAttribute('data-percent')) attachPercentFilter(el);
    el.addEventListener('input', recalc);
    el.addEventListener('change', recalc);
  });

  /* 탭 이동 링크 (계산기 안의 "가이드 보기" 등) */
  $$('[data-goto-tab]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      selectTab(el.getAttribute('data-goto-tab'));
    });
  });

  var TABS = ['margin', 'delivery', 'bep'];
  function tabFromHash() {
    var hash = (window.location.hash || '').replace('#', '');
    return TABS.indexOf(hash) !== -1 ? hash : null;
  }

  var initial = tabFromHash();
  if (initial) {
    selectTab(initial, false);
  } else if (!window.location.hash || window.location.hash === '#') {
    selectTab('margin', true);
  } else {
    // #basis·#guide-margin 같은 탭이 아닌 앵커로 들어온 경우 해시를 덮어쓰지 않는다
    selectTab('margin', false);
  }

  /* ---------- 계산 기준 접기: 앵커로 이동하면 펼쳐서 보여 준다 ---------- */
  var basisDetails = document.querySelector('.basis-details');
  function openBasisIfAnchor(hash) {
    if (!basisDetails || !hash) return null;
    if (hash !== '#basis' && hash !== '#guides' && hash.indexOf('#guide-') !== 0) return null;
    basisDetails.open = true;
    return document.querySelector(hash);
  }

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a || a.hasAttribute('data-goto-tab')) return;
    var href = a.getAttribute('href');
    var target = openBasisIfAnchor(href);
    if (target) {
      e.preventDefault();
      if (window.history && window.history.replaceState) window.history.replaceState(null, '', href);
      target.scrollIntoView();
    }
  });

  var firstBasisTarget = basisDetails ? openBasisIfAnchor(window.location.hash) : null;
  if (firstBasisTarget) {
    setTimeout(function () { firstBasisTarget.scrollIntoView(); }, 0);
  }

  window.addEventListener('hashchange', function () {
    var name = tabFromHash();
    if (name) selectTab(name, false);
    if (basisDetails) {
      var basisTarget = openBasisIfAnchor(window.location.hash);
      if (basisTarget) basisTarget.scrollIntoView();
    }
  });

  recalc();
})();
