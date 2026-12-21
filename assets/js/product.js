document.addEventListener('DOMContentLoaded', function () {
    const page = document.querySelector('.ssa-pdp');
    if (!page) return;
    const image = document.getElementById('ssaPdpMainImage');
    const thumbnails = document.querySelectorAll('[data-gallery-src]');
    thumbnails.forEach(button => button.addEventListener('click', function () {
        image.src = button.dataset.gallerySrc;
        image.alt = button.dataset.galleryAlt;
        thumbnails.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    }));
    const zoom = document.getElementById('ssaPdpImageDialog');
    const zoomTrigger = document.querySelector('.ssa-pdp-zoom');
    zoomTrigger.addEventListener('click', function () {
        const large = document.getElementById('ssaPdpZoomImage'); large.src = image.src; large.alt = image.alt; zoom.showModal(); document.body.classList.add('ssa-drawer-lock'); document.getElementById('ssaPdpZoomClose').focus();
    });
    document.getElementById('ssaPdpZoomClose').addEventListener('click', () => zoom.close());
    zoom.addEventListener('close', function () { document.body.classList.remove('ssa-drawer-lock'); zoomTrigger.focus(); });
    zoom.addEventListener('click', function (event) { if (event.target !== zoom) return; const bounds = zoom.getBoundingClientRect(); if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) zoom.close(); });
    const quantity = document.getElementById('ssaPdpQuantity');
    const decrease = document.getElementById('ssaPdpDecrease'); const increase = document.getElementById('ssaPdpIncrease');
    function clamp() { const value = Math.min(99, Math.max(1, Math.floor(Number(quantity.value) || 1))); quantity.value = value; decrease.disabled = value === 1; increase.disabled = value === 99; return value; }
    decrease.addEventListener('click', function () { quantity.value = clamp() - 1; clamp(); });
    increase.addEventListener('click', function () { quantity.value = clamp() + 1; clamp(); });
    quantity.addEventListener('change', clamp); clamp();
    const current = page.dataset.currentProduct;
    const known = ['ayushakti-capsule', 'ayushakti-powder', 'ayushakti-juice', 'ayupulse-wrs'];
    let history = [];
    try { const saved = JSON.parse(localStorage.getItem('ssa-recent-products') || '[]'); if (Array.isArray(saved)) history = [...new Set(saved.filter(id => known.includes(id)))]; } catch { /* Browsing history is optional. */ }
    const recent = history.filter(id => id !== current);
    const host = document.getElementById('ssaRecentProducts');
    const cards = Array.from(host.children);
    cards.forEach(card => { card.hidden = !recent.includes(card.dataset.productId); });
    recent.forEach(id => { const card = cards.find(item => item.dataset.productId === id); if (card) host.append(card); });
    document.getElementById('ssaRecentlyViewed').hidden = recent.length === 0;
    try { localStorage.setItem('ssa-recent-products', JSON.stringify([current, ...history.filter(id => id !== current)].slice(0, 4))); } catch { /* The page still works without saved history. */ }
});
