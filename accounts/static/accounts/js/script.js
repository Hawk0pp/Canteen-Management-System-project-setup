document.addEventListener('DOMContentLoaded', () => {

    // --- DYNAMIC DATA FROM DJANGO ---
    // 1. Get the JSON data that is now correctly formatted by the view.
    const menuDataElement = document.getElementById('menu-data');
    // Add a check to ensure the data element exists before parsing
    if (!menuDataElement) {
        console.error('Menu data script tag not found!');
        return;
    }
    const rawMenuItems = JSON.parse(menuDataElement.textContent);

    // 2. The data is already in a good format, we just need to construct the image URL.
    const menuItems = rawMenuItems.map(item => {
        return {
            ...item, // Copies id, name, price
            price: parseFloat(item.price), // Ensure price is a number
            image: item.image ? `/media/${item.image}` : `https://placehold.co/300x200/ccc/333?text=No+Image`
        };
    });


    // --- STATE MANAGEMENT ---
    let cart = [];
    let menuQuantities = {};

    // --- DOM SELECTORS ---
    const menuGrid = document.getElementById('menuGrid');
    const cartItemsContainer = document.getElementById('cartItems');
    const cartSubtotalEl = document.getElementById('cartSubtotal');
    const cartDeliveryEl = document.getElementById('cartDelivery');
    const cartTotalEl = document.getElementById('cartTotal');
    const placeOrderBtn = document.getElementById('placeOrderBtn');

    // --- UI UPDATE FUNCTION ---
    function updateUI() {
        renderMenu();
        renderCart();
    }

    // --- RENDER FUNCTIONS ---
    function renderMenu() {
        menuGrid.innerHTML = '';
        menuItems.forEach(item => {
            const currentQuantity = menuQuantities[item.id] || 1;

            const menuItemHTML = `
                <div class="col-lg-4 col-md-6 mb-4">
                    <div class="card menu-item-card h-100">
                        <img src="${item.image}" class="card-img-top" alt="${item.name}" onerror="this.onerror=null;this.src='https://placehold.co/300x200/ccc/333?text=Image+Not+Found';">
                        <div class="card-body d-flex flex-column">
                            <h5 class="card-title">${item.name}</h5>
                            <p class="card-text">₹${item.price.toFixed(2)}</p>
                            <div class="mt-auto">
                                <div class="menu-item-controls">
                                    <div class="menu-quantity-selector">
                                        <button class="btn btn-outline-secondary quantity-btn-menu" data-id="${item.id}" data-action="decrease">-</button>
                                        <span class="menu-item-quantity" data-id="${item.id}">${currentQuantity}</span>
                                        <button class="btn btn-outline-secondary quantity-btn-menu" data-id="${item.id}" data-action="increase">+</button>
                                    </div>
                                    <button class="btn btn-primary add-to-cart-btn" data-id="${item.id}">Add to Cart</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            menuGrid.innerHTML += menuItemHTML;
        });
    }

    function renderCart() {
        cartItemsContainer.innerHTML = '';
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="text-center text-muted">Your cart is empty.</p>';
        } else {
            cart.forEach(cartItem => {
                const cartItemHTML = `
                    <div class="cart-item">
                        <div class="item-details">
                            <span class="item-name">${cartItem.name}</span>
                            <span class="item-price">₹${cartItem.price.toFixed(2)}</span>
                        </div>
                        <div class="item-controls">
                            <button class="btn btn-sm btn-secondary quantity-btn-cart" data-id="${cartItem.id}" data-action="decrease">-</button>
                            <span class="item-quantity">${cartItem.quantity}</span>
                            <button class="btn btn-sm btn-secondary quantity-btn-cart" data-id="${cartItem.id}" data-action="increase">+</button>
                            <button class="btn btn-sm btn-danger remove-btn" data-id="${cartItem.id}">×</button>
                        </div>
                    </div>
                `;
                cartItemsContainer.innerHTML += cartItemHTML;
            });
        }
        updateCartTotals();
    }
    
    function updateCartTotals() {
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const deliveryFee = subtotal > 0 ? 20 : 0;
        const total = subtotal + deliveryFee;

        cartSubtotalEl.textContent = `₹${subtotal.toFixed(2)}`;
        cartDeliveryEl.textContent = `₹${deliveryFee.toFixed(2)}`;
        cartTotalEl.textContent = `₹${total.toFixed(2)}`;
        
        placeOrderBtn.disabled = cart.length === 0;
    }

    // --- EVENT HANDLERS ---
    function addToCart(itemId) {
        const quantityToAdd = menuQuantities[itemId] || 1;
        const itemToAdd = menuItems.find(item => item.id === itemId);
        const existingItem = cart.find(item => item.id === itemId);

        if (existingItem) {
            existingItem.quantity += quantityToAdd;
        } else {
            cart.push({ ...itemToAdd, quantity: quantityToAdd });
        }
        
        menuQuantities[itemId] = 1;
        updateUI();
    }

    function updateMenuQuantity(itemId, action) {
        let currentQuantity = menuQuantities[itemId] || 1;

        if (action === 'increase') {
            currentQuantity++;
        } else if (action === 'decrease') {
            if (currentQuantity > 1) {
                currentQuantity--;
            }
        }
        menuQuantities[itemId] = currentQuantity;
        
        const quantityDisplay = document.querySelector(`.menu-item-quantity[data-id='${itemId}']`);
        if (quantityDisplay) {
            quantityDisplay.textContent = currentQuantity;
        }
    }

    function updateCartQuantity(itemId, action) {
        const cartItem = cart.find(item => item.id === itemId);
        if (!cartItem) return;

        if (action === 'increase') {
            cartItem.quantity++;
        } else if (action === 'decrease') {
            cartItem.quantity--;
            if (cartItem.quantity <= 0) {
                removeFromCart(itemId);
            }
        }
        renderCart();
    }

    function removeFromCart(itemId) {
        cart = cart.filter(item => item.id !== itemId);
        renderCart();
    }

    // --- EVENT LISTENERS ---
    menuGrid.addEventListener('click', (e) => {
        const target = e.target;
        if (target.classList.contains('add-to-cart-btn')) {
            const itemId = parseInt(target.dataset.id, 10);
            addToCart(itemId);
        }
        if (target.classList.contains('quantity-btn-menu')) {
            const itemId = parseInt(target.dataset.id, 10);
            const action = target.dataset.action;
            updateMenuQuantity(itemId, action);
        }
    });

    cartItemsContainer.addEventListener('click', (e) => {
        const target = e.target;
        if (target.classList.contains('quantity-btn-cart')) {
            const itemId = parseInt(target.dataset.id, 10);
            const action = target.dataset.action;
            updateCartQuantity(itemId, action);
        }
        if (target.classList.contains('remove-btn')) {
            const itemId = parseInt(target.dataset.id, 10);
            removeFromCart(itemId);
        }
    });
    
    // --- UPDATED Place Order Logic ---
    placeOrderBtn.addEventListener('click', () => {
        if (cart.length > 0) {
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) + (cart.length > 0 ? 20 : 0);
            
            // Send the cart data to the backend
            fetch('/accounts/place-order/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    cart: cart,
                    total: total
                })
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    // Redirect to the new order tracking page
                    window.location.href = `/accounts/order-status/${data.token}/`;
                } else {
                    alert('There was an error placing your order. Please try again.');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                alert('An unexpected error occurred.');
            });
        }
    });

    // --- INITIALIZATION ---
    updateUI();
});
