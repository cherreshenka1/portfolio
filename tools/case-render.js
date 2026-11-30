const briefs = require('./project-briefs');
const solutions = require('./project-solutions');
const esc = v => String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
module.exports = (project, original) => {
  const b=briefs[project.slug];
  const styles=original.match(/<style>([\s\S]*?)<\/style>/)[1].trim();
  const orderSync = project.slug === "marketplace-ops-crm" ? `<section id="order-sync" aria-labelledby="order-sync-title">
  <div class="container">
    <div class="section-head">
      <h2 id="order-sync-title">Синхронизация заказов</h2>
      <p>Учебный сценарий n8n на синтетических данных. Один пакет поступает дважды. Заказы учитываются по площадке и ID.</p>
    </div>
    <div class="panel">
      <div class="actions">
        <button type="button" class="button primary" data-run disabled>Проверить повторную доставку</button>
        <button type="button" class="button" data-download disabled>Скачать workflow n8n</button>
      </div>
      <p role="status">Два прогона выполняются в одной сессии на одном наборе заказов.</p>
      <div id="order-sync-results" hidden>
        <div class="state-table" style="overflow-x:auto;margin-top:14px">
          <table aria-label="Результат загрузки">
            <thead><tr><th scope="col">Пакет</th><th scope="col">Создано</th><th scope="col">Обновлено</th><th scope="col">Без изменений</th></tr></thead>
            <tbody id="order-sync-summary"></tbody>
          </table>
        </div>
        <div class="state-table" style="overflow-x:auto;margin-top:14px">
          <table aria-label="Итоговый реестр заказов">
            <thead><tr><th scope="col">Площадка</th><th scope="col">ID заказа</th><th scope="col">Статус</th></tr></thead>
            <tbody id="order-sync-orders"></tbody>
          </table>
        </div>
      </div>
      <p><a href="https://github.com/cherreshenka1/portfolio/blob/main/projects/marketplace-ops-crm/order-sync.test.mjs">Тесты сценария на GitHub</a>. Проверяют повторную доставку, совпадение ID на разных площадках и результат экспортируемого workflow.</p>
      <noscript><p>Включите JavaScript, чтобы выполнить сценарий.</p></noscript>
    </div>
  </div>
  <script type="module" src="./order-sync-page.mjs"></script>
</section>
` : "";
  const leadIntake = project.slug === "real-estate-lead-room" ? `<section id="lead-intake" aria-labelledby="lead-intake-title">
  <div class="container">
    <div class="section-head">
      <h2 id="lead-intake-title">Приём заявок в CRM</h2>
      <p>Демо на синтетических данных. Форма передаёт заявки на покупку, аренду и показ. Обработчик проверяет поля, назначает очередь и учитывает повторную доставку.</p>
    </div>
    <div class="panel">
      <div class="actions">
        <button type="button" class="button primary" data-run disabled>Проверить обработку заявок</button>
      </div>
      <p role="status">Сценарий выполняется в браузере.</p>
      <p>После запуска найдите в журнале три события.</p>
      <ul>
        <li><code>demo-viewing-01</code> принята в очередь «Показы».</li>
        <li><code>demo-invalid-01</code> отклонена. В последнем столбце видны поля для исправления — почта и ID объекта.</li>
        <li>Вторая доставка <code>demo-buy-01</code> отмечена как «Повтор без новой записи». В реестре остаются три заявки.</li>
      </ul>
      <div class="state-table" style="overflow-x:auto;margin-top:14px" data-results hidden>
        <table aria-label="Журнал обработки заявок">
          <thead><tr><th scope="col">Событие</th><th scope="col">Результат</th><th scope="col">Очередь или поля с ошибкой</th></tr></thead>
          <tbody></tbody>
        </table>
      </div>
      <p><a href="https://github.com/cherreshenka1/portfolio/tree/main/projects/real-estate-lead-room">Код, автотесты и запуск из терминала</a></p>
      <p><a href="./lead-intake.openapi.json">Спецификация OpenAPI локального демо</a> · <a href="./README.en.html" lang="en">English quickstart</a></p>
      <noscript><p>Включите JavaScript, чтобы выполнить сценарий.</p></noscript>
    </div>
  </div>
  <script type="module" src="./lead-intake-page.mjs"></script>
</section>` : "";
  const preview=`../../previews/${project.slug}.png?v=20261003`;
  return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${esc(b.task)}"><title>${esc(project.title)} · Артём Бычков</title><link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Onest:wght@500;700;800&display=swap" rel="stylesheet"><style>${styles}
  .facts{display:grid;gap:12px;padding:20px}.facts div{display:flex;justify-content:space-between;gap:16px}.facts span{color:var(--muted)}.facts strong{font-size:13px}h2,h3{font-family:Onest,Manrope,system-ui,sans-serif}.case-cover img{width:100%;height:auto;border-radius:14px;display:block}.case-cover a{display:block}.case-cover{min-width:0}.scope-note{font-size:13px!important;line-height:1.6!important;border-left:2px solid var(--accent);padding-left:14px}.steps p{line-height:1.7}.hero h1{font-size:clamp(32px,3.5vw,48px)}.panels p{line-height:1.75}.case-reference{padding:18px 0;color:var(--muted);font-size:13px}.case-reference a{text-decoration:underline}:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
  </style></head><body><nav class="nav"><div class="container"><a href="../../index.html#work">← Все проекты</a><span>${esc(project.kind)}</span></div></nav><main><section class="hero"><div class="container hero-grid"><article class="hero-copy"><div class="kicker">Личный проект · интерактивный прототип</div><h1>${esc(project.title)}</h1><p class="lead">${esc(b.title)}</p><p>${esc(b.task)}</p><div class="actions"><a class="button primary" href="${project.live}" target="_blank" rel="noreferrer">Открыть проект ↗</a><a class="button secondary" href="${project.code}" target="_blank" rel="noreferrer">Исходный код</a></div><p class="scope-note">${esc(b.limit)}</p></article><aside class="case-cover media-card"><a href="${preview}" target="_blank"><img src="${preview}" alt="Реальный интерфейс ${esc(project.title)}" width="1280" height="720"></a><div class="facts"><div><span>Работа</span><strong>Интерфейс и логика</strong></div><div><span>Формат</span><strong>Самостоятельный проект</strong></div><div><span>Стек</span><strong>${esc(project.stack)}</strong></div></div></aside></div></section><section><div class="container"><div class="section-head"><h2>Задача и решение</h2></div><div class="panels"><article class="panel"><span>Задача пользователя</span><p>${esc(b.task)}</p></article><article class="panel"><span>Как устроено</span><p>${esc(solutions[project.slug])}</p><p>${esc(require("./project-directions.json")[project.slug])}</p></article><article class="panel"><span>Границы проекта</span><p>${esc(b.limit)} Рабочие записи учебные; открытые справочные данные приведены с источниками.</p></article></div></div></section><section><div class="container"><div class="section-head"><h2>Попробуйте сами</h2><p>Откройте демо и пройдите эти шаги.</p></div><div class="flow">${b.steps.map((step,i)=>`<article><span>0${i+1}</span><strong>${esc(step)}</strong></article>`).join('')}</div></div></section>${orderSync}${leadIntake}<section><div class="container"><div class="section-head"><h2>Что важно в реализации</h2></div><div class="panels"><article class="panel"><span>Данные</span><p>Демонстрационные записи отделены от открытых справочников. У публичных данных указаны источник и дата снимка. Суммы и статусы связаны с действиями пользователя.</p></article><article class="panel"><span>Состояния</span><p>Пустые результаты, незаполненные поля и обратная связь после действия помогают закончить задачу без догадок.</p></article><article class="panel"><span>Проверка</span><p>Основной сценарий проверяется на широком и мобильном экранах. Исходники доступны для просмотра деталей реализации.</p></article></div><p class="case-reference">Продуктовый ориентир: <a href="${b.reference}" target="_blank" rel="noreferrer">${new URL(b.reference).hostname}</a> — ${esc(b.pattern)}. Собственная реализация паттернов; источники фотографий и данных перечислены в <a href="../../DESIGN_SOURCES.md">описании доработки</a>.</p></div></section><div class="container"><section class="footer-cta"><div><h2>Нужен похожий интерфейс?</h2><p>Обсудим пользователей, данные и сценарий, который важно сделать удобнее.</p></div><a class="button" href="../../index.html#contact">Обсудить задачу</a></section></div></main><footer><div class="container">Артём Бычков · <a href="../../index.html#work">Портфолио</a></div></footer></body></html>`;
};
