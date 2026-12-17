(() => {
  'use strict';

  const dataEl = document.getElementById('catalogData');
  if (!dataEl) return;
  const { products, packages } = JSON.parse(dataEl.textContent);
  const allItems = new Map([...products, ...packages].map(item => [item.id, item]));
  for (const product of products) {
    for (const variant of product.variants || []) {
      if (!allItems.has(variant.id)) {
        allItems.set(variant.id, {
          id: variant.id, title: variant.name, image: product.image,
          normalPrice: variant.normal, promoPrice: variant.promo
        });
      }
    }
  }

  const rupiah = amount => 'Rp ' + new Intl.NumberFormat('id-ID').format(amount);
  const escapeHtml = text => String(text ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const qs = selector => document.querySelector(selector);
  const detailDialog = qs('#detailDialog');
  const cartDialog = qs('#cartDialog');
  const confirmDialog = qs('#confirmDialog');
  const storageKey = 'ddn.cart.v2';
  let activeFilter = 'all';
  let selectedDetailId = null;
  let cart = [];
  let lastOrderText = '';
  let toastTimer;

  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (Array.isArray(saved)) cart = [...new Set(saved)].filter(id => allItems.has(id));
  } catch (_) { cart = []; }

  function notify(message) {
    const toast = qs('#toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2700);
  }

  function saveCart() {
    try { localStorage.setItem(storageKey, JSON.stringify(cart)); } catch (_) { /* private browsing */ }
  }

  function updateCartCount() {
    qs('#cartCount').textContent = cart.length;
    qs('#cartTitleCount').textContent = `(${cart.length})`;
    qs('#cartTrigger').setAttribute('aria-label', `Buka keranjang, ${cart.length} produk`);
  }

  function syncDialogLock() {
    document.body.classList.toggle('dialog-open', Boolean(document.querySelector('dialog[open]')));
  }

  function openDialog(dialog) {
    dialog.showModal();
    syncDialogLock();
  }

  function closeDialog(dialog) {
    if (dialog.open) dialog.close();
    syncDialogLock();
  }

  function applyFilters() {
    const query = qs('#productSearch').value.trim().toLocaleLowerCase('id');
    let visible = 0;
    document.querySelectorAll('.product-card').forEach(card => {
      const matchesCategory = activeFilter === 'all' || card.dataset.category === activeFilter;
      const matchesQuery = !query || card.dataset.search.toLocaleLowerCase('id').includes(query);
      card.hidden = !(matchesCategory && matchesQuery);
      if (!card.hidden) visible++;
    });
    qs('#catalogCount').textContent = `Menampilkan ${visible} produk`;
    qs('#emptyState').hidden = visible !== 0;
  }

  document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(chip => {
      const active = chip === button;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
    });
    applyFilters();
  }));
  qs('#productSearch').addEventListener('input', applyFilters);
  qs('#resetFilter').addEventListener('click', () => {
    activeFilter = 'all';
    qs('#productSearch').value = '';
    qs('[data-filter="all"]').click();
    qs('#productSearch').focus();
  });

  function showDetail(id) {
    const item = allItems.get(id);
    if (!item) return;
    selectedDetailId = id;
    const isPackage = packages.some(p => p.id === id);
    const list = isPackage ? item.features : item.details;
    const variants = item.variants || [];
    const variantHtml = variants.length ? `
      <label class="detail-variant" for="detailVariantSelect">Pilih paket atau file satuan
        <select id="detailVariantSelect">${variants.map(v => `<option value="${escapeHtml(v.id)}">${escapeHtml(v.name)} — ${rupiah(v.promo)}</option>`).join('')}</select>
      </label>` : '';
    const image = item.image || 'images/01-display-jasa-website.webp';
    qs('#detailContent').innerHTML = `
      <div class="detail-layout">
        <div class="detail-media">
          <img src="${escapeHtml(image)}" alt="Sampul ${escapeHtml(item.title)}" width="700" height="700" loading="lazy" decoding="async">
          <small>${escapeHtml(isPackage ? item.time : item.format || 'Produk digital via Google Drive')}</small>
        </div>
        <div class="detail-copy">
          <span>${escapeHtml(isPackage ? 'JASA PEMBUATAN WEBSITE' : item.catLabel || 'PRODUK DIGITAL')}</span>
          <h2 id="detailTitle">${escapeHtml(item.title)}</h2>
          <p>${escapeHtml(isPackage ? item.target : item.summary)}</p>
          <h3>${isPackage ? 'Yang termasuk dalam paket' : 'Isi dan manfaat produk'}</h3>
          <ul>${(list || item.perks || []).map(line => `<li>${escapeHtml(line)}</li>`).join('')}</ul>
          ${variantHtml}
          <div class="detail-price"><s id="detailOld">${rupiah(item.normalPrice)}</s><strong id="detailNew">${rupiah(item.promoPrice)}</strong></div>
          <div class="detail-actions"><button type="button" class="button button-outline" id="detailAdd">+ Keranjang</button><button type="button" class="button button-dark" id="detailBuy">Beli sekarang <svg class="icon" aria-hidden="true"><use href="#i-arrow"></use></svg></button></div>
        </div>
      </div>`;
    if (variants.length) {
      qs('#detailVariantSelect').addEventListener('change', event => {
        selectedDetailId = event.target.value;
        const selected = allItems.get(selectedDetailId);
        qs('#detailOld').textContent = rupiah(selected.normalPrice);
        qs('#detailNew').textContent = rupiah(selected.promoPrice);
      });
    }
    qs('#detailAdd').addEventListener('click', () => addToCart(selectedDetailId));
    qs('#detailBuy').addEventListener('click', () => {
      addToCart(selectedDetailId, true);
      closeDialog(detailDialog);
      showCart();
    });
    openDialog(detailDialog);
  }

  function addToCart(id, silent = false) {
    const item = allItems.get(id);
    if (!item) return;
    if (cart.includes(id)) {
      if (!silent) notify('Produk ini sudah ada di keranjang.');
      return;
    }
    cart.push(id);
    saveCart();
    updateCartCount();
    if (cartDialog.open) renderCart();
    if (!silent) notify(`${item.title} ditambahkan ke keranjang.`);
  }

  function removeFromCart(id) {
    cart = cart.filter(x => x !== id);
    saveCart();
    renderCart();
  }

  function renderCart() {
    updateCartCount();
    const items = qs('#cartItems');
    const checkout = qs('#checkoutBlock');
    const bottom = qs('#cartBottom');
    if (!cart.length) {
      items.innerHTML = `<div class="cart-empty"><div class="empty-bag"><svg class="icon" aria-hidden="true"><use href="#i-bag"></use></svg></div><h3>Keranjang masih kosong.</h3><p>Cari ebook, template, atau paket website yang pas untuk langkah berikutnya.</p><a class="button button-dark" href="#katalog" id="emptyBrowse">Jelajahi produk <svg class="icon" aria-hidden="true"><use href="#i-arrow"></use></svg></a></div>`;
      qs('#emptyBrowse').addEventListener('click', () => closeDialog(cartDialog));
      checkout.hidden = true;
      bottom.hidden = true;
      return;
    }
    let normal = 0;
    let promo = 0;
    items.innerHTML = cart.map(id => {
      const item = allItems.get(id);
      normal += item.normalPrice;
      promo += item.promoPrice;
      return `<div class="cart-item"><img src="${escapeHtml(item.image)}" alt="" width="65" height="65" loading="lazy"><div><strong>${escapeHtml(item.title)}</strong><span>${rupiah(item.promoPrice)}</span></div><button type="button" data-remove="${escapeHtml(item.id)}" aria-label="Hapus ${escapeHtml(item.title)} dari keranjang">Hapus</button></div>`;
    }).join('');
    qs('#totalNormal').textContent = rupiah(normal);
    qs('#totalDiscount').textContent = '−' + rupiah(normal - promo);
    qs('#totalPay').textContent = rupiah(promo);
    checkout.hidden = false;
    bottom.hidden = false;
  }

  function showCart() {
    renderCart();
    if (!cartDialog.open) openDialog(cartDialog);
  }

  qs('#cartTrigger').addEventListener('click', showCart);
  document.addEventListener('click', event => {
    const detail = event.target.closest('[data-detail]');
    const add = event.target.closest('[data-add]');
    const buy = event.target.closest('[data-buy]');
    const remove = event.target.closest('[data-remove]');
    if (detail) showDetail(detail.dataset.detail);
    if (add) addToCart(add.dataset.add);
    if (buy) { addToCart(buy.dataset.buy, true); showCart(); }
    if (remove) removeFromCart(remove.dataset.remove);
  });

  document.querySelectorAll('[data-close-dialog]').forEach(button => {
    button.addEventListener('click', () => closeDialog(button.closest('dialog')));
  });
  [detailDialog, cartDialog, confirmDialog].forEach(dialog => {
    dialog.addEventListener('close', syncDialogLock);
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeDialog(dialog);
    });
  });

  function syncPayment() {
    const value = qs('input[name="payment"]:checked').value;
    qs('#payQris').hidden = value !== 'QRIS';
    qs('#payBca').hidden = value !== 'Transfer BCA';
  }
  document.querySelectorAll('input[name="payment"]').forEach(radio => radio.addEventListener('change', syncPayment));

  async function copyText(text, successMessage) {
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
      else {
        const field = document.createElement('textarea');
        field.value = text;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.left = '-9999px';
        document.body.appendChild(field);
        field.select();
        const success = document.execCommand('copy');
        field.remove();
        if (!success) throw new Error('Copy failed');
      }
      notify(successMessage);
    } catch (_) { notify('Tidak bisa menyalin otomatis. Silakan salin teks secara manual.'); }
  }
  qs('#copyBank').addEventListener('click', () => copyText('0670059464', 'Nomor rekening BCA berhasil disalin.'));
  qs('#copyOrder').addEventListener('click', () => copyText(lastOrderText, 'Teks pesanan berhasil disalin.'));

  qs('#checkoutForm').addEventListener('submit', event => {
    event.preventDefault();
    if (!cart.length) return;
    const name = qs('#buyerName').value.trim();
    const email = qs('#buyerEmail').value.trim();
    if (!name || !email) { qs('#checkoutForm').reportValidity(); return; }
    const note = qs('#buyerNote').value.trim();
    const payment = qs('input[name="payment"]:checked').value;
    const code = 'DDN-' + Date.now().toString(36).slice(-6).toUpperCase();
    const normal = cart.reduce((sum, id) => sum + allItems.get(id).normalPrice, 0);
    const total = cart.reduce((sum, id) => sum + allItems.get(id).promoPrice, 0);
    const lines = cart.map((id, i) => `${i + 1}. ${allItems.get(id).title} — ${rupiah(allItems.get(id).promoPrice)}`).join('\n');
    const paymentInfo = payment === 'QRIS'
      ? `QRIS — penerima DAPUR DIGITAL NGAWI. Nominal ${rupiah(total)} (diisi manual).`
      : `Transfer BCA 0670059464 a.n. Irpan Kurniawan. Nominal ${rupiah(total)}.`;
    lastOrderText = `Halo Admin Dapur Digital Ngawi, saya ingin memesan:\n\nKode pesanan: ${code}\n${lines}\n\nHarga normal: ${rupiah(normal)}\nDiskon 20%: -${rupiah(normal - total)}\nTOTAL BAYAR: ${rupiah(total)}\n\nNama: ${name}\nEmail untuk akses: ${email}\nMetode bayar: ${payment}${note ? `\nCatatan: ${note}` : ''}\n\n${paymentInfo}\nSaya akan mengirim bukti pembayaran setelah membayar. Mohon konfirmasi pesanannya. Terima kasih!`;
    qs('#orderPreview').textContent = lastOrderText;
    qs('#sendWhatsApp').href = `https://wa.me/62895337640337?text=${encodeURIComponent(lastOrderText)}`;
    closeDialog(cartDialog);
    openDialog(confirmDialog);
  });

  const toggle = qs('#menuToggle');
  const menu = qs('#primary-nav');
  function setMenu(open) {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    toggle.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
  }
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) && !toggle.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') setMenu(false); });
  window.addEventListener('resize', () => { if (window.innerWidth > 900) setMenu(false); });

  qs('#year').textContent = new Date().getFullYear();
  updateCartCount();
  syncPayment();
})();
