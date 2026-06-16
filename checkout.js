/* ========================================
   CURIO CART - Checkout & Payment System
   ======================================== */

class Checkout {
  constructor() {
    this.currentStep = 1;
    this.shippingData = {};
    this.paymentMethod = null;
    this.paymentData = {};
    this.orderId = null;
    this.orderSnapshot = null;
  }

  open() {
    const modal = document.querySelector('.checkout-modal');
    if (!modal) return;
    
    if (window.cart && window.cart.getItemCount() === 0) {
      window.cart.showToast('Your cart is empty', 'error');
      return;
    }

    this.currentStep = 1;
    this.shippingData = {};
    this.paymentMethod = null;
    this.paymentData = {};
    this.orderId = null;
    this.orderSnapshot = null;
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    this.renderStep();
  }

  close() {
    const modal = document.querySelector('.checkout-modal');
    if (modal) modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  goToStep(step) {
    this.currentStep = step;
    this.renderStep();
  }

  nextStep() {
    if (this.currentStep === 1 && !this.validateShipping()) return;
    if (this.currentStep === 2 && !this.validatePayment()) return;
    
    if (this.currentStep === 2) {
      this.processOrder();
      return;
    }
    
    this.currentStep++;
    this.renderStep();
  }

  prevStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
      this.renderStep();
    }
  }

  renderStep() {
    this.renderStepIndicators();

    const body = document.querySelector('.checkout-body');
    if (!body) return;

    switch (this.currentStep) {
      case 1:
        this.renderShippingForm(body);
        break;
      case 2:
        this.renderPaymentForm(body);
        break;
      case 3:
        this.renderConfirmation(body);
        break;
    }
  }

  renderStepIndicators() {
    const steps = document.querySelectorAll('.checkout-steps .step');
    const lines = document.querySelectorAll('.checkout-steps .step-line');

    steps.forEach((step, i) => {
      const num = i + 1;
      step.classList.remove('active', 'completed');
      if (num === this.currentStep) step.classList.add('active');
      if (num < this.currentStep) step.classList.add('completed');
    });

    lines.forEach((line, i) => {
      line.classList.remove('completed');
      if (i + 1 < this.currentStep) line.classList.add('completed');
    });
  }

  renderShippingForm(container) {
    const data = this.shippingData;
    container.innerHTML = `
      <h3 class="checkout-title">Shipping Information</h3>
      <form id="shipping-form" onsubmit="event.preventDefault(); window.checkout.nextStep();">
        <div class="form-group">
          <label for="ship-name">Full Name *</label>
          <input type="text" id="ship-name" class="form-input" placeholder="Enter your full name" value="${this.escape(data.name)}" required>
          <div class="form-error" id="err-name">Please enter your name</div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="ship-phone">Phone Number *</label>
            <input type="tel" id="ship-phone" class="form-input" placeholder="01XXXXXXXXX" value="${this.escape(data.phone)}" required>
            <div class="form-error" id="err-phone">Enter valid BD phone (01XXXXXXXXX)</div>
          </div>
          <div class="form-group">
            <label for="ship-email">Email (Optional)</label>
            <input type="email" id="ship-email" class="form-input" placeholder="your@email.com" value="${this.escape(data.email)}">
            <div class="form-error" id="err-email">Enter a valid email address</div>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="ship-division">Division *</label>
            <select id="ship-division" class="form-input form-select" required>
              <option value="">Select Division</option>
              <option ${data.division === 'Dhaka' ? 'selected' : ''}>Dhaka</option>
              <option ${data.division === 'Chattogram' ? 'selected' : ''}>Chattogram</option>
              <option ${data.division === 'Rajshahi' ? 'selected' : ''}>Rajshahi</option>
              <option ${data.division === 'Khulna' ? 'selected' : ''}>Khulna</option>
              <option ${data.division === 'Barishal' ? 'selected' : ''}>Barishal</option>
              <option ${data.division === 'Sylhet' ? 'selected' : ''}>Sylhet</option>
              <option ${data.division === 'Rangpur' ? 'selected' : ''}>Rangpur</option>
              <option ${data.division === 'Mymensingh' ? 'selected' : ''}>Mymensingh</option>
            </select>
            <div class="form-error" id="err-division">Select your division</div>
          </div>
          <div class="form-group">
            <label for="ship-city">City *</label>
            <input type="text" id="ship-city" class="form-input" placeholder="Your city" value="${this.escape(data.city)}" required>
            <div class="form-error" id="err-city">Enter your city</div>
          </div>
        </div>

        <div class="form-group">
          <label for="ship-address">Full Address *</label>
          <textarea id="ship-address" class="form-input" placeholder="House/Road/Area details" required>${this.escape(data.address)}</textarea>
          <div class="form-error" id="err-address">Enter your full address</div>
        </div>

        <div class="form-group">
          <label for="ship-postal">Postal Code</label>
          <input type="text" id="ship-postal" class="form-input" placeholder="Postal code (optional)" value="${this.escape(data.postal)}">
        </div>

        <div class="checkout-nav">
          <button type="button" class="btn btn-secondary" onclick="window.checkout.close()">Cancel</button>
          <button type="submit" class="btn btn-primary">Continue to Payment →</button>
        </div>
      </form>
    `;
  }

  validateShipping() {
    let valid = true;
    const name = document.getElementById('ship-name');
    const phone = document.getElementById('ship-phone');
    const division = document.getElementById('ship-division');
    const city = document.getElementById('ship-city');
    const address = document.getElementById('ship-address');
    const email = document.getElementById('ship-email');
    const normalizedPhone = this.normalizeBDPhone(phone.value);

    // Clear errors
    document.querySelectorAll('.form-input.error').forEach(el => el.classList.remove('error'));
    document.querySelectorAll('.form-error.visible').forEach(el => el.classList.remove('visible'));

    if (!name.value.trim()) {
      this.showFieldError(name, 'err-name');
      valid = false;
    }
    if (!normalizedPhone) {
      this.showFieldError(phone, 'err-phone');
      valid = false;
    }
    if (email.value.trim() && !this.validateEmail(email.value.trim())) {
      this.showFieldError(email, 'err-email');
      valid = false;
    }
    if (!division.value) {
      this.showFieldError(division, 'err-division');
      valid = false;
    }
    if (!city.value.trim()) {
      this.showFieldError(city, 'err-city');
      valid = false;
    }
    if (!address.value.trim()) {
      this.showFieldError(address, 'err-address');
      valid = false;
    }

    if (valid) {
      this.shippingData = {
        name: name.value.trim(),
        phone: normalizedPhone,
        email: email.value.trim(),
        division: division.value,
        city: city.value.trim(),
        address: address.value.trim(),
        postal: document.getElementById('ship-postal').value.trim()
      };
    }

    return valid;
  }

  renderPaymentForm(container) {
    const cart = window.cart;
    const totalStr = window.formatPrice(cart.getTotal());

    container.innerHTML = `
      <h3 class="checkout-title">Payment Method</h3>
      
      <div class="order-summary-mini">
        <h4>Order Summary</h4>
        ${cart.getItems().map(item => `
          <div class="order-summary-item">
            <span>${this.escape(item.product.name)} × ${item.quantity}</span>
            <span>${window.formatPrice(item.product.price * item.quantity)}</span>
          </div>
        `).join('')}
        <div class="order-summary-item">
          <span>Shipping</span>
          <span>${cart.getShipping() === 0 ? 'Free' : window.formatPrice(cart.getShipping())}</span>
        </div>
        <div class="order-summary-total">
          <span>Total</span>
          <span>${totalStr}</span>
        </div>
      </div>

      <div class="payment-methods">
        <!-- bKash -->
        <div class="payment-option bkash ${this.paymentMethod === 'bkash' ? 'selected' : ''}" data-method="bkash">
          <div class="payment-option-header">
            <div class="payment-icon bkash">b</div>
            <div class="payment-option-info">
              <h4>bKash</h4>
              <p>Pay with your bKash mobile wallet</p>
            </div>
          </div>
          <div class="payment-form">
            <div class="form-group">
              <label>bKash Phone Number</label>
              <input type="tel" class="form-input" id="bkash-phone" placeholder="01XXXXXXXXX" value="${this.escape(this.paymentData.bkashPhone)}">
              <div class="form-error" id="err-bkash-phone">Enter valid bKash number</div>
            </div>
            <button type="button" class="pay-btn bkash" onclick="window.checkout.nextStep()">
              Pay ${totalStr} with bKash
            </button>
          </div>
        </div>

        <!-- Nagad -->
        <div class="payment-option nagad ${this.paymentMethod === 'nagad' ? 'selected' : ''}" data-method="nagad">
          <div class="payment-option-header">
            <div class="payment-icon nagad">N</div>
            <div class="payment-option-info">
              <h4>Nagad</h4>
              <p>Pay with your Nagad digital wallet</p>
            </div>
          </div>
          <div class="payment-form">
            <div class="form-group">
              <label>Nagad Phone Number</label>
              <input type="tel" class="form-input" id="nagad-phone" placeholder="01XXXXXXXXX" value="${this.escape(this.paymentData.nagadPhone)}">
              <div class="form-error" id="err-nagad-phone">Enter valid Nagad number</div>
            </div>
            <button type="button" class="pay-btn nagad" onclick="window.checkout.nextStep()">
              Pay ${totalStr} with Nagad
            </button>
          </div>
        </div>

        <!-- Card -->
        <div class="payment-option card-option ${this.paymentMethod === 'card' ? 'selected' : ''}" data-method="card">
          <div class="payment-option-header">
            <div class="payment-icon card">💳</div>
            <div class="payment-option-info">
              <h4>Credit / Debit Card</h4>
              <p>Visa, Mastercard, or other cards</p>
            </div>
          </div>
          <div class="payment-form">
            <div class="form-group">
              <label>Card Number</label>
              <input type="text" class="form-input" id="card-number" placeholder="1234 5678 9012 3456" maxlength="23" value="${this.escape(this.paymentData.cardNumber)}">
              <div class="form-error" id="err-card-number">Enter valid card number</div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Expiry Date</label>
                <input type="text" class="form-input" id="card-expiry" placeholder="MM/YY" maxlength="5" value="${this.escape(this.paymentData.expiry)}">
                <div class="form-error" id="err-card-expiry">Enter valid expiry</div>
              </div>
              <div class="form-group">
                <label>CVV</label>
                <input type="password" class="form-input" id="card-cvv" placeholder="•••" maxlength="4" value="${this.escape(this.paymentData.cvv)}">
                <div class="form-error" id="err-card-cvv">Enter valid CVV</div>
              </div>
            </div>
            <div class="form-group">
              <label>Cardholder Name</label>
              <input type="text" class="form-input" id="card-name" placeholder="Name on card" value="${this.escape(this.paymentData.cardName)}">
              <div class="form-error" id="err-card-name">Enter cardholder name</div>
            </div>
            <button type="button" class="pay-btn card-pay" onclick="window.checkout.nextStep()">
              Pay ${totalStr}
            </button>
          </div>
        </div>
      </div>

      <div class="checkout-nav">
        <button type="button" class="btn btn-secondary" onclick="window.checkout.prevStep()">← Back</button>
      </div>
    `;

    // Bind payment selection
    document.querySelectorAll('.payment-option').forEach(option => {
      option.addEventListener('click', (e) => {
        if (e.target.closest('.payment-form')) return; // Don't toggle when clicking form elements
        
        this.selectPaymentMethod(option.dataset.method);
      });
    });

    // Auto-format card number
    const cardInput = document.getElementById('card-number');
    if (cardInput) {
      cardInput.addEventListener('input', (e) => {
        let val = e.target.value.replace(/\D/g, '').substring(0, 19);
        val = val.replace(/(\d{4})(?=\d)/g, '$1 ');
        e.target.value = val;
      });
    }

    // Auto-format expiry
    const expiryInput = document.getElementById('card-expiry');
    if (expiryInput) {
      expiryInput.addEventListener('input', (e) => {
        let val = e.target.value.replace(/\D/g, '').substring(0, 4);
        if (val.length >= 2) {
          val = val.substring(0, 2) + '/' + val.substring(2);
        }
        e.target.value = val;
      });
    }
  }

  validatePayment() {
    if (!this.paymentMethod) {
      window.cart.showToast('Please select a payment method', 'error');
      return false;
    }

    // Clear errors
    document.querySelectorAll('.form-input.error').forEach(el => el.classList.remove('error'));
    document.querySelectorAll('.form-error.visible').forEach(el => el.classList.remove('visible'));

    if (this.paymentMethod === 'bkash') {
      const phone = document.getElementById('bkash-phone');
      const normalized = this.normalizeBDPhone(phone.value);
      if (!normalized) {
        this.showFieldError(phone, 'err-bkash-phone');
        return false;
      }
      this.paymentData.bkashPhone = normalized;
    } else if (this.paymentMethod === 'nagad') {
      const phone = document.getElementById('nagad-phone');
      const normalized = this.normalizeBDPhone(phone.value);
      if (!normalized) {
        this.showFieldError(phone, 'err-nagad-phone');
        return false;
      }
      this.paymentData.nagadPhone = normalized;
    } else if (this.paymentMethod === 'card') {
      let valid = true;
      const cardNum = document.getElementById('card-number');
      const expiry = document.getElementById('card-expiry');
      const cvv = document.getElementById('card-cvv');
      const cardName = document.getElementById('card-name');

      if (!this.validateCardNumber(cardNum.value)) {
        this.showFieldError(cardNum, 'err-card-number');
        valid = false;
      }
      if (!this.validateExpiry(expiry.value)) {
        this.showFieldError(expiry, 'err-card-expiry');
        valid = false;
      }
      if (!/^\d{3,4}$/.test(cvv.value.trim())) {
        this.showFieldError(cvv, 'err-card-cvv');
        valid = false;
      }
      if (!cardName.value.trim()) {
        this.showFieldError(cardName, 'err-card-name');
        valid = false;
      }

      if (!valid) return false;

      this.paymentData = {
        cardNumber: cardNum.value,
        expiry: expiry.value,
        cvv: cvv.value,
        cardName: cardName.value
      };
    }

    return true;
  }

  processOrder() {
    this.orderId = 'CC-' + Math.random().toString(36).slice(2, 8).toUpperCase();
    this.orderSnapshot = window.cart ? {
      total: window.cart.getTotal(),
      itemCount: window.cart.getItemCount()
    } : null;

    // Simulate order processing
    this.currentStep = 3;
    this.renderStep();

    // Clear cart after order
    if (window.cart) {
      window.cart.clear();
    }

    // Show confetti
    this.showConfetti();
  }

  renderConfirmation(container) {
    const orderId = this.orderId || 'CC-' + Math.random().toString(36).slice(2, 8).toUpperCase();
    const methodNames = { bkash: 'bKash', nagad: 'Nagad', card: 'Card' };

    container.innerHTML = `
      <div class="order-success">
        <div class="success-checkmark">✓</div>
        <h2>Order Placed Successfully!</h2>
        <p class="order-id">Order ID: <strong>${this.escape(orderId)}</strong></p>

        <div class="order-details">
          <h4>Order Details</h4>
          <div class="order-detail-row">
            <span>Payment Method</span>
            <span>${this.escape(methodNames[this.paymentMethod] || this.paymentMethod)}</span>
          </div>
          <div class="order-detail-row">
            <span>Order Total</span>
            <span>${window.formatPrice(this.orderSnapshot?.total || 0)}</span>
          </div>
          <div class="order-detail-row">
            <span>Shipping To</span>
            <span>${this.escape(this.shippingData.name)}</span>
          </div>
          <div class="order-detail-row">
            <span>Address</span>
            <span>${this.escape(this.shippingData.address)}, ${this.escape(this.shippingData.city)}</span>
          </div>
          <div class="order-detail-row">
            <span>Phone</span>
            <span>${this.escape(this.shippingData.phone)}</span>
          </div>
        </div>

        <div class="delivery-estimate">
          📦 Estimated delivery: <strong>3-5 business days</strong>
        </div>

        <button class="btn btn-primary btn-lg" type="button" onclick="window.checkout.close();">
          Continue Shopping
        </button>
      </div>
    `;
  }

  showConfetti() {
    const container = document.createElement('div');
    container.className = 'confetti-container';
    document.body.appendChild(container);

    const colors = ['#d4a574', '#b76e79', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

    for (let i = 0; i < 50; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 100 + '%';
      piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDuration = (2 + Math.random() * 2) + 's';
      piece.style.animationDelay = Math.random() * 1 + 's';
      piece.style.width = (5 + Math.random() * 10) + 'px';
      piece.style.height = (5 + Math.random() * 10) + 'px';
      piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
      container.appendChild(piece);
    }

    setTimeout(() => container.remove(), 4000);
  }

  // --- Validation Helpers ---
  validatePhone(phone) {
    return Boolean(this.normalizeBDPhone(phone));
  }

  normalizeBDPhone(phone) {
    let cleaned = String(phone ?? '').replace(/[\s\-()]/g, '');
    if (cleaned.startsWith('+88')) cleaned = cleaned.slice(3);
    if (cleaned.startsWith('88')) cleaned = cleaned.slice(2);
    return /^01[3-9]\d{8}$/.test(cleaned) ? cleaned : '';
  }

  validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email ?? '').trim());
  }

  validateCardNumber(number) {
    const cleaned = number.replace(/\s/g, '');
    if (!/^\d{13,19}$/.test(cleaned)) return false;
    // Luhn check
    let sum = 0;
    let isEven = false;
    for (let i = cleaned.length - 1; i >= 0; i--) {
      let digit = parseInt(cleaned[i], 10);
      if (isEven) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      sum += digit;
      isEven = !isEven;
    }
    return sum % 10 === 0;
  }

  validateExpiry(expiry) {
    const match = expiry.match(/^(\d{2})\/(\d{2})$/);
    if (!match) return false;
    const month = parseInt(match[1], 10);
    const year = parseInt('20' + match[2], 10);
    if (month < 1 || month > 12) return false;
    const now = new Date();
    const exp = new Date(year, month);
    return exp > now;
  }

  showFieldError(inputEl, errorId) {
    if (!inputEl) return;
    inputEl.classList.add('error');
    const errorEl = document.getElementById(errorId);
    if (errorEl) errorEl.classList.add('visible');
  }

  clearFieldError(inputEl) {
    if (!inputEl) return;
    inputEl.classList.remove('error');
  }

  selectPaymentMethod(method) {
    this.paymentMethod = method;
    document.querySelectorAll('.payment-option').forEach(option => {
      option.classList.toggle('selected', option.dataset.method === method);
    });
    document.querySelectorAll('.form-input.error').forEach(el => el.classList.remove('error'));
    document.querySelectorAll('.form-error.visible').forEach(el => el.classList.remove('visible'));
  }

  escape(value) {
    return window.escapeHTML ? window.escapeHTML(value) : String(value ?? '');
  }
}

// Initialize checkout
document.addEventListener('DOMContentLoaded', () => {
  window.checkout = new Checkout();

  // Bind close button
  const closeBtn = document.querySelector('.checkout-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', () => window.checkout.close());
  }

  // Close on overlay click
  const modal = document.querySelector('.checkout-modal');
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) window.checkout.close();
    });
  }
});
