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
  'Ожидание заготовки':'Диспетчер сверяет время подачи металла со сменным заданием и проверяет, обеспечена ли следующая партия.',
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
  record.textContent = confirmed && chosen === confirmed ? 'Записано в журнал' : confirmed ? 'Исправить запись' : 'Внести в учебный журнал';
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
function show() {
  const stopping = location.hash === '#stop';
  byId('stop-example').hidden = !stopping;
  byId('order-example').hidden = stopping;
  byId('go-' + (stopping ? 'stop' : 'order')).setAttribute('aria-current','page');
  byId('go-' + (stopping ? 'order' : 'stop')).removeAttribute('aria-current');
  document.title = (stopping ? 'Простой стана' : 'Заказ и склад') + ' · PROJECT.SPEEDUP';
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',show);
calculate();
selectCause();
show();
