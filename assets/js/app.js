/* ============================================================
 * 杭城周末 · 应用层
 * 纯原生 JS：hash 路由 + 模板渲染 + localStorage 清单
 * 无构建步骤、无第三方依赖
 * ============================================================ */
(function () {
  'use strict';

  const { CATEGORIES, SPOTS, ROUTES } = window.HZ;

  /* ---------------- 基础工具 ---------------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const app = $('#app');
  const SPOT_MAP = new Map(SPOTS.map((s) => [s.id, s]));
  const ROUTE_MAP = new Map(ROUTES.map((r) => [r.id, r]));
  const CAT_MAP = new Map(CATEGORIES.map((c) => [c.id, c]));

  const esc = (str) =>
    String(str).replace(
      /[&<>"']/g,
      (c) =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
    );

  const catName = (id) => (CAT_MAP.get(id) || {}).name || '';

  const money = (n) => (n === 0 ? '免费' : '¥' + n);

  const hours = (n) => (Number.isInteger(n) ? n + ' 小时' : n + ' 小时');

  const crowdClass = (c) =>
    ({ 低: 'low', 中: 'mid', 高: 'high', 极高: 'peak' }[c] || 'mid');

  /* ---------------- 清单存储 ---------------- */
  const STORE_KEY = 'hczm.plan.v1';

  const emptyPlan = () => ({ sat: [], sun: [] });

  function loadPlan() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return emptyPlan();
      const data = JSON.parse(raw);
      return {
        sat: Array.isArray(data.sat) ? data.sat : [],
        sun: Array.isArray(data.sun) ? data.sun : []
      };
    } catch (e) {
      return emptyPlan();
    }
  }

  let plan = loadPlan();

  function savePlan() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(plan));
    } catch (e) {
      /* 隐私模式下写入失败，不影响浏览 */
    }
    syncBadge();
  }

  const planCount = () => plan.sat.length + plan.sun.length;

  function syncBadge() {
    const badge = $('#planBadge');
    if (!badge) return;
    const n = planCount();
    badge.textContent = n;
    badge.hidden = n === 0;
  }

  const isInPlan = (day, type, id) =>
    plan[day].some((it) => it.type === type && it.id === id);

  function addToPlan(day, type, id) {
    if (isInPlan(day, type, id)) {
      toast('已经在清单里了');
      return;
    }
    plan[day].push({ type, id });
    savePlan();
    toast((day === 'sat' ? '周六' : '周日') + ' 已加入：' + itemName(type, id));
    render({ keepScroll: true });
  }

  function removeFromPlan(day, index) {
    plan[day].splice(index, 1);
    savePlan();
    render({ keepScroll: true });
  }

  function moveInPlan(day, index, dir) {
    const target = index + dir;
    if (target < 0 || target >= plan[day].length) return;
    const arr = plan[day];
    [arr[index], arr[target]] = [arr[target], arr[index]];
    savePlan();
    render({ keepScroll: true });
  }

  function itemName(type, id) {
    const obj = type === 'route' ? ROUTE_MAP.get(id) : SPOT_MAP.get(id);
    return obj ? obj.name : '未知';
  }

  function itemData(type, id) {
    return type === 'route' ? ROUTE_MAP.get(id) : SPOT_MAP.get(id);
  }

  /* ---------------- toast ---------------- */
  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
  }

  /* ============================================================
   * 插画生成：用内联 SVG 线稿替代照片（零版权风险、加载 0 字节）
   * ============================================================ */

  function artBg(hue, light) {
    const l1 = light || 93;
    return `linear-gradient(150deg, hsl(${hue} 34% ${l1}%), hsl(${hue} 30% ${
      l1 - 12
    }%))`;
  }

  /* 各类别的线稿母题，统一 400×225 视口 */
  const MOTIF = {
    lake: `
      <circle cx="318" cy="54" r="20" fill="currentColor" opacity=".10"/>
      <path d="M0 152c58-26 96-8 148-22 60-16 96-34 148-16 42 14 70 6 104-4v105H0z" fill="currentColor" opacity=".07"/>
      <path d="M0 168c44-10 76 4 116-2 52-8 84-16 128-8 40 8 74 14 156 2"/>
      <path d="M0 186c40-8 70 2 108-2 48-6 78-12 124-4 44 8 76 10 168-4"/>
      <path d="M74 150v-30m10 30v-30" opacity=".5"/>
      <path d="M64 120h30M68 108h22M71 96h16" opacity=".55"/>
      <path d="M79 96v-10" opacity=".55"/>`,
    tea: `
      <circle cx="56" cy="50" r="18" fill="currentColor" opacity=".10"/>
      <path d="M0 150c70-22 118 14 188-2 62-14 106-30 212-6v83H0z" fill="currentColor" opacity=".07"/>
      <path d="M0 158c64-20 112 12 180-4 62-14 108-26 220-2"/>
      <path d="M0 176c64-18 110 10 178-4 62-12 112-22 222 0"/>
      <path d="M0 194c64-16 108 8 176-4 62-10 114-18 224 2" opacity=".6"/>
      <g opacity=".45">
        <circle cx="120" cy="164" r="4"/><circle cx="150" cy="170" r="4"/>
        <circle cx="182" cy="166" r="4"/><circle cx="214" cy="172" r="4"/>
        <circle cx="246" cy="167" r="4"/><circle cx="278" cy="173" r="4"/>
      </g>`,
    heritage: `
      <circle cx="322" cy="50" r="17" fill="currentColor" opacity=".10"/>
      <path d="M0 168h400" opacity=".32"/>
      <path d="M200 56v10" opacity=".6"/>
      <path d="M182 78l18-12 18 12" opacity=".62"/>
      <path d="M189 92l11-7 11 7" opacity=".55"/>
      <path d="M186 100h28v18h-28z" opacity=".5"/>
      <path d="M178 118h44" opacity=".5"/>
      <path d="M172 132l28-14 28 14" opacity=".58"/>
      <path d="M178 132v36m22-36v36m22-36v36" opacity=".4"/>
      <path d="M160 168h80" opacity=".45"/>
      <path d="M120 168v-24l16-10 16 10v24" opacity=".3"/>
      <path d="M248 168v-24l16-10 16 10v24" opacity=".3"/>
      <path d="M0 176h400" opacity=".16"/>`,
    museum: `
      <circle cx="330" cy="48" r="16" fill="currentColor" opacity=".10"/>
      <path d="M96 168v-64h94v64" opacity=".5"/>
      <path d="M190 168v-96h96v96" opacity=".55"/>
      <path d="M96 104l47-26 47 26" opacity=".45"/>
      <path d="M124 168v-40m34 40v-40m18 0h84" opacity=".35"/>
      <path d="M226 168v-56h32v56" opacity=".4"/>
      <path d="M0 168h400" opacity=".3"/>`,
    town: `
      <circle cx="60" cy="48" r="16" fill="currentColor" opacity=".10"/>
      <path d="M0 150h400v75H0z" fill="currentColor" opacity=".05"/>
      <path d="M140 150c0-34 26-58 60-58s60 24 60 58" opacity=".6"/>
      <path d="M140 150h120" opacity=".5"/>
      <path d="M156 150v-18m88 18v-18m-44 18v-22" opacity=".4"/>
      <path d="M112 150v-34l24-14 24 14" opacity=".45"/>
      <path d="M240 150v-30l22-12 22 12" opacity=".45"/>
      <path d="M130 172h140m-124 12h108" opacity=".22"/>`
  };

  function art(s, ratio) {
    const motif = MOTIF[s.cat] || MOTIF.lake;
    return `<svg viewBox="0 0 400 225" preserveAspectRatio="xMidYMid ${
      ratio === 'cover' ? 'slice' : 'slice'
    }" aria-hidden="true" style="color:#2b3a36">
        <g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity=".34">${motif}</g>
      </svg>`;
  }

  /* 首页主视觉：一层水墨山峦，纯 SVG 线稿 */
  function heroArt() {
    return `<svg viewBox="0 0 1200 420" aria-hidden="true">
      <g fill="none" stroke="#22252a" stroke-linecap="round" opacity=".16">
        <path d="M-20 330c120-96 200-60 300-120 84-50 150-10 216 16 74 30 120-54 200-44 92 12 132 66 226 60 78-5 140-46 200-96" stroke-width="2"/>
        <path d="M-20 380c140-70 220-30 330-72 96-36 160-6 228 22 82 34 130-40 210-30 90 11 140 56 232 48" stroke-width="1.5" opacity=".7"/>
        <path d="M-20 424c150-52 240-16 356-44 100-24 168-2 240 18" stroke-width="1.2" opacity=".5"/>
        <path d="M742 268c0-26 10-40 10-58m0 22c-10-4-16-12-18-22m18 22c10-4 16-12 18-22m-18 22v-30" stroke-width="1.5"/>
        <path d="M724 268h56m-42 0v14m28-14v14" stroke-width="1.2"/>
        <path d="M300 300c26-10 44-4 66-12m-66 26c26-10 44-4 66-12" stroke-width="1.2" opacity=".8"/>
      </g>
    </svg>`;
  }

  /* ============================================================
   * 组件
   * ============================================================ */

  function spotCard(s) {
    return `<a class="card" href="#/spot/${s.id}">
      <div class="card-art" style="background:${artBg(s.hue)}">
        ${art(s)}
        <span class="art-label">${esc(catName(s.cat))}</span>
        ${s.rain ? '<span class="art-rain">雨天可</span>' : ''}
      </div>
      <div class="card-body">
        <h3 class="card-title">${esc(s.name)}</h3>
        <p class="card-sub">${esc(s.area)} · ${esc(s.crowd)}人流 · ${esc(s.best)}</p>
        <p class="card-tagline">${esc(s.tagline)}</p>
        <div class="card-foot">
          <div class="metrics">
            <span><b>${s.duration}</b> 小时</span>
            <span class="${s.budget === 0 ? 'free' : ''}"><b>${money(s.budget)}</b> 人均</span>
          </div>
          <span class="sec-more">看看 →</span>
        </div>
      </div>
    </a>`;
  }

  function routeCard(r) {
    const first = r.steps.find((st) => st.spot);
    const hue = first ? SPOT_MAP.get(first.spot).hue : 168;
    const names = r.steps.map((st) => st.title.split(' · ')[0]).slice(0, 3);
    return `<a class="route-card" href="#/route/${r.id}">
      <div class="card-art" style="background:${artBg(hue, 92)}">
        ${art({ cat: first ? SPOT_MAP.get(first.spot).cat : 'lake' })}
        <span class="art-label">${r.type === 'half' ? '半天' : '一天'}</span>
        ${r.rain ? '<span class="art-rain">雨天可</span>' : ''}
      </div>
      <div class="route-body">
        <span class="route-type">${r.type === 'half' ? '半日路线' : '一日路线'}</span>
        <h3 class="route-name">${esc(r.name)}</h3>
        <p class="route-for">适合：${esc(r.forWho)}</p>
        <div class="route-steps-preview">
          ${names.map((n, i) => `<span>${esc(n)}</span>${i < names.length - 1 ? '<i>→</i>' : ''}`).join('')}
        </div>
        <div class="card-foot">
          <div class="metrics">
            <span><b>${r.duration}</b> 小时</span>
            <span><b>${money(r.budget)}</b> 人均</span>
            <span><b>${r.steps.length}</b> 站</span>
          </div>
          <span class="sec-more">看路线 →</span>
        </div>
      </div>
    </a>`;
  }

  function sectionHead(kicker, title, moreHref, moreText, desc) {
    return `<div class="sec-head">
      <div>
        <span class="sec-kicker">${esc(kicker)}</span>
        <h2>${esc(title)}</h2>
        ${desc ? `<p class="sec-desc">${desc}</p>` : ''}
      </div>
      ${moreHref ? `<a class="sec-more" href="${moreHref}">${esc(moreText || '查看全部')} →</a>` : ''}
    </div>`;
  }

  /* ============================================================
   * 视图：首页
   * ============================================================ */
  function viewHome() {
    const picks = ['r-beishan', 'r-yunhe', 'r-longjing']
      .map((id) => ROUTE_MAP.get(id))
      .filter(Boolean);
    const featured = [
      'beishan',
      'lingyin',
      'longjing',
      'liangzhu-museum',
      'tangqi',
      'xianghu'
    ]
      .map((id) => SPOT_MAP.get(id))
      .filter(Boolean);
    const rainy = SPOTS.filter((s) => s.rain).slice(0, 3);

    return `<div class="view">
      <section class="hero">
        <div class="hero-art">${heroArt()}</div>
        <div class="wrap hero-inner">
          <p class="hero-kicker">Hangzhou Weekend Guide</p>
          <h1>杭城周末<small>杭州城市周末微旅行指南</small></h1>
          <p class="hero-lead">周末想出门，却不知道去哪、半天还是一天、要花多少钱、会不会人挤人。<em>这里只回答一个问题：今天这半天，去哪。</em></p>

          <form class="search" id="heroSearchForm" role="search">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/></svg>
            <input type="search" id="heroSearch" placeholder="搜去处，比如「免费」「雨天」「看日落」" aria-label="搜索去处" autocomplete="off" />
            <button class="btn btn-sm" type="submit">找找看</button>
          </form>

          <div class="chips" role="group" aria-label="快捷筛选">
            <button class="chip" data-quick="half"><span class="dot"></span>只有半天</button>
            <button class="chip" data-quick="full"><span class="dot"></span>有一整天</button>
            <button class="chip" data-quick="free"><span class="dot"></span>不花钱</button>
            <button class="chip" data-quick="rain"><span class="dot"></span>下雨也能去</button>
          </div>

          <div class="hero-stats">
            <div><b>${SPOTS.length}</b><span>个去处</span></div>
            <div><b>${ROUTES.length}</b><span>条现成路线</span></div>
            <div><b>${CATEGORIES.length}</b><span>类玩法</span></div>
          </div>
        </div>
      </section>

      <div class="wrap">
        <section class="section">
          ${sectionHead('Curated Routes', '今天就走的路线', '#/routes', '全部路线')}
          <div class="grid cols-3">${picks.map(routeCard).join('')}</div>
        </section>

        <section class="section">
          ${sectionHead('Places', '值得专门去一趟的地方', '#/spots', '全部去处')}
          <div class="grid cols-3">${featured.map(spotCard).join('')}</div>
        </section>

        <section class="section">
          ${sectionHead('Rainy Day', '下雨也不用改计划', '#/spots', '雨天可去的全部')}
          <div class="grid cols-3">${rainy.map(spotCard).join('')}</div>
        </section>

        <section class="section">
          ${sectionHead('How it works', '三步用起来')}
          <div class="grid cols-3">
            <div class="card" style="padding:18px">
              <p class="sec-kicker">01</p>
              <h3 class="card-title" style="margin:6px 0 8px">先看时长和预算</h3>
              <p class="card-tagline">每个去处都标了「能玩几小时」和「人均多少钱」，不用再翻十篇笔记比对。</p>
            </div>
            <div class="card" style="padding:18px">
              <p class="sec-kicker">02</p>
              <h3 class="card-title" style="margin:6px 0 8px">挑一条现成路线</h3>
              <p class="card-tagline">半天或一天，时间轴已经排好，连「几点上山看日落」都算进去了。</p>
            </div>
            <div class="card" style="padding:18px">
              <p class="sec-kicker">03</p>
              <h3 class="card-title" style="margin:6px 0 8px">收进我的周末</h3>
              <p class="card-tagline">把想去的拖进周六或周日，自动汇总总时长与总花费，还能导出成文本带走。</p>
            </div>
          </div>
        </section>
      </div>
    </div>`;
  }

  /* ============================================================
   * 视图：去处库
   * ============================================================ */
  const state = {
    q: '',
    cat: 'all',
    dur: 'all',
    budget: 'all',
    flag: 'all',
    routeType: 'all'
  };

  function matchSpot(s) {
    if (state.cat !== 'all' && s.cat !== state.cat) return false;
    if (state.dur === 'short' && s.duration > 2) return false;
    if (state.dur === 'mid' && (s.duration <= 2 || s.duration > 3.5)) return false;
    if (state.dur === 'long' && s.duration <= 3.5) return false;
    if (state.budget === 'free' && s.budget !== 0) return false;
    if (state.budget === 'low' && s.budget > 50) return false;
    if (state.budget === 'mid' && s.budget > 100) return false;
    if (state.flag === 'rain' && !s.rain) return false;
    if (state.flag === 'quiet' && !(s.crowd === '低' || s.crowd === '中')) return false;
    if (state.q) {
      const hay = [s.name, s.sub, s.tagline, s.intro, s.area, catName(s.cat), ...(s.highlights || [])]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(state.q.toLowerCase())) return false;
    }
    return true;
  }

  function viewSpots() {
    const list = SPOTS.filter(matchSpot);
    const catChips = [{ id: 'all', name: '全部' }, ...CATEGORIES];

    return `<div class="view">
      <div class="wrap">
        <div class="page-head">
          <div class="breadcrumb"><a href="#/">首页</a><span>/</span><span>去处</span></div>
          <h1>去处库</h1>
          <p class="page-sub">${SPOTS.length} 个去处，按你剩下的时间和预算筛。</p>
        </div>

        <form class="search" id="listSearchForm" role="search">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/></svg>
          <input type="search" id="listSearch" value="${esc(state.q)}" placeholder="搜名字、区域或关键词" aria-label="搜索去处" autocomplete="off" />
          <button class="btn btn-sm" type="submit">搜索</button>
        </form>

        <div class="filter-bar">
          <div class="filter-row">
            <span class="filter-label">类型</span>
            ${catChips
              .map(
                (c) =>
                  `<button class="chip ${state.cat === c.id ? 'is-active' : ''}" data-filter="cat" data-value="${c.id}">${esc(c.name)}</button>`
              )
              .join('')}
          </div>
          <div class="filter-row">
            <span class="filter-label">时长</span>
            ${[
              ['all', '不限'],
              ['short', '2 小时内'],
              ['mid', '2–3.5 小时'],
              ['long', '半天以上']
            ]
              .map(
                ([v, t]) =>
                  `<button class="chip ${state.dur === v ? 'is-active' : ''}" data-filter="dur" data-value="${v}">${t}</button>`
              )
              .join('')}
          </div>
          <div class="filter-row">
            <span class="filter-label">预算</span>
            ${[
              ['all', '不限'],
              ['free', '免费'],
              ['low', '¥50 内'],
              ['mid', '¥100 内']
            ]
              .map(
                ([v, t]) =>
                  `<button class="chip ${state.budget === v ? 'is-active' : ''}" data-filter="budget" data-value="${v}">${t}</button>`
              )
              .join('')}
          </div>
          <div class="filter-row">
            <span class="filter-label">条件</span>
            ${[
              ['all', '不限'],
              ['rain', '雨天可去'],
              ['quiet', '人少一点']
            ]
              .map(
                ([v, t]) =>
                  `<button class="chip ${state.flag === v ? 'is-active' : ''}" data-filter="flag" data-value="${v}">${t}</button>`
              )
              .join('')}
            <button class="chip" data-reset="1" style="margin-left:auto">重置</button>
          </div>
        </div>

        <div class="result-line">
          <span>找到 <b>${list.length}</b> 个去处</span>
          <span>${state.q ? '关键词「' + esc(state.q) + '」' : '按推荐排序'}</span>
        </div>

        ${
          list.length
            ? `<div class="grid cols-3">${list.map(spotCard).join('')}</div>`
            : `<div class="empty">
                 <p>这个组合下没有去处。试试放宽预算或时长？</p>
                 <button class="btn btn-ghost" data-reset="1">清空筛选</button>
               </div>`
        }
      </div>
    </div>`;
  }

  /* ============================================================
   * 视图：去处详情
   * ============================================================ */
  function viewSpot(id) {
    const s = SPOT_MAP.get(id);
    if (!s) return viewNotFound('这个去处不存在');

    const costs = s.cost || [];
    const total = costs.reduce((sum, c) => sum + c.amount, 0);
    /* 人均口径统一：以 s.budget 为准（卡片、详情、清单三处同一个数）。
       明细表里可能含可选消费（合计更高），也可能只列了主要花费（合计更低），
       所以按差额方向给一句说明，页面上始终只有一个"人均"数字。 */
    const budgetWording =
      total === s.budget
        ? '按上面这样走，人均大约'
        : total > s.budget
        ? `上表含可选消费，合计 ¥${total}；人均预算按必需花费计`
        : `上表为主要花费，合计 ¥${total}；人均预算另含少量零花`;
    const relatedRoutes = ROUTES.filter((r) => r.steps.some((st) => st.spot === s.id));

    return `<div class="view">
      <div class="wrap">
        <div class="page-head">
          <div class="breadcrumb">
            <a href="#/">首页</a><span>/</span><a href="#/spots">去处</a><span>/</span><span>${esc(s.name)}</span>
          </div>
          <h1>${esc(s.name)}</h1>
          <p class="page-sub">${esc(s.sub)} · ${esc(s.area)}</p>

          <div class="meta-strip">
            <div><span>建议时长</span><b>${hours(s.duration)}</b></div>
            <div><span>人均预算</span><b>${money(s.budget)}</b></div>
            <div><span>最佳时段</span><b style="font-size:13.5px">${esc(s.best)}</b></div>
            <div><span>人流</span><b>${esc(s.crowd)}<small style="font-size:11px;color:#8b8578"> ${s.rain ? '· 雨天可' : '· 雨天不宜'}</small></b></div>
          </div>
        </div>

        <div class="detail-cover" style="background:${artBg(s.hue)}">
          ${art(s, 'cover')}
        </div>

        <div class="detail-grid">
          <div>
            <div class="prose-block">
              <h3>这里是什么</h3>
              <p>${esc(s.intro)}</p>
            </div>

            <div class="prose-block">
              <h3>值得看的</h3>
              <ul class="bullet-list">${s.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
            </div>

            <div class="prose-block">
              <h3>钱花在哪</h3>
              <table class="cost-table">
                <thead><tr><th>项目</th><th class="num">金额</th></tr></thead>
                <tbody>
                  ${costs
                    .map(
                      (c) =>
                        `<tr><td>${esc(c.item)}${c.note ? `<span class="note">${esc(c.note)}</span>` : ''}</td><td class="num">${c.amount === 0 ? '免费' : '¥' + c.amount}</td></tr>`
                    )
                    .join('')}
                </tbody>
              </table>
              <div class="cost-total"><span>${budgetWording}</span><b>${money(s.budget)}</b></div>
            </div>

            <div class="prose-block">
              <h3>怎么去</h3>
              <p>${esc(s.traffic)}</p>
            </div>

            <div class="prose-block">
              <h3>避坑提醒</h3>
              <ul class="tip-list">${s.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
            </div>
          </div>

          <aside class="detail-aside">
            <div class="aside-card">
              <h4>收进我的周末</h4>
              <button class="btn btn-block" data-add="sat" data-type="spot" data-id="${s.id}">加入 · 周六</button>
              <button class="btn btn-ghost btn-block" data-add="sun" data-type="spot" data-id="${s.id}">加入 · 周日</button>
              <p class="aside-note">加入后可在「我的周末」里排序、算总时长与总花费。</p>
            </div>

            ${
              relatedRoutes.length
                ? `<div class="aside-card">
                     <h4>出现在这些路线里</h4>
                     ${relatedRoutes
                       .map(
                         (r) =>
                           `<a class="sec-more" style="display:block;padding:6px 0" href="#/route/${r.id}">${esc(r.name)} →</a>`
                       )
                       .join('')}
                   </div>`
                : ''
            }

            <div class="aside-card">
              <h4>地图位置</h4>
              <a class="btn btn-ghost btn-block" href="#/map">在地图上看分布 →</a>
            </div>
          </aside>
        </div>
      </div>
    </div>`;
  }

  /* ============================================================
   * 视图：路线列表 / 路线详情
   * ============================================================ */
  function viewRoutes() {
    const list = ROUTES.filter(
      (r) => state.routeType === 'all' || r.type === state.routeType
    );
    return `<div class="view">
      <div class="wrap">
        <div class="page-head">
          <div class="breadcrumb"><a href="#/">首页</a><span>/</span><span>路线</span></div>
          <h1>现成路线</h1>
          <p class="page-sub">${ROUTES.length} 条动线，时间、交通、花费都排好了，照着走就行。</p>
        </div>

        <div class="filter-bar">
          <div class="filter-row">
            <span class="filter-label">类型</span>
            ${[
              ['all', '全部'],
              ['half', '半天'],
              ['full', '一天']
            ]
              .map(
                ([v, t]) =>
                  `<button class="chip ${state.routeType === v ? 'is-active' : ''}" data-filter="routeType" data-value="${v}">${t}</button>`
              )
              .join('')}
          </div>
        </div>

        <div class="result-line"><span>共 <b>${list.length}</b> 条</span></div>
        <div class="grid">${list.map(routeCard).join('')}</div>
      </div>
    </div>`;
  }

  function viewRoute(id) {
    const r = ROUTE_MAP.get(id);
    if (!r) return viewNotFound('这条路线不存在');

    const stepSpots = r.steps.filter((st) => st.spot).map((st) => SPOT_MAP.get(st.spot));

    return `<div class="view">
      <div class="wrap">
        <div class="page-head">
          <div class="breadcrumb">
            <a href="#/">首页</a><span>/</span><a href="#/routes">路线</a><span>/</span><span>${esc(r.name)}</span>
          </div>
          <h1>${esc(r.name)}</h1>
          <p class="page-sub">${esc(r.tagline)}</p>

          <div class="meta-strip">
            <div><span>总时长</span><b>${hours(r.duration)}</b></div>
            <div><span>人均花费</span><b>${money(r.budget)}</b></div>
            <div><span>节点数</span><b>${r.steps.length} 站</b></div>
            <div><span>适合</span><b style="font-size:12.5px">${r.type === 'half' ? '半天' : '一整天'}</b></div>
          </div>
        </div>

        <div class="detail-grid">
          <div>
            <div class="prose-block">
              <h3>这次要做什么</h3>
              <p>${esc(r.forWho)}。${esc(r.tagline)}</p>
            </div>

            <div class="prose-block">
              <h3>时间轴</h3>
              <div class="timeline">
                ${r.steps
                  .map(
                    (st) => `<div class="tl-item">
                      <p class="tl-time">${esc(st.time)}</p>
                      <h4 class="tl-title">${
                        st.spot
                          ? `<a href="#/spot/${st.spot}">${esc(st.title)}</a>`
                          : esc(st.title)
                      }</h4>
                      <p class="tl-note">${esc(st.note)}</p>
                    </div>`
                  )
                  .join('')}
              </div>
            </div>

            <div class="prose-block">
              <h3>交通</h3>
              <p>${esc(r.traffic)}</p>
            </div>

            <div class="prose-block">
              <h3>出发前提醒</h3>
              <ul class="tip-list">${r.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
            </div>
          </div>

          <aside class="detail-aside">
            <div class="aside-card">
              <h4>把这条路线收下</h4>
              <button class="btn btn-block" data-add="sat" data-type="route" data-id="${r.id}">加入 · 周六</button>
              <button class="btn btn-ghost btn-block" data-add="sun" data-type="route" data-id="${r.id}">加入 · 周日</button>
              <p class="aside-note">整条路线按「一项」计入清单，总时长与花费会自动累加。</p>
            </div>

            ${
              stepSpots.length
                ? `<div class="aside-card">
                     <h4>会经过的地方</h4>
                     ${stepSpots
                       .map(
                         (s) =>
                           `<a class="sec-more" style="display:block;padding:6px 0" href="#/spot/${s.id}">${esc(s.name)} →</a>`
                       )
                       .join('')}
                   </div>`
                : ''
            }
          </aside>
        </div>
      </div>
    </div>`;
  }

  /* ============================================================
   * 视图：我的周末
   * ============================================================ */
  function calcDay(items) {
    let dur = 0;
    let cost = 0;
    items.forEach((it) => {
      const d = itemData(it.type, it.id);
      if (!d) return;
      dur += d.duration || 0;
      cost += d.budget || 0;
    });
    return { dur: Math.round(dur * 10) / 10, cost };
  }

  function dayColumn(key, title, sub) {
    const items = plan[key];
    const t = calcDay(items);
    return `<div class="day-col">
      <div class="day-head">
        <h3>${title}</h3>
        <span>${items.length ? `${t.dur} 小时 · ${money(t.cost)}` : '还没安排'}</span>
      </div>
      ${
        items.length
          ? items
              .map(
                (it, i) => `<div class="plan-item">
                  <span class="plan-ord">${i + 1}</span>
                  <div class="plan-info">
                    <a class="plan-name" href="#/${it.type === 'route' ? 'route' : 'spot'}/${it.id}">${esc(itemName(it.type, it.id))}</a>
                    <p class="plan-meta">${it.type === 'route' ? '路线' : '去处'} · ${itemData(it.type, it.id).duration} 小时 · ${money(itemData(it.type, it.id).budget)}</p>
                  </div>
                  <div class="plan-ops">
                    <button class="icon-btn" data-move="up" data-day="${key}" data-index="${i}" aria-label="上移">↑</button>
                    <button class="icon-btn" data-move="down" data-day="${key}" data-index="${i}" aria-label="下移">↓</button>
                    <button class="icon-btn danger" data-remove="1" data-day="${key}" data-index="${i}" aria-label="移除">×</button>
                  </div>
                </div>`
              )
              .join('')
          : `<p class="plan-empty">这一天还空着。<a class="sec-more" href="#/spots">去挑个去处 →</a></p>`
      }
      ${
        t.dur > 9
          ? `<p class="plan-warn">这一天排了 ${t.dur} 小时，超过一天的体力上限了。建议挪走一项，或者干脆拆成两天。</p>`
          : ''
      }
    </div>`;
  }

  function planText() {
    const line = (key, label) => {
      const items = plan[key];
      const t = calcDay(items);
      const body = items.length
        ? items
            .map((it, i) => {
              const d = itemData(it.type, it.id);
              return `${i + 1}. ${d.name}（${d.duration}h，${money(d.budget)}）`;
            })
            .join('\n')
        : '（空）';
      return `## ${label}｜合计 ${t.dur} 小时 · 人均 ${money(t.cost)}\n${body}`;
    };
    return `# 我的杭城周末\n\n${line('sat', '周六')}\n\n${line('sun', '周日')}\n\n—— 由「杭城周末」生成`;
  }

  function viewPlan() {
    const sat = calcDay(plan.sat);
    const sun = calcDay(plan.sun);
    const totalDur = Math.round((sat.dur + sun.dur) * 10) / 10;
    const totalCost = sat.cost + sun.cost;

    return `<div class="view">
      <div class="wrap">
        <div class="page-head plan-head">
          <div class="breadcrumb"><a href="#/">首页</a><span>/</span><span>我的周末</span></div>
          <h1>我的周末</h1>
          <p class="page-sub">把想去的排进周六或周日，时长和花费会自动算。<strong>数据只存在你这台设备的浏览器里。</strong></p>
        </div>

        <div class="plan-summary">
          <div class="sum-pill"><span>总时长</span><b>${totalDur} 小时</b></div>
          <div class="sum-pill"><span>人均花费</span><b>${money(totalCost)}</b></div>
          <div class="sum-pill"><span>已收进来</span><b>${planCount()} 项</b></div>
        </div>

        <div class="plan-cols">
          ${dayColumn('sat', '周六', '')}
          ${dayColumn('sun', '周日', '')}
        </div>

        ${
          planCount()
            ? `<div class="plan-actions">
                 <button class="btn" data-plan-action="copy">复制成文本</button>
                 <button class="btn btn-ghost" data-plan-action="download">下载 .md</button>
                 <button class="btn btn-ghost" data-plan-action="clear">清空全部</button>
               </div>`
            : ''
        }

        <section class="section">
          ${sectionHead('Suggestion', '还没想好？试试这几条', '#/routes', '全部路线')}
          <div class="grid">${['r-beishan', 'r-rainy', 'r-tangqi'].map((id) => routeCard(ROUTE_MAP.get(id))).join('')}</div>
        </section>
      </div>
    </div>`;
  }

  /* ============================================================
   * 视图：地图
   * ============================================================ */
  let activeSpotId = null;

  function mapSVG() {
    return `<svg viewBox="0 0 1000 700" role="img" aria-label="杭州主要去处分布示意图">
      <rect width="1000" height="700" fill="#fffdf9"/>
      <g fill="none" stroke="#22252a" stroke-width="1" opacity=".08">
        ${Array.from({ length: 11 }, (_, i) => `<line x1="0" y1="${i * 70}" x2="1000" y2="${i * 70}"/>`).join('')}
        ${Array.from({ length: 15 }, (_, i) => `<line x1="${i * 70}" y1="0" x2="${i * 70}" y2="700"/>`).join('')}
      </g>

      <!-- 钱塘江 -->
      <path d="M120 620c120-40 220-22 320-70 120-58 200-96 440-60" fill="none" stroke="#bcd3d8" stroke-width="22" stroke-linecap="round" opacity=".55"/>
      <text x="560" y="596" fill="#7d9aa0" font-size="15" letter-spacing="4" transform="rotate(-14 560 596)">钱 塘 江</text>

      <!-- 京杭大运河 -->
      <path d="M352 60c-10 60-24 96-24 130 0 40 6 60 6 96" fill="none" stroke="#cbdad6" stroke-width="10" stroke-linecap="round" opacity=".7"/>
      <text x="366" y="86" fill="#8ba5a0" font-size="12" letter-spacing="2">京杭大运河</text>

      <!-- 西湖 -->
      <path d="M262 250c30-26 74-34 96-14 20 18 12 46-2 64-16 20-40 34-66 30-26-4-42-24-40-44 2-16 6-26 12-36z" fill="#d7e6e2" stroke="#9fbdb6" stroke-width="2"/>
      <text x="282" y="316" fill="#5d7f79" font-size="19" letter-spacing="3">西 湖</text>

      <!-- 西溪 -->
      <ellipse cx="232" cy="190" rx="46" ry="26" fill="#ddeae6" stroke="#a6c1bb" stroke-width="1.6" opacity=".85"/>
      <text x="206" y="196" fill="#6f8f89" font-size="11">西溪</text>

      <!-- 湘湖 -->
      <ellipse cx="420" cy="470" rx="40" ry="20" fill="#ddeae6" stroke="#a6c1bb" stroke-width="1.6" opacity=".85"/>
      <text x="402" y="475" fill="#6f8f89" font-size="11">湘湖</text>

      <!-- 城区标注 -->
      <g fill="#8b8578" font-size="15" letter-spacing="3" opacity=".8">
        <text x="118" y="60">余 杭</text>
        <text x="216" y="44">临 平</text>
        <text x="330" y="220">拱 墅</text>
        <text x="420" y="420">萧 山</text>
        <text x="480" y="200">上 城</text>
      </g>

      <!-- 标点 -->
      ${SPOTS.map((s, i) => {
        const active = s.id === activeSpotId;
        return `<g class="map-marker ${active ? 'is-active' : ''}" data-marker="${s.id}" tabindex="0" role="button" aria-label="${esc(s.name)}">
          <circle class="core" cx="${s.x}" cy="${s.y}" r="${active ? 17 : 13}" fill="${active ? '#C0503C' : '#2E6F6A'}" stroke="#fffdf9" stroke-width="3"/>
          <text x="${s.x}" y="${s.y + 4.5}" text-anchor="middle" font-size="12.5" font-weight="600" fill="#fff" pointer-events="none">${i + 1}</text>
        </g>`;
      }).join('')}

      <g transform="translate(24,656)" fill="#8b8578" font-size="12">
        <circle cx="7" cy="-4" r="7" fill="#2E6F6A"/><text x="24" y="0">去处（点一下看详情）</text>
      </g>
    </svg>`;
  }

  function viewMap() {
    const active = activeSpotId ? SPOT_MAP.get(activeSpotId) : null;
    return `<div class="view">
      <div class="wrap">
        <div class="page-head">
          <div class="breadcrumb"><a href="#/">首页</a><span>/</span><span>地图</span></div>
          <h1>分布图</h1>
          <p class="page-sub">判断「顺不顺路」用的示意图，不是精确导航。比例与位置都做了简化。</p>
        </div>

        <div class="map-layout">
          <div>
            <div class="map-canvas">${mapSVG()}</div>
            <span class="map-hint">手机上可以左右滑动查看整张图。</span>
          </div>
          <aside class="map-side">
            ${
              active
                ? `<h3>第 ${SPOTS.indexOf(active) + 1} 号 · ${esc(active.name)}</h3>
                   <p class="plan-meta" style="margin:4px 0 8px">${esc(active.area)} · ${active.duration} 小时 · ${money(active.budget)} · ${esc(active.crowd)}人流</p>
                   <p style="font-size:13px;color:#55524b;line-height:1.8">${esc(active.tagline)}</p>
                   <a class="btn btn-sm btn-block" style="margin-top:12px" href="#/spot/${active.id}">查看详情 →</a>`
                : `<h3>点一个圆点</h3><p class="plan-meta">左边地图上的编号，对应下面的清单。</p>`
            }
            <ul class="map-list" style="margin-top:14px">
              ${SPOTS.map(
                (s, i) => `<li class="${s.id === activeSpotId ? 'is-active' : ''}" data-marker="${s.id}" tabindex="0">
                  <span class="pid">${i + 1}</span>
                  <span>${esc(s.name)}</span>
                  <span class="pmeta">${s.duration}h</span>
                </li>`
              ).join('')}
            </ul>
          </aside>
        </div>
      </div>
    </div>`;
  }

  /* ---------------- 404 ---------------- */
  function viewNotFound(msg) {
    return `<div class="view"><div class="wrap">
      <div class="empty" style="margin-top:60px">
        <p>${esc(msg)}</p>
        <a class="btn" href="#/">回到首页</a>
      </div>
    </div></div>`;
  }

  /* ============================================================
   * 路由
   * ============================================================ */
  const NAV_OF = {
    '': 'home',
    '/': 'home',
    '/spots': 'spots',
    '/routes': 'routes',
    '/map': 'map',
    '/plan': 'plan'
  };

  function setNav(name) {
    document.querySelectorAll('[data-nav]').forEach((a) => {
      if (a.dataset.nav === name) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  function render(opts) {
    const keepScroll = !!(opts && opts.keepScroll);
    const hash = location.hash.replace(/^#/, '') || '/';
    const parts = hash.split('/').filter(Boolean); // ['spot','id']
    let html = '';
    let navKey = NAV_OF[hash] || (parts[0] === 'spot' ? 'spots' : parts[0] === 'route' ? 'routes' : 'home');

    if (!parts.length) html = viewHome();
    else if (parts[0] === 'spots') html = viewSpots();
    else if (parts[0] === 'spot') html = viewSpot(parts[1]);
    else if (parts[0] === 'routes') html = viewRoutes();
    else if (parts[0] === 'route') html = viewRoute(parts[1]);
    else if (parts[0] === 'plan') html = viewPlan();
    else if (parts[0] === 'map') html = viewMap();
    else html = viewNotFound('这个页面不存在');

    app.innerHTML = html;
    setNav(navKey);
    syncBadge();
    closeNav();
    bindSearch('heroSearchForm', 'heroSearch');
    bindSearch('listSearchForm', 'listSearch');
    if (!keepScroll) {
      window.scrollTo(0, 0);
    }
  }

  function navigate(hash) {
    if (location.hash === hash) render();
    else location.hash = hash;
  }

  /* ============================================================
   * 交互绑定
   * ============================================================ */
  function closeNav() {
    const nav = $('#siteNav');
    const btn = $('#navToggle');
    if (nav) nav.classList.remove('open');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  $('#navToggle').addEventListener('click', () => {
    const nav = $('#siteNav');
    const btn = $('#navToggle');
    const open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });

  $('#siteNav').addEventListener('click', (e) => {
    if (e.target.closest('a')) closeNav();
  });

  document.addEventListener('click', (e) => {
    /* 加入清单 */
    const addBtn = e.target.closest('[data-add]');
    if (addBtn) {
      addToPlan(addBtn.dataset.add, addBtn.dataset.type, addBtn.dataset.id);
      return;
    }

    /* 清单操作 */
    const mv = e.target.closest('[data-move]');
    if (mv) {
      moveInPlan(mv.dataset.day, Number(mv.dataset.index), mv.dataset.move === 'up' ? -1 : 1);
      return;
    }
    const rm = e.target.closest('[data-remove]');
    if (rm) {
      removeFromPlan(rm.dataset.day, Number(rm.dataset.index));
      return;
    }
    const pa = e.target.closest('[data-plan-action]');
    if (pa) {
      handlePlanAction(pa.dataset.planAction);
      return;
    }

    /* 筛选 */
    const fl = e.target.closest('[data-filter]');
    if (fl) {
      state[fl.dataset.filter] = fl.dataset.value;
      render({ keepScroll: true });
      return;
    }
    const rs = e.target.closest('[data-reset]');
    if (rs) {
      state.cat = 'all';
      state.dur = 'all';
      state.budget = 'all';
      state.flag = 'all';
      state.q = '';
      render({ keepScroll: true });
      return;
    }

    /* 首页快捷入口 */
    const qk = e.target.closest('[data-quick]');
    if (qk) {
      const k = qk.dataset.quick;
      state.cat = 'all';
      state.dur = 'all';
      state.budget = 'all';
      state.flag = 'all';
      state.q = '';
      if (k === 'half' || k === 'full') {
        state.routeType = k;
        navigate('#/routes');
      } else {
        if (k === 'free') state.budget = 'free';
        if (k === 'rain') state.flag = 'rain';
        navigate('#/spots');
      }
      return;
    }

    /* 地图标点 */
    const mk = e.target.closest('[data-marker]');
    if (mk) {
      activeSpotId = mk.dataset.marker;
      render({ keepScroll: true });
      return;
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const mk = e.target.closest('[data-marker]');
    if (mk) {
      activeSpotId = mk.dataset.marker;
      render({ keepScroll: true });
    }
  });

  /* 搜索：首页与列表页共用一套状态 */
  function bindSearch(formId, inputId) {
    const form = $('#' + formId);
    const input = $('#' + inputId);
    if (!form || !input) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      state.q = input.value.trim();
      navigate('#/spots');
    });
    input.addEventListener('input', (e) => {
      /* 中文输入法在拼字过程中不触发筛选，否则会打断输入 */
      if (e.isComposing) return;
      if (location.hash.startsWith('#/spots')) {
        state.q = input.value.trim();
        const caret = input.selectionStart;
        render({ keepScroll: true });
        const again = $('#' + inputId);
        if (again) {
          again.focus();
          again.setSelectionRange(caret, caret);
        }
      }
    });
    input.addEventListener('compositionend', () => {
      if (!location.hash.startsWith('#/spots')) return;
      state.q = input.value.trim();
      render({ keepScroll: true });
      const again = $('#' + inputId);
      if (again) {
        again.focus();
        const len = again.value.length;
        again.setSelectionRange(len, len);
      }
    });
  }

  function handlePlanAction(action) {
    if (action === 'clear') {
      if (!planCount()) return;
      plan = emptyPlan();
      savePlan();
      toast('清单已清空');
      render();
      return;
    }
    const text = planText();
    if (action === 'copy') {
      const done = () => toast('已复制，可以直接粘到备忘录');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
      } else {
        fallbackCopy(text, done);
      }
      return;
    }
    if (action === 'download') {
      const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = '我的杭城周末.md';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast('已下载清单文件');
    }
  }

  function fallbackCopy(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      done();
    } catch (err) {
      toast('复制失败，可以下载 .md 文件');
    }
    document.body.removeChild(ta);
  }

  /* 每次渲染后重新绑定搜索框（在 render 内部完成，见上方） */

  window.addEventListener('hashchange', render);
  window.addEventListener('storage', (e) => {
    if (e.key === STORE_KEY) {
      plan = loadPlan();
      render({ keepScroll: true });
    }
  });

  /* 启动 */
  syncBadge();
  render();
})();
