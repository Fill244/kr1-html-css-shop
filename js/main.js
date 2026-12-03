if (typeof initOrderModal === 'function') initOrderModal();
if (typeof initCatalog === 'function') initCatalog();
if (typeof renderCart === 'function') renderCart();
if (typeof updateCartCount === 'function') updateCartCount();
if (typeof initCartWidget === 'function') initCartWidget();
if (typeof initProductPage === 'function') initProductPage();

if (typeof initOrderValidation === 'function') {
  document.querySelectorAll('.order-form').forEach((form) => {
    initOrderValidation(form);
  });
}