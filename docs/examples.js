'use strict';
const byId = id => document.getElementById(id);
const tonnes = n => n + ' т';
const order = {total:20, shipped:8, warehouse:7, processing:3};
const mark = (n, key) => Array.from({length:n}, () => {
  const piece = document.createElement('span');
  piece.className = key;
  return piece;
});

function calculate() {
  const reserved = byId('reserve').valueAsNumber;
  const unknown = byId('uncertain').checked;
  const toShip = order.total - order.shipped;
  const ready = order.warehouse - reserved;
  const make = toShip - ready;
  const launch = make - order.processing;
  byId('less').disabled = unknown || reserved === 0;
  byId('more').disabled = unknown || reserved === order.warehouse;
  byId('reserve').disabled = unknown;
  byId('two').disabled = unknown;
  byId('reserved').textContent = unknown ? '—' : tonnes(reserved);
  byId('make').textContent = unknown ? '—' : tonnes(make);
  byId('launch').textContent = unknown ? '—' : tonnes(launch);
  byId('available').textContent = unknown ? '?' : tonnes(ready);
  byId('additional').textContent = unknown ? '—' : tonnes(launch);
  byId('stock-key').className = unknown ? 'unknown' : 'ready';
  byId('new-key').className = unknown ? 'unknown' : 'start';
  byId('bar').replaceChildren(...mark(order.shipped, 'sent'),
    ...mark(unknown ? 0 : ready, 'ready'), ...mark(order.processing, 'wip'),
    ...mark(unknown ? toShip - order.processing : launch, unknown ? 'unknown' : 'start'));
  byId('result').textContent = unknown ? 'Сначала проверить резерв' : 'Дополнительно запустить ' + tonnes(launch);
  if (unknown) {
    byId('math').textContent = 'Всего на складе 7 т. Пока неизвестно, сколько закреплено за этим заказом. Кладовщик проверяет назначение и приёмку партии. До этого мастер не получает расчёт запуска.';
  } else {
    byId('math').textContent = reserved === 0
      ? 'Из 12 т вычитаем 7 т со склада и 3 т в работе. Если передать в цех все 12 т, в задании окажется 10 лишних тонн.'
      : 'Под этот заказ осталось ' + tonnes(ready) + ' из 7 т на складе. Изготовить нужно ' + tonnes(make) + ', из них 3 т уже в работе. Обязательство по отгрузке не изменилось и составляет 12 т.';
  }
}

function reserve(n) {
  byId('reserve').value = n;
  calculate();
}
byId('less').onclick = () => reserve(byId('reserve').valueAsNumber - 1);
byId('more').onclick = () => reserve(byId('reserve').valueAsNumber + 1);
byId('two').onclick = () => reserve(2);
byId('clear-order').onclick = () => { byId('uncertain').checked = false; reserve(0); };
byId('reserve').oninput = calculate;
byId('uncertain').onchange = calculate;

const choices = [...document.querySelectorAll('[name="cause"]')];
const nextStep = {
  'Ожидание материалов':'Диспетчер сверяет время подачи материалов со сменным заданием и проверяет, обеспечена ли следующая партия.',
  'Переналадка':'Мастер сравнивает длительность переналадки с планом. Если она была запланирована, её учитывают отдельно от аварийных остановок.',
  'Осмотр оборудования':'Мастер сверяет запись с журналом механика. Сам сигнал остановки не позволяет судить о неисправности.'
};
const label = byId('reason');
const detail = byId('effect');
const record = byId('record');
const initial = [label.textContent,detail.textContent];
let confirmed = '';
function selectCause() {
  const chosen = choices.find(i => i.checked)?.value;
  record.disabled = !chosen || chosen === confirmed;
  record.textContent = confirmed && chosen === confirmed ? 'Записано в журнал' : confirmed ? 'Исправить запись' : 'Внести в журнал смены';
  label.textContent = confirmed || initial[0];
  detail.textContent = confirmed ? nextStep[confirmed] : initial[1];
}
for (const option of choices) option.onchange = selectCause;
record.onclick = () => {
  const cause = choices.find(i => i.checked)?.value;
  if (!cause) return;
  confirmed = cause;
  selectCause();
  if (window.matchMedia('(max-width: 735px)').matches) label.closest('.response').scrollIntoView({block:'nearest'});
};
byId('clear-stop').onclick = () => {
  choices.forEach(i => i.checked = false);
  confirmed = '';
  selectCause();
};
const views = {
  stop: 'Внедрено на производстве · Учебный журнал',
  order: 'Пример расчёта · Учебные данные',
  dashboard: 'Пример отчёта · Учебные данные',
  plan: 'Интерактивный прототип · Учебные данные',
  logistics: 'Интерактивный прототип · Учебные данные',
  vision: 'Интерактивный прототип · Иллюстрации и тестовые данные'
};
const checks = new Map([['#assembly','assembly'],['#surface-check','case01'],['#sequence','sequence'],['#geometry','geometry']]);
function show(){
  const check = checks.get(location.hash);
  const active = check ? 'vision' : location.hash.slice(1);
  const example = Object.hasOwn(views,active);
  byId('portfolio-example').hidden = example;
  byId('examples-nav').hidden = !example;
  byId('back-projects').hidden = !example;
  byId('example-status').hidden = !example;
  byId('example-status').textContent = example ? views[active] : '';
  for(const id of Object.keys(views)){
    byId(id+'-example').hidden = id !== active;
    const link = byId('go-'+id);
    if(id === active) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  const title = example ? byId('go-'+active).textContent.slice(3).trim() : 'Цифровые решения для производства';
  document.title = title+' · PROJECT.SPEEDUP';
  const topic = example ? title : 'Производственная задача';
  for(const link of document.querySelectorAll('a[href^="mailto:"]')){
    link.href = 'mailto:projectspeedup@gmail.com?subject='+encodeURIComponent('PROJECT.SPEEDUP — '+topic);
  }
  const anchor = check || (active === 'projects' && 'projects');
  if(anchor) byId(anchor).scrollIntoView();
  else window.scrollTo(0,0);
}
window.addEventListener('hashchange',show);
calculate();
selectCause();
show();

function drawShift(){
  const rows=shiftSeries[byId('shift').value], last=rows.at(-1);
  const delta=last.actual-last.plan;
  byId('stats').innerHTML=['План','Факт','Выполнение','Простой'].map((s,i)=>
    '<div>'+s+'<b>'+[last.plan+' т',last.actual+' т',Math.round(100*last.actual/last.plan)+' %',last.minutes+' мин'][i]+'</b></div>').join('');
  const x=i=>46+84*i, y=t=>238-4*t;
  const line=k=>'46,238 '+rows.map((r,i)=>x(i+1)+','+y(r[k])).join(' ');
  byId('plot').innerHTML='<svg viewBox="0 0 750 275" role="img" aria-label="Выпуск по часам в тоннах. '+rows.map(r=>r.hour+' ч, план '+r.plan+', факт '+r.actual).join('. ')+'"><g fill="#c0ccd6" font-size="17">'+
  [0,12,24,36,48].map(t=>'<text x="6" y="'+(y(t)+6)+'">'+t+'</text><path stroke="#37444e" d="M46 '+y(t)+'h672"/>').join('')+
  '<polygon fill="#ff713f20" points="'+line('actual')+' 718,238"/><polyline fill="none" stroke="#ff713f" stroke-width="5" points="'+line('actual')+'"/><polyline fill="none" stroke="white" stroke-dasharray="7 6" stroke-width="2" points="'+line('plan')+'"/>'+
  rows.map((r,i)=>'<text text-anchor="middle" x="'+x(i+1)+'" y="265">'+r.hour+'</text><circle cx="'+x(i+1)+'" cy="'+y(r.actual)+'" r="6" fill="#ff8658"><title>'+r.hour+' ч · '+r.actual+' т</title></circle>').join('')+'</g></svg>';
  byId('gap').textContent=(delta<0?'До плана не хватило ':'Сверх плана выпустили ')+Math.abs(delta)+' т';
  byId('causes').textContent=rows.filter(r=>r.duration).map(r=>r.cause+' — '+r.duration+' мин').join('. ')+'.';
}
byId('shift').onchange=drawShift;
drawShift();
const frames=[...document.querySelectorAll('.frames button')];
const findings=[
  ['Нет шайбы под болтом','Слева под головкой болта не видно шайбы. Сборщик сверяет комплектность с чертежом и проверяет крепёж.'],
  ['Уплотнительное кольцо смещено','Справа кольцо выходит за край канавки. Перед затяжкой контролёр проверяет, ровно ли оно лежит по всей окружности.'],
  ['Пропущен болт','Справа видно свободное отверстие. Сборщик проверяет крепёж по чертежу и после установки болта повторяет осмотр.']
];
frames.forEach((button,i)=>button.onclick=()=>{
  frames.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  [byId('defect').textContent,byId('check').textContent]=findings[i];
});
frames[0].click();
byId('boxes').onchange=e=>byId('inspection').classList.toggle('plain',!e.target.checked);

(() => {
  'use strict';
  const root = document.getElementById('plan-example');
  const el = id => root.querySelector('#pl-' + id);
  const choices = root.querySelectorAll('[data-pl-order]');
  const jobs = [
    {id:'А-17', action:'Резка пластин', duration:120, due:270},
    {id:'Б-04', action:'Резка косынок', duration:90, due:120},
    {id:'В-21', action:'Резка фланцев', duration:180, due:435}
  ];
  const shift = 480;
  const percent = min => (100 * min / shift) + '%';
  const clock = min => String(8 + Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0');
  let policy = 'base';
  function schedule(byDue, delay) {
    const list = jobs.slice();
    if (byDue) list.sort((a, b) => a.due - b.due);
    let minute = delay;
    return list.map(job => {
      const start = minute;
      minute += job.duration;
      return {...job, start, end:minute, late:Math.max(0, minute - job.due)};
    });
  }
  function draw() {
    const delay = Number(el('delay').value);
    const byDue = policy === 'due';
    const plan = schedule(byDue, delay);
    const late = plan.filter(row => row.late > 0);
    const maxLate = Math.max(...plan.map(row => row.late));
    const finish = plan[plan.length - 1].end;
    choices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.plOrder === policy)));
    el('ontime').textContent = (plan.length - late.length) + ' из ' + plan.length;
    el('finish').textContent = clock(finish);
    el('late').textContent = maxLate + ' мин';
    el('late').classList.toggle('is-clear', maxLate === 0);
    el('paused').hidden = delay === 0;
    el('rows').innerHTML = plan.map((row, index) => {

      const wait = index === 0 && delay ? `<i class="pl-wait"></i>` : '';
      const status = row.late ? 'опоздание ' + row.late + ' мин' : row.due === row.end ? 'точно в срок' : 'запас ' + (row.due - row.end) + ' мин';
      return `<li>
        <div class="pl-rowhead">
          <strong>${row.id} · ${row.action}</strong>
          <span class="pl-range">${clock(row.start)}–${clock(row.end)}</span>
          <span class="pl-status${row.late ? ' is-late' : ''}">К ${clock(row.due)} · ${status}</span>
        </div>
        <div class="pl-track" aria-hidden="true">
          ${wait}
          <span class="pl-span"></span>
          <i class="pl-due"></i>
        </div>
      </li>`;
    }).join('');
    el('rows').querySelectorAll('.pl-track').forEach((track, index) => {
      const row = plan[index];
      const bar = track.querySelector('.pl-span');
      bar.style.left = percent(row.start);
      bar.style.width = percent(row.duration);
      bar.style.setProperty('--pl-good', 100 * Math.max(0, row.duration - row.late) / row.duration + '%');
      track.querySelector('.pl-due').style.left = percent(row.due);
      const wait = track.querySelector('.pl-wait');
      if (wait) {
        wait.style.left = '0';
        wait.style.width = percent(delay);
      }
    });
    const preferred = schedule(true, delay);
    const risk = preferred.filter(job => job.late);
    const startText = 'При запуске в ' + clock(delay) + ' ';
    const urgent = preferred[0];
    const problem = risk.map(job => job.id + ' на ' + job.late + ' мин').join(', ');
    if (!byDue) {
      el('decision').textContent = risk.length ? 'Сократите задержку Б-04 и проверьте загрузку соседнего участка' : 'Первым поставьте заказ Б-04';
      el('explain').textContent = 'Его нужно сдать к 10:00. Если начать с косынок, они будут готовы в ' +
        clock(urgent.end) + ' вместо ' + clock(plan[1].end) + '. ' +
        (risk.length ? 'В новой очереди опоздают ' + problem + '. Проверьте, можно ли передать часть работы на соседний участок.' :
        'Все три партии будут готовы в срок. Конец работ останется прежним — ' + clock(finish) + '.');
    } else if (risk.length) {
      el('decision').textContent = 'Одной перестановки уже недостаточно';
      el('explain').textContent = startText + 'опоздают ' + problem + '. Проверьте, можно ли передать заказ Б-04 на свободный станок. Если резать его здесь, начать нужно не позже 08:30.';
    } else {
      el('decision').textContent = 'Все три заказа успевают';
      el('explain').textContent = 'Косынки будут готовы в ' + clock(urgent.end) + ', пластины — в ' + clock(preferred[1].end) + ', фланцы — в ' + clock(finish) + '. ' +
        (delay === 0 ? 'Запуск можно отложить максимум на 30 минут. Дальше первым нарушится срок Б-04.' : 'Запаса времени у Б-04 уже нет. До начала смены проверьте готовность станка.');
    }
  }
  choices.forEach(button => button.addEventListener('click', () => {policy = button.dataset.plOrder; draw();}));
  el('delay').addEventListener('change', draw);
  draw();
})();

(() => {
  'use strict';
  const root = document.getElementById('logistics-example');
  if (!root) return;
  const el = name => root.querySelector('#lg-' + name);
  const put = (name, value) => { el(name).textContent = value; };
  const units = 12, lot = 24;
  const stages = ['Правка', 'ОТК', 'Доставка'];
  const parts = [
    ['Корпуса', 1, 12, 'корпуса'],
    ['Валы', 1, 10, 'вала'],
    ['Втулки', 2, 14, 'втулок'],
    ['Болты', 4, 48, 'болтов']
  ];
  let discrete = false;
  let passed = [20, 12, 10];
  let stock = parts.map(row => row[2]);

  function chart(rows, max, headings, legend, active) {
    const spans = list => list.map(s => '<span>' + s + '</span>').join('');
    el('scale').innerHTML = spans(headings);
    el('key').innerHTML = spans(legend);
    el('rows').setAttribute('aria-label', discrete ? 'Обеспечение сборки деталями' : 'Движение партии по участкам');
    el('rows').innerHTML = rows.map(([name, sub, total, ready, pending, left, right], i) => {
      const hint = name + '. ' + sub + '. ' + headings[2] + ' ' + left + '. ' + headings[3] + ' ' + right;
      return '<li class="lg-grid' + (i === active ? ' lg-active' : '') + '" aria-label="' + hint + '">' +
        '<span class="lg-label">' + name + '<small>' + sub + '</small></span>' +
        '<svg aria-hidden="true" viewBox="0 0 ' + (total || max) + ' 1" preserveAspectRatio="none">' +
        '<rect width="100%" height="1" fill="#424f60"/>' +
        '<rect width="' + ready + '" height="1" fill="#85bded"/>' +
        '<rect x="' + ready + '" width="' + pending + '" height="1" fill="#ff713f"/></svg>' +
        '<span>' + left + '</span><span class="' + (pending ? 'lg-pending' : '') + '">' + right + '</span></li>';
    }).join('');
  }
  function output(count, goal, suffix, gap) {
    put('count', count);
    put('goal', 'из ' + goal + ' ' + suffix);
    put('short', gap);
    el('short').classList.toggle('lg-done', count === goal);
    el('reset').hidden = count === goal;
  }
  function action(title, instruction, button, run) {
    put('issue', title);
    put('instruction', instruction);
    put('action', button);
    el('action').onclick = () => { run(); draw(); };
  }
  function reset() {
    if (discrete) stock = parts.map(p => p[2]);
    else passed = [20, 12, 10];
  }
  function drawFlow() {
    const queue = passed.map((n, i) => (i ? passed[i - 1] : lot) - n);
    const n = Math.max(...queue);
    const current = n ? queue.lastIndexOf(n) : -1;
    put('product', 'Прокат после волочения · 24 т');
    output(passed[2], lot, 'т на складе', n ? 'В цехе осталось ' + (lot - passed[2]) + ' т' : 'Вся партия на складе');
    const rows = stages.map((name, i) => [name, ['после волочения', 'после правки', 'после ОТК'][i], lot,
      passed[i], queue[i], passed[i] + ' т', queue[i] + ' т']);
    chart(rows, lot, ['Участок', 'Доля партии', 'Прошло', 'Ждёт'], ['Этап пройден', 'В очереди', 'Ещё не поступило'], current);
    put('assumption', 'Одна партия без потерь и брака. Для каждого этапа синим показан вес, прошедший этот этап с начала смены. В цехе остаётся сумма трёх очередей.');
    if (!n) {
      action('Все 24 т приняты на склад', 'Диспетчер может передать отгрузке номер партии и подтвердить наличие металла.', 'Рассчитать заново', reset);
      return;
    }
    const tasks = [
      ['Очередь на правке', 'После волочения ' + n + ' т ждут правки. Завершите обработку и передайте металл на контроль качества.', 'Выправить ' + n + ' т'],
      ['Очередь на контроле качества', 'После правки ' + n + ' т ждут проверки. Подтвердите приёмку партии, чтобы металл можно было перевезти на склад.', 'Принять в ОТК ' + n + ' т'],
      ['Очередь на перевозку', 'Контроль пройден. Выделите транспорт и подтвердите приёмку на складе. На складе станет ' + (passed[2] + n) + ' т.', 'Перевезти ' + n + ' т на склад']
    ];
    action(...tasks[current], () => { passed[current] += n; });
  }
  function drawParts() {
    const kits = parts.map((p, i) => Math.floor(stock[i] / p[1]));
    const count = Math.min(units, ...kits);
    const current = count < units ? kits.indexOf(count) : -1;
    put('product', 'Сборка редукторов · 12 шт.');
    output(count, units, 'можно собрать', current < 0 ? 'Все детали на месте' : 'Без комплекта ещё ' + (units - count) + ' шт.');
    const rows = parts.map(([name, each], i) => {
      const need = each * units;
      return [name, each + ' на узел', need, stock[i], need - stock[i], stock[i] + ' / ' + need, (need - stock[i]) + ' шт.'];
    });
    chart(rows, units, ['Деталь', 'Обеспеченность', 'Есть / план', 'Дефицит'], ['На сборке', 'Нужно подать'], current);
    put('assumption', 'Каждая полоса показывает долю нужного количества деталей. Для одного редуктора требуются корпус, вал, две втулки и четыре болта. Учитываются только полные комплекты.');
    if (current < 0) {
      action('Хватает деталей на 12 редукторов', 'Комплектация завершена. Передайте сборке задание на 12 узлов.', 'Рассчитать заново', reset);
      return;
    }
    const [name, each, , noun] = parts[current];
    const deficit = each * units - stock[current];
    const next = Math.min(...kits.map((val, i) => i === current ? units : val));
    const reason = current === 2 ? 'На сборке 14 втулок, по две на редуктор. После подачи ещё 10 втулок можно собрать ' + next + ' узлов. Дальше не хватит валов.' :
      'На каждый редуктор нужен один вал. Подайте ещё два со склада, чтобы укомплектовать все 12 узлов.';
    action('Сборку ограничивают ' + name.toLowerCase(), reason, 'Подать ' + deficit + ' ' + noun, () => { stock[current] += deficit; });
  }
  function draw() {
    el('flow').setAttribute('aria-pressed', String(!discrete));
    el('parts').setAttribute('aria-pressed', String(discrete));
    if (discrete) drawParts();
    else drawFlow();
  }
  el('flow').onclick = () => { discrete = false; draw(); };
  el('parts').onclick = () => { discrete = true; draw(); };
  el('reset').onclick = () => { reset(); draw(); };
  draw();
})();

(() => {
 function group(selector,initial,draw){
   const buttons=[...document.querySelectorAll(selector+' button')];
   buttons.forEach((b,i)=>b.onclick=()=>{
     buttons.forEach(t=>t.setAttribute('aria-pressed',String(b===t)));
     draw(i,b.textContent);
   });
   buttons[initial].click();
 }
 const advice=['Проверить глубину следа на плоскости и сравнить её с допуском.','Осмотреть кромку отверстия и проверить, мешает ли выступ сборке.','Сверить повреждённый край с требованиями чертежа.','Передать деталь на дополнительный контроль. Глубину трещины по кадру определить нельзя.'];
 const history=byId('events');
 let selected;
 group('#surface',0,(i,name)=>{
   selected=name;
   byId('reviewTitle').textContent=name;
   byId('reviewInfo').textContent=advice[i];
   byId('reviewState').textContent='';
 });
 document.querySelectorAll('#decisions button').forEach(b=>b.onclick=()=>{
   const li=document.createElement('li');
   li.textContent=new Date().toLocaleTimeString('ru-RU')+' · '+selected+' · '+b.textContent;
   history.prepend(li);
   byId('reviewState').textContent='В журнале сеанса — '+history.children.length+'. Запись создана только в браузере.';
 });
})();

function showCycle(){
  const missing=byId('cycle').selectedIndex===0;
  byId('steps').children[1].classList.toggle('missingStep',missing);
  byId('routeResult').textContent=missing?'Нет подтверждения закрепления заготовки. Проверьте запись и сигнал зажима на оборудовании.':'Все четыре этапа подтверждены в заданном порядке.';
}
function compareSize(){
  const value=byId('diam').valueAsNumber;
  const mm=v=>(v/100).toFixed(2).replace('.',',')+' мм';
  byId('reading').textContent=mm(value);
  const diff=Math.abs(value-2000)-5;
  byId('sizeResult').textContent=diff<=0?'В пределах допуска от 19,95 до 20,05 мм.':(value>2000?'Выше верхней':'Ниже нижней')+' границы на '+mm(diff)+'. Проверьте размер независимым измерением.';
}
byId('cycle').onchange=showCycle;
byId('diam').oninput=compareSize;
showCycle();
compareSize();
