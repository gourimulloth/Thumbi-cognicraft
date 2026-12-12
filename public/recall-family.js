import { RECALL_COPY } from './recall.js';

export function renderRecallDashboard(language, doc = document, state = null, { loading = false, error = false } = {}) {
  const $ = id => doc.getElementById(id);
  const copy = RECALL_COPY[language];
  const week = state?.week || [];
  const weekly = state?.weekly;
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
  if ($('dashboard-load-status')) $('dashboard-load-status').textContent = error ? copy.loadError : loading ? copy.loading : '';
  $('recall-weekly').replaceChildren();
  const metrics = [
    [copy.weekly, weekly ? `${weekly.score} / 100 · ${copy[weekly.color]}` : copy.notAssessed],
    [copy.matched, weekly ? `${weekly.matches} / ${weekly.scored}` : copy.notAssessed],
    [copy.delay, weekly ? `${weekly.averageDelay} ${copy.seconds}` : copy.notAssessed],
    [copy.repeats, weekly ? `${weekly.repeated} / ${weekly.total}` : copy.notAssessed],
  ];
  for (const [label, value] of metrics) {
    const metric = element('div', '', 'recall-metric');
    metric.append(element('span', label), element('strong', value));
    $('recall-weekly').append(metric);
  }
  $('recall-chart').replaceChildren();
  $('sample-records').replaceChildren();
  for (const day of week) {
    const name = new Intl.DateTimeFormat(language === 'ml' ? 'ml-IN' : 'en-IN', {
      weekday: 'long', day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata',
    }).format(new Date(`${day.day}T12:00:00+05:30`));
    const score = day.score;
    const label = `${name} · ${score ? `${score.score} / 100 · ${copy[score.color]}` : copy.notAssessed}`;
    const row = element('li', '', `recall-day ${score?.color || ''}`);
    row.append(element('span', label));
    if (score) {
      const progress = element('progress', `${score.score} / 100`, 'recall-bar');
      progress.max = 100;
      progress.value = score.score;
      progress.setAttribute('aria-label', label);
      row.append(progress);
    }
    $('recall-chart').append(row);
    const counts = day.recall;
    const details = element('section', '', 'sample-day');
    details.append(element('h3', name));
    if (!counts?.total) details.append(element('p', copy.notAssessed));
    else {
      details.append(
        element('p', `${copy.checks}: ${counts.checks}`),
        element('p', `${copy.matched}: ${counts.matches} / ${counts.scored}`),
        element('p', `${copy.delay}: ${Math.round(counts.delayTotal / counts.total * 10) / 10} ${copy.seconds}`),
        element('p', `${copy.repeats}: ${counts.repeated} / ${counts.total}`),
      );
    }
    $('sample-records').append(details);
  }
}
