(function () {
  'use strict';

  var P = window.PAIGU;
  function $(id) { return document.getElementById(id); }

  function start() {
    function render(wf) {
      var host = $('admin-summary');
      if (!host) return;
      if (!wf) { host.textContent = '工作流不可用（API 未连接）。'; return; }
      var gw = wf.gateway || {};
      var rows = [
        ['轮次标识', wf.round_id],
        ['展示名', wf.title],
        ['阶段', window.PAIGU_SHELL.phaseText(wf)],
        ['认领数', wf.claims],
        ['排位版本', wf.version],
        ['网关连接数', gw.clients],
        ['已锁定', wf.locked ? '是' : '否'],
        ['已设置结算规则', wf.settlement_configured ? '是' : '否']
      ];
      var html = '';
      for (var i = 0; i < rows.length; i++) {
        html += '<div class="k">' + P.esc(rows[i][0]) + '</div><div class="v">' +
          P.esc(rows[i][1] == null ? '—' : rows[i][1]) + '</div>';
      }
      host.innerHTML = html;
    }

    if (window.PAIGU_SHELL && window.PAIGU_SHELL.onWorkflow) window.PAIGU_SHELL.onWorkflow(render);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
