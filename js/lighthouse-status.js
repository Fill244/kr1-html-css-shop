const workflowUrl = 'https://github.com/Fill244/kr1-html-css-shop/actions/workflows/lighthouse.yml';
const workflowRunsUrl = 'https://api.github.com/repos/Fill244/kr1-html-css-shop/actions/workflows/lighthouse.yml/runs?branch=main&per_page=1';
const statusWidgets = [...document.querySelectorAll('[data-lighthouse-status]')];

function updateLighthouseStatus(state, message, reportUrl = workflowUrl) {
  statusWidgets.forEach((widget) => {
    widget.dataset.state = state;
    widget.querySelector('.lighthouse-status__value').textContent = message;
    widget.querySelector('.lighthouse-status__link').href = reportUrl;
  });
}

async function loadLighthouseStatus() {
  try {
    const response = await fetch(workflowRunsUrl, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store'
    });

    if (response.status === 404) {
      updateLighthouseStatus('waiting', 'Ожидает публикации workflow');
      return;
    }

    if (!response.ok) {
      throw new Error(`GitHub Actions API вернул HTTP ${response.status}.`);
    }

    const result = await response.json();
    if (!Array.isArray(result.workflow_runs)) {
      throw new Error('В ответе GitHub Actions отсутствует список запусков.');
    }

    const [latestRun] = result.workflow_runs;
    if (!latestRun) {
      updateLighthouseStatus('waiting', 'Ожидает первый аудит');
      return;
    }

    const reportUrl = latestRun.html_url || workflowUrl;
    if (latestRun.status !== 'completed') {
      updateLighthouseStatus('running', 'Аудит выполняется', reportUrl);
      return;
    }

    const conclusions = {
      success: ['success', 'Порог Lighthouse пройден'],
      failure: ['failure', 'Аудит не пройден'],
      cancelled: ['waiting', 'Аудит отменён'],
      timed_out: ['failure', 'Превышено время аудита']
    };
    const [state, message] = conclusions[latestRun.conclusion] || [
      'waiting',
      'Аудит завершён'
    ];

    updateLighthouseStatus(state, message, reportUrl);
  } catch (error) {
    console.error('Не удалось загрузить статус Lighthouse из GitHub Actions.', error);
    updateLighthouseStatus('unavailable', 'Статус временно недоступен');
  }
}

if (statusWidgets.length > 0) {
  loadLighthouseStatus();
  window.setInterval(loadLighthouseStatus, 5 * 60 * 1000);
}
