const products = [
  { id: 1, name: "Notebook", price: 120, category: "School Supplies" },
  { id: 2, name: "Ballpen", price: 20, category: "School Supplies" },
  { id: 3, name: "Backpack", price: 850, category: "Bags" },
  { id: 4, name: "Calculator", price: 650, category: "Electronics" },
  { id: 5, name: "Water Bottle", price: 300, category: "Accessories" },
  { id: 6, name: "USB Drive", price: 500, category: "Electronics" }
];

let cart = [];

const productList = document.getElementById("productList");
const cartTableBody = document.getElementById("cartTableBody");
const summary = document.getElementById("summary");

function renderProducts() {
  productList.innerHTML = "";
  products.forEach(product => {
    productList.innerHTML += `
      <div class="col-md-6">
        <div class="card product-card shadow-sm">
          <div class="card-body">
            <h5>${product.name}</h5>
            <p>Category: ${product.category}</p>
            <p class="fw-bold">₱${product.price}</p>
            <button class="btn btn-primary w-100" onclick="addToCart(${product.id})">
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    `;
  });
}

function addToCart(id) {
  const item = cart.find(p => p.id === id);
  if (item) {
    item.qty++;
  } else {
    const product = products.find(p => p.id === id);
    cart.push({ ...product, qty: 1 });
  }
  renderCart();
}

function updateQty(id, change) {
  const item = cart.find(p => p.id === id);
  if (!item) return;

  item.qty += change;
  if (item.qty <= 0) {
    cart = cart.filter(p => p.id !== id);
  }
  renderCart();
}

function removeItem(id) {
  cart = cart.filter(p => p.id !== id);
  renderCart();
}

function clearCart() {
  cart = [];
  renderCart();
}

function computeTotals() {
  let subtotal = cart.reduce((sum, item) =>
    sum + item.price * item.qty, 0);

  let discount = subtotal >= 1000 ? subtotal * 0.10 : 0;
  let taxable = subtotal - discount;
  let tax = taxable * 0.12;
  let shipping = subtotal >= 500 ? 0 : 80;
  let grandTotal = taxable + tax + shipping;

  return { subtotal, discount, tax, shipping, grandTotal };
}

function renderCart() {
  cartTableBody.innerHTML = "";

  cart.forEach(item => {
    cartTableBody.innerHTML += `
      <tr>
        <td>${item.name}</td>
        <td>₱${item.price}</td>
        <td>
          <button class="btn btn-sm btn-secondary qty-btn"
            onclick="updateQty(${item.id}, -1)">-</button>
          ${item.qty}
          <button class="btn btn-sm btn-secondary qty-btn"
            onclick="updateQty(${item.id}, 1)">+</button>
        </td>
        <td>₱${(item.price * item.qty).toFixed(2)}</td>
        <td>
          <button class="btn btn-sm btn-danger"
            onclick="removeItem(${item.id})">X</button>
        </td>
      </tr>
    `;
  });

  const totals = computeTotals();

  summary.innerHTML = `
    <p>Subtotal: ₱${totals.subtotal.toFixed(2)}</p>
    <p>Discount: ₱${totals.discount.toFixed(2)}</p>
    <p>Tax (12%): ₱${totals.tax.toFixed(2)}</p>
    <p>Shipping: ₱${totals.shipping.toFixed(2)}</p>
    <hr>
    <h5>Grand Total: ₱${totals.grandTotal.toFixed(2)}</h5>
  `;
}

document.getElementById("deliveryOption").addEventListener("change", function() {
  const addressContainer = document.getElementById("addressContainer");
  addressContainer.style.display = this.value === "Delivery" ? "block" : "none";
});

document.getElementById("checkoutForm").addEventListener("submit", function(e) {
  e.preventDefault();

  if (cart.length === 0) {
    alert("Cart is empty.");
    return;
  }

  let valid = true;

  const name = document.getElementById("fullName");
  const email = document.getElementById("email");
  const payment = document.getElementById("paymentMethod");
  const delivery = document.getElementById("deliveryOption");
  const address = document.getElementById("address");

  [name, email, payment, delivery].forEach(field => {
    if (!field.value) {
      field.classList.add("is-invalid");
      valid = false;
    } else {
      field.classList.remove("is-invalid");
    }
  });

  if (delivery.value === "Delivery" && !address.value) {
    address.classList.add("is-invalid");
    valid = false;
  } else {
    address.classList.remove("is-invalid");
  }

  if (!valid) return;

  const totals = computeTotals();
  const orderId = "ORD-2026-" + Math.floor(Math.random() * 100000);
  const date = new Date().toLocaleString();

  let itemsHTML = "";
  cart.forEach(item => {
    itemsHTML += `
      <tr>
        <td>${item.name}</td>
        <td>${item.qty}</td>
        <td>₱${item.price}</td>
        <td>₱${(item.price * item.qty).toFixed(2)}</td>
      </tr>
    `;
  });

  document.getElementById("receiptContent").innerHTML = `
    <p><strong>Order ID:</strong> ${orderId}</p>
    <p><strong>Date:</strong> ${date}</p>
    <p><strong>Name:</strong> ${name.value}</p>
    <p><strong>Email:</strong> ${email.value}</p>
    <hr>
    <table class="table">
      <thead>
        <tr>
          <th>Item</th><th>Qty</th><th>Price</th><th>Total</th>
        </tr>
      </thead>
      <tbody>${itemsHTML}</tbody>
    </table>
    <hr>
    <p>Subtotal: ₱${totals.subtotal.toFixed(2)}</p>
    <p>Discount: ₱${totals.discount.toFixed(2)}</p>
    <p>Tax: ₱${totals.tax.toFixed(2)}</p>
    <p>Shipping: ₱${totals.shipping.toFixed(2)}</p>
    <h5>Grand Total: ₱${totals.grandTotal.toFixed(2)}</h5>
  `;

  const modal = new bootstrap.Modal(document.getElementById("receiptModal"));
  modal.show();

  clearCart();
  this.reset();
  document.getElementById("addressContainer").style.display = "none";
});

renderProducts();
renderCart();
