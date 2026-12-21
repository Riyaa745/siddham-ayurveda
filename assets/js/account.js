document.addEventListener('DOMContentLoaded', function () {
    const key = 'ssa-account-preview';
    function read() { try { const value = JSON.parse(sessionStorage.getItem(key)); return value && typeof value.name === 'string' && typeof value.email === 'string' ? value : null; } catch { return null; } }
    let account = read();
    window.addEventListener('pageshow', function (event) {
        if (event.persisted && document.getElementById('ssaDashboard') && !read()) window.location.replace('dashboard.html?loggedout=1');
    });
    function save() { try { sessionStorage.setItem(key, JSON.stringify(account)); return true; } catch { return false; } }
    const get = id => document.getElementById(id);
    function node(tag, text, className) { const element = document.createElement(tag); if (text !== undefined) element.textContent = text; if (className) element.className = className; return element; }
    function button(text, action, className = 'ssa-account-secondary') { const element = node('button', text, className); element.type = 'button'; element.addEventListener('click', action); return element; }
    document.querySelectorAll('[data-password-target]').forEach(button => button.addEventListener('click', function () {
        const input = get(button.dataset.passwordTarget); const show = input.type === 'password'; input.type = show ? 'text' : 'password'; button.textContent = show ? 'Hide' : 'Show'; button.setAttribute('aria-pressed', String(show)); button.setAttribute('aria-label', (show ? 'Hide ' : 'Show ') + (input.id === 'accountConfirm' ? 'confirm password' : 'password'));
    }));
    document.querySelectorAll('a[href="dashboard.html"]').forEach(link => {
        if (!account) { link.href = 'login.html'; link.setAttribute('aria-label', 'Sign in'); if (link.closest('.ssa-footer-column')) link.textContent = 'Sign in'; }
    });
    const auth = get('ssaAuthForm');
    if (auth) {
        if (auth.dataset.authMode === 'register') get('accountPassword').minLength = 8;
        get('accountConfirm')?.addEventListener('input', () => get('accountConfirm').setCustomValidity(''));
        auth.addEventListener('submit', function (event) {
            event.preventDefault();
            if (get('accountConfirm') && get('accountConfirm').value !== get('accountPassword').value) { get('accountConfirm').setCustomValidity('Passwords must match.'); get('accountConfirm').reportValidity(); return; }
            const name = get('accountName')?.value.trim() || 'Wellness friend';
            account = { name, email: get('accountEmail').value.trim(), phone: '', addresses: [], preferences: { journal: false, products: false } };
            if (!name) { get('ssaAuthStatus').textContent = 'Please enter your name.'; return; }
            if (!save()) { get('ssaAuthStatus').textContent = 'Browser session storage is unavailable. Please enable it to use the account preview.'; return; }
            auth.reset(); window.location.assign('dashboard.html');
        });
    }
    get('ssaRecoveryForm')?.addEventListener('submit', function (event) { event.preventDefault(); get('ssaRecoveryStatus').textContent = 'Password recovery is not connected yet. No reset email has been sent.'; });
    const dashboard = get('ssaDashboard'); if (!dashboard) return;
    const signedOut = get('ssaAccountSignedOut');
    if (!account) { if (new URLSearchParams(location.search).has('loggedout')) get('ssaSignedOutMessage').textContent = 'You have logged out. Sign in again to visit your dashboard.'; return; }
    account.addresses = Array.isArray(account.addresses) ? account.addresses.filter(address => address && typeof address.id === 'string') : [];
    account.preferences = account.preferences || {};
    signedOut.hidden = true; dashboard.hidden = false;
    document.querySelector('[data-mobile-nav="account"]')?.setAttribute('aria-current', 'page');
    function refreshProfile() {
        document.querySelectorAll('[data-account-name]').forEach(el => { el.textContent = account.name; });
        document.querySelectorAll('[data-account-email]').forEach(el => { el.textContent = account.email; });
        document.querySelectorAll('[data-account-initials]').forEach(el => { el.textContent = account.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase(); });
        get('profileName').value = account.name; get('profileEmail').value = account.email; get('profilePhone').value = account.phone || '';
        get('ssaAccountAddressCount').textContent = account.addresses.length;
    }
    function tabs() {
        const requested = location.hash.slice(1) || 'overview';
        const valid = Array.from(document.querySelectorAll('[data-account-panel]')).some(el => el.dataset.accountPanel === requested);
        if (!valid) return;
        document.querySelectorAll('[data-account-panel]').forEach(el => { el.hidden = el.dataset.accountPanel !== requested; });
        document.querySelectorAll('[data-account-tab]').forEach(el => { if (el.dataset.accountTab === requested) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current'); });
    }
    window.addEventListener('hashchange', tabs); tabs();
    get('ssaAccountLogout').addEventListener('click', function () {
        try { sessionStorage.removeItem(key); } catch { get('ssaDashboardStatus').textContent = 'Could not end this preview session. Please close this browser tab.'; return; }
        account = null; window.location.replace('dashboard.html?loggedout=1');
    });
    get('ssaProfileForm').addEventListener('submit', function (event) {
        event.preventDefault(); const name = get('profileName').value.trim(); if (!name) { get('ssaProfileStatus').textContent = 'Please enter your name.'; return; }
        account.name = name; account.email = get('profileEmail').value.trim(); account.phone = get('profilePhone').value.trim();
        get('ssaProfileStatus').textContent = save() ? 'Your preview details have been saved for this session.' : 'Could not save your details. Browser storage is unavailable.'; refreshProfile();
    });
    const addressFields = ['Name', 'Phone', 'Line', 'Line2', 'City', 'State', 'Pin'];
    get('addressPin').pattern = '[1-9][0-9]{5}'; get('addressPin').inputMode = 'numeric'; get('addressPin').maxLength = 6;
    function editAddress(address) {
        get('ssaAddressForm').reset(); get('addressId').value = address?.id || '';
        addressFields.forEach(field => { get('address' + field).value = address?.[field.toLowerCase()] || ''; });
        get('addressDefault').checked = Boolean(address?.default);
        get('ssaAddressFormTitle').textContent = address ? 'Edit address' : 'Add address'; get('ssaAddressForm').hidden = false; get('ssaAddressNew').hidden = true; get('ssaAddressStatus').textContent = ''; get('addressName').focus();
    }
    function finishAddress() { get('ssaAddressForm').hidden = true; get('ssaAddressNew').hidden = false; get('ssaAddressNew').focus(); }
    function renderAddresses() {
        const host = get('ssaAccountAddresses'); host.replaceChildren();
        if (!account.addresses.length) host.append(node('p', 'No delivery addresses saved yet.', 'ssa-account-hint'));
        account.addresses.forEach(address => {
            const box = node('article', undefined, 'ssa-account-address'); box.append(node('h3', address.name));
            if (address.default) box.append(node('span', 'Default delivery', 'ssa-account-address-badge'));
            box.append(node('p', [address.line, address.line2, address.city, address.state, address.pin, 'India'].filter(Boolean).join(', ')), node('p', address.phone));
            const actions = node('div', undefined, 'ssa-account-form-actions');
            actions.append(button('Edit', () => editAddress(address)), button('Delete', () => {
                if (!window.confirm('Delete this saved address?')) return;
                account.addresses = account.addresses.filter(item => item.id !== address.id);
                if (account.addresses.length && !account.addresses.some(item => item.default)) account.addresses[0].default = true;
                save(); renderAddresses(); refreshProfile(); get('ssaDashboardStatus').textContent = 'Address removed from this preview.';
            }));
            if (!address.default) actions.append(button('Set default', () => { account.addresses.forEach(item => { item.default = item.id === address.id; }); save(); renderAddresses(); }));
            box.append(actions); host.append(box);
        });
    }
    get('ssaAddressNew').addEventListener('click', () => editAddress()); get('ssaAddressCancel').addEventListener('click', finishAddress);
    get('ssaAddressForm').addEventListener('submit', function (event) {
        event.preventDefault(); const address = { id: get('addressId').value || crypto.randomUUID(), default: get('addressDefault').checked || account.addresses.length === 0 };
        addressFields.forEach(field => { address[field.toLowerCase()] = get('address' + field).value.trim(); });
        if (['name', 'phone', 'line', 'city', 'state', 'pin'].some(field => !address[field])) { get('ssaAddressStatus').textContent = 'Please complete the required address fields.'; return; }
        const existing = account.addresses.find(item => item.id === address.id);
        if (address.default) account.addresses.forEach(item => { item.default = false; });
        if (existing) Object.assign(existing, address); else account.addresses.push(address);
        if (!account.addresses.some(item => item.default)) account.addresses[0].default = true;
        if (!save()) { get('ssaAddressStatus').textContent = 'Could not save the address. Browser storage is unavailable.'; return; }
        renderAddresses(); refreshProfile(); finishAddress(); get('ssaDashboardStatus').textContent = 'Address saved for this preview session.';
    });
    const catalog = { 'ayushakti-capsule': ['Ayushakti Capsule', 2845], 'ayushakti-powder': ['Ayushakti Powder', 2245], 'ayushakti-juice': ['Ayushakti Juice', 7845], 'ayupulse-wrs': ['Ayupulse WRS', 1490] };
    function stored(key) { try { const result = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(result) ? result : []; } catch { return []; } }
    function shopping() {
        const wishlist = [...new Set(stored('ssa-wishlist').filter(id => catalog[id]))];
        get('ssaAccountWishCount').textContent = wishlist.length;
        get('ssaAccountCartCount').textContent = stored('ssa-cart').filter(item => item && catalog[item.id] && Number.isInteger(item.quantity) && item.quantity > 0).reduce((sum, item) => sum + item.quantity, 0);
        const host = get('ssaAccountWishlist'); host.replaceChildren();
        if (!wishlist.length) { const empty = node('div', undefined, 'ssa-account-empty'); empty.append(node('h3', 'Your next favourite is waiting.'), node('p', 'Tap the heart on a product to keep it here.')); const link = node('a', 'Explore the shop →', 'ssa-account-secondary'); link.href = 'shop.html'; empty.append(link); host.append(empty); }
        wishlist.forEach(id => {
            const row = node('article', undefined, 'ssa-account-wish-row'); const details = node('div'); details.append(node('h3', catalog[id][0]), node('p', new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(catalog[id][1])));
            const open = node('a', 'View wishlist', 'ssa-account-secondary'); open.href = '#wishlist'; open.dataset.shopPanel = 'wishlist'; open.setAttribute('aria-haspopup', 'dialog');
            row.append(details, open); host.append(row);
        });
    }
    get('prefJournal').checked = Boolean(account.preferences.journal); get('prefProducts').checked = Boolean(account.preferences.products);
    get('ssaPreferencesForm').addEventListener('submit', function (event) { event.preventDefault(); account.preferences = { journal: get('prefJournal').checked, products: get('prefProducts').checked }; get('ssaPreferencesStatus').textContent = save() ? 'Preferences saved for this preview. No email subscription was created.' : 'Could not save preferences.'; });
    window.addEventListener('storage', shopping); window.addEventListener('ssa:commerce-change', shopping);
    document.addEventListener('click', event => { if (event.target.closest('[data-shop-panel], .ssa-product-wish')) setTimeout(shopping, 0); });
    refreshProfile(); renderAddresses(); shopping();
});
