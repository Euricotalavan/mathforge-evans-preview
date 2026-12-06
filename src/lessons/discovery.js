// Enhancement for optional predictions. The answer stays usable as native details.
for (const activity of document.querySelectorAll('[data-discovery]')) {
  const check = activity.querySelector('[data-check]');
  const predict = activity.querySelector('[data-predict]');
  const feedback = activity.querySelector('[data-feedback]');
  const inputs = [...activity.querySelectorAll('[data-choice], [data-prediction]')];
  const closeOnOpen = check.dataset.closeOnOpen;

  if (predict) {
    predict.hidden = false;
    predict.addEventListener('click', () => {
      const choice = activity.querySelector('select[data-choice] option:checked');
      const answers = inputs.filter(input => input.value.trim() !== '');
      if (feedback) {
        feedback.textContent = choice?.dataset.reply ?? (answers.length
          ? '用展開的核對比對你的推導。'
          : '可以先從下面的核對開始。');
      }
      check.open = true;
      check.querySelector('summary').focus({preventScroll:true});
    });
  }
  if (closeOnOpen) {
    check.addEventListener('toggle', () => {
      if (check.open) {
        for (const item of document.querySelectorAll(closeOnOpen)) item.open = false;
      }
    });
  }
  if (activity.hasAttribute('data-weight')) {
    const n = activity.querySelector('[data-dimension]');
    const alpha = activity.querySelector('[data-power]');
    const show = () => {
      const exponent = Number(alpha.value);
      activity.querySelector('[data-power-value]').value = exponent;
      activity.querySelector('[data-derivative-coefficient]').value = Number(n.value) - 1 - 2 * exponent;
      activity.querySelector('[data-value-coefficient]').value = exponent === 0 || exponent === 1 ? 0 : -exponent * (exponent - 1);
    };
    for (const parameter of [n, alpha]) parameter.addEventListener('input', () => {
      show();
      check.open = false;
      if (feedback) feedback.textContent = '';
    });
    show();
  }
}
