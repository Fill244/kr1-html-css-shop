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
    if (!popover.hidden && !event.target.closest('.cart-widget')) {
      setOpen(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setOpen(false);
  });
}

window.shopCart = {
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
  remove(productId) {
    writeCart(readCart().filter((item) => item.id !== productId));
  },
  clear() {
    writeCart([]);
  }
};

function renderCart() {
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

    const quantity = document.createElement('p');
    quantity.textContent = `Количество: ${cartItem.quantity}`;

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
