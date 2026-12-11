(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const courses = window.AQIDA_QUIZ_DATA.courses;
  const courseInfo = window.AQIDA_COURSE.courses;
  const params = new URLSearchParams(location.search);
  const state = {
    course: params.get("course") === "3" ? 3 : 2,
    lesson: Math.max(1, Math.min(25, Number(params.get("lesson")) || 1)),
    lang: params.get("lang") === "ru" ? "ru" : "tt"
  };
  const safe = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[character]);
  const label = () => state.lang === "ru" ? {
    brand:"Акыда · электронное пособие", overline:"Для преподавателей", title:"Электронное пособие к учебнику «Акыда»",
    subtitle:"По книге «Акыда. Просто о сложном»", count:"2 курса · 50 уроков · татарский и русский языки",
    eyebrow:"Переход между уроками", contents:"Содержание", course:(number)=>`Курс ${number}`, lesson:(number)=>`Урок ${number}`,
    chapter:(number,lesson)=>`Курс ${number} · урок ${lesson}`, position:(number)=>`${number} / 50`, source:(pages)=>`По учебнику «Акыда. Просто о сложном», стр. ${pages}`,
    previous:"← Предыдущий урок", next:"Следующий урок →", footer:"Пособие для изучения тем. Тесты проходят в Едином реестре тестов."
  } : {
    brand:"Гакыйдә · электрон кулланма", overline:"Укытучылар өчен", title:"Гакыйдә дәреслегенә электрон кулланма",
    subtitle:"«Гакыйдә. Җиңел юл белән аңлау һәм өйрәнү» китабы буенча", count:"2 курс · 50 дәрес · татарча һәм русча",
    eyebrow:"Дәресләр буенча йөрү", contents:"Эчтәлек", course:(number)=>`${number} нче курс`, lesson:(number)=>`${number} нче дәрес`,
    chapter:(number,lesson)=>`${number} нче курс · ${lesson} нче дәрес`, position:(number)=>`${number} / 50`, source:(pages)=>`«Гакыйдә. Җиңел юл белән аңлау һәм өйрәнү» дәреслеге, ${pages} нче бит`,
    previous:"← Алдагы дәрес", next:"Киләсе дәрес →", footer:"Дәресләр уку өчен. Тестлар Бердәм тестлар реестрында үтәлә."
  };
  const ruModules = {
    "gakyda-nigez":"Основы акыды", "islam-iman":"Ислам и иман", "allahka-iman":"Вера в Аллаха",
    "kurkam-isemnar":"Прекрасные имена", "kabathau-2":"Повторение и зачёт",
    "fareshtalar":"Вера в ангелов", "izge-kitaplar":"Вера в Писания", "paygambarlar":"Вера в пророков",
    "akhirat":"Вера в Последний день", "takdir":"Предопределение и итог"
  };
  function titleFor(course, lesson) {
    const base = courses.find((item) => item.id === course).lessons.find((item) => item.id === lesson);
    if (state.lang !== "ru") return base.title;
    const translated = course === 2 ? window.AQIDA_COURSE_2_RU : window.AQIDA_COURSE_3_RU;
    return translated?.[lesson]?.title || base.title;
  }
  function updateUrl() {
    const url = new URL(location.href);
    url.searchParams.set("course", String(state.course));
    url.searchParams.set("lesson", String(state.lesson));
    url.searchParams.set("lang", state.lang);
    history.replaceState(null, "", url);
  }
  function show(course, lesson, scroll) {
    state.course = course;
    state.lesson = lesson;
    const t = label();
    document.documentElement.lang = state.lang;
    document.title = `${titleFor(course,lesson)} · ${t.brand}`;
    $("guideBrand").textContent = t.brand;
    $("guideOverline").textContent = t.overline;
    $("guideTitle").textContent = t.title;
    $("guideSubtitle").textContent = t.subtitle;
    $("guideCount").textContent = t.count;
    $("guideIndexEyebrow").textContent = t.eyebrow;
    $("contentsTitle").textContent = t.contents;
    $("guideFooter").textContent = t.footer;
    document.querySelectorAll("[data-lang]").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.lang === state.lang)));
    $("courseTabs").innerHTML = [2,3].map((number) => `<button type="button" data-course="${number}" aria-current="${number === course}">${safe(t.course(number))}</button>`).join("");
    const selectedCourse = courses.find((item) => item.id === course);
    const info = courseInfo.find((item) => item.id === course);
    const moduleFor = (number) => info.modules.find((item) => item.lessonIds.includes(number));
    let lastModule = "";
    $("lessonIndex").innerHTML = selectedCourse.lessons.map((item) => {
      const module = moduleFor(item.id);
      const moduleHeading = module.id !== lastModule ? `<p class="guide-module">${safe(state.lang === "ru" ? ruModules[module.id] || module.title : module.title)}</p>` : "";
      lastModule = module.id;
      return `${moduleHeading}<button type="button" data-lesson="${item.id}" aria-current="${item.id === lesson ? "page" : "false"}">${safe(t.lesson(item.id))} · ${safe(titleFor(course,item.id))}</button>`;
    }).join("");
    const current = selectedCourse.lessons.find((item) => item.id === lesson);
    $("chapterKicker").textContent = t.chapter(course,lesson);
    $("chapterTitle").textContent = titleFor(course,lesson);
    $("chapterSource").textContent = t.source(current.bookPages);
    $("chapterPosition").textContent = t.position((course === 2 ? 0 : 25) + lesson);
    $("chapterContent").innerHTML = window.renderAqidaLessonMaterial(course,lesson,state.lang);
    $("previousLesson").textContent = t.previous;
    $("nextLesson").textContent = t.next;
    $("previousLesson").disabled = course === 2 && lesson === 1;
    $("nextLesson").disabled = course === 3 && lesson === 25;
    updateUrl();
    if (scroll) $("chapterTitle").scrollIntoView({block:"start",behavior:"smooth"});
  }
  $("courseTabs").addEventListener("click", (event) => { const button = event.target.closest("[data-course]"); if (button) show(Number(button.dataset.course),1,false); });
  $("lessonIndex").addEventListener("click", (event) => { const button = event.target.closest("[data-lesson]"); if (button) show(state.course,Number(button.dataset.lesson),true); });
  document.querySelectorAll("[data-lang]").forEach((button) => button.addEventListener("click", () => { state.lang = button.dataset.lang; show(state.course,state.lesson,false); }));
  $("previousLesson").addEventListener("click", () => { const number = (state.course === 3 ? 25 : 0) + state.lesson - 1; if (number >= 1) show(number > 25 ? 3 : 2,number > 25 ? number - 25 : number,true); });
  $("nextLesson").addEventListener("click", () => { const number = (state.course === 3 ? 25 : 0) + state.lesson + 1; if (number <= 50) show(number > 25 ? 3 : 2,number > 25 ? number - 25 : number,true); });
  show(state.course,state.lesson,false);
})();
