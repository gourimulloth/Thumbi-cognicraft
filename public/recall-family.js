import { getSampleWeek, RECALL_COPY, scoreRecallRecords } from './recall.js';

export function renderRecallDashboard(language, doc = document) {
  const $ = id => doc.getElementById(id);
  const copy = RECALL_COPY[language];
  const week = getSampleWeek();
  const weekly = scoreRecallRecords(week.flatMap(day => day.records));
  const element = (tag, text, className = '') => {
    const el = doc.createElement(tag);
    el.textContent = text;
    el.className = className;
    return el;
  };
  for (const [id, key] of Object.entries({
    'dashboard-heading': 'dashboardHeading', 'dashboard-sample': 'sampleNotice',
    'dashboard-disclaimer': 'disclaimer', 'chart-heading': 'dailyHeading',
    'chart-legend': 'legend', 'records-heading': 'recordsHeading',
    'score-method': 'method', 'meal-limit': 'mealLimit',
  })) $(id).textContent = copy[key];

  $('recall-weekly').replaceChildren();
  for (const [label, value] of [
    [copy.weekly, `${weekly.score} / 100 · ${copy[weekly.color]}`],
    [copy.matched, `${weekly.matches} / ${weekly.scored}`],
    [copy.delay, `${weekly.averageDelay} ${copy.seconds}`],
    [copy.repeats, `${weekly.repeated} / ${weekly.total}`],
  ]) {
    const metric = element('div', '', 'recall-metric');
    metric.append(element('span', label), element('strong', value));
    $('recall-weekly').append(metric);
  }

  $('recall-chart').replaceChildren();
  $('sample-records').replaceChildren();
  for (const day of week) {
    const name = copy.days[day.dayIndex];
    const row = element('li', '', `recall-day ${day.color}`);
    const label = `${name} · ${day.score} / 100 · ${copy[day.color]}`;
    const progress = element('progress', `${day.score} / 100`, 'recall-bar');
    progress.max = 100;
    progress.value = day.score;
    progress.setAttribute('aria-label', label);
    row.append(element('span', label), progress);
    $('recall-chart').append(row);

    const details = element('section', '', 'sample-day');
    details.append(element('h3', `${name} · ${day.score} / 100`));
    for (const record of day.records) {
      details.append(element('p', `${copy.questions[record.question]}: ${copy[record.correct ? 'correct' : 'incorrect']} · ${record.delaySeconds} ${copy.seconds} · ${copy[record.repeated ? 'repeated' : 'notRepeated']}`));
    }
    $('sample-records').append(details);
  }
}
