(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const courses = window.AQIDA_QUIZ_DATA.courses;
  const courseInfo = window.AQIDA_COURSE.courses;
  function stateFromUrl() {
    const params = new URLSearchParams(location.search);
    const hasCourse = params.get("course") === "2" || params.get("course") === "3";
    return {
      view: params.has("lesson") && hasCourse ? "lesson" : hasCourse ? "list" : "courses",
      course: params.get("course") === "3" ? 3 : 2,
      lesson: Math.max(1, Math.min(25, Number(params.get("lesson")) || 1)),
      lang: params.get("lang") === "ru" ? "ru" : "tt"
    };
  }
  const state = stateFromUrl();
  const safe = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[character]);
  const label = () => state.lang === "ru" ? {
    brand:"Акыда · электронное пособие", overline:"Для преподавателей", title:"Электронное пособие к учебнику «Акыда»",
    subtitle:"По книге «Акыда. Просто о сложном»", count:"2 курса · 50 уроков · татарский и русский языки",
    eyebrow:"Электронное пособие", choose:"Выберите курс", course:(number)=>`${number}-й курс`, lesson:(number)=>`Урок ${number}`,
    courseCount:"25 уроков", backCourses:"← К выбору курса", backLessons:"← К списку уроков",
    chapter:(number,lesson)=>`Курс ${number} · урок ${lesson}`, position:(number)=>`${number} / 50`, source:(pages)=>`По учебнику «Акыда. Просто о сложном», стр. ${pages}`,
    previous:"← Предыдущий урок", next:"Следующий урок →", footer:"Пособие для изучения тем. Тесты проходят в Едином реестре тестов."
  } : {
    brand:"Гакыйдә · электрон кулланма", overline:"Укытучылар өчен", title:"Гакыйдә дәреслегенә электрон кулланма",
    subtitle:"«Гакыйдә. Җиңел юл белән аңлау һәм өйрәнү» китабы буенча", count:"2 курс · 50 дәрес · татарча һәм русча",
    eyebrow:"Электрон кулланма", choose:"Курсны сайлагыз", course:(number)=>`${number} нче курс`, lesson:(number)=>`${number} нче дәрес`,
    courseCount:"25 дәрес", backCourses:"← Курс сайлауга", backLessons:"← Дәресләр исемлегенә",
    chapter:(number,lesson)=>`${number} нче курс · ${lesson} нче дәрес`, position:(number)=>`${number} / 50`, source:(pages)=>`«Гакыйдә. Җиңел юл белән аңлау һәм өйрәнү» дәреслеге, ${pages} нче бит`,
    previous:"← Алдагы дәрес", next:"Киләсе дәрес →", footer:"Дәресләр уку өчен. Тестлар Бердәм тестлар реестрында үтәлә."
  };
  function titleFor(course, lesson) {
    const base = courses.find((item) => item.id === course).lessons.find((item) => item.id === lesson);
    if (state.lang !== "ru") return base.title;
    const translated = course === 2 ? window.AQIDA_COURSE_2_RU : window.AQIDA_COURSE_3_RU;
    return translated?.[lesson]?.title || base.title;
  }
  function render() {
    const t = label();
    document.documentElement.lang = state.lang;
    document.body.dataset.view = state.view;
    document.title = state.view === "lesson" ? `${titleFor(state.course,state.lesson)} · ${t.brand}` : `${t.brand}`;
    $("guideBrand").textContent = t.brand;
    $("guideOverline").textContent = t.overline;
    $("guideTitle").textContent = t.title;
    $("guideSubtitle").textContent = t.subtitle;
    $("guideCount").textContent = t.count;
    $("guideIndexEyebrow").textContent = t.eyebrow;
    $("contentsTitle").textContent = state.view === "list" ? t.course(state.course) : t.choose;
    $("guideFooter").textContent = t.footer;
    document.querySelectorAll("[data-lang]").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.lang === state.lang)));
    $("backToCourses").textContent = t.backCourses;
    document.querySelectorAll("[data-back-to-lessons]").forEach((button) => { button.textContent = t.backLessons; });
    $("coursePicker").innerHTML = [2,3].map((number) => `<button type="button" class="guide-course-card" data-course="${number}"><span class="guide-course-card-number">${number}</span><span class="guide-course-card-text"><strong>${safe(t.course(number))}</strong><span>${safe(t.courseCount)}</span></span><span class="guide-chevron" aria-hidden="true">›</span></button>`).join("");
    const selectedCourse = courses.find((item) => item.id === state.course);
    $("lessonIndex").innerHTML = selectedCourse.lessons.map((item) => {
      return `<button type="button" data-lesson="${item.id}" aria-current="${item.id === state.lesson ? "page" : "false"}"><span class="guide-lesson-number">${String(item.id).padStart(2,"0")}</span><span class="guide-lesson-title">${safe(titleFor(state.course,item.id))}</span><span class="guide-chevron" aria-hidden="true">›</span></button>`;
    }).join("");
    const current = selectedCourse.lessons.find((item) => item.id === state.lesson);
    $("chapterKicker").textContent = t.chapter(state.course,state.lesson);
    $("chapterTitle").textContent = titleFor(state.course,state.lesson);
    $("chapterSource").textContent = t.source(current.bookPages);
    $("chapterPosition").textContent = t.position((state.course === 2 ? 0 : 25) + state.lesson);
    $("chapterContent").innerHTML = window.renderAqidaLessonMaterial(state.course,state.lesson,state.lang);
    $("previousLesson").textContent = t.previous;
    $("nextLesson").textContent = t.next;
    $("previousLesson").disabled = state.course === 2 && state.lesson === 1;
    $("nextLesson").disabled = state.course === 3 && state.lesson === 25;
  }
  function navigate(view, course, lesson) {
    state.view = view;
    state.course = course;
    state.lesson = lesson;
    const url = new URL(location.href);
    if (view === "courses") { url.searchParams.delete("course"); url.searchParams.delete("lesson"); }
    else {
      url.searchParams.set("course", String(course));
      if (view === "lesson") url.searchParams.set("lesson", String(lesson));
      else url.searchParams.delete("lesson");
    }
    url.searchParams.set("lang", state.lang);
    history.pushState(null, "", url);
    render();
    window.scrollTo(0, 0);
  }
  $("coursePicker").addEventListener("click", (event) => {
    const button = event.target.closest("[data-course]");
    if (button) navigate("list", Number(button.dataset.course), 1);
  });
  $("backToCourses").addEventListener("click", () => navigate("courses", state.course, state.lesson));
  $("lessonIndex").addEventListener("click", (event) => {
    const button = event.target.closest("[data-lesson]");
    if (button) navigate("lesson", state.course, Number(button.dataset.lesson));
  });
  document.querySelectorAll("[data-back-to-lessons]").forEach((button) => button.addEventListener("click", () => navigate("list", state.course, state.lesson)));
  document.querySelectorAll("[data-lang]").forEach((button) => button.addEventListener("click", () => {
    state.lang = button.dataset.lang;
    const url = new URL(location.href);
    url.searchParams.set("lang", state.lang);
    history.replaceState(null, "", url);
    render();
  }));
  $("previousLesson").addEventListener("click", () => {
    const number = (state.course === 3 ? 25 : 0) + state.lesson - 1;
    if (number >= 1) navigate("lesson", number > 25 ? 3 : 2, number > 25 ? number - 25 : number);
  });
  $("nextLesson").addEventListener("click", () => {
    const number = (state.course === 3 ? 25 : 0) + state.lesson + 1;
    if (number <= 50) navigate("lesson", number > 25 ? 3 : 2, number > 25 ? number - 25 : number);
  });
  window.addEventListener("popstate", () => { Object.assign(state, stateFromUrl()); render(); window.scrollTo(0, 0); });
  render();
})();
