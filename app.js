(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const stageCopy = [
    { kicker: '管理端 · 计划编制', title: '创建并下发巡视计划', action: '下发计划', eyebrow: '管理端操作', heading: '巡视计划参数' },
    { kicker: '管理端 · 工单派发', title: '派发台区巡视工单', action: '派发工单', eyebrow: '工单派发', heading: '执行人员与工单' },
    { kicker: '作业端 · 现场巡视', title: '计量箱扫描与设备建档', action: '扫描并到达台区', eyebrow: '现场作业', heading: '巡视检查清单' },
    { kicker: '服务端 · 数据同步', title: '采集数据同步至采集服务器', action: '开始同步', eyebrow: '服务端处理', heading: '数据同步链路' },
    { kicker: '管理端 · 计划归档', title: '巡视计划执行完成', action: '重新演示', eyebrow: '执行结果', heading: '巡视完成报告' }
  ];

  const checkItems = [
    { id: 'appearance', name: '计量箱外观检查', desc: '箱门、锁具、封印、安装环境', value: '箱体完好，封印编号 SF20261218086' },
    { id: 'meter', name: '电能表信息采集', desc: '资产编号、示数、电压、电流', value: '2 块表 · 220.6V · 1.82A · 0018.62kWh' },
    { id: 'preSwitch', name: '表前开关检查', desc: '安装状态、规格、隐患登记', value: '已安装 · 63A · 合闸正常 · 无隐患' },
    { id: 'postSwitch', name: '表后开关检查', desc: '安装状态、规格、接线状态', value: '已安装 · 40A · 接线牢固 · 无隐患' },
    { id: 'transformer', name: '互感器及二次回路', desc: '条码、变比、端子、接线盒', value: '低压电流互感器 · 100/5A · 端子紧固' },
    { id: 'terminal', name: '采集终端检查', desc: '终端条码、在线状态、信号强度', value: 'TTU-1130008654 · 在线 · RSRP −76dBm' },
    { id: 'environment', name: '运行环境检查', desc: '污染、积水、极端环境、隐患照片', value: '无污染源 · 无积水 · 环境正常' }
  ];

  const state = {
    step: 0,
    maxStep: 0,
    role: 'manage',
    scanned: false,
    arrived: false,
    checked: new Set(),
    activeDevice: null,
    exploded: false,
    syncing: false,
    syncStage: 0,
    offlineQueued: false,
    sound: true,
    demoRunning: false,
    demoIndex: 0,
    demoSeconds: 5,
    demoTimer: null,
    planName: '2026 年冬季计量装置巡视计划',
    worker: '李明远'
  };

  const els = {
    processFill: $('#processFill'),
    steps: $$('.process-step'),
    stageKicker: $('#stageKicker'),
    stageTitle: $('#stageTitle'),
    mainAction: $('#mainActionBtn'),
    demoBtn: $('#demoBtn'),
    planStatus: $('#planStatus'),
    actionEyebrow: $('#actionEyebrow'),
    actionTitle: $('#actionTitle'),
    stepTag: $('#stepTag'),
    actionContent: $('#actionContent'),
    eventList: $('#eventList'),
    eventCount: $('#eventCount'),
    toast: $('#toast'),
    scanBeam: $('#scanBeam'),
    metricCards: $('#metricCards'),
    twinScene: $('#twinScene'),
    offlineToggle: $('#offlineToggle'),
    deviceDone: $('#deviceDone'),
    deviceRisk: $('#deviceRisk'),
    chainManage: $('#chainManage'),
    chainFront: $('#chainFront'),
    chainApi: $('#chainApi'),
    chainCollect: $('#chainCollect')
  };

  let eventTotal = 0;
  let toastTimer = 0;

  function now() {
    return new Date().toLocaleTimeString('zh-CN', { hour12: false });
  }

  function addEvent(text, type = 'info') {
    eventTotal += 1;
    const row = document.createElement('div');
    row.className = `event-item ${type}`;
    row.innerHTML = `<time>${now()}</time><span class="event-dot"></span><p>${text}</p>`;
    els.eventList.appendChild(row);
    els.eventList.scrollTop = els.eventList.scrollHeight;
    els.eventCount.textContent = `${eventTotal} 条`;
  }

  function toast(text) {
    clearTimeout(toastTimer);
    els.toast.textContent = text;
    els.toast.classList.add('show');
    toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2300);
  }

  function setChip(text, cls) {
    els.planStatus.textContent = text;
    els.planStatus.className = `status-chip ${cls || ''}`;
  }

  function setChain(el, text, cls = 'active') {
    el.className = cls;
    $('em', el).textContent = text;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function renderProcess() {
    els.processFill.style.width = `${state.step * 25}%`;
    els.steps.forEach((btn, index) => {
      btn.classList.toggle('active', index === state.step);
      btn.classList.toggle('done', index < state.step || (state.step === 4 && index === 4));
      btn.disabled = index > state.maxStep;
    });
  }

  function renderStage() {
    const copy = stageCopy[state.step];
    els.stageKicker.textContent = copy.kicker;
    els.stageTitle.textContent = copy.title;
    els.actionEyebrow.textContent = copy.eyebrow;
    els.actionTitle.textContent = copy.heading;
    els.stepTag.textContent = `STEP ${state.step + 1} / 5`;

    els.twinScene.classList.toggle('syncing', state.step === 3 && state.syncing);
    els.twinScene.classList.toggle('box-open', state.step === 2 && state.scanned);
    $('#sceneWrap').classList.toggle('field-focus', state.step === 2);
    $('#fieldStatus').classList.toggle('hidden', state.step !== 2);
    $('#serviceChain').classList.toggle('dimmed', state.step !== 3 && state.step !== 4);
    els.metricCards.classList.toggle('hidden', !(state.step === 2 && state.scanned && state.activeDevice));
    els.scanBeam.classList.toggle('hidden', !(state.step === 2 && !state.scanned));
    if (state.step === 2 && state.scanned && state.activeDevice) highlightDevice(state.activeDevice);
    else highlightDevice(null);

    const shouldOpenBox = state.step === 2
      && state.scanned
      && state.checked.has('appearance')
      && !state.checked.has('environment')
      && state.activeDevice !== 'environment';
    window.meterBoxTwin?.setOpen(shouldOpenBox);
    window.meterBoxTwin?.setWorker(state.step === 2 && state.arrived);
    window.meterBoxTwin?.setScanning(state.step === 2 && !state.scanned);

    if (state.step === 0) setChip('待下发', 'pending');
    if (state.step === 1) setChip('已下发', 'dispatched');
    if (state.step === 2) setChip('执行中', 'running');
    if (state.step === 3) setChip(state.offlineQueued ? '待上传' : '同步中', 'syncing');
    if (state.step === 4) setChip('已完成', 'done');

    setChain(els.chainManage, state.step === 0 ? '编制中' : '已下发', state.step >= 1 ? 'complete' : 'active');
    setChain(els.chainFront, state.step < 2 ? '未接收' : state.step === 2 ? '现场执行' : '已提交', state.step < 2 ? '' : state.step === 2 ? 'active' : 'complete');
    setChain(els.chainApi, state.step < 3 ? '待接收' : state.step === 4 ? '已接收' : '接收中', state.step < 3 ? '' : state.step === 4 ? 'complete' : 'active');
    setChain(els.chainCollect, state.step < 4 ? '待同步' : '已同步', state.step < 4 ? '' : 'complete');

    renderAction();
    renderMainAction();
  }

  function renderMainAction() {
    let label = stageCopy[state.step].action;
    let disabled = false;

    if (state.step === 2) {
      if (!state.scanned) label = '扫描并打开箱门';
      else if (state.checked.size < checkItems.length) {
        const active = checkItems.find(item => item.id === state.activeDevice)
          || checkItems.find(item => !state.checked.has(item.id));
        label = `采集：${active ? active.name : '下一台设备'}`;
      } else label = '提交现场数据';
      disabled = false;
    }

    if (state.step === 3) {
      if (state.syncing) { label = '同步中…'; disabled = true; }
      else if (state.offlineQueued) label = '模拟网络恢复并重试';
      else label = '开始同步';
    }

    if (state.step === 4) label = '重新演示';

    els.mainAction.textContent = label;
    els.mainAction.disabled = disabled;
  }

  function renderAction() {
    const copy = stageCopy[state.step];
    els.actionTitle.textContent = copy.heading;

    if (state.step === 0) {
      els.actionContent.innerHTML = `
        <p class="action-intro">管理端根据台区档案与设备台账创建巡视计划。计划下发后自动生成工单，并推送至指定台区经理的移动作业端。</p>
        <div class="field"><label>计划名称 <em>必填</em></label><input id="planNameInput" value="${escapeHtml(state.planName)}"></div>
        <div class="field-row">
          <div class="field"><label>巡视类型</label><select id="planType"><option>计量箱建档巡视</option><option>采集异常消缺</option><option>设备主人制巡视</option></select></div>
          <div class="field"><label>计划周期</label><select><option>3 天</option><option>7 天</option><option>本月</option></select></div>
        </div>
        <div class="field-row">
          <div class="field"><label>台区</label><input value="四季青紫竹台区" readonly></div>
          <div class="field"><label>截止时间</label><input value="2026-12-20 18:00" readonly></div>
        </div>
        <div class="card">
          <div class="card-title"><span>计划范围</span><span class="mini-tag">12 台设备</span></div>
          <div class="kv"><span>计量箱</span><b>4 台</b></div>
          <div class="kv"><span>电能表</span><b>8 块</b></div>
          <div class="kv"><span>采集终端</span><b>4 台</b></div>
          <div class="kv"><span>巡视模板</span><b>低压计量装置标准模板</b></div>
        </div>
        <div class="action-footer">
          <button class="primary-btn" data-action="plan">确认并下发计划</button>
          <div class="hint">调用 order/getOrderInfo 创建计划，并生成待下发工单</div>
        </div>`;
      $('#planNameInput').addEventListener('input', e => { state.planName = e.target.value; });
      $('[data-action="plan"]', els.actionContent).addEventListener('click', handleMainAction);
    }

    if (state.step === 1) {
      els.actionContent.innerHTML = `
        <p class="action-intro">系统按台区归属推荐作业人员；派发后，作业端下载工单、台区与设备明细，并写入离线缓存。</p>
        <div class="card worker-card">
          <div class="worker-avatar">李</div>
          <div><b>李明远 · 巡视作业人员</b><span>工号 1103021987 · 138****6621</span></div>
          <span class="mini-tag" style="margin-left:auto">空闲</span>
        </div>
        <div class="card">
          <div class="card-title"><span>工单信息</span><span class="mini-tag">待接单</span></div>
          <div class="kv"><span>工单编号</span><b>JC013210120261218006</b></div>
          <div class="kv"><span>工单来源</span><b>营销 2.0 · 计划派发</b></div>
          <div class="kv"><span>台区经理</span><b>张东方</b></div>
          <div class="kv"><span>要求完成</span><b>12-20 18:00</b></div>
          <div class="kv"><span>离线数据包</span><b>4.8 MB</b></div>
        </div>
        <div class="card">
          <div class="card-title"><span>下发内容</span></div>
          <div class="kv"><span>工单及台区信息</span><b>order/getTgInfoList</b></div>
          <div class="kv"><span>计量箱与电表明细</span><b>getOrderDetailInfo</b></div>
          <div class="kv"><span>码表与检查模板</span><b>本地缓存</b></div>
        </div>
        <div class="action-footer">
          <button class="primary-btn" data-action="dispatch">派发给李明远</button>
          <div class="hint">派发后作业端可扫描表箱条码开始巡视</div>
        </div>`;
      $('[data-action="dispatch"]', els.actionContent).addEventListener('click', handleMainAction);
    }

    if (state.step === 2) renderFieldAction();
    if (state.step === 3) renderSyncAction();
    if (state.step === 4) renderResultAction();
  }

  const deviceDetails = {
    appearance: [['箱体', 'SMC'], ['锁具', '完好'], ['封印', '正常']],
    meter: [['电压', '220.6V'], ['电流', '1.82A'], ['示数', '0018.62']],
    preSwitch: [['规格', '63A'], ['状态', '合闸'], ['隐患', '无']],
    postSwitch: [['规格', '40A'], ['状态', '合闸'], ['接线', '牢固']],
    transformer: [['类型', '低压电流'], ['变比', '100/5A'], ['端子', '紧固']],
    terminal: [['终端', '在线'], ['信号', '−76dBm'], ['版本', 'V3.2.1']],
    environment: [['积水', '无'], ['污染', '无'], ['温度', '−3°C']]
  };

  function renderFieldAction() {
    const progress = Math.round(state.checked.size / checkItems.length * 100);
    const detail = state.activeDevice ? deviceDetails[state.activeDevice] : null;
    const activeItem = checkItems.find(item => item.id === state.activeDevice);

    els.actionContent.innerHTML = `
      <p class="action-intro">${state.scanned
        ? '人员已到岗、箱码已识别。点击右侧检查项或三维设备热点，逐项完成箱内设备巡视与数据采集。'
        : '到达台区后完成定位签到，扫描计量箱条码即可载入档案并点亮箱内设备。'}</p>

      <div class="check-toolbar">
        <button id="arriveBtn" class="${state.arrived ? 'active' : ''}">${state.arrived ? '✓ 已到达台区' : '确认到达台区'}</button>
        <button id="scanBtn" class="${state.scanned ? 'active' : ''}">${state.scanned ? '✓ 已扫描计量箱' : '扫描箱/表条码'}</button>
      </div>

      ${state.arrived ? `
        <div class="arrival-summary">
          <div><strong>±2.4 m</strong><span>定位精度</span></div>
          <div><strong>15:42:18</strong><span>到岗签到</span></div>
          <div><strong>−76dBm</strong><span>现场信号</span></div>
        </div>` : ''}

      ${state.scanned ? `
        <div class="progress-head">
          <div class="progress-orb" style="--p:${progress}"><b>${progress}%</b></div>
          <div class="card-title" style="display:block;margin:0">
            <span>计量箱巡视进度</span>
            <small style="display:block;font-size:9px;color:#8b9ca2;font-weight:400;margin-top:4px">箱码 1130005345898764543423 · 档案匹配成功</small>
          </div>
          <span class="mini-tag">${state.checked.size}/${checkItems.length} 项</span>
        </div>

        ${detail ? `
          <div class="device-detail">
            <div class="device-detail-head"><b>${activeItem.name}</b><span>采集完成</span></div>
            <div class="detail-metrics">
              ${detail.map(([label, value]) => `<div><strong>${value}</strong><span>${label}</span></div>`).join('')}
            </div>
            <div class="detail-photos">
              <div class="photo-thumb"></div><div class="photo-thumb"></div><div class="photo-thumb"></div>
              <span style="font-size:9px;color:#779089;align-self:center">现场照片 3 张 · 已压缩缓存</span>
            </div>
          </div>` : ''}

        <div class="check-list">
          ${checkItems.map((item, index) => {
            const done = state.checked.has(item.id);
            return `<div class="check-item ${done ? 'done' : ''} ${state.activeDevice === item.id ? 'active' : ''}" data-check="${item.id}">
              <span class="num">${done ? '✓' : index + 1}</span>
              <span><b>${item.name}</b><small>${done ? item.value : item.desc}</small></span>
              <em>${done ? '已采集' : '待检查'}</em>
            </div>`;
          }).join('')}
        </div>
      ` : `
        <div class="card" style="text-align:center;padding:24px 12px">
          <div style="width:62px;height:62px;border-radius:20px;margin:0 auto;background:#e9faf5;display:grid;place-items:center;font-size:30px;color:#14c893">⌖</div>
          <b style="display:block;font-size:12px;margin-top:10px">${state.arrived ? '人员已到岗，等待扫描' : '等待人员到达台区'}</b>
          <span style="display:block;font-size:10px;color:#8a9ba1;margin-top:5px;line-height:1.55">支持计量箱条码、电能表条码与 RFID 标签<br>扫描后自动载入 4 个表位及箱内设备档案</span>
        </div>
      `}

      <div class="action-footer">
        <button class="secondary-btn" data-action="fieldMain">${state.scanned ? (state.checked.size === checkItems.length ? '数据校验通过，准备提交' : `继续采集 ${state.checked.size}/${checkItems.length}`) : (state.arrived ? '扫描并建立设备映射' : '确认到达台区')}</button>
        <div class="hint">现场数据先写入移动端本地库；弱网时自动转入待上传队列</div>
      </div>`;

    $('#arriveBtn').addEventListener('click', () => {
      if (state.arrived) return;
      state.arrived = true;
      addEvent('作业人员到达四季青紫竹台区，定位坐标与工单台区匹配。', 'info');
      toast('已到达台区，可扫描设备条码');
      renderStage();
      requestAnimationFrame(() => $('#fieldStatus')?.classList.add('pulse'));
    });

    $('#scanBtn').addEventListener('click', () => {
      if (state.scanned) return;
      state.arrived = true;
      state.scanned = true;
      state.activeDevice = 'appearance';
      addEvent('扫描计量箱条码 1130005345898764543423，匹配 4 个表位及箱内设备档案。', 'success');
      addEvent('箱门保持关闭，先巡视箱体外观、锁具与封印。', 'info');
      toast('条码识别完成，先检查关闭状态下的箱体外观');
      renderStage();
    });

    $$('.check-item', els.actionContent).forEach(item => {
      item.addEventListener('click', () => completeCheck(item.dataset.check));
    });

    $('[data-action="fieldMain"]', els.actionContent).addEventListener('click', handleMainAction);
  }

  function completeCheck(id) {
    if (!state.scanned) {
      toast('请先扫描计量箱条码');
      return;
    }
    const item = checkItems.find(x => x.id === id);
    if (!item) return;

    const alreadyDone = state.checked.has(id);
    state.activeDevice = id;
    if (!alreadyDone) {
      state.checked.add(id);
      addEvent(`完成「${item.name}」：${item.value}`, 'success');
      toast(`${item.name} 采集完成`);
      if (id === 'appearance') {
        addEvent('关闭状态下的箱体外观检查完成，箱门打开，继续巡视箱内设备。', 'success');
        setTimeout(() => toast('外观检查完成，箱门正在打开'), 450);
      }
      const next = checkItems.find(entry => !state.checked.has(entry.id));
      state.activeDevice = next ? next.id : null;
      if (state.activeDevice === 'environment') {
        addEvent('箱内设备检查完成，检查周边环境前提前关闭箱门。', 'info');
        setTimeout(() => toast('箱门正在关闭，准备检查周边环境'), 350);
      }
      if (id === 'environment') {
        addEvent('周边环境检查完成，箱门保持关闭，准备提交现场数据。', 'success');
      }
    }

    highlightDevice(state.activeDevice);
    renderFieldAction();
    renderMainAction();
    els.deviceDone.textContent = String(Math.min(4 + state.checked.size, 12));
    if (state.checked.size === checkItems.length) {
      addEvent('全部 7 项巡视检查完成，数据完整性校验通过。', 'success');
      toast('全部检查项已完成，可提交现场数据');
    }
  }

  const calloutInfo = {
    appearance: { title: '1 · 箱体外观', desc: '箱门、锁具、封印检查', target: [500, 315], box: [315, 92], glow: [405, 195, 350, 415], primary: '箱门已打开', secondary: '锁具完好 · 封印正常' },
    meter: { title: '2 · 电能表', desc: '1-1 / 1-2 表码与示数采集', target: [580, 375], box: [315, 92], glow: [440, 298, 294, 164], primary: '220.6 V · 1.82 A', secondary: '0018.62 / 0017.94 kWh' },
    preSwitch: { title: '3 · 表前开关', desc: '安装在电能表下方 · 规格与合闸检查', target: [487, 495], box: [275, 365], glow: [448, 455, 80, 94], primary: '63A · 合闸', secondary: '表下安装 · 无隐患' },
    postSwitch: { title: '4 · 表后开关', desc: '安装在电能表下方 · 接线牢固检查', target: [565, 495], box: [645, 365], glow: [526, 455, 80, 94], primary: '40A · 合闸', secondary: '表下安装 · 接线牢固' },
    transformer: { title: '5 · 互感器', desc: '条码、变比、端子检查', target: [659, 275], box: [745, 92], glow: [616, 234, 86, 94], primary: '100 / 5A', secondary: '低压电流互感器 · 端子紧固' },
    terminal: { title: '6 · 采集终端', desc: '终端条码、在线状态与信号', target: [763, 545], box: [830, 455], glow: [706, 483, 114, 135], primary: '在线 · −76dBm', secondary: 'TTU-1130008654 · V3.2.1' },
    environment: { title: '7 · 运行环境', desc: '污染、积水与极端环境检查', target: [345, 555], box: [145, 500], glow: null, primary: '环境正常', secondary: '无积水 · 无污染源' }
  };

  function highlightDevice(id) {
    window.meterBoxTwin?.highlight(id);

    const callout = $('#deviceCallout');
    if (!id || !calloutInfo[id]) {
      callout?.classList.add('hidden');
      return;
    }

    const info = calloutInfo[id];
    callout.classList.remove('hidden');
    $('#calloutTitle').textContent = info.title;
    $('#calloutDesc').textContent = info.desc;
    $('#metricPrimary').textContent = info.primary;
    $('#metricSecondary').textContent = info.secondary;
  }

  function buildPayload() {
    const done = id => state.checked.has(id);
    return {
      orderNo: 'JC013210120261218006',
      planCheckType: '06',
      boxBarCode: '1130005345898764543423',
      tgNo: 'N9728273232',
      checkStatus: state.checked.size === checkItems.length ? '02' : '01',
      patrolInfoMetersStr: done('meter') ? [
        { assetMeter: '1130005345898764543423', rowNum: '1', columnNo: '1', readDate: '2026-12-18', totalActive: '0018.62' },
        { assetMeter: '1130005345898764543424', rowNum: '1', columnNo: '2', readDate: '2026-12-18', totalActive: '0017.94' }
      ] : [],
      patrolBoxSwStr: done('preSwitch') && done('postSwitch') ? [
        { swType: '01', installFlag: '1', ta: '63A', dangerFlag: '0' },
        { swType: '02', installFlag: '1', ta: '40A', dangerFlag: '0' }
      ] : [],
      patrolBoxItStr: done('transformer') ? [{ itBarCode: 'CT113000865401', taTr: '100/5', sealIntact: '1' }] : [],
      patrolBoxTmnlStr: done('terminal') ? [{ tmnlBarCode: 'TTU-1130008654', onlineFlag: '1', rsrp: '-76' }] : [],
      patrolInfoDefectsStr: [],
      patrolInfoFilesStr: ['outer_01.jpg', 'inner_01.jpg', 'terminal_01.jpg'],
      checkEnvFlag: done('environment') ? '1' : '0'
    };
  }

  function renderSyncAction() {
    const nodes = [
      { icon: '1', name: '移动端现场提交', desc: 'saveWorkOrder / 本地数据包', code: '/chargingPiles/submitPatrolInfo' },
      { icon: '2', name: '离线上传队列', desc: '网络正常直接发送，异常进入待上传', code: 'patrol-charging-piles · commFront.do' },
      { icon: '3', name: '巡视前置服务校验', desc: '工单、档案、附件与业务规则校验', code: 'RT_F=1 · 数据集校验通过' },
      { icon: '4', name: '采集服务器同步', desc: '更新计量箱、电能表、终端与拓扑关系', code: 'BOX_BUILD_ID / METER_RELATION / TOPOLOGY' }
    ];
    const statusFor = index => {
      if (state.offlineQueued && index === 1) return 'running';
      if (state.syncStage > index) return 'done';
      if (state.syncStage === index) return 'running';
      return '';
    };
    const labels = { done: '完成', running: '处理中', '': '等待' };
    const payload = JSON.stringify(buildPayload(), null, 2);

    els.actionContent.innerHTML = `
      <p class="action-intro">${state.offlineQueued
        ? '当前网络不可用，数据已安全写入待上传队列。切换“网络异常”开关恢复网络后可继续同步。'
        : '现场数据将依次经过移动端、前置服务与采集服务器，完成档案、拓扑及采集关系更新。'}</p>

      <div class="card">
        <div class="card-title"><span>同步链路</span><span class="mini-tag">${state.offlineQueued ? '离线等待' : state.syncing ? '传输中' : '就绪'}</span></div>
        ${nodes.map((node, index) => `
          <div class="sync-node ${statusFor(index)}">
            <i>${node.icon}</i>
            <span><b>${node.name}</b><span>${node.desc}</span><code class="api-code">${node.code}</code></span>
            <em>${labels[statusFor(index)]}</em>
          </div>`).join('')}
      </div>

      <div class="card">
        <div class="card-title"><span>提交数据摘要</span><span class="mini-tag">${state.checked.size}/7 项</span></div>
        <div class="kv"><span>电能表</span><b>2 块</b></div>
        <div class="kv"><span>开关设备</span><b>2 台</b></div>
        <div class="kv"><span>互感器 / 终端</span><b>1 / 1 台</b></div>
        <div class="kv"><span>现场照片</span><b>3 张</b></div>
        <div class="kv"><span>隐患数量</span><b style="color:#14a77b">0</b></div>
      </div>

      <div class="data-preview" style="max-height:126px">${escapeHtml(payload)}</div>

      <div class="action-footer">
        <button class="primary-btn" data-action="sync" ${state.syncing ? 'disabled' : ''}>${state.offlineQueued ? '模拟网络恢复并重试' : state.syncing ? '同步中…' : '开始同步至采集服务器'}</button>
        <div class="hint">同步成功后调用 updateOrderLoads 与 patrolOrderArch 归档工单</div>
      </div>`;

    $('[data-action="sync"]', els.actionContent).addEventListener('click', handleMainAction);
  }

  function renderResultAction() {
    els.actionContent.innerHTML = `
      <div class="success-hero">
        <div class="success-icon">✓</div>
        <h3>巡视计划已完成</h3>
        <p>现场数据已同步至采集服务器，工单完成归档</p>
      </div>
      <div class="result-grid">
        <div><strong>12/12</strong><span>完成设备</span></div>
        <div><strong>7/7</strong><span>检查项</span></div>
        <div><strong>3</strong><span>采集照片</span></div>
        <div><strong>0</strong><span>新增隐患</span></div>
      </div>
      <div class="card">
        <div class="card-title"><span>完成记录</span><span class="mini-tag">已归档</span></div>
        <div class="kv"><span>巡视结果</span><b style="color:#14a77b">核查通过</b></div>
        <div class="kv"><span>作业人员</span><b>李明远</b></div>
        <div class="kv"><span>完成时间</span><b>2026-12-18 ${new Date().toTimeString().slice(0, 8)}</b></div>
        <div class="kv"><span>档案更新</span><b>箱表关系、采集关系、拓扑</b></div>
        <div class="kv"><span>采集服务器</span><b>同步成功</b></div>
      </div>
      <div class="log-mini">
        [OK] /chargingPiles/submitPatrolInfo<br>
        [OK] RT_F = 1 · 数据校验通过<br>
        [OK] BOX_BUILD_ID 已关联<br>
        [OK] 采集关系同步完成<br>
        [OK] patrolOrderArch 工单归档
      </div>
      <div class="action-footer">
        <button class="secondary-btn" data-action="restart">重新演示完整流程</button>
        <button class="danger-btn" data-action="export">导出演示报告</button>
      </div>`;

    $('[data-action="restart"]', els.actionContent).addEventListener('click', resetDemo);
    $('[data-action="export"]', els.actionContent).addEventListener('click', exportReport);
  }

  function handleDemoSafeHandle() {
    handleMainAction();
  }

  function handleMainAction() {
    if (state.step === 0) {
      const input = $('#planNameInput');
      if (input) state.planName = input.value.trim() || state.planName;
      $('#planTitle').textContent = state.planName;
      addEvent(`管理端创建巡视计划「${state.planName}」，覆盖 4 台计量箱、8 块电能表。`, 'info');
      addEvent('计划已下发，系统生成工单 JC013210120261218006。', 'success');
      toast('巡视计划下发成功');
      goToStep(1);
      return;
    }

    if (state.step === 1) {
      addEvent('工单已派发给巡视作业人员李明远，作业端开始下载台区与设备明细。', 'info');
      addEvent('order/getTgInfoList、getOrderDetailInfo 下载完成，数据已写入离线缓存。', 'success');
      toast('工单派发成功，作业端已接收');
      goToStep(2);
      return;
    }

    if (state.step === 2) {
      if (!state.scanned) {
        state.arrived = true;
        state.scanned = true;
        addEvent('作业人员到达台区并扫描计量箱条码，数字孪生设备映射建立。', 'success');
        toast('扫描成功，开始逐项巡视');
        renderStage();
        return;
      }
      if (state.checked.size < checkItems.length) {
        const target = state.activeDevice || checkItems.find(item => !state.checked.has(item.id))?.id;
        if (target) completeCheck(target);
        return;
      }
      addEvent('现场巡视数据完整性校验通过，准备提交至服务端。', 'info');
      toast('现场数据校验通过');
      goToStep(3);
      return;
    }

    if (state.step === 3) {
      startSync();
      return;
    }

    if (state.step === 4) resetDemo();
  }

  function goToStep(step) {
    state.step = step;
    state.maxStep = Math.max(state.maxStep, step);
    if (step !== 2) state.activeDevice = null;
    renderProcess();
    renderStage();
  }

  function startSync() {
    if (state.syncing) return;

    if (state.offlineQueued) {
      state.offlineQueued = false;
      els.offlineToggle.checked = false;
      addEvent('网络已恢复，待上传队列开始重传现场巡视数据。', 'info');
      toast('网络已恢复，继续同步');
      renderStage();
    }

    state.syncing = true;
    state.syncStage = 0;
    renderStage();
    addEvent('现场数据提交成功，进入巡视前置服务接收队列。', 'server');
    toast('数据包已提交，正在同步');

    setTimeout(() => {
      if (!state.syncing) return;
      state.syncStage = 1;
      addEvent('前置服务 patrol-charging-piles 校验工单与附件：RT_F=1。', 'server');
      renderSyncAction();
      renderMainAction();
    }, 700);

    setTimeout(() => {
      if (!state.syncing) return;
      state.syncStage = 2;
      addEvent('计量箱档案、电能表示数、开关与互感器信息校验通过。', 'server');
      renderSyncAction();
      renderMainAction();
    }, 1550);

    setTimeout(() => {
      if (!state.syncing) return;
      state.syncStage = 3;
      addEvent('正在同步箱表关系、采集关系与拓扑信息至采集服务器。', 'server');
      renderSyncAction();
      renderMainAction();
    }, 2450);

    setTimeout(() => {
      if (!state.syncing) return;
      state.syncing = false;
      state.syncStage = 4;
      addEvent('采集服务器同步成功，巡视工单已归档，计划完成。', 'success');
      toast('同步成功，巡视计划完成');
      goToStep(4);
    }, 3450);
  }

  function resetDemo() {
    state.step = 0;
    state.maxStep = 0;
    state.scanned = false;
    state.arrived = false;
    state.checked.clear();
    state.activeDevice = null;
    state.syncing = false;
    state.syncStage = 0;
    state.offlineQueued = false;
    stopDemo();
    state.demoIndex = 0;
    state.demoSeconds = 5;
    els.offlineToggle.checked = false;
    $$('.scene-device').forEach(device => device.classList.remove('highlight', 'dimmed', 'warning'));
    els.deviceDone.textContent = '0';
    els.deviceRisk.textContent = '0';
    addEvent('演示场景已复位，等待重新创建巡视计划。', 'info');
    renderProcess();
    renderStage();
  }

  function exportReport() {
    const report = [
      '计量箱巡视建档演示报告',
      '========================',
      '计划编号：XJ-20261218-006',
      '工单编号：JC013210120261218006',
      '台区：四季青紫竹台区（N9728273232）',
      '作业人员：李明远',
      '巡视结果：核查通过',
      '完成设备：12/12',
      '检查项：7/7',
      '采集服务器：同步成功',
      '',
      '说明：本报告由数字孪生演示页面生成，数据均为模拟数据。'
    ].join('\n');
    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = '计量箱巡视建档演示报告.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('演示报告已导出');
  }

  const demoActions = [
    { label: '下发巡视计划', run: () => { if (state.step === 0) handleMainAction(); } },
    { label: '派发巡视工单', run: () => { if (state.step === 1) handleMainAction(); } },
    { label: '到达台区并扫描计量箱', run: ensureDemoScan },
    { label: '采集箱体外观', run: () => collectDemo('appearance') },
    { label: '采集电能表', run: () => collectDemo('meter') },
    { label: '采集表前开关', run: () => collectDemo('preSwitch') },
    { label: '采集表后开关', run: () => collectDemo('postSwitch') },
    { label: '采集互感器', run: () => collectDemo('transformer') },
    { label: '采集采集终端', run: () => collectDemo('terminal') },
    { label: '采集运行环境', run: () => collectDemo('environment') },
    { label: '提交现场数据', run: () => { if (state.step === 2 && state.checked.size === checkItems.length) handleMainAction(); } },
    { label: '同步至采集系统', run: () => { if (state.step === 3) handleMainAction(); } }
  ];

  function updateDemoButton() {
    if (!els.demoBtn) return;
    if (state.demoRunning) {
      els.demoBtn.innerHTML = `<span aria-hidden="true">■</span> 演示中 · ${state.demoSeconds}s`;
      els.demoBtn.classList.add('active');
      els.demoBtn.title = '点击暂停一键演示';
    } else if (state.demoIndex > 0 && state.demoIndex < demoActions.length) {
      els.demoBtn.innerHTML = `<span aria-hidden="true">▶</span> 继续演示`;
      els.demoBtn.classList.remove('active');
      els.demoBtn.title = '继续一键演示';
    } else {
      els.demoBtn.innerHTML = `<span aria-hidden="true">▶</span> 一键演示`;
      els.demoBtn.classList.remove('active');
      els.demoBtn.title = '每 5 秒自动执行一个业务动作';
    }
  }

  function resolveDemoIndex() {
    if (state.step === 0) return 0;
    if (state.step === 1) return 1;
    if (state.step === 3) return 11;
    if (state.step === 4) return demoActions.length;
    if (!state.scanned) return 2;
    const next = checkItems.findIndex(item => !state.checked.has(item.id));
    return next < 0 ? 10 : 3 + next;
  }

  function ensureDemoScan() {
    if (state.step !== 2) return;
    if (!state.arrived) {
      state.arrived = true;
      addEvent('自动演示：作业人员到达台区，定位签到成功。', 'info');
    }
    if (!state.scanned) {
      state.scanned = true;
      state.activeDevice = 'appearance';
      addEvent('自动演示：扫描计量箱条码，先检查关闭状态下的箱体外观。', 'success');
      toast('条码识别完成，先检查箱体外观');
    }
    renderStage();
  }

  function collectDemo(id) {
    if (state.step !== 2 || !state.scanned) return;
    if (!state.checked.has(id)) completeCheck(id);
    else {
      state.activeDevice = id;
      highlightDevice(id);
      renderFieldAction();
      renderMainAction();
    }
  }

  function runDemoAction() {
    if (!state.demoRunning) return;
    if (state.step === 4 || state.demoIndex >= demoActions.length) {
      stopDemo();
      return;
    }

    const action = demoActions[state.demoIndex];
    state.demoIndex += 1;
    addEvent(`自动演示（每 5 秒）：${action.label}`, 'info');
    toast(`自动演示：${action.label}`);
    action.run();

    if (state.step === 4 || state.demoIndex >= demoActions.length) {
      stopDemo();
    } else {
      state.demoSeconds = 5;
      updateDemoButton();
    }
  }

  function startDemo() {
    if (state.step === 4) resetDemo();
    state.demoIndex = resolveDemoIndex();
    if (state.demoIndex >= demoActions.length) {
      toast('演示已经完成');
      return;
    }
    state.demoRunning = true;
    state.demoSeconds = 5;
    addEvent('一键演示已启动：每个业务动作间隔 5 秒。', 'success');
    updateDemoButton();
    runDemoAction();

    clearInterval(state.demoTimer);
    state.demoTimer = setInterval(() => {
      if (!state.demoRunning) return;
      state.demoSeconds -= 1;
      if (state.demoSeconds <= 0) runDemoAction();
      else updateDemoButton();
    }, 1000);
  }

  function stopDemo() {
    clearInterval(state.demoTimer);
    state.demoTimer = null;
    state.demoRunning = false;
    updateDemoButton();
  }

  function toggleDemo() {
    if (state.demoRunning) {
      stopDemo();
      toast('一键演示已暂停');
      addEvent('一键演示已暂停。', 'warn');
    } else {
      startDemo();
    }
  }

  els.mainAction.addEventListener('click', handleDemoSafeHandle);
  els.demoBtn.addEventListener('click', toggleDemo);

  els.steps.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = Number(btn.dataset.step);
      if (target > state.maxStep) return;
      goToStep(target);
    });
  });

  $$('.hotspot').forEach(hotspot => {
    hotspot.addEventListener('click', event => {
      event.stopPropagation();
      if (state.step !== 2 || !state.scanned) return;
      completeCheck(hotspot.dataset.device);
    });
  });

  $$('.scene-device').forEach(device => {
    device.addEventListener('click', () => {
      if (state.step !== 2 || !state.scanned) return;
      completeCheck(device.dataset.device);
    });
  });

  $('#soundBtn').addEventListener('click', event => {
    state.sound = !state.sound;
    event.currentTarget.textContent = state.sound ? '⌁' : '×';
    toast(state.sound ? '业务提示音已开启' : '业务提示音已关闭');
  });

  els.offlineToggle.addEventListener('change', event => {
    if (event.target.checked) {
      state.offlineQueued = state.step === 3;
      addEvent('网络异常模拟已开启：现场提交将进入离线待上传队列。', 'warn');
      toast('已开启网络异常模拟');
    } else {
      state.offlineQueued = false;
      addEvent('网络已恢复，可重新发起服务端同步。', 'info');
      toast('网络已恢复');
    }
    if (state.step === 3) renderStage();
  });

  renderProcess();
  renderStage();
  updateDemoButton();
  addEvent('数字孪生场景加载完成：台区、计量箱、设备与服务链路已就绪。', 'success');
})();
