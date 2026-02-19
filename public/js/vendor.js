const USER = window.userData;
const shopDetails = USER.shop_details
let products = [];
let orders = [];
for (let i = 0; i < USER.products.length; i++) {
    products.push(USER.products[i]);
}


     // Sample Vendor Data (this would come from a database in a real app)
        let currentVendor = {
            id: 1,
            name: shopDetails.name,
            type: shopDetails.type,
            occupation: USER.occupation,
            phone: shopDetails.phone ,
            email: shopDetails.email ,
            address: shopDetails.address,
            description: shopDetails.description,
             rating: 4.8, // Average customer rating
             totalOrdersProcessed: 250 // Total orders handled by this vendor
        };

        // Sample Products (specific to this vendor)
        // let products = [
        //     { id: 101, name: "Full Cream Milk (1L)", description: "Rich and creamy, perfect for daily consumption.", price: 60.00, stock: 150, category: "milk" },
        //     { id: 102, name: "Skim Milk (500ml)", description: "Low-fat option, ideal for health-conscious individuals.", price: 35.00, stock: 80, category: "milk" },
        //     { id: 103, name: "Paneer (200g)", description: "Freshly made cottage cheese, great for cooking.", price: 120.00, stock: 40, category: "dairy" },
        //     { id: 104, name: "Ghee (500ml)", description: "Pure cow ghee, aromatic and healthy.", price: 450.00, stock: 25, category: "dairy" }
        // ];

        // Sample Customer Orders (received by this vendor)
 
async function order_details() {
    try {
        const vendorId = USER._id;   // logged-in vendor id

        const response = await fetch(`/vendor/get_orders/${vendorId}`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json"
            }
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || "Failed to fetch orders");
            return;
        }

        console.log("Orders:", result.data);
        orders = result.data;
        return result.data;

    } catch (error) {
        console.error("Error fetching orders:", error);
    }
}

order_details();
        

        let selectedOrderId = null; // To keep track of the order being viewed/managed in the modal
        let selectedProductId = null; // To keep track of the product being edited in the modal

        // --- Initial Load ---
        document.addEventListener('DOMContentLoaded', () => {
            loadDashboard();
            loadOrders();
            loadProducts();
            loadSettings();
        });

        // --- Navigation and Section Switching ---
        function showSection(event, sectionId) {
            event.preventDefault(); // Prevent default link behavior
            const sections = document.querySelectorAll('.section');
            sections.forEach(section => section.classList.remove('active'));
            document.getElementById(sectionId).classList.add('active');
            
            const navLinks = document.querySelectorAll('.nav-links a');
            navLinks.forEach(link => link.classList.remove('active'));
            event.target.classList.add('active');
            
            // Reload content for the active section
            if (sectionId === 'dashboard') {
                loadDashboard();
            } else if (sectionId === 'orders') {
                loadOrders();
            } else if (sectionId === 'products') {
                loadProducts();
            } else if (sectionId === 'settings') {
                loadSettings();
            }
        }

        // --- Dashboard Functions ---
        function loadDashboard() {
            document.getElementById('vendor-name-display').textContent = currentVendor.name;
            document.getElementById('navbar-vendorname').textContent = `Welcome, ${currentVendor.name.split(' ')[0]}!`;

            const newOrders = orders.filter(order => order.status === 'pending');
            const pendingDeliveries = orders.filter(order => order.status === 'accepted' || order.status === 'shipped');
            const completedOrders = orders.filter(order => order.status === 'delivered');

            document.getElementById('new-orders-count').textContent = newOrders.length;
            document.getElementById('pending-orders-count').textContent = pendingDeliveries.length;
            document.getElementById('completed-orders-count').textContent = completedOrders.length;
            document.getElementById('total-products-count').textContent = products.length;

            const recentActivityDiv = document.getElementById('recent-order-activity');
            const sortedOrders = [...orders].sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
            
            if (sortedOrders.length > 0) {
                const latestOrder = sortedOrders[0];
                recentActivityDiv.innerHTML = `
                    <p>Latest Order: <strong>${latestOrder.customerName}</strong> - ${latestOrder.items.map(item => item.name).join(', ')}</p>
                    <p>Status: <span class="order-status status-${latestOrder.status}">${latestOrder.status.charAt(0).toUpperCase() + latestOrder.status.slice(1)}</span></p>
                    <p><small>Ordered on: ${new Date(latestOrder.orderDate).toLocaleString()}</small></p>
                `;
            } else {
                recentActivityDiv.innerHTML = `<p>No recent order activity.</p>`;
            }
        }

        // --- Orders Functions ---
        function loadOrders() {
            const orderListDiv = document.getElementById('order-list');
            orderListDiv.innerHTML = ''; // Clear existing orders

            if (orders.length === 0) {
                orderListDiv.innerHTML = `<p style="text-align: center;">No orders received yet.</p>`;
                return;
            }

            // Sort orders by date (most recent first)
            const sortedOrders = [...orders].sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));

            sortedOrders.forEach(order => {
                const orderItem = document.createElement('div');
                orderItem.className = 'order-item';
                orderItem.innerHTML = `
                    <div class="order-header">
                        <h3>Order #${order.id}</h3>
                        <span class="order-status status-${order.status}">${order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
                    </div>
                    <div class="order-details">
                        <p><strong>Customer:</strong> ${order.customerName}</p>
                        <p><strong>Items:</strong> ${order.items.split(',').map(item=>item.trim()).join(', ')}</p>
                        <p><strong>Total:</strong> ₹${order.totalAmount.toFixed(2)}</p>
                        <p><strong>Delivery By:</strong> ${new Date(order.deliveryTime).toLocaleString()}</p>
                    </div>
                    <div class="order-actions">
                        <button class="btn" onclick="openOrderDetailsModal('${order.id}')">View Details</button>
                        ${order.status === 'pending' ? `<button class="btn btn-success" onclick="updateOrderStatus('${order.id}', 'accepted')">Accept</button>` : ''}
                        ${order.status === 'pending' ? `<button class="btn btn-danger" onclick="updateOrderStatus('${order.id}', 'rejected')">Reject</button>` : ''}
                        ${order.status === 'accepted' ? `<button class="btn" onclick="updateOrderStatus('${order.id}', 'shipped')">Mark Shipped</button>` : ''}
                        ${order.status === 'shipped' ? `<button class="btn" onclick="updateOrderStatus('${order.id}', 'delivered')">Mark Delivered</button>` : ''}
                    </div>
                `;
                orderListDiv.appendChild(orderItem);
            });
        }

        function updateOrderStatus(orderId, newStatus) {
            const orderIndex = orders.findIndex(o => o.id === orderId);
            if (orderIndex > -1) {
                orders[orderIndex].status = newStatus;
                alert(`Order #${orderId} status updated to ${newStatus}.`);
                loadOrders(); // Refresh the orders list
                loadDashboard(); // Update dashboard stats
                closeModal('order-details-modal'); // Close modal if open
            }
        }

        function openOrderDetailsModal(orderId) {
            selectedOrderId = orderId;
            const order = orders.find(o => o.id === orderId);
            if (!order) return;

            document.getElementById('modal-order-id').textContent = `#${order.id}`;
            const modalContent = document.getElementById('modal-order-content');
            modalContent.innerHTML = `
                <p><strong>Customer:</strong> ${order.customerName} (${order.customerPhone})</p>
                <p><strong>Delivery Address:</strong> ${order.customerAddress}</p>
                <p><strong>Order Date:</strong> ${new Date(order.orderDate).toLocaleString()}</p>
                <p><strong>Preferred Delivery Time:</strong> ${new Date(order.deliveryTime).toLocaleString()}</p>
                <p><strong>Notes:</strong> ${order.notes || 'N/A'}</p>
                <p><strong>Current Status:</strong> <span class="order-status status-${order.status}">${order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span></p>
                <h4 style="margin-top: 1rem; color: #FFC107;">Ordered Items:</h4>
                <ul>
                    ${order.items.map(item => `<li>${item.name} (x${item.quantity}) - ₹${(item.price * item.quantity).toFixed(2)}</li>`).join('')}
                </ul>
                <p style="font-size: 1.2rem; font-weight: bold; margin-top: 1rem;">Total Amount: ₹${order.totalAmount.toFixed(2)}</p>
            `;

            // Show/hide action buttons based on current status
            document.getElementById('modal-accept-btn').style.display = order.status === 'pending' ? 'inline-block' : 'none';
            document.getElementById('modal-reject-btn').style.display = order.status === 'pending' ? 'inline-block' : 'none';
            document.getElementById('modal-shipped-btn').style.display = order.status === 'accepted' ? 'inline-block' : 'none';
            document.getElementById('modal-delivered-btn').style.display = order.status === 'shipped' ? 'inline-block' : 'none';

            document.getElementById('order-details-modal').style.display = 'block';
        }

        function acceptOrderFromModal() { updateOrderStatus(selectedOrderId, 'accepted'); }
        function rejectOrderFromModal() { updateOrderStatus(selectedOrderId, 'rejected'); }
        function markAsShippedFromModal() { updateOrderStatus(selectedOrderId, 'shipped'); }
        function markAsDeliveredFromModal() { updateOrderStatus(selectedOrderId, 'delivered'); }

        // --- Products Functions ---
        function loadProducts() {
            const productListDiv = document.getElementById('product-list');
            productListDiv.innerHTML = ''; // Clear existing products

            if (products.length === 0) {
                productListDiv.innerHTML = `<p style="text-align: center;">No products added yet. Use the form above to add your first product!</p>`;
                return;
            }

            products.forEach(product => {
                const productItem = document.createElement('div');
                productItem.className = 'product-item';
                productItem.innerHTML = `
                    <div class="product-header">
                        <h3>${product.name}</h3>
                        <span style="font-size: 0.9rem; background: rgba(255,255,255,0.2); padding: 0.3rem 0.8rem; border-radius: 10px;">${product.category.charAt(0).toUpperCase() + product.category.slice(1)}</span>
                    </div>
                    <div class="product-details">
                        <p>${product.description}</p>
                        <p><strong>Price:</strong> ₹${product.price.toFixed(2)}</p>
                        <p><strong>Stock:</strong> ${product.stock} units</p>
                    </div>
                    <div class="product-actions">
                        <button class="btn" onclick="openProductEditModal(${product.id})">Edit</button>
                        <button class="btn btn-danger" onclick="deleteProduct(${product.id})">Delete</button>
                    </div>
                `;
                productListDiv.appendChild(productItem);
            });
        }

        document.getElementById('add-product-form').addEventListener('submit', async function(event) {
            event.preventDefault();
            const name = document.getElementById('product-name').value;
            const description = document.getElementById('product-description').value;
            const price = parseFloat(document.getElementById('product-price').value);
            const stock = parseInt(document.getElementById('product-stock').value);
            const category = document.getElementById('product-category').value;

            const newProduct = {
                shop_id: USER._id,
                name,
                description,
                price,
                stock,
                category
             };
            try {
                    const response = await fetch("/vendor/product_save", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify(newProduct)
                    });

                    const result = await response.json();

                    if (!response.ok) {
                        alert(result.message || "Failed to add product");
                        return;
                    }

                    alert("Product added successfully!");

                    // 🧠 Add to UI immediately (no reload)
                    addProductToUI(result.data);

                    productForm.reset();

                } catch (err) {
                    console.error(err);
                    alert("Server error");
                }
            this.reset(); // Clear form
            loadProducts(); // Refresh product list
            loadDashboard(); // Update product count on dashboard
        });

        function openProductEditModal(productId) {
            selectedProductId = productId;
            const product = products.find(p => p.id === productId);
            if (!product) return;

            document.getElementById('edit-product-id').value = product.id;
            document.getElementById('edit-product-name').value = product.name;
            document.getElementById('edit-product-description').value = product.description;
            document.getElementById('edit-product-price').value = product.price;
            document.getElementById('edit-product-stock').value = product.stock;
            document.getElementById('edit-product-category').value = product.category;

            document.getElementById('product-edit-modal').style.display = 'block';
        }

        // document.getElementById('edit-product-form').addEventListener('submit', function(event) {
        //     event.preventDefault();
        //     const productId = parseInt(document.getElementById('edit-product-id').value);
        //     const productIndex = products.findIndex(p => p.id === productId);

        //     if (productIndex > -1) {
        //         products[productIndex].name = document.getElementById('edit-product-name').value;
        //         products[productIndex].description = document.getElementById('edit-product-description').value;
        //         products[productIndex].price = parseFloat(document.getElementById('edit-product-price').value);
        //         products[productIndex].stock = parseInt(document.getElementById('edit-product-stock').value);
        //         products[productIndex].category = document.getElementById('edit-product-category').value;
        //         alert('Product updated successfully!');
        //         closeModal('product-edit-modal');
        //         loadProducts(); // Refresh product list
        //     }
        // });

        // function deleteProduct(productId) {
        //     if (confirm('Are you sure you want to delete this product?')) {
        //         products = products.filter(p => p.id !== productId);
        //         alert('Product deleted successfully!');
        //         loadProducts(); // Refresh product list
        //         loadDashboard(); // Update product count
        //         closeModal('product-edit-modal'); // Close modal if open
        //     }
        // }


    document.getElementById('edit-product-form').addEventListener('submit', async function (event) {
    event.preventDefault();

    const userId = USER._id; // set this globally
    const productId = Number(document.getElementById('edit-product-id').value);

    const payload = {
        user_id: userId,
        product_id: productId,
        name: document.getElementById('edit-product-name').value,
        description: document.getElementById('edit-product-description').value,
        price: parseFloat(document.getElementById('edit-product-price').value),
        stock: parseInt(document.getElementById('edit-product-stock').value),
        category: document.getElementById('edit-product-category').value
    };

    try {
        const res = await fetch('/vendor/product_update', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.message || 'Update failed');
        }

        // ✅ Update local array
        const index = products.findIndex(p => p.id === productId);
        if (index > -1) {
            products[index] = { ...products[index], ...payload };
        }

        closeModal('product-edit-modal');
        loadProducts();
        loadDashboard();

        Swal.fire({
            icon: 'success',
            title: 'Updated!',
            text: 'Product updated successfully',
            timer: 1500,
            showConfirmButton: false
        });

    } catch (err) {
        console.error(err);
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: err.message
        });
    }
});


async function deleteProduct(productId) {
     let userId = USER._id
    const result = await Swal.fire({
        title: 'Are you sure?',
        text: 'This product will be permanently deleted!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'Cancel'
    });

    if (!result.isConfirmed) return;

    try {
        const res = await fetch('/vendor/product_delete', {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                user_id: userId,
                product_id: productId
            })
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.message || 'Delete failed');
        }

        // ✅ Remove from frontend array
        products = products.filter(p => p.id !== productId);

        // ✅ Refresh UI
        loadProducts();
        loadDashboard();

        // ✅ Close modal if open
        if (typeof closeModal === 'function') {
            closeModal('product-edit-modal');
        }

        // ✅ Success Swal
        Swal.fire({
            icon: 'success',
            title: 'Deleted!',
            text: 'Product deleted successfully.',
            timer: 1500,
            showConfirmButton: false
        });

    } catch (err) {
        console.error(err);
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: err.message || 'Something went wrong'
        });
    }
}


        function deleteProductFromModal() {
            deleteProduct(selectedProductId);
        }

        // --- Settings Functions ---
        function loadSettings() {
            document.getElementById('vendor-profile-name').value = currentVendor.name;
            document.getElementById('vendor-profile-type').value = currentVendor.type;
            document.getElementById('vendor-profile-occupation').value = currentVendor.occupation;
            document.getElementById('vendor-profile-phone').value = currentVendor.phone;
            document.getElementById('vendor-profile-email').value = currentVendor.email;
            document.getElementById('vendor-profile-address').value = currentVendor.address;
            document.getElementById('vendor-profile-description').value = currentVendor.description;

            // Load notification preferences (dummy values for now)
            document.getElementById('email-notifications').checked = true;
            document.getElementById('sms-notifications').checked = false;
            document.getElementById('low-stock-alerts').checked = true;
        }

        document.getElementById('vendor-profile-form').addEventListener('submit', function(event) {
            event.preventDefault();
            currentVendor.name = document.getElementById('vendor-profile-name').value;
            currentVendor.type = document.getElementById('vendor-profile-type').value;
            currentVendor.occupation = document.getElementById('vendor-profile-occupation').value;
            currentVendor.phone = document.getElementById('vendor-profile-phone').value;
            currentVendor.email = document.getElementById('vendor-profile-email').value;
            currentVendor.address = document.getElementById('vendor-profile-address').value;
            currentVendor.description = document.getElementById('vendor-profile-description').value;
            alert('Vendor profile updated successfully!');
            loadDashboard(); // Update dashboard with new name/info
        });

        function saveNotificationPreferences() {
            const emailNotif = document.getElementById('email-notifications').checked;
            const smsNotif = document.getElementById('sms-notifications').checked;
            const lowStockAlerts = document.getElementById('low-stock-alerts').checked;
            // In a real app, save these preferences to the backend
            alert(`Notification preferences saved:\nEmail: ${emailNotif}\nSMS: ${smsNotif}\nLow Stock Alerts: ${lowStockAlerts}`);
        }

        function deleteAccount() {
            if (confirm('Are you absolutely sure you want to delete your account? This action cannot be undone.')) {
                // In a real application, this would trigger a backend process to delete the vendor's account and all associated data.
                alert('Account deletion initiated. Your account will be removed shortly.');
                logout(); // Log out after initiating deletion
            }
        }

        // --- Utility Functions ---
        function closeModal(modalId) {
            document.getElementById(modalId).style.display = 'none';
            selectedOrderId = null; // Clear selected order/product on modal close
            selectedProductId = null;
        }

        function logout() {
            if (confirm('Are you sure you want to log out?')) {
                alert('Logged out successfully!');
                window.location.href = "/auth/logout";
            }
        }

        // Close modals when clicking outside
        window.onclick = function(event) {
            if (event.target.classList.contains('modal')) {
                event.target.style.display = 'none';
                selectedOrderId = null;
                selectedProductId = null;
            }
        }


        