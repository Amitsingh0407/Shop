function inr(n) { return '₹' + Math.round(n * 84).toLocaleString('en-IN'); }

function getCart() { return JSON.parse(localStorage.getItem('cart') || '[]'); }
function saveCart(c) { localStorage.setItem('cart', JSON.stringify(c)); }

function updateCount() {
  var el = document.getElementById('cart-count');
  if (!el) return;
  var total = 0;
  var c = getCart();
  for (var i = 0; i < c.length; i++) total += c[i].quantity;
  el.textContent = total;
}

function addToCart(p) {
  var c = getCart();
  var found = false;
  for (var i = 0; i < c.length; i++) {
    if (c[i].id === p.id) { c[i].quantity++; found = true; break; }
  }
  if (!found) c.push({ id: p.id, title: p.title, price: p.price, thumbnail: p.thumbnail, quantity: 1 });
  saveCart(c);
  updateCount();
}

function loadProducts() {
  var grid = document.getElementById('grid');
  if (!grid) return;
  grid.innerHTML = '<p class="msg">Loading...</p>';
  fetch('https://dummyjson.com/products?limit=194')
    .then(function (r) { return r.json(); })
    .then(function (data) {
      grid.innerHTML = '';
      for (var i = 0; i < data.products.length; i++) {
        var p = data.products[i];
        var a = document.createElement('a');
        a.className = 'card';
        a.href = 'pages/product.html?id=' + p.id;
        a.innerHTML = '<img src="' + p.thumbnail + '" alt="' + p.title + '"><div class="card-body"><p>' + p.title + '</p><span>' + inr(p.price) + '</span></div>';
        grid.appendChild(a);
      }
    })
    .catch(function () { grid.innerHTML = '<p class="msg">Failed to load.</p>'; });
}

function loadDetail() {
  var box = document.getElementById('detail');
  if (!box) return;
  var id = new URLSearchParams(window.location.search).get('id');
  if (!id) { box.innerHTML = '<p class="msg">No product found.</p>'; return; }
  box.innerHTML = '<p class="msg">Loading...</p>';
  fetch('https://dummyjson.com/products/' + id)
    .then(function (r) { return r.json(); })
    .then(function (p) {
      document.title = p.title;
      var imgs = p.images && p.images.length ? p.images : [p.thumbnail];
      var th = '';
      for (var i = 0; i < imgs.length; i++) th += '<img src="' + imgs[i] + '" data-i="' + i + '" class="' + (i === 0 ? 'active' : '') + '">';
      box.innerHTML =
        '<div class="detail">' +
        '<div>' +
        '<img id="main-img" src="' + imgs[0] + '" alt="' + p.title + '">' +
        (imgs.length > 1 ? '<div class="thumbs">' + th + '</div>' : '') +
        '</div>' +
        '<div class="detail-info">' +
        '<h1>' + p.title + '</h1>' +
        '<div class="price">' + inr(p.price) + '</div>' +
        '<p>' + p.description + '</p>' +
        '<button id="add-btn">Add to Cart</button>' +
        '</div>' +
        '</div>';
      var thumbs = document.querySelectorAll('.thumbs img');
      for (var j = 0; j < thumbs.length; j++) {
        thumbs[j].onclick = function () {
          document.getElementById('main-img').src = imgs[this.getAttribute('data-i')];
          for (var k = 0; k < thumbs.length; k++) thumbs[k].classList.remove('active');
          this.classList.add('active');
        };
      }
      document.getElementById('add-btn').onclick = function () {
        addToCart(p);
        this.textContent = 'Added!';
        this.classList.add('added');
        var btn = this;
        setTimeout(function () { btn.textContent = 'Add to Cart'; btn.classList.remove('added'); }, 1800);
      };
    })
    .catch(function () { box.innerHTML = '<p class="msg">Could not load product.</p>'; });
}

function renderCart() {
  var box = document.getElementById('cart');
  if (!box) return;
  var c = getCart();
  if (c.length === 0) {
    box.innerHTML = '<div class="empty"><p>Your cart is empty.</p><a href="../index.html">Continue Shopping</a></div>';
    return;
  }
  var sub = 0;
  for (var i = 0; i < c.length; i++) sub += c[i].price * c[i].quantity;
  var rows = '';
  for (var i = 0; i < c.length; i++) {
    var item = c[i];
    rows += '<div class="cart-item" data-id="' + item.id + '">' +
      '<img src="' + item.thumbnail + '" alt="' + item.title + '">' +
      '<div><div class="title">' + item.title + '</div><div class="unit">' + inr(item.price) + ' each</div>' +
      '<div class="qty"><button class="minus">-</button><span>' + item.quantity + '</span><button class="plus">+</button></div></div>' +
      '<div><div class="total">' + inr(item.price * item.quantity) + '</div><button class="rm">Remove</button></div>' +
      '</div>';
  }
  box.innerHTML =
    '<div class="cart-wrap">' +
    '<div class="cart-list">' + rows + '</div>' +
    '<div class="summary"><h2>Order Summary</h2>' +
    '<div class="summary-row"><span>Subtotal</span><span>' + inr(sub) + '</span></div>' +
    '<div class="summary-row total"><span>Total</span><span>' + inr(sub) + '</span></div>' +
    '</div>' +
    '</div>';
  var items = document.querySelectorAll('.cart-item');
  for (var j = 0; j < items.length; j++) {
    (function (el) {
      var id = parseInt(el.getAttribute('data-id'));
      function update(fn) {
        var c = getCart();
        for (var k = 0; k < c.length; k++) { if (c[k].id === id) { fn(c, k); break; } }
        saveCart(c); updateCount(); renderCart();
      }
      el.querySelector('.minus').onclick = function () { update(function (c, k) { if (c[k].quantity === 1) c.splice(k, 1); else c[k].quantity--; }); };
      el.querySelector('.plus').onclick = function () { update(function (c, k) { c[k].quantity++; }); };
      el.querySelector('.rm').onclick = function () { update(function (c, k) { c.splice(k, 1); }); };
    })(items[j]);
  }
}

updateCount();
loadProducts();
loadDetail();
renderCart();
