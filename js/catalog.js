function initCatalog() {
  const container = document.querySelector('#catalog-products');
  const searchInput = document.querySelector('#catalog-search');
  const categorySelect = document.querySelector('#catalog-category');
  const sortSelect = document.querySelector('#catalog-sort');
  const countElement = document.querySelector('#catalog-count');

  if (!container || !searchInput || !categorySelect || !sortSelect) return;

  const renderProducts = () => {
    const query = searchInput.value.trim().toLowerCase();
    const category = categorySelect.value;

    const filteredProducts = products.filter((product) => {
      const matchesTitle = product.title.toLowerCase().includes(query);
      const matchesCategory = category === 'all' || product.category === category;
      return matchesTitle && matchesCategory;
    });

    const sortedProducts = [...filteredProducts].sort((first, second) => {
      if (sortSelect.value === 'price-asc') return first.price - second.price;
      if (sortSelect.value === 'price-desc') return second.price - first.price;
      return first.title.localeCompare(second.title, 'ru');
    });

    container.replaceChildren();

    if (countElement) {
      countElement.textContent = `Найдено товаров: ${sortedProducts.length}`;
    }

    if (sortedProducts.length === 0) {
      const emptyState = document.createElement('div');
      emptyState.className = 'catalog-empty';

      const emptyTitle = document.createElement('h3');
      emptyTitle.textContent = 'Товары не найдены';

      const emptyText = document.createElement('p');
      emptyText.textContent = 'Измените поисковый запрос или выберите другую категорию.';

      const resetButton = document.createElement('button');
      resetButton.type = 'button';
      resetButton.className = 'button button--secondary';
      resetButton.textContent = 'Сбросить фильтры';
      resetButton.addEventListener('click', () => {
        searchInput.value = '';
        categorySelect.value = 'all';
        sortSelect.value = 'default';
        renderProducts();
      });

      emptyState.append(emptyTitle, emptyText, resetButton);
      container.append(emptyState);
      return;
    }

    sortedProducts.forEach((product) => {
      const card = document.createElement('article');
      card.className = 'product-card';
      if (!product.isAvailable) card.classList.add('product-card--unavailable');

      const image = document.createElement('img');
      image.className = 'product-card__image';
      image.src = product.image;
      image.alt = product.title;
      image.width = 640;
      image.height = 480;
      image.loading = 'lazy';

      const title = document.createElement('h3');
      title.className = 'product-card__title';
      title.textContent = product.title;

      const categoryLabel = document.createElement('span');
      categoryLabel.className = 'product-card__category';
      categoryLabel.textContent = product.category;

      const description = document.createElement('p');
      description.className = 'product-card__description';
      description.textContent = product.description;

      const price = document.createElement('p');
      price.className = 'product-card__price';
      price.textContent = `Цена: ${formatPrice(product.price)}`;

      const detailsLink = document.createElement('a');
      detailsLink.className = 'product-card__details-link';
      detailsLink.href = `product.html?id=${product.id}`;
      detailsLink.append(image, categoryLabel, title, description, price);

      if (product.isAvailable) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'button button--primary product-card__button';
        button.textContent = 'В корзину';
        button.addEventListener('click', () => {
          window.shopCart.add(product.id);
        });
        card.append(detailsLink, button);
      } else {
        const unavailable = document.createElement('button');
        unavailable.type = 'button';
        unavailable.className = 'button button--primary product-card__button';
        unavailable.textContent = 'Нет в наличии';
        unavailable.disabled = true;
        card.append(detailsLink, unavailable);
      }

      container.append(card);
    });
  };

  searchInput.addEventListener('input', renderProducts);
  categorySelect.addEventListener('change', renderProducts);
  sortSelect.addEventListener('change', renderProducts);
  renderProducts();
}
