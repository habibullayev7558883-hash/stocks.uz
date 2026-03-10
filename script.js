// Initialize data
        let products = JSON.parse(localStorage.getItem('products')) || [
            { id: 1, name: 'Non', quantity: 50, price: 3000 },
            { id: 2, name: 'Sut', quantity: 30, price: 8000 },
            { id: 3, name: 'Tuxum', quantity: 100, price: 1500 },
            { id: 4, name: 'Guruch', quantity: 25, price: 12000 },
            { id: 5, name: 'Yog\'', quantity: 15, price: 25000 }
        ];

        let sales = JSON.parse(localStorage.getItem('sales')) || [];
        let currentSaleItems = [];

        // Save data to localStorage
        function saveData() {
            localStorage.setItem('products', JSON.stringify(products));
            localStorage.setItem('sales', JSON.stringify(sales));
        }

        // Login
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;

            if (username === 'admin' && password === 'admin123') {
                document.getElementById('loginPage').style.display = 'none';
                document.getElementById('appContainer').classList.add('active');
                updateDashboard();
                renderOmborProducts();
                renderDokonProducts();
            } else {
                alert('Noto\'g\'ri login yoki parol!');
            }
        });

        // Logout
        document.getElementById('logoutBtn').addEventListener('click', () => {
            document.getElementById('loginPage').style.display = 'flex';
            document.getElementById('appContainer').classList.remove('active');
        });

        // Menu navigation
        document.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', () => {
                if (item.id === 'logoutBtn') return;
                
                document.querySelectorAll('.menu-item').forEach(i => i.classList.remove('active'));
                item.classList.add('active');

                const pageName = item.dataset.page;
                document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
                document.getElementById(pageName + 'Page').classList.add('active');

                if (pageName === 'dashboard') updateDashboard();
                if (pageName === 'ombor') renderOmborProducts();
                if (pageName === 'dokon') renderDokonProducts();
                if (pageName === 'statistika') updateStatistika();
            });
        });

        // Update Dashboard
        function updateDashboard() {
            const today = new Date().toDateString();
            const todaySales = sales.filter(s => new Date(s.date).toDateString() === today);
            const todayRevenue = todaySales.reduce((sum, s) => sum + s.total, 0);
            const todayItems = todaySales.reduce((sum, s) => sum + s.quantity, 0);
            const lowStockCount = products.filter(p => p.quantity < 10).length;

            document.getElementById('todaySales').textContent = todayRevenue.toLocaleString() + ' so\'m';
            document.getElementById('salesChange').textContent = todaySales.length;
            document.getElementById('totalProducts').textContent = products.length;
            document.getElementById('soldProducts').textContent = todayItems;
            document.getElementById('lowStock').textContent = lowStockCount;

            // Recent sales
            const recentSalesHtml = sales.slice(-5).reverse().map(sale => `
                <tr>
                    <td>${sale.productName}</td>
                    <td>${sale.quantity}</td>
                    <td>${sale.price.toLocaleString()} so'm</td>
                    <td><strong>${sale.total.toLocaleString()} so'm</strong></td>
                    <td>${new Date(sale.date).toLocaleString('uz-UZ')}</td>
                </tr>
            `).join('');

            document.getElementById('recentSales').innerHTML = recentSalesHtml || `
                <tr>
                    <td colspan="5" class="empty-state">
                        <div class="empty-state-icon">📊</div>
                        <p>Hali savdo yo'q</p>
                    </td>
                </tr>
            `;
        }

        // Render Ombor Products
        function renderOmborProducts() {
            const html = products.map(p => {
                const status = p.quantity < 10 ? 'danger' : p.quantity < 30 ? 'warning' : 'success';
                const statusText = p.quantity < 10 ? 'Tugayapti' : p.quantity < 30 ? 'Kam' : 'Yetarli';
                
                return `
                    <tr>
                        <td><strong>${p.name}</strong></td>
                        <td>${p.quantity} ta</td>
                        <td>${p.price.toLocaleString()} so'm</td>
                        <td><span class="badge badge-${status}">${statusText}</span></td>
                        <td>
                            <div class="actions">
                                <button class="btn-sm btn-edit" onclick="editProduct(${p.id})">✏️ Tahrirlash</button>
                                <button class="btn-sm btn-delete" onclick="deleteProduct(${p.id})">🗑️ O'chirish</button>
                            </div>
                        </td>
                    </tr>
                `;
            }).join('');

            document.getElementById('omborProducts').innerHTML = html || `
                <tr>
                    <td colspan="5" class="empty-state">
                        <div class="empty-state-icon">📦</div>
                        <p>Mahsulotlar yo'q</p>
                    </td>
                </tr>
            `;
        }

        // Render Do'kon Products
        function renderDokonProducts() {
            const html = products.filter(p => p.quantity > 0).map(p => {
                const status = p.quantity < 10 ? 'danger' : p.quantity < 30 ? 'warning' : 'success';
                const statusText = p.quantity < 10 ? 'Tugayapti' : p.quantity < 30 ? 'Kam' : 'Mavjud';
                
                return `
                    <tr>
                        <td><strong>${p.name}</strong></td>
                        <td>${p.quantity} ta</td>
                        <td>${p.price.toLocaleString()} so'm</td>
                        <td><span class="badge badge-${status}">${statusText}</span></td>
                        <td>
                            <button class="btn-sm btn-success" onclick="quickSale(${p.id})">🛒 Sotish</button>
                        </td>
                    </tr>
                `;
            }).join('');

            document.getElementById('dokonProducts').innerHTML = html;
        }

        // Add Product
        document.getElementById('addProductBtn').addEventListener('click', () => {
            document.getElementById('addProductModal').classList.add('active');
        });

        document.getElementById('addProductForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('productName').value;
            const quantity = parseInt(document.getElementById('productQuantity').value);
            const price = parseInt(document.getElementById('productPrice').value);

            const newProduct = {
                id: Date.now(),
                name,
                quantity,
                price
            };

            products.push(newProduct);
            saveData();
            renderOmborProducts();
            closeModal('addProductModal');
            document.getElementById('addProductForm').reset();
        });

        // Delete Product
        function deleteProduct(id) {
            if (confirm('Mahsulotni o\'chirmoqchimisiz?')) {
                products = products.filter(p => p.id !== id);
                saveData();
                renderOmborProducts();
            }
        }

        // Edit Product
        function editProduct(id) {
            const product = products.find(p => p.id === id);
            const newQuantity = prompt('Yangi miqdor:', product.quantity);
            if (newQuantity !== null) {
                product.quantity = parseInt(newQuantity);
                saveData();
                renderOmborProducts();
            }
        }

        // Quick Sale
        function quickSale(id) {
            const product = products.find(p => p.id === id);
            const quantity = prompt('Nechta sotasiz?', '1');
            
            if (quantity && parseInt(quantity) > 0) {
                const qty = parseInt(quantity);
                if (qty > product.quantity) {
                    alert('Omborda yetarli mahsulot yo\'q!');
                    return;
                }

                const sale = {
                    id: Date.now(),
                    productId: product.id,
                    productName: product.name,
                    quantity: qty,
                    price: product.price,
                    total: product.price * qty,
                    date: new Date().toISOString()
                };

                sales.push(sale);
                product.quantity -= qty;
                saveData();
                renderDokonProducts();
                updateDashboard();
                alert('Savdo muvaffaqiyatli amalga oshirildi!');
            }
        }

        // New Sale Modal
        document.getElementById('newSaleBtn').addEventListener('click', () => {
            const select = document.getElementById('saleProductSelect');
            select.innerHTML = '<option value="">Tanlang...</option>' + 
                products.filter(p => p.quantity > 0).map(p => 
                    `<option value="${p.id}">${p.name} - ${p.price.toLocaleString()} so'm (${p.quantity} ta)</option>`
                ).join('');
            
            currentSaleItems = [];
            updateSaleTotal();
            document.getElementById('newSaleModal').classList.add('active');
        });

        document.getElementById('saleProductSelect').addEventListener('change', (e) => {
            const productId = parseInt(e.target.value);
            if (!productId) return;

            const product = products.find(p => p.id === productId);
            const quantity = parseInt(document.getElementById('saleQuantity').value);

            if (quantity > product.quantity) {
                alert('Omborda yetarli mahsulot yo\'q!');
                return;
            }

            const existingItem = currentSaleItems.find(item => item.id === productId);
            if (existingItem) {
                existingItem.quantity += quantity;
            } else {
                currentSaleItems.push({
                    id: productId,
                    name: product.name,
                    price: product.price,
                    quantity: quantity
                });
            }

            updateSaleTotal();
            e.target.value = '';
            document.getElementById('saleQuantity').value = 1;
        });

        function updateSaleTotal() {
            const total = currentSaleItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            document.getElementById('totalSaleAmount').textContent = total.toLocaleString() + ' so\'m';

            const html = currentSaleItems.map(item => `
                <div class="selected-product-item">
                    <div>
                        <strong>${item.name}</strong><br>
                        <small>${item.price.toLocaleString()} so'm x ${item.quantity}</small>
                    </div>
                    <div>
                        <strong>${(item.price * item.quantity).toLocaleString()} so'm</strong>
                        <button type="button" class="btn-sm btn-delete" onclick="removeSaleItem(${item.id})">×</button>
                    </div>
                </div>
            `).join('');

            document.getElementById('selectedProducts').innerHTML = html;
        }

        function removeSaleItem(id) {
            currentSaleItems = currentSaleItems.filter(item => item.id !== id);
            updateSaleTotal();
        }

        document.getElementById('newSaleForm').addEventListener('submit', (e) => {
            e.preventDefault();
            
            if (currentSaleItems.length === 0) {
                alert('Mahsulot tanlanmagan!');
                return;
            }

            currentSaleItems.forEach(item => {
                const product = products.find(p => p.id === item.id);
                product.quantity -= item.quantity;

                sales.push({
                    id: Date.now() + Math.random(),
                    productId: item.id,
                    productName: item.name,
                    quantity: item.quantity,
                    price: item.price,
                    total: item.price * item.quantity,
                    date: new Date().toISOString()
                });
            });

            saveData();
            renderDokonProducts();
            updateDashboard();
            closeModal('newSaleModal');
            alert('Savdo muvaffaqiyatli amalga oshirildi!');
        });

        // Update Statistika
        function updateStatistika() {
            const totalAmount = sales.reduce((sum, s) => sum + s.total, 0);
            const totalCount = sales.length;
            const avgSale = totalCount > 0 ? totalAmount / totalCount : 0;

            // Find top product
            const productSales = {};
            sales.forEach(s => {
                productSales[s.productName] = (productSales[s.productName] || 0) + s.quantity;
            });
            const topProduct = Object.keys(productSales).reduce((a, b) => 
                productSales[a] > productSales[b] ? a : b, '-');

            document.getElementById('totalSalesAmount').textContent = totalAmount.toLocaleString() + ' so\'m';
            document.getElementById('totalSalesCount').textContent = totalCount;
            document.getElementById('avgSale').textContent = Math.round(avgSale).toLocaleString() + ' so\'m';
            document.getElementById('topProduct').textContent = topProduct;

            // All sales
            const html = sales.slice().reverse().map(sale => `
                <tr>
                    <td>${sale.productName}</td>
                    <td>${sale.quantity}</td>
                    <td>${sale.price.toLocaleString()} so'm</td>
                    <td><strong>${sale.total.toLocaleString()} so'm</strong></td>
                    <td>${new Date(sale.date).toLocaleString('uz-UZ')}</td>
                </tr>
            `).join('');

            document.getElementById('allSales').innerHTML = html || `
                <tr>
                    <td colspan="5" class="empty-state">
                        <div class="empty-state-icon">📈</div>
                        <p>Hali savdo yo'q</p>
                    </td>
                </tr>
            `;
        }

        // Close modal
        function closeModal(modalId) {
            document.getElementById(modalId).classList.remove('active');
        }

        // Search functionality
        document.getElementById('searchProduct').addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            const rows = document.querySelectorAll('#dokonProducts tr');
            rows.forEach(row => {
                const text = row.textContent.toLowerCase();
                row.style.display = text.includes(query) ? '' : 'none';
            });
        });

        document.getElementById('searchOmbor').addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            const rows = document.querySelectorAll('#omborProducts tr');
            rows.forEach(row => {
                const text = row.textContent.toLowerCase();
                row.style.display = text.includes(query) ? '' : 'none';
            });
        });

        // Initial save
        saveData();