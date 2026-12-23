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

  const DEMO_STEP_SECONDS = 5;
  const DEMO_ENVIRONMENT_SECONDS = 10;

  const DISTRICTS = [
    {
      id: 'gongyi', name: '巩义市', shortName: '巩义', kind: '县级市',
      orders: 128, pending: 8, processing: 25, completed: 95, abnormal: 3,
      points: [[30,250],[58,180],[130,140],[210,155],[242,220],[220,285],[170,330],[95,345],[40,310]],
      label: [103,294], pin: [145,218],
      workareas: [
        { id: 'gongyi-01', name: '孝义中心台区', tgNo: 'N4101810012', manager: '周海峰', orders: 18, pending: 2, processing: 7, completed: 9, abnormal: 1, status: '执行中', statusClass: 'running', ux: .31, uy: .35 },
        { id: 'gongyi-02', name: '紫荆路东台区', tgNo: 'N4101810027', manager: '赵明宇', orders: 15, pending: 1, processing: 4, completed: 10, abnormal: 0, status: '待派发', statusClass: 'warn', ux: .66, uy: .43 },
        { id: 'gongyi-03', name: '杜甫街道北台区', tgNo: 'N4101810039', manager: '李国强', orders: 14, pending: 1, processing: 5, completed: 8, abnormal: 1, status: '执行中', statusClass: 'running', ux: .47, uy: .73 }
      ]
    },
    {
      id: 'shangjie', name: '上街区', shortName: '上街', kind: '市辖区',
      orders: 41, pending: 3, processing: 8, completed: 30, abnormal: 1,
      points: [[170,330],[220,285],[242,220],[282,242],[295,295],[262,340],[205,352]],
      label: [230,326], pin: [230,258],
      workareas: [
        { id: 'shangjie-01', name: '济源路中心台区', tgNo: 'N4101060015', manager: '王丽', orders: 11, pending: 1, processing: 3, completed: 7, abnormal: 0, status: '执行中', statusClass: 'running', ux: .32, uy: .38 },
        { id: 'shangjie-02', name: '新安路南台区', tgNo: 'N4101060023', manager: '陈志远', orders: 9, pending: 1, processing: 2, completed: 6, abnormal: 0, status: '待派发', statusClass: 'warn', ux: .68, uy: .46 },
        { id: 'shangjie-03', name: '工业路北台区', tgNo: 'N4101060031', manager: '孙浩', orders: 8, pending: 1, processing: 2, completed: 5, abnormal: 1, status: '需关注', statusClass: 'warn', ux: .47, uy: .72 }
      ]
    },
    {
      id: 'xingyang', name: '荥阳市', shortName: '荥阳', kind: '县级市',
      orders: 118, pending: 7, processing: 22, completed: 89, abnormal: 4,
      points: [[242,220],[285,160],[348,158],[405,190],[424,250],[380,312],[350,340],[300,365],[262,340],[295,295],[282,242]],
      label: [310,300], pin: [354,226],
      workareas: [
        { id: 'xingyang-01', name: '索河中心台区', tgNo: 'N4101820018', manager: '张东方', orders: 17, pending: 2, processing: 5, completed: 10, abnormal: 1, status: '执行中', statusClass: 'running', ux: .33, uy: .36 },
        { id: 'xingyang-02', name: '京城路南台区', tgNo: 'N4101820026', manager: '刘雪', orders: 15, pending: 1, processing: 4, completed: 10, abnormal: 1, status: '执行中', statusClass: 'running', ux: .63, uy: .46 },
        { id: 'xingyang-03', name: '豫龙镇东台区', tgNo: 'N4101820035', manager: '马超', orders: 14, pending: 2, processing: 5, completed: 7, abnormal: 1, status: '需关注', statusClass: 'warn', ux: .48, uy: .72 }
      ]
    },
    {
      id: 'huiji', name: '惠济区', shortName: '惠济', kind: '市辖区',
      orders: 86, pending: 5, processing: 17, completed: 64, abnormal: 3,
      points: [[348,158],[405,190],[424,250],[485,242],[550,250],[610,220],[600,150],[540,118],[470,128]],
      label: [422,211], pin: [516,172],
      workareas: [
        { id: 'huiji-01', name: '江山路中心台区', tgNo: 'N4101080013', manager: '曹磊', orders: 14, pending: 1, processing: 4, completed: 9, abnormal: 1, status: '执行中', statusClass: 'running', ux: .31, uy: .42 },
        { id: 'huiji-02', name: '开元路东台区', tgNo: 'N4101080021', manager: '白露', orders: 12, pending: 1, processing: 3, completed: 8, abnormal: 1, status: '执行中', statusClass: 'running', ux: .63, uy: .44 },
        { id: 'huiji-03', name: '古荥镇南台区', tgNo: 'N4101080032', manager: '梁博', orders: 11, pending: 1, processing: 3, completed: 7, abnormal: 1, status: '执行中', statusClass: 'running', ux: .47, uy: .69 }
      ]
    },
    {
      id: 'zhongyuan', name: '中原区', shortName: '中原', kind: '市辖区',
      orders: 146, pending: 9, processing: 30, completed: 107, abnormal: 5,
      points: [[424,250],[485,242],[500,315],[455,380],[390,385],[350,340],[380,312]],
      label: [401,353], pin: [449,289],
      workareas: [
        { id: 'zhongyuan-01', name: '建设路中心台区', tgNo: 'N4101020011', manager: '李明远', orders: 19, pending: 2, processing: 6, completed: 11, abnormal: 1, status: '执行中', statusClass: 'running', ux: .32, uy: .36 },
        { id: 'zhongyuan-02', name: '桐柏路西台区', tgNo: 'N4101020019', manager: '郑凯', orders: 16, pending: 2, processing: 5, completed: 9, abnormal: 2, status: '需关注', statusClass: 'warn', ux: .67, uy: .44 },
        { id: 'zhongyuan-03', name: '秦岭路南台区', tgNo: 'N4101020028', manager: '王倩', orders: 14, pending: 1, processing: 4, completed: 9, abnormal: 1, status: '执行中', statusClass: 'running', ux: .48, uy: .72 }
      ]
    },
    {
      id: 'jinshui', name: '金水区', shortName: '金水', kind: '市辖区',
      orders: 168, pending: 11, processing: 38, completed: 119, abnormal: 6,
      points: [[485,242],[550,250],[610,220],[665,268],[650,342],[570,365],[500,315]],
      label: [548,328], pin: [603,263],
      workareas: [
        { id: 'jinshui-01', name: '花园路中心台区', tgNo: 'N4101050016', manager: '张东方', orders: 21, pending: 3, processing: 8, completed: 10, abnormal: 2, status: '执行中', statusClass: 'running', ux: .32, uy: .36 },
        { id: 'jinshui-02', name: '经三路东台区', tgNo: 'N4101050024', manager: '刘洋', orders: 18, pending: 2, processing: 6, completed: 10, abnormal: 2, status: '需关注', statusClass: 'warn', ux: .66, uy: .44 },
        { id: 'jinshui-03', name: '北林路北台区', tgNo: 'N4101050038', manager: '陈晨', orders: 17, pending: 1, processing: 5, completed: 11, abnormal: 2, status: '执行中', statusClass: 'running', ux: .48, uy: .73 }
      ]
    },
    {
      id: 'erqi', name: '二七区', shortName: '二七', kind: '市辖区',
      orders: 132, pending: 8, processing: 27, completed: 97, abnormal: 4,
      points: [[350,340],[390,385],[455,380],[500,315],[545,425],[585,465],[520,490],[440,505],[390,455]],
      label: [426,456], pin: [478,381],
      workareas: [
        { id: 'erqi-01', name: '大学路中心台区', tgNo: 'N4101030014', manager: '郭鹏', orders: 18, pending: 2, processing: 6, completed: 10, abnormal: 1, status: '执行中', statusClass: 'running', ux: .34, uy: .35 },
        { id: 'erqi-02', name: '嵩山路南台区', tgNo: 'N4101030022', manager: '何静', orders: 15, pending: 1, processing: 4, completed: 10, abnormal: 2, status: '需关注', statusClass: 'warn', ux: .66, uy: .45 },
        { id: 'erqi-03', name: '京广路东台区', tgNo: 'N4101030037', manager: '冯磊', orders: 13, pending: 1, processing: 4, completed: 8, abnormal: 1, status: '执行中', statusClass: 'running', ux: .49, uy: .72 }
      ]
    },
    {
      id: 'guancheng', name: '管城回族区', shortName: '管城', kind: '市辖区',
      orders: 124, pending: 7, processing: 24, completed: 93, abnormal: 3,
      points: [[500,315],[570,365],[650,342],[710,400],[680,465],[620,470],[585,465],[545,425]],
      label: [579,441], pin: [638,379],
      workareas: [
        { id: 'guancheng-01', name: '紫荆山南路台区', tgNo: 'N4101040017', manager: '丁宁', orders: 16, pending: 2, processing: 5, completed: 9, abnormal: 1, status: '执行中', statusClass: 'running', ux: .35, uy: .37 },
        { id: 'guancheng-02', name: '航海东路台区', tgNo: 'N4101040025', manager: '宋涛', orders: 14, pending: 1, processing: 4, completed: 9, abnormal: 1, status: '执行中', statusClass: 'running', ux: .66, uy: .44 },
        { id: 'guancheng-03', name: '南曹中心台区', tgNo: 'N4101040034', manager: '许阳', orders: 12, pending: 1, processing: 3, completed: 8, abnormal: 1, status: '执行中', statusClass: 'running', ux: .49, uy: .72 }
      ]
    },
    {
      id: 'zhongmu', name: '中牟县', shortName: '中牟', kind: '县',
      orders: 108, pending: 6, processing: 20, completed: 82, abnormal: 3,
      points: [[650,342],[710,400],[680,465],[720,520],[800,485],[850,410],[860,315],[815,235],[740,215],[665,268]],
      label: [763,389], pin: [756,292],
      workareas: [
        { id: 'zhongmu-01', name: '青年路中心台区', tgNo: 'N4101220019', manager: '韩冰', orders: 15, pending: 1, processing: 4, completed: 10, abnormal: 1, status: '执行中', statusClass: 'running', ux: .33, uy: .35 },
        { id: 'zhongmu-02', name: '商都大道台区', tgNo: 'N4101220027', manager: '朱琳', orders: 13, pending: 1, processing: 4, completed: 8, abnormal: 1, status: '执行中', statusClass: 'running', ux: .62, uy: .43 },
        { id: 'zhongmu-03', name: '绿博园东台区', tgNo: 'N4101220036', manager: '杜航', orders: 12, pending: 1, processing: 3, completed: 8, abnormal: 1, status: '执行中', statusClass: 'running', ux: .61, uy: .72 }
      ]
    },
    {
      id: 'xinmi', name: '新密市', shortName: '新密', kind: '县级市',
      orders: 116, pending: 7, processing: 23, completed: 86, abnormal: 2,
      points: [[262,340],[350,340],[390,455],[445,525],[395,590],[310,575],[270,555],[210,495],[235,410]],
      label: [320,503], pin: [332,423],
      workareas: [
        { id: 'xinmi-01', name: '青屏街中心台区', tgNo: 'N4101830012', manager: '冯涛', orders: 15, pending: 1, processing: 4, completed: 10, abnormal: 1, status: '执行中', statusClass: 'running', ux: .33, uy: .34 },
        { id: 'xinmi-02', name: '新华路南台区', tgNo: 'N4101830028', manager: '杨帆', orders: 13, pending: 1, processing: 4, completed: 8, abnormal: 1, status: '执行中', statusClass: 'running', ux: .65, uy: .47 },
        { id: 'xinmi-03', name: '曲梁产业台区', tgNo: 'N4101830035', manager: '任杰', orders: 11, pending: 1, processing: 3, completed: 7, abnormal: 0, status: '待派发', statusClass: 'warn', ux: .48, uy: .71 }
      ]
    },
    {
      id: 'xinzheng', name: '新郑市', shortName: '新郑', kind: '县级市',
      orders: 139, pending: 9, processing: 29, completed: 101, abnormal: 4,
      points: [[390,455],[440,505],[520,490],[585,465],[620,470],[680,465],[720,520],[695,585],[590,625],[500,600],[445,525]],
      label: [555,579], pin: [548,491],
      workareas: [
        { id: 'xinzheng-01', name: '轩辕路中心台区', tgNo: 'N4101840015', manager: '高远', orders: 17, pending: 2, processing: 7, completed: 8, abnormal: 2, status: '需关注', statusClass: 'warn', ux: .34, uy: .36 },
        { id: 'xinzheng-02', name: '郑新路南台区', tgNo: 'N4101840023', manager: '魏然', orders: 14, pending: 1, processing: 4, completed: 9, abnormal: 1, status: '执行中', statusClass: 'running', ux: .66, uy: .44 },
        { id: 'xinzheng-03', name: '龙湖镇东台区', tgNo: 'N4101840037', manager: '罗浩', orders: 15, pending: 0, processing: 4, completed: 11, abnormal: 1, status: '已归档', statusClass: 'done', ux: .51, uy: .72 }
      ]
    },
    {
      id: 'dengfeng', name: '登封市', shortName: '登封', kind: '县级市',
      orders: 84, pending: 5, processing: 14, completed: 65, abnormal: 2,
      points: [[95,345],[170,330],[205,352],[262,340],[235,410],[210,495],[270,555],[240,610],[145,590],[70,500],[60,400]],
      label: [157,536], pin: [163,451],
      workareas: [
        { id: 'dengfeng-01', name: '少林大道台区', tgNo: 'N4101850014', manager: '程亮', orders: 13, pending: 1, processing: 3, completed: 9, abnormal: 1, status: '执行中', statusClass: 'running', ux: .31, uy: .34 },
        { id: 'dengfeng-02', name: '嵩阳中心台区', tgNo: 'N4101850022', manager: '袁媛', orders: 11, pending: 1, processing: 3, completed: 7, abnormal: 1, status: '执行中', statusClass: 'running', ux: .65, uy: .45 },
        { id: 'dengfeng-03', name: '告成镇南台区', tgNo: 'N4101850031', manager: '秦川', orders: 9, pending: 0, processing: 2, completed: 7, abnormal: 0, status: '已归档', statusClass: 'done', ux: .47, uy: .72 }
      ]
    }
  ];

  let workSequence = 0;
  DISTRICTS.forEach(district => {
    district.transit = district.pending + district.processing;
    district.workareas.forEach(area => {
      workSequence += 1;
      area.sequence = workSequence;
      area.transit = area.pending + area.processing;
      area.devices = 12;
      area.boxes = 4;
      area.meters = 8;
    });
  });

  const overviewTotals = DISTRICTS.reduce((totals, district) => ({
    orders: totals.orders + district.orders,
    pending: totals.pending + district.pending,
    processing: totals.processing + district.processing,
    completed: totals.completed + district.completed,
    abnormal: totals.abnormal + district.abnormal,
    transit: totals.transit + district.transit
  }), { orders: 0, pending: 0, processing: 0, completed: 0, abnormal: 0, transit: 0 });

  const anomalyItems = [
    { label: '责任田未维护', value: 3, tone: 0 },
    { label: '派发失败', value: 5, tone: 1 },
    { label: '应开未开票', value: 4, tone: 0 },
    { label: '作业超时', value: 3, tone: 2 },
    { label: '预计超期', value: 4, tone: 0 },
    { label: '超期未执行', value: 6, tone: 2 },
    { label: '超期完成', value: 7, tone: 1 },
    { label: '校核未通过', value: 6, tone: 3 }
  ];

  const trendSeries = [
    { key: 'transit', label: '在途总数', color: '#1b5148', values: [318, 326, 335, 342, 350, 357, 362] },
    { key: 'pending', label: '待处理', color: '#ee9a32', values: [68, 71, 75, 78, 80, 83, 85] },
    { key: 'processing', label: '处理中', color: '#0dab89', values: [238, 242, 249, 253, 257, 262, 263] },
    { key: 'hang', label: '挂起', color: '#9ba9a5', values: [12, 13, 11, 11, 13, 12, 14] }
  ];
  const trendTimes = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00'];

  const state = {
    view: 'overview',
    geoLevel: 'city',
    selectedDistrictId: 'zhongyuan',
    selectedWorkAreaId: 'zhongyuan-01',
    mapMode: 'map',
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
    demoSeconds: DEMO_STEP_SECONDS,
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
    platformToast: $('#platformToast'),
    overviewView: $('#overviewView'),
    workbenchView: $('#workbenchView'),
    contextBreadcrumb: $('#contextBreadcrumb'),
    contextUpdatedAt: $('#contextUpdatedAt'),
    phaseStats: $('#phaseStats'),
    transitMetrics: $('#transitMetrics'),
    trendLegend: $('#trendLegend'),
    trendChart: $('#trendChart'),
    anomalyGrid: $('#anomalyGrid'),
    anomalyTotal: $('#anomalyTotal'),
    mapEyebrow: $('#mapEyebrow'),
    mapTitle: $('#mapTitle'),
    mapCanvas: $('#mapCanvas'),
    mapSummary: $('#mapSummary'),
    mapLegend: $('#mapLegend'),
    mapHint: $('#mapHint'),
    mapList: $('#mapList'),
    workareaStrip: $('#workareaStrip'),
    mapViewport: $('#mapViewport'),
    backToCityBtn: $('#backToCityBtn'),
    refreshOverviewBtn: $('#refreshOverviewBtn'),
    planTitle: $('#planTitle'),
    planNo: $('#planNo'),
    planWorkArea: $('#planWorkArea'),
    planTgNo: $('#planTgNo'),
    planManager: $('#planManager'),
    deviceTotal: $('#deviceTotal'),
    fieldWorker: $('#fieldWorker'),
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
  let platformToastTimer = 0;
  let syncRunId = 0;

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
    if (els.platformToast) {
      clearTimeout(platformToastTimer);
      if (state.view === 'overview') {
        els.platformToast.textContent = text;
        els.platformToast.classList.add('show');
        platformToastTimer = setTimeout(() => els.platformToast.classList.remove('show'), 2300);
      } else {
        els.platformToast.classList.remove('show');
      }
    }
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

  function formatNumber(value) {
    return Number(value || 0).toLocaleString('zh-CN');
  }

  function findDistrict(id) {
    return DISTRICTS.find(district => district.id === id) || null;
  }

  function findWorkArea(id) {
    for (const district of DISTRICTS) {
      const index = district.workareas.findIndex(area => area.id === id);
      if (index >= 0) return { district, area: district.workareas[index], index };
    }
    return null;
  }

  function currentDistrict() {
    return findDistrict(state.selectedDistrictId);
  }

  function currentWorkAreaEntry() {
    return findWorkArea(state.selectedWorkAreaId);
  }

  function currentWorkArea() {
    return currentWorkAreaEntry()?.area || null;
  }

  function currentPlanNo() {
    const entry = currentWorkAreaEntry() || findWorkArea('zhongyuan-01');
    const sequence = entry ? entry.area.sequence : 1;
    return `XJ-20261218-${String(sequence).padStart(3, '0')}`;
  }

  function currentOrderNo() {
    const entry = currentWorkAreaEntry() || findWorkArea('zhongyuan-01');
    const sequence = entry ? entry.area.sequence : 1;
    return `JC013210120261218${String(sequence).padStart(3, '0')}`;
  }

  function syncWorkAreaContext() {
    const entry = currentWorkAreaEntry() || findWorkArea('zhongyuan-01');
    if (!entry) return;
    const { district, area } = entry;
    state.planName = `2026 年冬季${district.shortName}计量装置巡视计划`;
    els.planTitle.textContent = state.planName;
    els.planTitle.title = `${district.name} · ${area.name}`;
    els.planNo.textContent = currentPlanNo();
    els.planWorkArea.textContent = area.name;
    els.planTgNo.textContent = area.tgNo;
    els.planManager.textContent = `${area.manager} · 台区经理`;
    els.deviceTotal.textContent = String(area.devices);
    if (els.fieldWorker) els.fieldWorker.textContent = `${area.manager} · 已到达台区`;
    state.worker = area.manager;
  }

  function getScopeData() {
    const district = state.geoLevel === 'district' ? currentDistrict() : null;
    if (district) {
      return {
        key: district.id,
        name: district.name,
        kind: district.kind,
        isDistrict: true,
        orders: district.orders,
        pending: district.pending,
        processing: district.processing,
        completed: district.completed,
        abnormal: district.abnormal,
        transit: district.transit,
        workareaCount: district.workareas.length,
        district
      };
    }
    return {
      key: 'city',
      name: '郑州市',
      kind: '全域',
      isDistrict: false,
      ...overviewTotals,
      workareaCount: DISTRICTS.reduce((total, district) => total + district.workareas.length, 0)
    };
  }

  function getTransitBreakdown(scope) {
    const hang = scope.processing > 0 ? Math.max(1, Math.round(scope.processing * 0.05)) : 0;
    const processing = Math.max(0, scope.processing - hang);
    return {
      total: scope.pending + processing + hang,
      pending: scope.pending,
      processing,
      hang
    };
  }

  function updateTimestamp() {
    if (els.contextUpdatedAt) els.contextUpdatedAt.textContent = `更新于 ${now()}`;
  }

  function renderOverviewStats() {
    const scope = getScopeData();
    const transit = getTransitBreakdown(scope);

    els.phaseStats.innerHTML = buildPhaseStats(scope);
    els.transitMetrics.innerHTML = `
      <div class="transit-metric total"><strong>${formatNumber(transit.total)}</strong><span>在途总数</span></div>
      <div class="transit-metric pending"><strong>${formatNumber(transit.pending)}</strong><span>待处理</span></div>
      <div class="transit-metric processing"><strong>${formatNumber(transit.processing)}</strong><span>处理中</span></div>
      <div class="transit-metric hang"><strong>${formatNumber(transit.hang)}</strong><span>挂起</span></div>`;

    const anomalyTotal = scope.abnormal;
    els.anomalyTotal.textContent = `${anomalyTotal} 条`;
    els.anomalyGrid.innerHTML = buildScaledAnomalies(anomalyTotal).map(item => `
      <div class="anomaly-item tone-${item.tone}">
        <strong>${item.value}</strong>
        <span>${item.label}</span>
      </div>`).join('');

    const scopedTrend = getScopedTrend(transit);
    els.trendLegend.innerHTML = scopedTrend.map(series => `
      <span class="trend-legend-item"><i style="background:${series.color}"></i>${series.label}</span>`).join('');
    els.trendChart.innerHTML = buildTrendSvg(scopedTrend);

    const scopePill = $('#overviewScope');
    if (scopePill) scopePill.textContent = scope.isDistrict ? `${scope.name} · 下钻` : '郑州市 · 全域';
  }

  function buildPhaseStats(scope) {
    const generated = scope.orders;
    const dispatched = Math.max(0, generated - scope.pending);
    const executing = scope.processing + scope.completed;
    const archived = scope.completed;

    const autoGenerated = Math.round(generated * 0.78);
    const manualGenerated = generated - autoGenerated;
    const businessDriven = Math.round(generated * 0.44);
    const periodicTask = Math.round(generated * 0.31);
    const exceptionDriven = generated - businessDriven - periodicTask;

    const directDispatch = Math.round(dispatched * 0.86);
    const transferDispatch = dispatched - directDispatch;
    const pendingAccept = Math.min(dispatched, Math.round(scope.pending * 0.35));
    const accepted = dispatched - pendingAccept;
    const dispatchTimeout = Math.min(scope.abnormal, Math.round(dispatched * 0.025));

    const onTimeExecution = Math.max(0, scope.completed - scope.abnormal);
    const executionRate = dispatched ? Math.min(100, Math.round(executing / dispatched * 100)) : 0;

    const abnormalArchived = Math.min(archived, scope.abnormal);
    const autoArchived = Math.max(0, archived - abnormalArchived);
    const manualArchived = archived - autoArchived;
    const archiveRate = archived ? 100 : 0;

    const cards = [
      {
        rail: '生成',
        total: generated,
        totalLabel: '生成总数',
        rows: [['自动生成', autoGenerated], ['人工创建', manualGenerated]],
        foot: [['业务驱动', businessDriven], ['周期任务', periodicTask], ['异常处理', exceptionDriven]]
      },
      {
        rail: '派发',
        total: dispatched,
        totalLabel: '派发总数',
        rows: [['直派到人', directDispatch], ['人工转派', transferDispatch]],
        foot: [['已签收', accepted], ['待签收', pendingAccept], ['超时派发', dispatchTimeout]]
      },
      {
        rail: '执行',
        total: executing,
        totalLabel: '执行总数',
        rows: [['执行中', scope.processing], ['已执行', scope.completed]],
        foot: [['按时执行', onTimeExecution], ['异常工单', scope.abnormal], ['执行覆盖率', `${executionRate}%`]]
      },
      {
        rail: '归档',
        total: archived,
        totalLabel: '归档总数',
        rows: [['自动校核归档', autoArchived], ['手动确认归档', manualArchived]],
        foot: [['超级工单', archived], ['附件完整', archived], ['归档完成率', `${archiveRate}%`]]
      }
    ];

    return cards.map(card => `
      <article class="phase-card">
        <div class="phase-rail"><span>${card.rail}</span><i></i></div>
        <div class="phase-body">
          <div class="phase-overview">
            <div class="phase-total">
              <strong>${formatNumber(card.total)}</strong>
              <span>${card.totalLabel}</span>
            </div>
            <div class="phase-breakdown">
              ${card.rows.map(([label, value]) => `
                <div class="phase-row"><span>${label}</span><b>${formatNumber(value)}</b></div>`).join('')}
            </div>
          </div>
          <div class="phase-foot">
            ${card.foot.map(([label, value]) => `
              <div><b>${typeof value === 'number' ? formatNumber(value) : value}</b><span>${label}</span></div>`).join('')}
          </div>
        </div>
      </article>`).join('');
  }

  function buildScaledAnomalies(total) {
    const baseTotal = anomalyItems.reduce((sum, item) => sum + item.value, 0);
    const raw = anomalyItems.map(item => item.value * total / baseTotal);
    const values = raw.map(value => Math.floor(value));
    let remaining = total - values.reduce((sum, value) => sum + value, 0);
    raw
      .map((value, index) => ({ index, fraction: value - Math.floor(value) }))
      .sort((a, b) => b.fraction - a.fraction)
      .forEach(({ index }) => {
        if (remaining <= 0) return;
        values[index] += 1;
        remaining -= 1;
      });
    return anomalyItems.map((item, index) => ({ ...item, value: values[index] }));
  }

  function getScopedTrend(transit) {
    const targets = {
      transit: transit.total,
      pending: transit.pending,
      processing: transit.processing,
      hang: transit.hang
    };
    return trendSeries.map(series => {
      const baseLast = series.values[series.values.length - 1] || 1;
      const target = targets[series.key] ?? baseLast;
      return {
        ...series,
        values: series.values.map(value => Math.max(0, Math.round(value * target / baseLast)))
      };
    });
  }

  function buildTrendSvg(seriesList) {
    const width = 320;
    const height = 160;
    const left = 31;
    const right = 8;
    const top = 12;
    const bottom = 24;
    const plotW = width - left - right;
    const plotH = height - top - bottom;
    const maxValue = Math.max(1, ...seriesList.flatMap(series => series.values));
    const tickStep = maxValue > 120 ? 50 : maxValue > 30 ? 10 : maxValue > 8 ? 5 : 2;
    const niceMax = Math.max(tickStep * 4, Math.ceil(maxValue / tickStep) * tickStep);
    const xFor = index => left + index * plotW / (trendTimes.length - 1);
    const yFor = value => top + plotH - value / niceMax * plotH;
    const grid = Array.from({ length: 5 }, (_, index) => {
      const y = top + index * plotH / 4;
      const value = Math.round(niceMax - index * niceMax / 4);
      return `<line class="trend-grid" x1="${left}" y1="${y}" x2="${width - right}" y2="${y}"/>
        <text class="trend-axis-text" x="${left - 5}" y="${y + 3}" text-anchor="end">${formatNumber(value)}</text>`;
    }).join('');
    const xLabels = trendTimes.map((time, index) => `
      <text class="trend-axis-text" x="${xFor(index)}" y="${height - 6}" text-anchor="middle">${time}</text>`).join('');
    const lines = seriesList.map(series => {
      const points = series.values.map((value, index) => `${xFor(index).toFixed(1)},${yFor(value).toFixed(1)}`).join(' ');
      const dots = series.values.map((value, index) => `
        <circle class="trend-dot" cx="${xFor(index).toFixed(1)}" cy="${yFor(value).toFixed(1)}" r="2.5" fill="${series.color}">
          <title>${series.label} ${value}</title>
        </circle>`).join('');
      return `<polyline class="trend-line" points="${points}" stroke="${series.color}" vector-effect="non-scaling-stroke"/>${dots}`;
    }).join('');
    return `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="近 7 小时工单变化趋势">
      ${grid}${xLabels}${lines}
    </svg>`;
  }

  function heatLevel(value) {
    if (value >= 40) return 3;
    if (value >= 32) return 2;
    if (value >= 24) return 1;
    return 0;
  }

  function pointsToString(points) {
    return points.map(point => `${point[0].toFixed ? point[0].toFixed(1) : point[0]},${point[1].toFixed ? point[1].toFixed(1) : point[1]}`).join(' ');
  }

  function renderMap() {
    const district = state.geoLevel === 'district' ? currentDistrict() : null;
    const isListMode = state.mapMode === 'list';

    els.mapEyebrow.textContent = district ? `${district.name} · ${district.kind}` : '郑州市作业地图';
    els.mapTitle.textContent = district ? '作业台区分布' : '全域作业分布';
    els.backToCityBtn.classList.toggle('hidden', !district);
    els.mapViewport.classList.toggle('hidden', isListMode);
    els.mapList.classList.toggle('hidden', !isListMode);
    els.workareaStrip.classList.toggle('hidden', !district);

    $$('.mode-switch [data-map-mode]').forEach(button => {
      button.classList.toggle('active', button.dataset.mapMode === state.mapMode);
    });

    if (isListMode) {
      els.mapCanvas.innerHTML = '';
      els.mapList.innerHTML = renderMapList(district);
    } else {
      els.mapList.innerHTML = '';
      els.mapCanvas.innerHTML = district ? renderDistrictMapSvg(district) : renderCityMapSvg();
    }

    if (district) {
      els.workareaStrip.innerHTML = renderWorkareaStrip(district);
      els.mapSummary.innerHTML = `
        <strong>${escapeHtml(district.name)} · ${escapeHtml(district.kind)}</strong>
        <span>作业台区 <em>${district.workareas.length}</em></span>
        <span>工单总数 <em>${formatNumber(district.orders)}</em></span>
        <span>在途 <em>${formatNumber(district.transit)}</em></span>
        <span>异常 <em>${formatNumber(district.abnormal)}</em></span>`;
      els.mapHint.textContent = '点击台区热点或下方卡片进入巡视工作台';
    } else {
      els.workareaStrip.innerHTML = '';
      els.mapSummary.innerHTML = `
        <strong>郑州市 · ${DISTRICTS.length} 个区县</strong>
        <span>工单总数 <em>${formatNumber(overviewTotals.orders)}</em></span>
        <span>在途工单 <em>${formatNumber(overviewTotals.transit)}</em></span>
        <span>作业台区 <em>${DISTRICTS.reduce((sum, item) => sum + item.workareas.length, 0)}</em></span>`;
      els.mapHint.textContent = '点击区县下钻查看作业台区，支持键盘回车操作';
    }

    els.mapLegend.innerHTML = renderMapLegend(district);
  }

  function renderCityMapSvg() {
    const roads = [
      ['M18 348 C144 322 252 314 382 304 S666 326 888 276', ''],
      ['M116 112 C176 206 190 358 248 666', 'secondary'],
      ['M412 86 C404 202 470 364 448 666', ''],
      ['M650 96 C610 226 660 412 712 666', 'secondary'],
      ['M18 486 C182 450 356 538 548 464 S772 430 888 482', ''],
      ['M42 184 C182 210 284 158 392 186 S628 274 862 198', 'secondary'],
      ['M300 78 C328 186 292 240 270 302 S252 500 318 650', 'secondary']
    ].map(([path, type]) => `<path class="map-road ${type}" d="${path}"/>`).join('');

    const districts = DISTRICTS.map(district => {
      const level = heatLevel(district.transit);
      const points = district.points.map(point => point.join(',')).join(' ');
      const labelClass = `district-label${level === 3 ? ' on-dark' : ''}`;
      return `<g class="district-group" data-district="${district.id}" tabindex="0" role="button" aria-label="${escapeHtml(district.name)}，工单 ${district.orders}，在途 ${district.transit}，点击查看作业台区">
        <polygon class="district-shape heat-${level}" points="${points}"/>
        <text class="${labelClass}" x="${district.label[0]}" y="${district.label[1]}">${escapeHtml(district.shortName)}</text>
        <g class="district-pin" transform="translate(${district.pin[0]} ${district.pin[1]})">
          <path class="pin-body" d="M0 18C-4.5 10-13 3-13-6A13 13 0 1 1 13-6C13 3 4.5 10 0 18Z"/>
          <circle cx="0" cy="-5" r="9" fill="rgba(255,255,255,.13)"/>
          <text y="-5">${district.orders}</text>
        </g>
      </g>`;
    }).join('');

    return `<svg viewBox="0 0 900 680" preserveAspectRatio="xMidYMid meet" role="img" aria-label="郑州市区县作业地图，共 ${DISTRICTS.length} 个区县">
      <defs>
        <pattern id="mapGrid" width="30" height="30" patternUnits="userSpaceOnUse">
          <path d="M30 0H0V30" fill="none" stroke="#d9e8e6" stroke-width=".8"/>
        </pattern>
        <filter id="pinShadow" x="-70%" y="-70%" width="240%" height="260%">
          <feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#0b5f50" flood-opacity=".3"/>
        </filter>
        <linearGradient id="mapWash" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#f3f8f7"/>
          <stop offset="1" stop-color="#e8f2f1"/>
        </linearGradient>
      </defs>
      <rect width="900" height="680" fill="url(#mapWash)"/>
      <rect class="map-base-grid" width="900" height="680"/>
      <g opacity=".7">
        <path class="map-grid-line" d="M0 136H900M0 272H900M0 408H900M0 544H900"/>
        <path class="map-grid-line" d="M180 0V680M360 0V680M540 0V680M720 0V680"/>
      </g>
      <path class="map-river" d="M18 216C142 193 228 112 390 130C532 146 604 178 710 132C786 98 844 129 892 112"/>
      <path class="map-river-line" d="M18 216C142 193 228 112 390 130C532 146 604 178 710 132C786 98 844 129 892 112"/>
      <text class="map-river-label" x="388" y="153">黄 河</text>
      ${roads}
      <text x="826" y="648" text-anchor="end" fill="#9fb4b0" font-size="10" letter-spacing="1">郑州市域示意图</text>
      ${districts}
    </svg>`;
  }

  function renderDistrictMapSvg(district) {
    const xs = district.points.map(point => point[0]);
    const ys = district.points.map(point => point[1]);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const sourceW = Math.max(1, maxX - minX);
    const sourceH = Math.max(1, maxY - minY);
    const scale = Math.min(560 / sourceW, 390 / sourceH);
    const renderedW = sourceW * scale;
    const renderedH = sourceH * scale;
    const anchorX = 450 - (minX + sourceW / 2) * scale;
    const anchorY = 334 - (minY + sourceH / 2) * scale;
    const project = ([x, y]) => [x * scale + anchorX, y * scale + anchorY];
    const zoomPoints = district.points.map(project);
    const zoomPointText = pointsToString(zoomPoints);
    const zoomXs = zoomPoints.map(point => point[0]);
    const zoomYs = zoomPoints.map(point => point[1]);
    const left = Math.min(...zoomXs);
    const right = Math.max(...zoomXs);
    const top = Math.min(...zoomYs);
    const bottom = Math.max(...zoomYs);
    const width = right - left;
    const height = bottom - top;
    const level = heatLevel(district.transit);
    const clipId = `district-clip-${district.id}`;

    const innerRoads = [
      `M${left - 80} ${top + height * .28}C${left + width * .2} ${top + height * .2} ${left + width * .42} ${top + height * .42} ${right + 80} ${top + height * .34}`,
      `M${left + width * .24} ${top - 70}C${left + width * .36} ${top + height * .28} ${left + width * .22} ${top + height * .64} ${left + width * .48} ${bottom + 70}`,
      `M${left + width * .68} ${top - 70}C${left + width * .56} ${top + height * .34} ${left + width * .78} ${top + height * .62} ${left + width * .7} ${bottom + 70}`,
      `M${left - 80} ${top + height * .72}C${left + width * .28} ${top + height * .64} ${left + width * .58} ${top + height * .82} ${right + 80} ${top + height * .65}`
    ].map((path, index) => `<path class="map-road ${index % 2 ? 'secondary' : ''}" d="${path}"/>`).join('');

    const hotspots = district.workareas.map((area, index) => {
      const sourceX = minX + sourceW * area.ux;
      const sourceY = minY + sourceH * area.uy;
      const [x, y] = project([sourceX, sourceY]);
      const labelWidth = Math.max(108, Math.min(150, area.name.length * 13 + 16));
      return `<g class="workarea-hotspot" data-workarea="${area.id}" tabindex="0" role="button" aria-label="${escapeHtml(area.name)}，${escapeHtml(area.status)}，在途 ${area.transit}，点击进入巡视工作台" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
        <circle class="hotspot-halo" r="30"/>
        <circle class="hotspot-core" r="19"/>
        <text class="hotspot-index" y="1">${index + 1}</text>
        <rect class="hotspot-label-bg" x="${(-labelWidth / 2).toFixed(1)}" y="25" width="${labelWidth}" height="38" rx="5"/>
        <text class="hotspot-label" y="39">${escapeHtml(area.name)}</text>
        <text class="hotspot-label-sub" y="52">${escapeHtml(area.manager)} · 在途 ${area.transit}</text>
      </g>`;
    }).join('');

    return `<svg viewBox="0 0 900 680" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${escapeHtml(district.name)}作业台区地图，共 ${district.workareas.length} 个台区">
      <defs>
        <pattern id="mapGrid" width="30" height="30" patternUnits="userSpaceOnUse">
          <path d="M30 0H0V30" fill="none" stroke="#d9e8e6" stroke-width=".8"/>
        </pattern>
        <filter id="pinShadow" x="-70%" y="-70%" width="240%" height="260%">
          <feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#0b5f50" flood-opacity=".3"/>
        </filter>
        <clipPath id="${clipId}"><polygon points="${zoomPointText}"/></clipPath>
        <linearGradient id="mapWash" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#f3f8f7"/>
          <stop offset="1" stop-color="#e8f2f1"/>
        </linearGradient>
      </defs>
      <rect width="900" height="680" fill="url(#mapWash)"/>
      <rect class="map-base-grid" width="900" height="680"/>
      <g fill="none" stroke="#d5e6e3" stroke-width="1">
        <circle cx="450" cy="334" r="252" stroke-dasharray="4 8"/>
        <circle cx="450" cy="334" r="310" stroke-dasharray="2 10" opacity=".55"/>
      </g>
      <text class="district-zoom-label" x="450" y="70">${escapeHtml(district.name)}</text>
      <text class="district-zoom-sub" x="450" y="93">${escapeHtml(district.kind)} · ${district.workareas.length} 个作业台区 · ${district.orders} 张工单</text>
      <polygon class="district-zoom-shadow" points="${zoomPointText}" transform="translate(11 14)"/>
      <polygon class="district-zoom-shape heat-${level}" points="${zoomPointText}"/>
      <g clip-path="url(#${clipId})">
        <circle cx="${(left + width * .42).toFixed(1)}" cy="${(top + height * .48).toFixed(1)}" r="${(Math.min(width, height) * .35).toFixed(1)}" fill="rgba(255,255,255,.14)"/>
        <circle cx="${(left + width * .42).toFixed(1)}" cy="${(top + height * .48).toFixed(1)}" r="${(Math.min(width, height) * .23).toFixed(1)}" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="2" stroke-dasharray="6 8"/>
        ${innerRoads}
      </g>
      ${hotspots}
    </svg>`;
  }

  function renderMapList(district) {
    if (district) {
      return district.workareas.map(area => `
        <button class="workarea-list-card" type="button" data-workarea="${area.id}">
          <div class="list-card-head">
            <b>${escapeHtml(area.name)}</b>
            <span class="list-card-tag ${area.statusClass === 'warn' ? 'warn' : ''}">${escapeHtml(area.status)}</span>
          </div>
          <div class="list-stats">
            <div><strong>${area.orders}</strong><span>工单总数</span></div>
            <div><strong>${area.transit}</strong><span>在途工单</span></div>
            <div><strong>${area.completed}</strong><span>已完成</span></div>
          </div>
          <div class="list-card-foot">
            <span>${escapeHtml(area.manager)} · ${escapeHtml(area.tgNo)}</span>
            <em>进入工作台 →</em>
          </div>
        </button>`).join('');
    }

    return DISTRICTS.map(districtItem => {
      const level = heatLevel(districtItem.transit);
      return `<button class="district-list-card" type="button" data-district-card="${districtItem.id}">
        <div class="list-card-head">
          <b>${escapeHtml(districtItem.name)}</b>
          <span class="list-card-tag">${escapeHtml(districtItem.kind)}</span>
        </div>
        <div class="list-stats">
          <div><strong>${districtItem.orders}</strong><span>工单总数</span></div>
          <div><strong>${districtItem.transit}</strong><span>在途工单</span></div>
          <div><strong>${districtItem.abnormal}</strong><span>异常提示</span></div>
        </div>
        <div class="list-card-foot">
          <span>${districtItem.workareas.length} 个作业台区 · 密度 ${level + 1} 级</span>
          <em>下钻区县 →</em>
        </div>
      </button>`;
    }).join('');
  }

  function renderWorkareaStrip(district) {
    return `
      <div class="workarea-strip-head">
        <b>${escapeHtml(district.name)} · 作业台区</b>
        <span>选择台区进入巡视工作台</span>
      </div>
      <div class="workarea-strip-list">
        ${district.workareas.map(area => `
          <button class="workarea-card" type="button" data-workarea="${area.id}">
            <div class="workarea-card-top">
              <b>${escapeHtml(area.name)}</b>
              <span class="workarea-status ${area.statusClass}">${escapeHtml(area.status)}</span>
            </div>
            <small>${escapeHtml(area.manager)} · ${escapeHtml(area.tgNo)}</small>
            <div class="workarea-card-foot"><span>在途 ${area.transit} · 完成 ${area.completed}</span><span>进入 →</span></div>
          </button>`).join('')}
      </div>`;
  }

  function renderMapLegend(district) {
    if (district) {
      return `
        <span class="legend-title">台区状态</span>
        <span class="legend-row"><i class="legend-swatch" style="background:#e8f4ff"></i>执行中</span>
        <span class="legend-row"><i class="legend-swatch" style="background:#fff1df"></i>待派发 / 需关注</span>
        <span class="legend-row"><i class="legend-swatch" style="background:#eef1f0"></i>已归档</span>
        <span class="legend-divider"></span>
        <span class="legend-row"><i class="legend-swatch" style="background:#0b9477;border-radius:50%"></i>点击热点进入工作台</span>`;
    }
    return `
      <span class="legend-title">在途工单密度</span>
      <span class="legend-row"><i class="legend-swatch heat-3"></i>40 以上</span>
      <span class="legend-row"><i class="legend-swatch heat-2"></i>32–39</span>
      <span class="legend-row"><i class="legend-swatch heat-1"></i>24–31</span>
      <span class="legend-row"><i class="legend-swatch heat-0"></i>23 以下</span>
      <span class="legend-divider"></span>
      <span class="legend-row"><i class="legend-pin"><b>单</b></i>区县工单总数</span>`;
  }

  function renderBreadcrumb() {
    const district = currentDistrict();
    const area = currentWorkArea();

    if (state.view === 'workbench' && district && area) {
      els.contextBreadcrumb.innerHTML = `
        <button type="button" class="crumb-home" data-crumb="city">作业总览</button>
        <span class="crumb-sep">/</span>
        <button type="button" data-crumb="district">${escapeHtml(district.name)}</button>
        <span class="crumb-sep">/</span>
        <span class="crumb-current">${escapeHtml(area.name)}</span>`;
    } else if (district && state.geoLevel === 'district') {
      els.contextBreadcrumb.innerHTML = `
        <button type="button" class="crumb-home" data-crumb="city">作业总览</button>
        <span class="crumb-sep">/</span>
        <button type="button" data-crumb="city">郑州市</button>
        <span class="crumb-sep">/</span>
        <span class="crumb-current">${escapeHtml(district.name)}</span>`;
    } else {
      els.contextBreadcrumb.innerHTML = `
        <button type="button" class="crumb-home" data-crumb="city">作业总览</button>
        <span class="crumb-sep">/</span>
        <span class="crumb-current">郑州市 · 全域</span>`;
    }

    if (state.view === 'workbench' && district && area) {
      document.title = `${area.name} · 营销现场作业平台`;
    } else if (district && state.geoLevel === 'district') {
      document.title = `${district.name} · 营销现场作业平台`;
    } else {
      document.title = '营销现场作业平台 · 郑州作业总览';
    }
  }

  function updateNavState() {
    $$('.platform-nav-item').forEach(button => {
      const nav = button.dataset.platformNav;
      button.classList.toggle('active', nav === state.view);
    });
  }

  function setView(view) {
    state.view = view;
    const showOverview = view === 'overview';
    els.overviewView.classList.toggle('hidden', !showOverview);
    els.workbenchView.classList.toggle('hidden', showOverview);
    els.platformToast?.classList.remove('show');
    updateNavState();
  }

  function selectDistrict(id) {
    const district = findDistrict(id);
    if (!district) return;
    syncRunId += 1;
    state.syncing = false;
    stopDemo();
    state.geoLevel = 'district';
    state.selectedDistrictId = district.id;
    state.selectedWorkAreaId = null;
    setView('overview');
    renderOverviewStats();
    renderMap();
    renderBreadcrumb();
    updateTimestamp();
    toast(`已进入${district.name}，请选择作业台区`);
  }

  function showCityOverview() {
    syncRunId += 1;
    state.syncing = false;
    stopDemo();
    state.geoLevel = 'city';
    state.selectedDistrictId = null;
    state.selectedWorkAreaId = null;
    setView('overview');
    renderOverviewStats();
    renderMap();
    renderBreadcrumb();
    updateTimestamp();
  }

  function openDistrictOverview(id) {
    const district = findDistrict(id) || currentDistrict();
    if (!district) {
      showCityOverview();
      return;
    }
    selectDistrict(district.id);
  }

  function backToCity() {
    showCityOverview();
  }

  function enterWorkbench(workAreaId) {
    const entry = findWorkArea(workAreaId);
    if (!entry) return;
    const { district, area } = entry;

    syncRunId += 1;
    stopDemo();
    state.geoLevel = 'district';
    state.selectedDistrictId = district.id;
    state.selectedWorkAreaId = area.id;
    state.step = 0;
    state.maxStep = 0;
    state.scanned = false;
    state.arrived = false;
    state.checked.clear();
    state.activeDevice = null;
    state.exploded = false;
    state.syncing = false;
    state.syncStage = 0;
    state.offlineQueued = false;
    state.demoIndex = 0;
    state.demoSeconds = DEMO_STEP_SECONDS;
    els.offlineToggle.checked = false;
    $$('.scene-device').forEach(device => device.classList.remove('highlight', 'dimmed', 'warning'));
    els.deviceDone.textContent = '0';
    els.deviceRisk.textContent = '0';
    els.eventList.innerHTML = '';
    eventTotal = 0;
    els.eventCount.textContent = '0 条';

    setView('workbench');
    syncWorkAreaContext();
    window.meterBoxTwin?.setOpen(false);
    window.meterBoxTwin?.setWorker(false);
    window.meterBoxTwin?.setScanning(false);
    window.meterBoxTwin?.highlight(null);
    renderProcess();
    renderStage();
    updateDemoButton();
    renderBreadcrumb();
    updateTimestamp();
    addEvent(`已进入${district.name} · ${area.name}，巡视计划等待下发。`, 'success');
    requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
    toast(`已进入${area.name}巡视工作台`);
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
      if (!state.arrived) label = '确认到达台区';
      else if (!state.scanned) label = '扫描箱/表条码';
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
    const area = currentWorkArea();
    els.actionTitle.textContent = copy.heading;

    if (state.step === 0) {
      const planArea = area || findWorkArea('zhongyuan-01').area;
      els.actionContent.innerHTML = `
        <p class="action-intro">管理端根据台区档案与设备台账创建巡视计划。计划下发后自动生成工单，并推送至指定台区经理的移动作业端。</p>
        <div class="field"><label>计划名称 <em>必填</em></label><input id="planNameInput" value="${escapeHtml(state.planName)}"></div>
        <div class="field-row">
          <div class="field"><label>巡视类型</label><select id="planType"><option>计量箱建档巡视</option><option>采集异常消缺</option><option>设备主人制巡视</option></select></div>
          <div class="field"><label>计划周期</label><select><option>3 天</option><option>7 天</option><option>本月</option></select></div>
        </div>
        <div class="field-row">
          <div class="field"><label>台区</label><input value="${escapeHtml(planArea.name)}" readonly></div>
          <div class="field"><label>截止时间</label><input value="2026-12-20 18:00" readonly></div>
        </div>
        <div class="card">
          <div class="card-title"><span>计划范围</span><span class="mini-tag">${planArea.devices} 台设备</span></div>
          <div class="kv"><span>计量箱</span><b>${planArea.boxes} 台</b></div>
          <div class="kv"><span>电能表</span><b>${planArea.meters} 块</b></div>
          <div class="kv"><span>采集终端</span><b>${planArea.boxes} 台</b></div>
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
      const dispatchArea = area || findWorkArea('zhongyuan-01').area;
      const workerName = dispatchArea.manager;
      els.actionContent.innerHTML = `
        <p class="action-intro">系统按台区归属推荐作业人员；派发后，作业端下载工单、台区与设备明细，并写入离线缓存。</p>
        <div class="card worker-card">
          <div class="worker-avatar">${escapeHtml(workerName.slice(0, 1))}</div>
          <div><b>${escapeHtml(workerName)} · 巡视作业人员</b><span>台区经理 · 负责本台区现场巡视</span></div>
          <span class="mini-tag" style="margin-left:auto">空闲</span>
        </div>
        <div class="card">
          <div class="card-title"><span>工单信息</span><span class="mini-tag">待接单</span></div>
          <div class="kv"><span>工单编号</span><b>${currentOrderNo()}</b></div>
          <div class="kv"><span>工单来源</span><b>营销 2.0 · 计划派发</b></div>
          <div class="kv"><span>台区经理</span><b>${escapeHtml(dispatchArea.manager)}</b></div>
          <div class="kv"><span>作业台区</span><b>${escapeHtml(dispatchArea.name)}</b></div>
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
          <button class="primary-btn" data-action="dispatch">派发给${escapeHtml(workerName)}</button>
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

  function confirmArrival() {
    if (state.step !== 2 || state.arrived) return false;
    const area = currentWorkArea() || findWorkArea('zhongyuan-01').area;
    state.arrived = true;
    addEvent(`作业人员到达${area.name}，定位坐标与工单台区匹配。`, 'info');
    toast('已到达台区，可扫描设备条码');
    renderStage();
    requestAnimationFrame(() => $('#fieldStatus')?.classList.add('pulse'));
    return true;
  }

  function scanMeterBox() {
    if (state.step !== 2 || state.scanned) return false;
    if (!state.arrived) {
      toast('请先确认到达台区');
      return false;
    }
    state.scanned = true;
    state.activeDevice = 'appearance';
    addEvent('扫描计量箱条码 1130005345898764543423，匹配 4 个表位及箱内设备档案。', 'success');
    addEvent('箱门保持关闭，先巡视箱体外观、锁具与封印。', 'info');
    toast('条码识别完成，先检查关闭状态下的箱体外观');
    renderStage();
    return true;
  }

  function renderFieldAction() {
    const progress = Math.round(state.checked.size / checkItems.length * 100);
    const detail = state.activeDevice ? deviceDetails[state.activeDevice] : null;
    const activeItem = checkItems.find(item => item.id === state.activeDevice);
    const area = currentWorkArea() || findWorkArea('zhongyuan-01').area;

    els.actionContent.innerHTML = `
      <p class="action-intro">${state.scanned
        ? '人员已到岗、箱码已识别。点击右侧检查项或三维设备热点，逐项完成箱内设备巡视与数据采集。'
        : '到达台区后完成定位签到，扫描计量箱条码即可载入档案并点亮箱内设备。'}</p>

      <div class="check-toolbar">
        <button id="arriveBtn" class="${state.arrived ? 'active' : ''}">${state.arrived ? '✓ 已到达台区' : '确认到达台区'}</button>
        <button id="scanBtn" class="${state.scanned ? 'active' : ''}" ${state.arrived ? '' : 'disabled'}>${state.scanned ? '✓ 已扫描计量箱' : '扫描箱/表条码'}</button>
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

    $('#arriveBtn').addEventListener('click', confirmArrival);
    $('#scanBtn').addEventListener('click', scanMeterBox);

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

    renderStage();
    const activeArea = currentWorkArea() || findWorkArea('zhongyuan-01').area;
    const completedDevices = 4 + Math.round(state.checked.size * Math.max(0, activeArea.devices - 4) / checkItems.length);
    els.deviceDone.textContent = String(Math.min(completedDevices, activeArea.devices));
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
    const area = currentWorkArea() || findWorkArea('zhongyuan-01').area;
    return {
      orderNo: currentOrderNo(),
      planCheckType: '06',
      boxBarCode: '1130005345898764543423',
      tgNo: area.tgNo,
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
    const area = currentWorkArea() || findWorkArea('zhongyuan-01').area;
    els.actionContent.innerHTML = `
      <div class="success-hero">
        <div class="success-icon">✓</div>
        <h3>巡视计划已完成</h3>
        <p>现场数据已同步至采集服务器，工单完成归档</p>
      </div>
      <div class="result-grid">
        <div><strong>${area.devices}/${area.devices}</strong><span>完成设备</span></div>
        <div><strong>7/7</strong><span>检查项</span></div>
        <div><strong>3</strong><span>采集照片</span></div>
        <div><strong>0</strong><span>新增隐患</span></div>
      </div>
      <div class="card">
        <div class="card-title"><span>完成记录</span><span class="mini-tag">已归档</span></div>
        <div class="kv"><span>巡视台区</span><b>${escapeHtml(area.name)}</b></div>
        <div class="kv"><span>台区编号</span><b>${escapeHtml(area.tgNo)}</b></div>
        <div class="kv"><span>巡视结果</span><b style="color:#14a77b">核查通过</b></div>
        <div class="kv"><span>作业人员</span><b>${escapeHtml(area.manager)}</b></div>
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
      const area = currentWorkArea() || findWorkArea('zhongyuan-01').area;
      const input = $('#planNameInput');
      if (input) state.planName = input.value.trim() || state.planName;
      $('#planTitle').textContent = state.planName;
      addEvent(`管理端创建巡视计划「${state.planName}」，覆盖 ${area.boxes} 台计量箱、${area.meters} 块电能表。`, 'info');
      addEvent(`计划已下发，系统生成工单 ${currentOrderNo()}。`, 'success');
      toast('巡视计划下发成功');
      goToStep(1);
      return;
    }

    if (state.step === 1) {
      const area = currentWorkArea() || findWorkArea('zhongyuan-01').area;
      addEvent(`工单已派发给巡视作业人员${area.manager}，作业端开始下载台区与设备明细。`, 'info');
      addEvent('order/getTgInfoList、getOrderDetailInfo 下载完成，数据已写入离线缓存。', 'success');
      toast('工单派发成功，作业端已接收');
      goToStep(2);
      return;
    }

    if (state.step === 2) {
      if (!state.arrived) {
        confirmArrival();
        return;
      }
      if (!state.scanned) {
        scanMeterBox();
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
    const runId = ++syncRunId;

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
      if (!state.syncing || runId !== syncRunId) return;
      state.syncStage = 1;
      addEvent('前置服务 patrol-charging-piles 校验工单与附件：RT_F=1。', 'server');
      renderSyncAction();
      renderMainAction();
    }, 700);

    setTimeout(() => {
      if (!state.syncing || runId !== syncRunId) return;
      state.syncStage = 2;
      addEvent('计量箱档案、电能表示数、开关与互感器信息校验通过。', 'server');
      renderSyncAction();
      renderMainAction();
    }, 1550);

    setTimeout(() => {
      if (!state.syncing || runId !== syncRunId) return;
      state.syncStage = 3;
      addEvent('正在同步箱表关系、采集关系与拓扑信息至采集服务器。', 'server');
      renderSyncAction();
      renderMainAction();
    }, 2450);

    setTimeout(() => {
      if (!state.syncing || runId !== syncRunId) return;
      state.syncing = false;
      state.syncStage = 4;
      addEvent('采集服务器同步成功，巡视工单已归档，计划完成。', 'success');
      toast('同步成功，巡视计划完成');
      goToStep(4);
    }, 3450);
  }

  function resetDemo() {
    syncRunId += 1;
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
    state.demoSeconds = DEMO_STEP_SECONDS;
    els.offlineToggle.checked = false;
    $$('.scene-device').forEach(device => device.classList.remove('highlight', 'dimmed', 'warning'));
    els.deviceDone.textContent = '0';
    els.deviceRisk.textContent = '0';
    addEvent('演示场景已复位，等待重新创建巡视计划。', 'info');
    renderProcess();
    renderStage();
  }

  function exportReport() {
    const area = currentWorkArea() || findWorkArea('zhongyuan-01').area;
    const report = [
      '计量箱巡视建档演示报告',
      '========================',
      `计划编号：${currentPlanNo()}`,
      `工单编号：${currentOrderNo()}`,
      `台区：${area.name}（${area.tgNo}）`,
      `作业人员：${area.manager}`,
      '巡视结果：核查通过',
      `完成设备：${area.devices}/${area.devices}`,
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
    { id: 'plan', label: '下发巡视计划', run: () => { if (state.step === 0) handleMainAction(); } },
    { id: 'dispatch', label: '派发巡视工单', run: () => { if (state.step === 1) handleMainAction(); } },
    { id: 'arrive', label: '确认到达台区', run: confirmArrival },
    { id: 'scan', label: '扫描计量箱条码', run: scanMeterBox },
    { id: 'check-appearance', label: '采集箱体外观', run: () => collectDemo('appearance') },
    { id: 'check-meter', label: '采集电能表信息', run: () => collectDemo('meter') },
    { id: 'check-preSwitch', label: '采集表前开关', run: () => collectDemo('preSwitch') },
    { id: 'check-postSwitch', label: '采集表后开关', run: () => collectDemo('postSwitch') },
    { id: 'check-transformer', label: '采集互感器及二次回路', run: () => collectDemo('transformer') },
    { id: 'check-terminal', label: '采集终端检查', run: () => collectDemo('terminal') },
    { id: 'check-environment', label: '运行环境 360° 环绕检查', run: () => collectDemo('environment'), waitSeconds: DEMO_ENVIRONMENT_SECONDS },
    { id: 'submit', label: '提交现场数据', run: () => { if (state.step === 2 && state.checked.size === checkItems.length) handleMainAction(); } },
    { id: 'sync', label: '同步至采集系统', run: () => { if (state.step === 3) handleMainAction(); } }
  ];

  function demoActionIndex(id) {
    return demoActions.findIndex(action => action.id === id);
  }

  function demoWaitSeconds(index) {
    return Math.max(1, demoActions[index]?.waitSeconds ?? DEMO_STEP_SECONDS);
  }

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
      els.demoBtn.title = `按最小操作步骤自动演示，运行环境检查等待 ${DEMO_ENVIRONMENT_SECONDS} 秒`;
    }
  }

  function resolveDemoIndex() {
    if (state.step === 0) return demoActionIndex('plan');
    if (state.step === 1) return demoActionIndex('dispatch');
    if (state.step === 3) return demoActionIndex('sync');
    if (state.step === 4) return demoActions.length;
    if (!state.arrived) return demoActionIndex('arrive');
    if (!state.scanned) return demoActionIndex('scan');
    const next = checkItems.findIndex(item => !state.checked.has(item.id));
    return next < 0 ? demoActionIndex('submit') : demoActionIndex(`check-${checkItems[next].id}`);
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
    addEvent(`自动演示：${action.label}`, 'info');
    toast(`自动演示：${action.label}`);
    action.run();

    if (state.step === 4 || state.demoIndex >= demoActions.length) {
      stopDemo();
    } else {
      state.demoSeconds = demoWaitSeconds(state.demoIndex);
      updateDemoButton();
    }
  }

  function startDemo() {
    if (state.step === 4) resetDemo();
    const resuming = state.demoIndex > 0 && state.demoIndex < demoActions.length;
    if (!resuming) state.demoIndex = resolveDemoIndex();
    if (state.demoIndex >= demoActions.length) {
      toast('演示已经完成');
      return;
    }
    state.demoRunning = true;
    addEvent(`一键演示已启动：按最小操作步骤执行，默认每 ${DEMO_STEP_SECONDS} 秒一步，运行环境检查等待 ${DEMO_ENVIRONMENT_SECONDS} 秒。`, 'success');
    clearInterval(state.demoTimer);
    if (resuming) {
      if (state.demoSeconds <= 0) state.demoSeconds = demoWaitSeconds(state.demoIndex);
      updateDemoButton();
    } else if (state.demoIndex === 0) {
      runDemoAction();
    } else {
      state.demoSeconds = demoWaitSeconds(state.demoIndex);
      updateDemoButton();
    }

    if (!state.demoRunning) return;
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
    event.currentTarget.classList.toggle('muted', !state.sound);
    event.currentTarget.setAttribute('aria-pressed', String(state.sound));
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

  $$('.platform-nav-item').forEach(button => {
    button.addEventListener('click', () => {
      const nav = button.dataset.platformNav;
      if (nav === 'overview') {
        showCityOverview();
        return;
      }
      if (nav === 'workbench') {
        if (state.view === 'workbench') {
          toast('当前已在台区巡视工作台');
          return;
        }
        const districtFallback = state.selectedDistrictId
          ? findDistrict(state.selectedDistrictId)?.workareas[0]?.id
          : null;
        enterWorkbench(state.selectedWorkAreaId || districtFallback || 'zhongyuan-01');
        return;
      }
      const label = button.querySelector('span')?.textContent || '该模块';
      toast(`${label}为演示占位，当前聚焦作业总览与台区巡视流程`);
    });
  });

  els.backToCityBtn.addEventListener('click', backToCity);

  $$('[data-map-mode]').forEach(button => {
    button.addEventListener('click', () => {
      state.mapMode = button.dataset.mapMode === 'list' ? 'list' : 'map';
      renderMap();
    });
  });

  els.refreshOverviewBtn?.addEventListener('click', () => {
    renderOverviewStats();
    renderMap();
    updateTimestamp();
    toast('统计数据已刷新');
  });

  $('#headerSearchBtn')?.addEventListener('click', () => {
    toast('点击地图区县，再选择作业台区，即可进入巡视工作台');
  });

  els.mapCanvas.addEventListener('click', event => {
    const districtNode = event.target.closest('[data-district]');
    if (districtNode) {
      selectDistrict(districtNode.dataset.district);
      return;
    }
    const workareaNode = event.target.closest('[data-workarea]');
    if (workareaNode) enterWorkbench(workareaNode.dataset.workarea);
  });

  els.mapCanvas.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const districtNode = event.target.closest('[data-district]');
    const workareaNode = event.target.closest('[data-workarea]');
    if (!districtNode && !workareaNode) return;
    event.preventDefault();
    if (districtNode) selectDistrict(districtNode.dataset.district);
    else enterWorkbench(workareaNode.dataset.workarea);
  });

  els.mapList.addEventListener('click', event => {
    const districtCard = event.target.closest('[data-district-card]');
    if (districtCard) {
      selectDistrict(districtCard.dataset.districtCard);
      return;
    }
    const workareaCard = event.target.closest('[data-workarea]');
    if (workareaCard) enterWorkbench(workareaCard.dataset.workarea);
  });

  els.workareaStrip.addEventListener('click', event => {
    const workareaCard = event.target.closest('[data-workarea]');
    if (workareaCard) enterWorkbench(workareaCard.dataset.workarea);
  });

  els.contextBreadcrumb.addEventListener('click', event => {
    const crumb = event.target.closest('[data-crumb]');
    if (!crumb) return;
    if (crumb.dataset.crumb === 'city') showCityOverview();
    if (crumb.dataset.crumb === 'district') openDistrictOverview(state.selectedDistrictId);
  });

  syncWorkAreaContext();
  setView('overview');
  renderOverviewStats();
  renderMap();
  renderBreadcrumb();
  updateTimestamp();
  updateNavState();
  renderProcess();
  renderStage();
  updateDemoButton();
  addEvent('数字孪生场景加载完成：台区、计量箱、设备与服务链路已就绪。', 'success');
})();
