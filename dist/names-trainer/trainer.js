(() => {
  "use strict";

  const data = window.ASMA_NAME_DATA;
  const root = document.getElementById("app");
  if (!data || !root || !Array.isArray(data.names) || data.names.length !== 99) {
    if (root) root.textContent = "Не удалось открыть список имён.";
    return;
  }

  const names = data.names;
  const allNames = [data.intro, ...names];
  const hideOrder = [2, 7, 12, 17, 22, 27, 0, 5, 10, 15, 20, 25, 30, 3, 8, 13, 18, 23, 28, 1, 6, 11, 16, 21, 26, 31, 4, 9, 14, 19, 24, 29, 32];
  const hiddenCounts = [6, 11, 22];
  const copy = {
    ru: {
      brand: "АЛЬ-ВАКТ · УЧЕБНЫЕ МАТЕРИАЛЫ",
      title: "Прекрасные имена Аллаха",
      stages: ["Знакомство", "Заучивание", "Повторение"],
      introEyebrow: "АКЫДА · ИНТЕРАКТИВНЫЙ ТРЕНАЖЁР",
      introLead: "Три этапа: познакомьтесь с именами, заучите их и повторите по памяти.",
      listTitle: "Все имена",
      listHint: "Нажмите на имя. Его значение откроется отдельной кнопкой.",
      introName: "Вводное имя",
      nameNumber: "Имя №",
      meaning: "Значение",
      back: "Вернуться к именам",
      learnLead: "Выберите способ заучивания и проходите имена по порядку.",
      five: "По пять имён",
      beads: "Чётки · по 33 имени",
      fiveHint: "Пять имён расположены по кругу. Нажмите на имя, чтобы увидеть его крупно.",
      beadsHint: "Нажмите на бусину: имя откроется прямо под ней. Нажмите ещё раз, чтобы свернуть.",
      previousGroup: "Предыдущая группа",
      nextGroup: "Следующая группа",
      group: "Группа",
      block: "Блок",
      nextName: "Следующее имя",
      closeName: "Свернуть",
      reviewLead: "Сначала вспомните скрытые имена самостоятельно, затем откройте их касанием.",
      reviewHint: "33 имени расположены по три в строке. В каждом следующем варианте пропусков больше.",
      variant: "Вариант",
      open: "Открыть",
      hidden: "Скрытое имя",
      source: "Имена и объяснения подготовлены по материалам курса акыйды и учебнику «Акыда. Лёгкий путь к пониманию и изучению», страницы 71–89."
    },
    tt: {
      brand: "АЛЬ-ВАКТ · УКУ МАТЕРИАЛЛАРЫ",
      title: "Аллаһының күркәм исемнәре",
      stages: ["Танышу", "Ятлау", "Кабатлау"],
      introEyebrow: "ГАКЫЙДӘ · ИНТЕРАКТИВ ТРЕНАЖЁР",
      introLead: "Өч этап: исемнәр белән танышыгыз, аларны ятлагыз һәм хәтердән кабатлагыз.",
      listTitle: "Барлык исемнәр",
      listHint: "Исемгә басыгыз. Аның мәгънәсе аерым төймә белән ачыла.",
      introName: "Башлангыч исем",
      nameNumber: "Исем №",
      meaning: "Мәгънәсе",
      back: "Исемнәргә кайтырга",
      learnLead: "Ятлау ысулын сайлап, исемнәрне тәртип буенча өйрәнегез.",
      five: "Бишәр исем",
      beads: "Тәсбих · 33 әр исем",
      fiveHint: "Биш исем түгәрәк буенча урнашкан. Исемгә баскач, ул эре итеп күренә.",
      beadsHint: "Төймәгә басыгыз: исем аның астында ачыла. Ябу өчен шул төймәгә кабат басыгыз.",
      previousGroup: "Алдагы төркем",
      nextGroup: "Киләсе төркем",
      group: "Төркем",
      block: "Бүлек",
      nextName: "Киләсе исем",
      closeName: "Ябарга",
      reviewLead: "Башта яшерелгән исемнәрне үзегез искә төшерегез, аннары басып карагыз.",
      reviewHint: "33 исем бер рәттә өчәр итеп урнашкан. Һәр киләсе вариантта күбрәк исем яшерелгән.",
      variant: "Вариант",
      open: "Ачарга",
      hidden: "Яшерелгән исем",
      source: "Исемнәр һәм аңлатмалар гакыйдә курсы материалларына һәм «Гакыйдә. Җиңел юл белән аңлау һәм өйрәнү» дәреслегенең 71–89 нчы битләренә нигезләнә."
    }
  };

  const savedLanguage = (() => {
    try { return localStorage.getItem("asma-language-v1"); } catch { return null; }
  })();
  const urlLanguage = new URLSearchParams(location.search).get("lang");
  const state = {
    lang: urlLanguage === "tt" || urlLanguage === "ru" ? urlLanguage : savedLanguage === "tt" ? "tt" : "ru",
    stage: "intro",
    detail: null,
    meaningVisible: false,
    listScrollY: 0,
    method: "five",
    fiveGroup: 0,
    beadGroup: 0,
    learnSelected: 1,
    beadOpen: false,
    learnMeaningVisible: false,
    reviewGroup: 0,
    reviewLevel: 0,
    reviewRevealed: new Set()
  };

  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  const t = () => copy[state.lang];
  const nameOf = item => escapeHtml(item[state.lang]);
  const meaningOf = item => escapeHtml(item["meaning_" + state.lang]);
  const byNumber = number => allNames.find(item => item.number === number);
  const rangeLabel = (first, last) => first + "–" + last;

  function header() {
    const text = t();
    const stageKeys = ["intro", "learn", "review"];
    return '<div class="topbar"><div class="brand"><div class="mark" aria-hidden="true"><span></span></div>' + text.brand + '</div>' +
      '<div class="language-switch" role="group" aria-label="Язык / Тел">' +
      '<button data-action="language" data-value="ru" aria-pressed="' + (state.lang === "ru") + '">Русский</button>' +
      '<button data-action="language" data-value="tt" aria-pressed="' + (state.lang === "tt") + '">Татарча</button></div></div>' +
      '<nav class="stage-nav" aria-label="Этапы / Этаплар">' + stageKeys.map((key, index) =>
        '<button data-action="stage" data-value="' + key + '" aria-current="' + (state.stage === key ? "step" : "false") + '">' +
        '<span class="stage-number">' + (index + 1) + '</span><span>' + text.stages[index] + '</span></button>'
      ).join("") + '</nav>';
  }

  function listScreen() {
    const text = t();
    return '<header class="hero"><p class="eyebrow">' + text.introEyebrow + '</p><h1>' + text.title +
      '</h1><p>' + text.introLead + '</p><div class="hero-rings" aria-hidden="true"></div></header>' +
      '<main class="sheet"><h2>' + text.listTitle + '</h2><p class="sheet-hint">' + text.listHint + '</p>' +
      '<div class="names-list">' + allNames.map((item, index) =>
        '<button class="name-row tone-' + (index % 5) + '" data-action="open-name" data-id="' + item.number + '" id="name-' + item.number + '">' +
        '<span class="row-number ' + (item.number === 0 ? "row-intro" : "") + '">' + (item.number === 0 ? "✦" : item.number) + '</span>' +
        '<span class="row-name">' + nameOf(item) + '</span><span class="row-ar" lang="ar" dir="rtl">' + escapeHtml(item.ar) + '</span>' +
        '<span class="row-arrow" aria-hidden="true">›</span></button>'
      ).join("") + '</div><p class="source-note">' + text.source + '</p></main>';
  }

  function detailScreen() {
    const text = t();
    const item = byNumber(state.detail);
    if (!item) return listScreen();
    return '<main class="detail-shell"><button class="back-button" data-action="back">← ' + text.back + '</button>' +
      '<article class="detail-card"><span class="detail-number">' + (item.number === 0 ? text.introName : text.nameNumber + item.number) + '</span>' +
      '<div class="detail-rings" aria-hidden="true"></div><div class="detail-arabic" lang="ar" dir="rtl">' + escapeHtml(item.ar) + '</div>' +
      '<h1 class="detail-name">' + nameOf(item) + '</h1><button class="meaning-button" data-action="meaning" aria-expanded="' +
      state.meaningVisible + '">' + text.meaning + '</button>' +
      (state.meaningVisible ? '<section class="meaning-panel" aria-live="polite"><h2>' + text.meaning + '</h2><p>' + meaningOf(item) + '</p></section>' : '') +
      '</article><button class="back-button bottom-back" data-action="back">← ' + text.back + '</button></main>';
  }

  function sectionHead(index, title, lead) {
    return '<header class="section-head"><p class="eyebrow">' + index + ' / 3</p><h1>' + title + '</h1><p>' + lead + '</p></header>';
  }

  function groupControls(group, groupCount, groupSize, label) {
    const first = group * groupSize + 1;
    const last = Math.min(99, first + groupSize - 1);
    return '<div class="group-control"><button data-action="previous-group" ' + (group === 0 ? 'disabled' : '') + ' aria-label="' + t().previousGroup + '">←</button>' +
      '<strong>' + label + ' ' + (group + 1) + ' / ' + groupCount + '<small>' + rangeLabel(first, last) + '</small></strong>' +
      '<button data-action="next-group" ' + (group === groupCount - 1 ? 'disabled' : '') + ' aria-label="' + t().nextGroup + '">→</button></div>';
  }

  function learnPanel(item, groupEnd) {
    const text = t();
    return '<article class="learn-panel" id="learn-name"><span class="detail-number">' + text.nameNumber + item.number + '</span>' +
      '<div class="learn-arabic" lang="ar" dir="rtl">' + escapeHtml(item.ar) + '</div><h2>' + nameOf(item) + '</h2>' +
      '<button class="meaning-button" data-action="learn-meaning" aria-expanded="' + state.learnMeaningVisible + '">' + text.meaning + '</button>' +
      (state.learnMeaningVisible ? '<section class="meaning-panel" aria-live="polite"><h3>' + text.meaning + '</h3><p>' + meaningOf(item) + '</p></section>' : '') +
      '<button class="next-name" data-action="next-name" ' + (item.number === groupEnd ? 'disabled' : '') + '>' + text.nextName + ' →</button></article>';
  }

  function beadDetail(item) {
    const text = t();
    return '<article class="bead-detail" id="bead-detail" aria-live="polite">' +
      '<div class="bead-detail-head"><span class="detail-number">' + text.nameNumber + item.number + '</span>' +
      '<button class="bead-close" data-action="bead-close" aria-label="' + text.closeName + '">×</button></div>' +
      '<div class="bead-detail-arabic" lang="ar" dir="rtl">' + escapeHtml(item.ar) + '</div>' +
      '<h2>' + nameOf(item) + '</h2>' +
      '<button class="meaning-button" data-action="learn-meaning" aria-expanded="' + state.learnMeaningVisible + '">' + text.meaning + '</button>' +
      (state.learnMeaningVisible ? '<section class="meaning-panel" aria-live="polite"><h3>' + text.meaning + '</h3><p>' + meaningOf(item) + '</p></section>' : '') +
      '</article>';
  }

  function learnScreen() {
    const text = t();
    const five = state.method === "five";
    const group = five ? state.fiveGroup : state.beadGroup;
    const groupSize = five ? 5 : 33;
    const first = group * groupSize + 1;
    const last = Math.min(99, first + groupSize - 1);
    const items = names.slice(first - 1, last);
    const selected = items.find(item => item.number === state.learnSelected) || items[0];
    let markup = sectionHead(2, text.stages[1], text.learnLead) +
      '<main class="training-sheet"><div class="method-switch" role="group" aria-label="' + text.stages[1] + '">' +
      '<button data-action="method" data-value="five" aria-pressed="' + five + '">' + text.five + '</button>' +
      '<button data-action="method" data-value="beads" aria-pressed="' + !five + '">' + text.beads + '</button></div>' +
      '<p class="training-hint">' + (five ? text.fiveHint : text.beadsHint) + '</p>' +
      groupControls(group, five ? 20 : 3, groupSize, five ? text.group : text.block);
    if (five) {
      markup += learnPanel(selected, last) +
        '<div class="five-wheel" aria-label="' + text.five + '">' + items.map((item, index) =>
        '<button class="petal petal-' + index + '" data-action="learn-select" data-id="' + item.number + '" aria-pressed="' +
        (item.number === selected.number) + '"><span>' + item.number + '</span>' + nameOf(item) + '</button>'
      ).join("") + '<div class="wheel-center" aria-hidden="true">✦</div></div>';
    } else {
      markup += '<div class="bead-board" aria-label="' + text.beads + '">' + items.map((item, index) => {
        const open = state.beadOpen && item.number === selected.number;
        const selectedRowEnd = state.beadOpen && index % 3 === 2 &&
          Math.floor(index / 3) === Math.floor((selected.number - first) / 3);
        return '<button class="bead" data-action="learn-select" data-id="' + item.number + '" aria-label="' + text.nameNumber +
          item.number + ': ' + nameOf(item) + '" aria-pressed="' + open + '" aria-expanded="' + open + '">' + item.number + '</button>' +
          (selectedRowEnd ? beadDetail(selected) : '');
      }).join("") + '</div>';
    }
    return markup + '</main>';
  }

  function reviewScreen() {
    const text = t();
    const first = state.reviewGroup * 33 + 1;
    const items = names.slice(first - 1, first + 32);
    const hidden = new Set(hideOrder.slice(0, hiddenCounts[state.reviewLevel]));
    return sectionHead(3, text.stages[2], text.reviewLead) +
      '<main class="training-sheet review-sheet"><p class="training-hint">' + text.reviewHint + '</p>' +
      '<div class="review-groups">' + [0, 1, 2].map(group =>
        '<button data-action="review-group" data-value="' + group + '" aria-pressed="' + (group === state.reviewGroup) + '">' +
        rangeLabel(group * 33 + 1, group * 33 + 33) + '</button>'
      ).join("") + '</div><div class="review-levels">' + [0, 1, 2].map(level =>
        '<button data-action="review-level" data-value="' + level + '" aria-pressed="' + (level === state.reviewLevel) + '">' +
        text.variant + ' ' + (level + 1) + '</button>'
      ).join("") + '</div>' +
      '<div class="review-grid">' + items.map((item, index) => {
        const concealed = hidden.has(index) && !state.reviewRevealed.has(item.number);
        return '<button class="review-card ' + (concealed ? 'is-hidden' : 'is-shown') + '" data-action="review-reveal" data-id="' +
          item.number + '" ' + (concealed ? '' : 'disabled ') + 'aria-label="' +
          (concealed ? text.hidden + ' ' + item.number + '. ' + text.open : text.nameNumber + item.number + ': ' + nameOf(item)) + '">' +
          '<span class="review-number">' + item.number + '</span>' +
          (concealed ? '<span class="review-question">?</span><span class="review-open">' + text.open + '</span>' :
            '<span class="review-arabic" lang="ar" dir="rtl">' + escapeHtml(item.ar) + '</span><span class="review-name">' + nameOf(item) + '</span>') +
          '</button>';
      }).join("") + '</div></main>';
  }

  function render() {
    document.documentElement.lang = state.lang;
    document.title = t().title + " · " + t().stages[["intro", "learn", "review"].indexOf(state.stage)];
    let content;
    if (state.stage === "intro") content = state.detail === null ? listScreen() : detailScreen();
    else if (state.stage === "learn") content = learnScreen();
    else content = reviewScreen();
    root.innerHTML = '<div class="page">' + header() + content + '</div>';
  }

  function showLearnSelection(number) {
    state.learnSelected = number;
    state.learnMeaningVisible = false;
    render();
    document.getElementById("learn-name").scrollIntoView({ block: "start" });
  }

  function toggleBead(number, button) {
    const before = button.getBoundingClientRect().top;
    state.beadOpen = !(state.beadOpen && state.learnSelected === number);
    state.learnSelected = number;
    state.learnMeaningVisible = false;
    render();
    const bead = root.querySelector('.bead[data-id="' + number + '"]');
    window.scrollBy(0, bead.getBoundingClientRect().top - before);
    if (state.beadOpen) document.getElementById("bead-detail").scrollIntoView({ block: "nearest" });
  }

  root.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    const value = button.dataset.value;
    if (action === "language") {
      const oldScroll = window.scrollY;
      state.lang = value;
      try { localStorage.setItem("asma-language-v1", value); } catch {}
      render();
      window.scrollTo(0, oldScroll);
    } else if (action === "stage") {
      state.stage = value;
      state.detail = null;
      render();
      window.scrollTo(0, 0);
    } else if (action === "open-name") {
      state.listScrollY = window.scrollY;
      state.detail = Number(button.dataset.id);
      state.meaningVisible = false;
      render();
      window.scrollTo(0, 0);
    } else if (action === "meaning" || action === "learn-meaning") {
      const oldScroll = window.scrollY;
      if (action === "meaning") state.meaningVisible = !state.meaningVisible;
      else state.learnMeaningVisible = !state.learnMeaningVisible;
      render();
      window.scrollTo(0, oldScroll);
      if (action === "learn-meaning" && state.method === "beads" && state.learnMeaningVisible) {
        root.querySelector(".bead-detail .meaning-panel").scrollIntoView({ block: "nearest" });
      }
    } else if (action === "back") {
      state.detail = null;
      state.meaningVisible = false;
      render();
      requestAnimationFrame(() => window.scrollTo(0, state.listScrollY));
    } else if (action === "method") {
      state.method = value;
      state.learnSelected = (value === "five" ? state.fiveGroup * 5 : state.beadGroup * 33) + 1;
      state.beadOpen = false;
      state.learnMeaningVisible = false;
      render();
    } else if (action === "previous-group" || action === "next-group") {
      const key = state.method === "five" ? "fiveGroup" : "beadGroup";
      state[key] += action === "next-group" ? 1 : -1;
      state.learnSelected = state[key] * (state.method === "five" ? 5 : 33) + 1;
      state.beadOpen = false;
      state.learnMeaningVisible = false;
      render();
      document.querySelector(".group-control").scrollIntoView({ block: "start" });
    } else if (action === "learn-select") {
      if (state.method === "beads") toggleBead(Number(button.dataset.id), button);
      else showLearnSelection(Number(button.dataset.id));
    } else if (action === "next-name") {
      showLearnSelection(state.learnSelected + 1);
    } else if (action === "bead-close") {
      const bead = root.querySelector('.bead[data-id="' + state.learnSelected + '"]');
      toggleBead(state.learnSelected, bead);
    } else if (action === "review-group" || action === "review-level") {
      if (action === "review-group") state.reviewGroup = Number(value);
      else state.reviewLevel = Number(value);
      state.reviewRevealed = new Set();
      const oldScroll = window.scrollY;
      render();
      window.scrollTo(0, oldScroll);
    } else if (action === "review-reveal") {
      state.reviewRevealed.add(Number(button.dataset.id));
      const oldScroll = window.scrollY;
      render();
      window.scrollTo(0, oldScroll);
    }
  });

  render();
})();
