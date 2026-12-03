function initOrderValidation(form) {
  if (!form) return;

  const successMessage = document.querySelector('#success-message');

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    form.querySelectorAll('[aria-invalid]').forEach((element) => {
      element.removeAttribute('aria-invalid');
    });
    form.querySelectorAll('.order-form__error').forEach((element) => element.remove());

    let isValid = true;
    const fields = form.querySelectorAll('input[required], select[required]');

    fields.forEach((field) => {
      let errorText = '';

      if (field.type === 'checkbox' && !field.checked) {
        errorText = 'Необходимо подтвердить согласие.';
      } else if (field.tagName === 'SELECT' && !field.value) {
        errorText = 'Выберите тему заявки.';
      } else if (!field.value.trim()) {
        errorText = 'Заполните это поле.';
      } else if (field.type === 'email' && !field.checkValidity()) {
        errorText = 'Введите корректный e-mail.';
      } else if (field.type === 'tel' && !/^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/.test(field.value)) {
        errorText = 'Используйте формат +7 (900) 000-00-00.';
      }

      if (errorText) {
        isValid = false;
        field.setAttribute('aria-invalid', 'true');

        const error = document.createElement('small');
        error.className = 'order-form__error';
        error.textContent = errorText;
        field.insertAdjacentElement('afterend', error);
      }
    });

    if (!isValid) {
      if (successMessage) {
        successMessage.hidden = true;
      }
      form.querySelector('[aria-invalid="true"]').focus();
      return;
    }

    if (successMessage) {
      successMessage.hidden = false;
      successMessage.textContent = 'Заявка успешно подготовлена.';
    }
    form.reset();
  });
}
