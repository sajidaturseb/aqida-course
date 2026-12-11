(function () {
  "use strict";
  const firstLessonRenderer = window.renderAqidaLessonMaterial;
  const safe = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  window.renderAqidaLessonMaterial = function (courseId, lessonId, language) {
    if (courseId === 2 && lessonId === 1) return firstLessonRenderer(courseId, lessonId, language);
    const entry = window.AQIDA_EXPANSIONS?.[courseId + ":" + lessonId]?.[language === "ru" ? "ru" : "tt"];
    if (!entry) return "";
    const isRussian = language === "ru";
    const lesson = window.AQIDA_QUIZ_DATA?.courses?.find((course) => course.id === courseId)?.lessons?.find((item) => item.id === lessonId);
    if (!lesson) return "";
    const translated = isRussian ? (courseId === 2 ? window.AQIDA_COURSE_2_RU : window.AQIDA_COURSE_3_RU)?.[lessonId] : null;
    const questions = lesson.questions.map((question, index) => {
      const correct = question.options.findIndex((option) => option.key === question.answer);
      const other = translated?.questions?.[index];
      return {
        question: isRussian && other ? other.text : question.text,
        answer: isRussian && other ? other.options[correct] : question.options[correct]?.text
      };
    });
    const title = isRussian ? translated?.title || lesson.title : lesson.title;
    const labels = isRussian ? {
      book: "Из учебника", page: "стр.", concepts: "Разберём по смыслу",
      preparation: "Подготовка к проверке знаний", instruction: "Прочитайте вопрос, ответьте своими словами и откройте пояснение.",
      answer: "Показать ответ", answerLabel: "Ответ", reflection: "Подумайте", remember: "Запомните",
      source: "Основа урока: «Акыда. Просто о сложном»"
    } : {
      book: "Китаптан", page: "битләр", concepts: "Мәгънәсен аңлыйк",
      preparation: "Белемне тикшерүгә әзерлек", instruction: "Сорауны укыгыз, үз сүзләрегез белән җавап бирегез һәм җавапны ачыгыз.",
      answer: "Җавапны ачу", answerLabel: "Җавап", reflection: "Уйлап карагыз", remember: "Истә калдырыгыз",
      source: "Дәреснең нигезе: «Гакыйдә. Җиңел юл белән аңлау һәм өйрәнү»"
    };
    const pageLabel = isRussian ? `стр. ${lesson.bookPages}` : `${lesson.bookPages} нче ${/[,–-]/.test(lesson.bookPages) ? "битләр" : "бит"}`;
    return `<article class="aqida-material aqida-material-more" aria-label="${safe(title)}">
      <section class="aqida-material-opening"><span class="aqida-material-kicker">${safe(labels.book)} · ${safe(pageLabel)}</span>
        <h2>${safe(entry.opening || title)}</h2><p>${safe(entry.lead)}</p></section>
      <section class="aqida-material-section"><h2>${safe(labels.concepts)}</h2>
        <div class="aqida-definitions">${entry.concepts.map((item) => `<article><h3>${safe(item[0])}</h3><p>${safe(item[1])}</p></article>`).join("")}</div></section>
      <section class="aqida-material-section aqida-preparation"><span class="aqida-material-kicker">${safe(labels.preparation)}</span>
        <h2>${safe(entry.preparationTitle || labels.preparation)}</h2><p>${safe(labels.instruction)}</p>
        <div class="aqida-prep-grid">${questions.map((item, index) => `<details><summary><span>${String(index + 1).padStart(2, "0")}</span>${safe(item.question)}</summary><p><strong>${safe(labels.answerLabel)}:</strong> ${safe(item.answer)}</p></details>`).join("")}</div></section>
      <section class="aqida-material-section aqida-reflection"><span class="aqida-material-kicker">${safe(labels.reflection)}</span>
        <h2>${safe(entry.reflection[0])}</h2><details><summary>${safe(labels.answer)}</summary><p>${safe(entry.reflection[1])}</p></details></section>
      <section class="aqida-material-section aqida-remember"><h2>${safe(labels.remember)}</h2>
        <ul>${entry.remember.map((point) => `<li>${safe(point)}</li>`).join("")}</ul></section>
      <p class="aqida-material-source">${safe(labels.source)} · ${safe(pageLabel)}.</p>
    </article>`;
  };
})();
