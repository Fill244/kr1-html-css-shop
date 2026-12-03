const CART_KEY = 'kr4-gaming-shop-cart';

function readCart() {
  try {
    const cart = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(cart) ? cart : [];
  } catch (error) {
    return [];
  }
}

function writeCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
  renderCart();
}

function updateCartCount() {
  const cartCount = document.querySelector('#cart-count');
  if (!cartCount) return;
  const quantity = readCart().reduce((sum, item) => sum + item.quantity, 0);
  cartCount.textContent = String(quantity);
}

function createQuantityStepper(product, quantity) {
  const stepper = document.createElement('div');
  stepper.className = 'quantity-stepper';
  stepper.setAttribute('role', 'group');
  stepper.setAttribute('aria-label', `Количество товара ${product.title}`);

  const decreaseButton = document.createElement('button');
  decreaseButton.type = 'button';
  decreaseButton.className = 'quantity-stepper__button';
  decreaseButton.dataset.cartAction = 'decrease';
  decreaseButton.dataset.productId = String(product.id);
  decreaseButton.setAttribute('aria-label', `Уменьшить количество: ${product.title}`);
  decreaseButton.textContent = '−';

  const quantityValue = document.createElement('span');
  quantityValue.className = 'quantity-stepper__value';
  quantityValue.setAttribute('aria-live', 'polite');
  quantityValue.textContent = String(quantity);

  const increaseButton = document.createElement('button');
  increaseButton.type = 'button';
  increaseButton.className = 'quantity-stepper__button';
  increaseButton.dataset.cartAction = 'add';
  increaseButton.dataset.productId = String(product.id);
  increaseButton.setAttribute('aria-label', `Увеличить количество: ${product.title}`);
  increaseButton.textContent = '+';
  increaseButton.disabled = !product.isAvailable;

  stepper.append(decreaseButton, quantityValue, increaseButton);
  return stepper;
}

function renderProductQuantityControls() {
  document.querySelectorAll('.product-quantity-control').forEach((container) => {
    const productId = Number(container.dataset.productId);
    const product = products.find((item) => item.id === productId);
    if (!product) return;

    const quantity = window.shopCart.quantity(productId);
    if (quantity > 0) {
      const inCart = document.createElement('div');
      inCart.className = 'product-quantity-control__in-cart';

      const status = document.createElement('span');
      status.className = 'product-quantity-control__status';
      status.textContent = 'В корзине';

      inCart.append(status, createQuantityStepper(product, quantity));
      container.replaceChildren(inCart);
      return;
    }

    const addButton = document.createElement('button');
    addButton.type = 'button';
    addButton.className = 'button button--primary product-card__button';
    addButton.dataset.cartAction = 'add';
    addButton.dataset.productId = String(product.id);
    addButton.textContent = product.isAvailable ? 'В корзину' : 'Нет в наличии';
    addButton.disabled = !product.isAvailable;
    container.replaceChildren(addButton);
  });
}

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest('button[data-cart-action]');
  if (!button) return;

  const productId = Number(button.dataset.productId);
  if (button.dataset.cartAction === 'decrease') {
    window.shopCart.decrease(productId);
  } else {
    window.shopCart.add(productId);
  }
});

function initCartWidget() {
  const toggle = document.querySelector('#cart-toggle');
  const popover = document.querySelector('#cart-popover');
  const closeButton = document.querySelector('#cart-close');
  if (!toggle || !popover) return;

  const setOpen = (isOpen) => {
    popover.hidden = !isOpen;
    toggle.setAttribute('aria-expanded', String(isOpen));
  };

  toggle.addEventListener('click', () => {
    setOpen(popover.hidden);
  });

  if (closeButton) {
    closeButton.addEventListener('click', () => setOpen(false));
  }

  document.addEventListener('click', (event) => {
    const clickedInsideWidget = event.composedPath().some((target) => (
      target instanceof Element && target.matches('.cart-widget')
    ));
    if (!popover.hidden && !clickedInsideWidget) {
      setOpen(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setOpen(false);
  });
}

window.shopCart = {
  quantity(productId) {
    const item = readCart().find((cartItem) => cartItem.id === productId);
    return item ? item.quantity : 0;
  },
  add(productId) {
    const cart = readCart();
    const item = cart.find((cartItem) => cartItem.id === productId);
    if (item) {
      item.quantity += 1;
    } else {
      cart.push({ id: productId, quantity: 1 });
    }
    writeCart(cart);
  },
  decrease(productId) {
    const cart = readCart();
    const item = cart.find((cartItem) => cartItem.id === productId);
    if (!item) return;

    if (item.quantity <= 1) {
      writeCart(cart.filter((cartItem) => cartItem.id !== productId));
      return;
    }

    item.quantity -= 1;
    writeCart(cart);
  },
  remove(productId) {
    writeCart(readCart().filter((item) => item.id !== productId));
  },
  clear() {
    writeCart([]);
  }
};

function renderCart() {
  renderProductQuantityControls();

  const container = document.querySelector('#cart-items');
  const totalElement = document.querySelector('#cart-total');
  const miniContainer = document.querySelector('#mini-cart-items');
  const miniTotalElement = document.querySelector('#mini-cart-total');

  const cart = readCart();
  const fullCartElementsExist = container && totalElement;
  if (fullCartElementsExist) container.replaceChildren();
  if (miniContainer) miniContainer.replaceChildren();

  if (cart.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'cart-empty';
    empty.textContent = 'Корзина пуста.';
    if (fullCartElementsExist) {
      container.append(empty);
      totalElement.textContent = formatPrice(0);
    }
    if (miniContainer) {
      const miniEmpty = document.createElement('p');
      miniEmpty.className = 'cart-empty';
      miniEmpty.textContent = 'Корзина пока пуста.';
      miniContainer.append(miniEmpty);
    }
    if (miniTotalElement) miniTotalElement.textContent = formatPrice(0);
    return;
  }

  let total = 0;
  cart.forEach((cartItem) => {
    const product = products.find((item) => item.id === cartItem.id);
    if (!product) return;
    total += product.price * cartItem.quantity;

    const row = document.createElement('article');
    row.className = 'cart-item';

    const title = document.createElement('h3');
    title.textContent = product.title;

    const quantity = createQuantityStepper(product, cartItem.quantity);

    const price = document.createElement('p');
    price.textContent = `Сумма: ${formatPrice(product.price * cartItem.quantity)}`;

    row.append(title, quantity, price);
    if (fullCartElementsExist) {
      const fullRow = row.cloneNode(true);
      const fullRemoveButton = document.createElement('button');
      fullRemoveButton.type = 'button';
      fullRemoveButton.className = 'button button--secondary';
      fullRemoveButton.textContent = 'Удалить';
      fullRemoveButton.addEventListener('click', () => window.shopCart.remove(product.id));
      fullRow.append(fullRemoveButton);
      container.append(fullRow);
    }
    if (miniContainer) {
      const miniRow = row.cloneNode(true);
      const miniRemoveButton = document.createElement('button');
      miniRemoveButton.type = 'button';
      miniRemoveButton.className = 'cart-popover__remove';
      miniRemoveButton.textContent = 'Удалить';
      miniRemoveButton.addEventListener('click', () => window.shopCart.remove(product.id));
      miniRow.append(miniRemoveButton);
      miniContainer.append(miniRow);
    }
  });

  if (fullCartElementsExist) totalElement.textContent = formatPrice(total);
  if (miniTotalElement) miniTotalElement.textContent = formatPrice(total);
}
