document.addEventListener('DOMContentLoaded', function () {
    const catalog = [
        { id: 'ayushakti-capsule', name: 'Ayushakti Capsule', price: 2845, size: '60 capsules', format: 'capsules', photo: 'assets/images/products/ayusahkti-capsule.png' },
        { id: 'ayushakti-powder', name: 'Ayushakti Powder', price: 2245, size: '100 g', format: 'powder', photo: 'assets/images/products/ayusakti-powder1.png' },
        { id: 'ayushakti-juice', name: 'Ayushakti Juice', price: 7845, size: '450 ml', format: 'juice', photo: 'assets/images/products/ayusakkti-juice1.png' },
        { id: 'ayupulse-wrs', name: 'Ayupulse WRS', price: 1490, size: '200 g', format: 'wrs', photo: 'assets/images/products/ayusakti-wrs1.png' }
    ];
    const find = id => catalog.find(product => product.id === id);
    const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
    function read(key) {
        try { const value = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(value) ? value : []; }
        catch { return []; }
    }
    function cleanCart(items) {
        const quantities = new Map();
        items.forEach(item => {
            if (!item || !find(item.id) || !Number.isInteger(item.quantity) || item.quantity < 1) return;
            quantities.set(item.id, Math.min(99, (quantities.get(item.id) || 0) + item.quantity));
        });
        return Array.from(quantities, ([id, quantity]) => ({ id, quantity }));
    }
    let cart = cleanCart(read('ssa-cart'));
    let wishlist = [...new Set(read('ssa-wishlist').filter(id => find(id)))];
    let persisted = true;
    function save() {
        try {
            localStorage.setItem('ssa-cart', JSON.stringify(cart.map(item => ({ ...item, name: find(item.id).name, price: find(item.id).price }))));
            localStorage.setItem('ssa-wishlist', JSON.stringify(wishlist));
            persisted = true;
        } catch { persisted = false; }
        window.dispatchEvent(new Event('ssa:commerce-change'));
    }
    let status = document.getElementById('ssaShopStatus');
    if (!status) {
        status = document.createElement('p'); status.className = 'ssa-sr-only'; status.setAttribute('role', 'status'); document.body.append(status);
    }
    const dialog = document.createElement('dialog');
    dialog.className = 'ssa-shopping-drawer';
    dialog.setAttribute('aria-labelledby', 'ssaDrawerTitle');
    dialog.innerHTML = '<div class="ssa-drawer-heading"><div><p>Shree Siddham Ayurveda</p><h2 id="ssaDrawerTitle">Your cart</h2></div><button type="button" class="ssa-drawer-close" aria-label="Close panel">&times;</button></div><div class="ssa-drawer-body"></div><div class="ssa-drawer-footer"></div><p class="ssa-drawer-status" role="status"></p>';
    document.body.append(dialog);
    const body = dialog.querySelector('.ssa-drawer-body');
    const footer = dialog.querySelector('.ssa-drawer-footer');
    const drawerStatus = dialog.querySelector('.ssa-drawer-status');
    let mode = 'cart';
    let opener;
    function announce(message) {
        const text = message + (persisted ? '' : ' Changes are saved for this visit only.');
        status.textContent = text;
        drawerStatus.textContent = text;
    }
    function image(product) { return product.photo; }
    function renderDrawer() {
        dialog.querySelector('h2').textContent = mode === 'cart' ? 'Your shopping cart' : 'Your wishlist';
        const items = mode === 'cart' ? cart : wishlist.map(id => ({ id }));
        if (!items.length) {
            body.innerHTML = '<div class="ssa-drawer-empty"><i class="fa-' + (mode === 'cart' ? 'solid fa-bag-shopping' : 'regular fa-heart') + '" aria-hidden="true"></i><h3>' + (mode === 'cart' ? 'Your cart is waiting' : 'Keep your favourites close') + '</h3><p>' + (mode === 'cart' ? 'Discover a little everyday wellness and add your first product.' : 'Tap the heart on a product to save it here.') + '</p><a href="shop.html">Explore the shop &rarr;</a></div>';
            footer.innerHTML = ''; return;
        }
        body.innerHTML = items.map(item => {
            const p = find(item.id);
            const controls = mode === 'cart'
                ? '<div class="ssa-drawer-quantity" aria-label="Quantity for ' + p.name + '"><button type="button" data-action="decrease" aria-label="Decrease ' + p.name + ' quantity" ' + (item.quantity === 1 ? 'disabled' : '') + '>&minus;</button><span>' + item.quantity + '</span><button type="button" data-action="increase" aria-label="Increase ' + p.name + ' quantity" ' + (item.quantity === 99 ? 'disabled' : '') + '>+</button></div><strong>' + money(p.price * item.quantity) + '</strong>'
                : '<button type="button" class="ssa-drawer-add" data-action="add">Add to cart +</button>';
            return '<article class="ssa-drawer-item" data-item="' + p.id + '"><img src="' + image(p) + '" alt="' + p.name + ' product packaging" width="84" height="100"><div class="ssa-drawer-item-copy"><h3>' + p.name + '</h3><p>' + p.size + ' &middot; ' + money(p.price) + '</p><div class="ssa-drawer-item-controls">' + controls + '</div><button type="button" class="ssa-drawer-remove" data-action="remove" aria-label="Remove ' + p.name + '">Remove</button></div></article>';
        }).join('');
        footer.innerHTML = mode === 'cart'
            ? '<div class="ssa-drawer-subtotal"><span>Subtotal</span><strong>' + money(cart.reduce((sum, item) => sum + find(item.id).price * item.quantity, 0)) + '</strong></div><p>Checkout and delivery options are not available yet. Your cart is saved in this browser.</p><a href="shop.html" class="ssa-drawer-continue">Continue shopping &rarr;</a>'
            : '<p>Your favourites are saved in this browser.</p><a href="shop.html" class="ssa-drawer-continue">Keep exploring &rarr;</a>';
    }
    function render() {
        const count = cart.reduce((sum, item) => sum + item.quantity, 0);
        document.querySelectorAll('.ssa-cart-count').forEach(el => { el.textContent = count; });
        document.querySelectorAll('[data-shop-panel="cart"]').forEach(el => el.setAttribute('aria-label', 'Shopping cart, ' + count + ' items'));
        document.querySelectorAll('[data-shop-panel="wishlist"]').forEach(el => el.setAttribute('aria-label', 'Wishlist, ' + wishlist.length + ' items'));
        document.querySelectorAll('.ssa-product-card').forEach(card => {
            const p = find(card.dataset.productId); if (!p) return;
            const wish = card.querySelector('.ssa-product-wish'); const selected = wishlist.includes(p.id);
            wish.setAttribute('aria-pressed', String(selected));
            wish.setAttribute('aria-label', (selected ? 'Remove ' : 'Save ') + p.name + (selected ? ' from wishlist' : ' to wishlist'));
            card.querySelector('.ssa-product-add').setAttribute('aria-label', 'Add ' + p.name + ' to cart');
        });
        if (dialog.open) renderDrawer();
    }
    function add(id, quantity = 1) {
        quantity = Math.max(1, Math.min(99, Math.floor(Number(quantity) || 1)));
        const item = cart.find(item => item.id === id);
        if (item && item.quantity >= 99) { announce('Maximum quantity is 99 per product.'); return; }
        if ((item?.quantity || 0) + quantity > 99) { announce('Maximum quantity is 99 per product. Choose a smaller quantity.'); return false; }
        if (item) item.quantity += quantity; else cart.push({ id, quantity });
        save(); render(); announce(quantity + ' × ' + find(id).name + ' added to cart.');
        return true;
    }
    function openPanel(type, trigger) {
        mode = type; opener = trigger; drawerStatus.textContent = '';
        const mobileClose = document.getElementById('ssaMenuClose');
        if (document.getElementById('ssaMobileSidebar')?.classList.contains('ssa-open')) mobileClose?.click();
        renderDrawer();
        if (!dialog.open) dialog.showModal();
        document.body.classList.add('ssa-drawer-lock');
        dialog.querySelector('.ssa-drawer-close').focus();
    }
    document.addEventListener('click', function (event) {
        const trigger = event.target.closest('[data-shop-panel]');
        if (trigger) { event.preventDefault(); openPanel(trigger.dataset.shopPanel, trigger); return; }
        const card = event.target.closest('.ssa-product-card');
        if (!card || !find(card.dataset.productId)) return;
        const id = card.dataset.productId;
        if (event.target.closest('.ssa-product-add')) {
            const quantity = card.querySelector('#ssaPdpQuantity')?.value || 1;
            if (add(id, quantity)) openPanel('cart', event.target.closest('button'));
        }
        if (event.target.closest('.ssa-product-wish')) {
            wishlist = wishlist.includes(id) ? wishlist.filter(value => value !== id) : [...wishlist, id];
            save(); render(); announce(find(id).name + (wishlist.includes(id) ? ' saved to wishlist.' : ' removed from wishlist.'));
        }
    });
    dialog.querySelector('.ssa-drawer-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', function (event) {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    dialog.addEventListener('close', function () {
        document.body.classList.remove('ssa-drawer-lock');
        if (opener?.isConnected) opener.focus();
    });
    body.addEventListener('click', function (event) {
        const button = event.target.closest('[data-action]'); if (!button) return;
        const id = button.closest('[data-item]').dataset.item; const action = button.dataset.action;
        if (action === 'add') { add(id); return; }
        if (action === 'remove') {
            if (mode === 'cart') cart = cart.filter(item => item.id !== id);
            else wishlist = wishlist.filter(value => value !== id);
        } else {
            const item = cart.find(item => item.id === id); if (!item) return;
            item.quantity = Math.max(1, Math.min(99, item.quantity + (action === 'increase' ? 1 : -1)));
        }
        save(); render(); announce(action === 'remove' ? find(id).name + ' removed.' : 'Quantity updated.');
        const target = body.querySelector('[data-item="' + id + '"] [data-action="' + action + '"]:not(:disabled)') || body.querySelector('button, a') || dialog.querySelector('.ssa-drawer-close');
        target.focus();
    });
    window.addEventListener('storage', function (event) {
        if (event.key !== 'ssa-cart' && event.key !== 'ssa-wishlist' && event.key !== null) return;
        cart = cleanCart(read('ssa-cart')); wishlist = [...new Set(read('ssa-wishlist').filter(id => find(id)))]; render();
    });
    document.querySelectorAll('.ssa-product-card').forEach(card => {
        const sale = Number(card.dataset.price); const original = Number(card.dataset.originalPrice);
        if (!Number.isFinite(original) || original <= sale || sale <= 0) return;
        const old = card.querySelector('.ssa-product-original'); const badge = card.querySelector('.ssa-product-discount');
        old.textContent = money(original); badge.textContent = 'Save ' + Math.round((original - sale) / original * 100) + '%'; old.hidden = badge.hidden = false;
    });
    const grid = document.getElementById('ssaShopGrid');
    if (grid) {
        const cards = Array.from(grid.children); const filters = document.querySelector('.ssa-shop-filters'); let format = 'all';
        const search = document.getElementById('ssaShopSearch'); const sort = document.getElementById('ssaShopSort');
        filters.hidden = false;
        function filterShop() {
            const term = search.value.trim().toLowerCase();
            const sorted = [...cards].sort((a, b) => {
                const pa = find(a.dataset.productId); const pb = find(b.dataset.productId);
                if (sort.value === 'price-low') return pa.price - pb.price;
                if (sort.value === 'price-high') return pb.price - pa.price;
                if (sort.value === 'name') return pa.name.localeCompare(pb.name);
                return catalog.indexOf(pa) - catalog.indexOf(pb);
            });
            let count = 0;
            sorted.forEach(card => {
                const p = find(card.dataset.productId);
                card.hidden = !(p.name.toLowerCase().includes(term) && (format === 'all' || p.format === format));
                if (!card.hidden) count++; grid.append(card);
            });
            document.getElementById('ssaShopCount').textContent = count + (count === 1 ? ' product' : ' products');
            document.getElementById('ssaShopEmpty').hidden = count > 0;
        }
        search.addEventListener('input', filterShop); sort.addEventListener('change', filterShop);
        filters.querySelectorAll('button').forEach(button => button.addEventListener('click', function () {
            format = button.dataset.format;
            filters.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button))); filterShop();
        }));
    }
    if (window.location.pathname.endsWith('/shop.html')) document.querySelector('[data-mobile-nav="shop"]')?.setAttribute('aria-current', 'page');
    render();
});
