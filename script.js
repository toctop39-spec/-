const state = {
  user: 'Гость',
  balance: 0,
  mode: 'login',
  products: [
    {
      id: crypto.randomUUID(),
      category: 'Игры',
      title: 'Battle Pass + бонус',
      description: 'Моментальная доставка после покупки.',
      price: 799,
      quantity: 25,
      photo: ''
    }
  ]
};

const el = {
  username: document.getElementById('username'),
  balance: document.getElementById('balance'),
  amountInput: document.getElementById('amountInput'),
  depositBtn: document.getElementById('depositBtn'),
  withdrawBtn: document.getElementById('withdrawBtn'),
  loginBtn: document.getElementById('loginBtn'),
  registerBtn: document.getElementById('registerBtn'),
  authModal: document.getElementById('authModal'),
  modalTitle: document.getElementById('modalTitle'),
  closeModal: document.getElementById('closeModal'),
  authForm: document.getElementById('authForm'),
  authLogin: document.getElementById('authLogin'),
  categoryFilter: document.getElementById('categoryFilter'),
  productForm: document.getElementById('productForm'),
  productList: document.getElementById('productList'),
  messageForm: document.getElementById('messageForm'),
  messageInput: document.getElementById('messageInput'),
  messageFeed: document.getElementById('messageFeed')
};

function updateAccount() {
  el.username.textContent = state.user;
  el.balance.textContent = `${state.balance.toLocaleString('ru-RU')} ₽`;
}

function showModal(mode) {
  state.mode = mode;
  el.modalTitle.textContent = mode === 'login' ? 'Вход' : 'Регистрация';
  el.authModal.classList.remove('hidden');
}

function hideModal() {
  el.authModal.classList.add('hidden');
  el.authForm.reset();
}

function createProductCard(product) {
  const card = document.createElement('article');
  card.className = 'product-card';
  card.dataset.category = product.category;

  const image = product.photo
    ? `<img src="${product.photo}" alt="${product.title}">`
    : '<img alt="placeholder" src="data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="220"%3E%3Crect width="400" height="220" fill="%23121626"/%3E%3Ctext x="50%25" y="50%25" fill="%2398a3cc" font-family="Arial" font-size="18" text-anchor="middle" dominant-baseline="middle"%3EНет фото%3C/text%3E%3C/svg%3E">';

  card.innerHTML = `
    ${image}
    <div class="product-info">
      <h4>${product.title}</h4>
      <div class="product-meta">${product.category} • Остаток: ${product.quantity} шт.</div>
      <p>${product.description}</p>
      <div class="price">${product.price.toLocaleString('ru-RU')} ₽</div>
    </div>
  `;

  return card;
}

function renderProducts() {
  const filter = el.categoryFilter.value;
  el.productList.innerHTML = '';

  const filtered = state.products.filter((item) => filter === 'all' || item.category === filter);
  filtered.forEach((product) => {
    el.productList.append(createProductCard(product));
  });
}

el.depositBtn.addEventListener('click', () => {
  const amount = Number(el.amountInput.value);
  if (amount > 0) {
    state.balance += amount;
    updateAccount();
    el.amountInput.value = '';
  }
});

el.withdrawBtn.addEventListener('click', () => {
  const amount = Number(el.amountInput.value);
  if (amount > 0 && amount <= state.balance) {
    state.balance -= amount;
    updateAccount();
    el.amountInput.value = '';
  } else {
    alert('Недостаточно средств для вывода.');
  }
});

el.loginBtn.addEventListener('click', () => showModal('login'));
el.registerBtn.addEventListener('click', () => showModal('register'));
el.closeModal.addEventListener('click', hideModal);

el.authForm.addEventListener('submit', (event) => {
  event.preventDefault();
  state.user = el.authLogin.value.trim() || 'Пользователь';
  updateAccount();
  hideModal();
});

el.categoryFilter.addEventListener('change', renderProducts);

el.productForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const category = document.getElementById('category').value;
  const title = document.getElementById('title').value.trim();
  const description = document.getElementById('description').value.trim();
  const price = Number(document.getElementById('price').value);
  const quantity = Number(document.getElementById('quantity').value);
  const photoInput = document.getElementById('photo');

  if (!category || !title || !description || !price || !quantity) {
    return;
  }

  let photo = '';
  if (photoInput.files[0]) {
    photo = await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(photoInput.files[0]);
    });
  }

  state.products.unshift({
    id: crypto.randomUUID(),
    category,
    title: title.slice(0, 30),
    description,
    price,
    quantity,
    photo
  });

  el.productForm.reset();
  renderProducts();
});

el.messageForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = el.messageInput.value.trim();
  if (!text) {
    return;
  }

  const bubble = document.createElement('div');
  bubble.className = 'bubble outgoing';
  bubble.textContent = text;
  el.messageFeed.append(bubble);
  el.messageForm.reset();
  el.messageFeed.scrollTop = el.messageFeed.scrollHeight;
});

updateAccount();
renderProducts();
