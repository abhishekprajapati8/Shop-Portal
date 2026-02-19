let ALL_VENDOR = [];
let vendors = []
const USER = window.userData;

  
        async function All_vendor_fetch() {
            try{
            const response = await fetch("/customer/available_vender");
            const result = await response.json();
             if(result.status ==="success"){
                ALL_VENDOR = result.data;
                 vendors = ALL_VENDOR.map(v => ({
                        id: v._id,
                      ...v.shop_details
                 }));
                 console.log ("Vendors :",vendors)
                console.log("Vendors + Shopkeepers:", result.data);
              } 
            }catch(error){
             console.error("Error fetching vendors:", error);
            }
        }
All_vendor_fetch();

        let currentUser = {
            name: USER.name,
            email: USER.email,
            phone: USER.phone,
            address: USER.address
        };

        let orders = [];
     async function get_order() {
    try {
        const customer_id = USER._id;

        const response = await fetch(`/customer/get_order_details?customer_id=${(customer_id)}`);

        const result = await response.json();
        console.log(result);
         orders = result.data;

    } catch (error) {
        console.error("Error fetching order:", error);
    }
}
get_order();

        let currentVendor = null;

        document.addEventListener('DOMContentLoaded', () => {
            loadDashboard();
            loadProfile();
            loadVendors();
            loadOrders();
        });

        function showSection(event, sectionId) {
            event.preventDefault(); // Prevent default link behavior
            // Hide all sections
            const sections = document.querySelectorAll('.section');
            sections.forEach(section => section.classList.remove('active'));
            
            // Show selected section
            document.getElementById(sectionId).classList.add('active');
            
            // Update nav links active state
            const navLinks = document.querySelectorAll('.nav-links a');
            navLinks.forEach(link => link.classList.remove('active'));
            event.target.classList.add('active');
            
            // Load section-specific content
            if (sectionId === 'home') {
                loadVendors();
            } else if (sectionId === 'profile') {
                loadProfile();
            } else if (sectionId === 'orders') {
                loadOrders();
            } else if (sectionId === 'dashboard') {
                loadDashboard();
            }
        }

        function loadDashboard() {
            document.getElementById('user-name').textContent = currentUser.name;
            document.getElementById('navbar-username').textContent = currentUser.name;
            document.getElementById('total-orders').textContent = orders.length;
            document.getElementById('pending-orders').textContent = orders.filter(o => o.status === 'pending').length;
            document.getElementById('favorite-vendors').textContent = vendors.length; // Assuming all vendors are 'favorites' for this demo
            
            // Update recent activity
            const recentActivity = document.getElementById('recent-activity');
            if (orders.length > 0) {
                // Sort orders by date to get the most recent one
                const sortedOrders = [...orders].sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
                const lastOrder = sortedOrders[0];
                recentActivity.innerHTML = `<p>Last order: <strong>${lastOrder.vendorName}</strong> for <strong>${lastOrder.service}</strong> - Status: <span style="color: ${lastOrder.status === 'pending' ? '#ffeb3b' : '#8bc34a'};">${lastOrder.status.charAt(0).toUpperCase() + lastOrder.status.slice(1)}</span></p>`;
            } else {
                recentActivity.innerHTML = `<p>No recent activity</p>`;
            }
        }

        function loadVendors() {
            const vendorGrid = document.getElementById('vendor-grid');
            vendorGrid.innerHTML = '';
            
            vendors.forEach(vendor => {
                const vendorCard = createVendorCard(vendor);
                vendorGrid.appendChild(vendorCard);
            });
        }

        function createVendorCard(vendor) {
            const card = document.createElement('div');
            card.className = 'vendor-card';
            card.innerHTML = `
                <div class="vendor-header">
                    <div class="vendor-avatar">${vendor.name.charAt(0)}</div>
                    <div class="vendor-info">
                        <h3>${vendor.name}</h3>
                        <span class="vendor-type">${vendor.type} - ${vendor.service.charAt(0).toUpperCase() + vendor.service.slice(1)}</span>
                    </div>
                </div>
                <div class="vendor-details">
                    <div class="detail-item">
                        <span>Phone:</span>
                        <span>${vendor.phone}</span>
                    </div>
                    <div class="detail-item">
                        <span>Address:</span>
                        <span>${vendor.address}</span>
                    </div>
                    <div class="detail-item">
                        <span>Rating:</span>
                        <span>⭐⭐⭐</span>
                    </div>
                    <div class="detail-item">
                        <span>Total Orders:</span>
                        <span>${vendor.orders || ""}</span>
                    </div>
                </div>
                <div class="order-actions">
                    <button class="order-btn" onclick="openOrderModal('${vendor.id}')">Order Now</button>
                    <button class="description-btn" onclick="showDescription('${vendor.id}')">View Details</button>
                </div>
            `;
            return card;
        }

        function searchVendors() {
            const searchTerm = document.getElementById('vendor-search').value.toLowerCase();
            const vendorCards = document.querySelectorAll('.vendor-card');
            
            vendorCards.forEach(card => {
                const text = card.textContent.toLowerCase();
                if (text.includes(searchTerm)) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        }

        function filterVendors(event, filter) {
            const filterBtns = document.querySelectorAll('.filter-btn');
            filterBtns.forEach(btn => btn.classList.remove('active'));
            event.target.classList.add('active');
            
            const vendorGrid = document.getElementById('vendor-grid');
            vendorGrid.innerHTML = ''; // Clear current vendors

            let filteredVendors = vendors;
            if (filter !== 'all') {
                filteredVendors = ALL_VENDOR.filter(vendor => 
                    vendor.userType === filter || vendor.occupation === filter
                );
                filteredVendors = filteredVendors.map(f=>({
                    id : f._id,
                    ...f.shop_details
                }))
            }
            
            if (filteredVendors.length === 0) {
                vendorGrid.innerHTML = `<p style="text-align: center; margin-top: 2rem;">No vendors found for this filter.</p>`;
            } else {
                filteredVendors.forEach(vendor => {
                    const vendorCard = createVendorCard(vendor);
                    vendorGrid.appendChild(vendorCard);
                });
            }
        }

        function openOrderModal(vendorId) {
            currentVendor = vendors.find(v => v.id === vendorId);
            if (currentVendor) {
                document.getElementById('ordering-vendor-name').textContent = currentVendor.name;
                document.getElementById('ordering-service-name').textContent = currentVendor.service || 'a service'; // Display first service
                document.getElementById('delivery-address').value = currentUser.address;
                document.getElementById('order-modal').style.display = 'block';
            }
        }

        function showDescription(vendorId) {
            const vendor = vendors.find(v => v.id === vendorId);
            const content = document.getElementById('description-content');
            content.innerHTML = `
                <h3>${vendor.name}</h3>
                <p><strong>Type:</strong> ${vendor.type} - ${vendor.service.charAt(0).toUpperCase() + vendor.service.slice(1)}</p>
                <p><strong>Email:</strong> ${vendor.email}</p>
                <p><strong>Phone:</strong> ${vendor.phone}</p>
                <p><strong>Address:</strong> ${vendor.address}</p>
                <p><strong>Rating:</strong> ⭐⭐⭐</p>
                <p><strong>Description:</strong> ${vendor.description}</p>
                <p><strong>Services:</strong>${vendor.service}</p>
            `;
            document.getElementById('description-modal').style.display = 'block';
        }

        function closeModal(modalId) {
            document.getElementById(modalId).style.display = 'none';
        }

        function loadProfile() {
            document.getElementById('profile-name').value = currentUser.name;
            document.getElementById('profile-email').value = currentUser.email;
            document.getElementById('profile-phone').value = currentUser.phone;
            document.getElementById('profile-address').value = currentUser.address;
        }

        function loadOrders() {
            const ordersList = document.getElementById('orders-list');
            ordersList.innerHTML = ''; // Clear existing orders

            if (orders.length === 0) {
                ordersList.innerHTML = `<p>No orders yet. <a href="#" onclick="showSection(event, 'home')" style="color: #ff6b6b;">Browse vendors to place your first order!</a></p>`;
                return;
            }

            orders.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate)); // Sort by most recent

            orders.forEach(order => {
                const orderItem = document.createElement('div');
                orderItem.className = 'card order-summary'; // Reusing card style for orders
                orderItem.innerHTML = `
                    <h3 class="card-title">Order #${order.order_id} - ${order.vendorName}</h3>
                    <p><strong>Service:</strong> ${order.service}</p>
                    <p><strong>Quantity:</strong> ${order.quantity}</p>
                    <p><strong>Delivery Address:</strong> ${order.deliveryAddress}</p>
                    <p><strong>Preferred Delivery Time:</strong> ${new Date(order.deliveryTime).toLocaleString()}</p>
                    <p><strong>Special Instructions:</strong> ${order.notes || 'None'}</p>
                    <p><strong>Status:</strong> <span style="font-weight: bold; color: ${order.status === 'pending' ? '#ffeb3b' : '#8bc34a'};">${order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span></p>
                    <p><small>Ordered on: ${new Date(order.orderDate).toLocaleString()}</small></p>
                    <div class="order-actions" style="margin-top: 1rem;">
                        ${order.status === 'pending' ? `<button class="btn btn-danger" onclick="cancelOrder('${order._id}')">Cancel Order</button>` : ' '}
                        <button class="btn" onclick="viewOrderDetails('${order._id}')">View Details</button>
                    </div>
                `;
                ordersList.appendChild(orderItem);
            });
        }

        function viewOrderDetails(orderId) {
            const order = orders.find(o => o._id === orderId);
            if (order) {
                alert(`Order Details:\nVendor: ${order.vendorName}\nService: ${order.service}\nQuantity: ${order.quantity}\nAddress: ${order.deliveryAddress}\nTime: ${new Date(order.deliveryTime).toLocaleString()}\nStatus: ${order.status.toUpperCase()}\nNotes: ${order.notes || 'None'}`);
            }
        }

            async function cancelOrder(orderId) {
                if (!confirm('Are you sure you want to cancel this order?')) return;

                try {
                    const response = await fetch(`/customer/cancel_order?id=${orderId}`, {
                        method: 'DELETE'
                    });

                    const result = await response.json();

                    if (result.status !== "success") {
                        alert(result.message || 'Failed to cancel order');
                        return;
                    }

                    alert('Order cancelled successfully!');

                    // Reload data
                    loadOrders();
                    loadDashboard();

                } catch (error) {
                    console.error('Cancel Order Error:', error);
                    alert('Something went wrong while cancelling order');
                }
            }



        // Form submissions
        document.getElementById('profile-form').addEventListener('submit', function(event) {
            event.preventDefault();
            currentUser.name = document.getElementById('profile-name').value;
            currentUser.email = document.getElementById('profile-email').value;
            currentUser.phone = document.getElementById('profile-phone').value;
            currentUser.address = document.getElementById('profile-address').value;
            alert('Profile updated successfully!');
            loadDashboard(); // Update dashboard with new name if changed
        });

        document.getElementById('password-form').addEventListener('submit', function(event) {
            event.preventDefault();
            const currentPass = document.getElementById('current-password').value;
            const newPass = document.getElementById('new-password').value;
            const confirmNewPass = document.getElementById('confirm-new-password').value;

            // Simple validation (in a real app, this would be server-side)
            if (currentPass === 'password123' && newPass === confirmNewPass && newPass.length >= 6) {
                alert('Password changed successfully!');
                document.getElementById('password-form').reset(); // Clear form
            } else if (newPass !== confirmNewPass) {
                alert('New passwords do not match!');
            } else if (newPass.length < 6) {
                alert('New password must be at least 6 characters long.');
            }
            else {
                alert('Incorrect current password.');
            }
        });

        // document.getElementById('order-form').addEventListener('submit',async function(event) {
        //     event.preventDefault();
        //     if (currentVendor) {
        //         const quantity = document.getElementById('order-quantity').value;
        //         const items = document.getElementById('order-items').value;
        //         const notes = document.getElementById('order-notes').value;
        //         const deliveryAddress = document.getElementById('delivery-address').value;
        //         const deliveryTime = document.getElementById('delivery-time').value;
          
        //     try {
        //         console.log("USER:", USER);
        //         console.log("Vendor:", currentVendor);

        //         const newOrder = {
        //             customerName : USER.name,
        //             customer_id: USER._id,
        //             vendor_id: currentVendor.id,
        //             order_id: orders.length + 1,
        //             vendorName: currentVendor.shopName || currentVendor.name,
        //             service: currentVendor.service || "Milk Delivery",
        //             items,
        //             quantity: Number(quantity),
        //             deliveryAddress,
        //             deliveryTime: new Date(deliveryTime),
        //             notes,
        //             status: "pending",
        //             orderDate: new Date().toISOString()
        //         };

        //         console.log("Sending Order:", newOrder);
                
        //         if (!deliveryTime || isNaN(new Date(deliveryTime).getTime())) {
        //         Swal.fire({
        //             icon: "error",
        //             title: "Invalid delivery time",
        //             text: "Please select a valid delivery date & time"
        //         });
        //         return;
        //     }


        //         const response = await fetch("/customer/orders", {
        //             method: "POST",
        //             headers: { "Content-Type": "application/json" },
        //             body: JSON.stringify(newOrder)
        //         });

        //         const result = await response.json();

        //         if (!response.ok) {
        //             throw new Error(result.message || "Order failed");
        //         }

        //         Swal.fire({
        //             title: "Success",
        //             text: "Order placed successfully",
        //             icon: "success"
        //         });

        //         console.log("Order saved:", result);

        //     } catch (error) {
        //         console.error("Order error:", error.message);

        //         Swal.fire({
        //             title: "Fail",
        //             text: error.message || "Order not placed",
        //             icon: "error"
        //         });
        //     }

        //         alert('Order placed successfully!');
        //         closeModal('order-modal');
        //         loadDashboard();
        //         loadOrders(); // Refresh orders section
        //     }
        // });

        function logout() {
            if (confirm('Are you sure you want to log out?')) {
                alert('Logged out successfully!');
                window.location.href = "/auth/logout";
            }
        }
/* ===============================
   SAMPLE VENDOR PRODUCTS DATA
================================= */

const vendorProducts = [
  {
    id: 1,
    name: "Milk Packet",
    description: "Fresh cow milk",
    price: 55,
    stock: 20,
    category: "milk"
  },
  {
    id: 2,
    name: "Rice Bag",
    description: "Basmati rice 5kg",
    price: 665,
    stock: 15,
    category: "grocery"
  }
];

/* ===============================
   GLOBAL CART
================================= */

let cart = [];

/* ===============================
   MODAL OPEN / CLOSE
================================= */

function openOrderModal() {
  document.getElementById("order-modal").style.display = "block";
  renderProducts(vendorProducts);
}

function openCart() {
  document.getElementById("cart-modal").style.display = "block";
  renderCart();
}

function closeModal(id) {
  document.getElementById(id).style.display = "none";
}

/* Close modal when clicking outside */
window.onclick = function (event) {
  if (event.target.classList.contains("modal")) {
    event.target.style.display = "none";
  }
};

/* ===============================
   RENDER PRODUCTS TABLE
================================= */

function renderProducts(products) {
  const tbody = document.getElementById("product-table-body");
  tbody.innerHTML = "";

  products.forEach(product => {
    tbody.innerHTML += `
      <tr>
        <td>${product.name}</td>
        <td>${product.description}</td>
        <td>${product.category}</td>
        <td>₹${product.price}</td>
        <td class="stock-column">${product.stock}</td>
        <td>
          <input type="number"
                 min="0"
                 max="${product.stock}"
                 value="${getCartQuantity(product.id)}"
                 class="form-control form-control-sm"
                 onchange="updateCart(${product.id}, this.value)">
        </td>
      </tr>
    `;
  });
}

/* ===============================
   SEARCH FILTER
================================= */

document.addEventListener("input", function (e) {
  if (e.target.id === "product-filter") {
    const value = e.target.value.toLowerCase();

    const filtered = vendorProducts.filter(product =>
      product.name.toLowerCase().includes(value)
    );

    renderProducts(filtered);
  }
});

/* ===============================
   CART FUNCTIONS
================================= */

function updateCart(productId, quantity) {
  quantity = parseInt(quantity) || 0;

  const product = vendorProducts.find(p => p.id === productId);
  const existing = cart.find(item => item.id === productId);

  if (quantity > 0) {
    if (existing) {
      existing.quantity = quantity;
    } else {
      cart.push({ ...product, quantity });
    }
  } else {
    cart = cart.filter(item => item.id !== productId);
  }

  updateCartCount();
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  updateCartCount();
  renderCart();
  renderProducts(vendorProducts);
}

function getCartQuantity(productId) {
  const item = cart.find(i => i.id === productId);
  return item ? item.quantity : 0;
}

function updateCartCount() {
  document.getElementById("cart-count").innerText = cart.length;
}

/* ===============================
   RENDER CART
================================= */

function renderCart() {
  const tbody = document.getElementById("cart-body");
  tbody.innerHTML = "";

  let grandTotal = 0;

  cart.forEach(item => {
    const total = item.price * item.quantity;
    grandTotal += total;

    tbody.innerHTML += `
      <tr>
        <td>${item.name}</td>
        <td>₹${item.price}</td>
        <td class="stock-column">${item.stock}</td>
        <td>
          <input type="number"
                 min="1"
                 max="${item.stock}"
                 value="${item.quantity}"
                 class="form-control form-control-sm"
                 onchange="updateCart(${item.id}, this.value); renderCart();">
        </td>
        <td>₹${total}</td>
        <td>
          <button class="btn btn-danger btn-sm"
                  onclick="removeFromCart(${item.id})">
            Remove
          </button>
        </td>
      </tr>
    `;
  });

  document.getElementById("grand-total").innerText = grandTotal;
}

/* ===============================
   TOGGLE STOCK COLUMN
================================= */

function toggleStockColumn() {
  const columns = document.querySelectorAll(".stock-column");

  columns.forEach(col => {
    col.style.display =
      col.style.display === "none" ? "" : "none";
  });
}

/* ===============================
   FINAL PLACE ORDER
================================= */

function finalPlaceOrder() {

  if (cart.length === 0) {
    alert("Cart is empty!");
    return;
  }

  console.log("Final Order Data:", cart);

  // Here you send to backend
  // fetch('/place-order', { method: 'POST', body: JSON.stringify(cart) })

  alert("Order Placed Successfully!");

  // Reset
  cart = [];
  updateCartCount();
  renderProducts(vendorProducts);
  closeModal("cart-modal");
}
