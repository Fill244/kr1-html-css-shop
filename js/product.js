function initProductPage() {
  const requestedId = new URLSearchParams(window.location.search).get('id');
  const product = requestedId === null
    ? products[0]
    : products.find((item) => item.id === Number(requestedId));
  const details = document.querySelector('#product-details');
  const message = document.querySelector('#product-message');

  if (!product || !details) {
    if (message) message.textContent = 'Товар не найден. Вернитесь в каталог и выберите другой товар.';
    if (details) details.hidden = true;
    return;
  }

  document.title = `${product.title} — Учебный интернет-магазин`;
  document.querySelector('#product-title').textContent = product.title;
  document.querySelector('#product-description').textContent = product.description;
  document.querySelector('#product-image').src = product.image;
  document.querySelector('#product-image').alt = product.title;
  document.querySelector('#product-price').textContent = `Цена: ${formatPrice(product.price)}`;
  document.querySelector('#product-category').textContent = product.category;
  document.querySelector('#product-table-price').textContent = formatPrice(product.price);
  document.querySelector('#product-availability').textContent = product.isAvailable
    ? 'В наличии'
    : 'Нет в наличии';

  const addButton = document.querySelector('#product-add-to-cart');
  if (addButton) {
    addButton.disabled = !product.isAvailable;
    addButton.textContent = product.isAvailable ? 'Добавить в корзину' : 'Нет в наличии';
    addButton.addEventListener('click', () => {
      window.shopCart.add(product.id);
      addButton.textContent = 'Добавлено в корзину';
    });
  }
}
