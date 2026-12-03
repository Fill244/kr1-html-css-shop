function initOrderModal() {
  const orderDialog = document.querySelector('#order-dialog');
  if (!orderDialog) return;

  const closeDialogButton = document.querySelector('#close-order-dialog');
  const closeDialogIconButton = document.querySelector('#close-order-dialog-icon');
  const selectedProductInput = document.querySelector('#selected-product');
  const dialogProductName = document.querySelector('#order-dialog-product-name');

  document.querySelectorAll('.product-card__button[data-product]').forEach((button) => {
    button.addEventListener('click', () => {
      const productName = button.dataset.product;
      if (selectedProductInput) selectedProductInput.value = productName;
      if (dialogProductName) dialogProductName.textContent = productName;
      orderDialog.showModal();
    });
  });

  if (closeDialogButton) closeDialogButton.addEventListener('click', () => orderDialog.close());
  if (closeDialogIconButton) closeDialogIconButton.addEventListener('click', () => orderDialog.close());

  orderDialog.addEventListener('click', (event) => {
    const rect = orderDialog.getBoundingClientRect();
    const isOutside =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;
    if (isOutside) orderDialog.close();
  });
}
