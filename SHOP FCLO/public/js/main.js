// FCLO MENSWEAR - Client Interactivity

/**
 * Universal Toast Notification System (Prompt 3)
 */
function showToast(message, type = 'success', title = 'FCLO Menswear') {
    let container = document.getElementById('fcloToastContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'fcloToastContainer';
        container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
        container.style.zIndex = '11000';
        document.body.appendChild(container);
    }

    const toastId = 'toast_' + Date.now();
    const isSuccess = type === 'success';
    const isError = type === 'error' || type === 'danger';
    const isWarning = type === 'warning';
    
    const iconClass = isSuccess 
        ? 'fa-solid fa-circle-check text-success' 
        : (isError ? 'fa-solid fa-circle-xmark text-danger' : (isWarning ? 'fa-solid fa-triangle-exclamation text-warning' : 'fa-solid fa-circle-info text-primary'));
        
    const bgHeader = isSuccess ? 'bg-success-subtle' : (isError ? 'bg-danger-subtle' : (isWarning ? 'bg-warning-subtle' : 'bg-primary-subtle'));

    const html = `
        <div id="${toastId}" class="toast shadow-lg border-0 mb-2" role="alert" aria-live="assertive" aria-atomic="true" data-bs-delay="4000">
            <div class="toast-header ${bgHeader} border-0">
                <i class="${iconClass} me-2 fs-6"></i>
                <strong class="me-auto text-dark">${title}</strong>
                <small class="text-muted">Vừa xong</small>
                <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
            <div class="toast-body bg-white text-dark py-3">
                ${message}
            </div>
        </div>
    `;

    container.insertAdjacentHTML('beforeend', html);
    const toastEl = document.getElementById(toastId);
    if (window.bootstrap && bootstrap.Toast) {
        const toast = new bootstrap.Toast(toastEl);
        toast.show();
        toastEl.addEventListener('hidden.bs.toast', () => {
            toastEl.remove();
        });
    }
}

/**
 * Live Search Autocomplete (Prompt 3)
 */
document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('headerSearchInput');
    const dropdown = document.getElementById('liveSearchDropdown');
    const resultsContainer = document.getElementById('liveSearchResults');

    if (searchInput && dropdown && resultsContainer) {
        let debounceTimer = null;

        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.trim();
            clearTimeout(debounceTimer);

            if (query.length < 2) {
                dropdown.classList.add('d-none');
                resultsContainer.innerHTML = '';
                return;
            }

            debounceTimer = setTimeout(async () => {
                try {
                    const res = await fetch(`/api/search/live?q=${encodeURIComponent(query)}`);
                    const data = await res.json();

                    if (data.success && data.results && data.results.length > 0) {
                        let html = '';
                        data.results.forEach(item => {
                            const priceStr = new Intl.NumberFormat('vi-VN').format(item.minGia || 0) + 'đ';
                            const imgTag = item.hinhAnhChinh && item.hinhAnhChinh.startsWith('http')
                                ? `<img src="${item.hinhAnhChinh}" style="width: 42px; height: 42px; object-fit: cover;" class="rounded me-2 border">`
                                : `<div class="bg-secondary bg-opacity-10 rounded me-2 d-flex align-items-center justify-content-center border" style="width: 42px; height: 42px;"><i class="fa-solid fa-shirt text-secondary"></i></div>`;

                            html += `
                                <a href="/product/${item.maSanPham}" class="list-group-item list-group-item-action d-flex align-items-center p-2 text-decoration-none">
                                    ${imgTag}
                                    <div class="flex-grow-1 overflow-hidden">
                                        <div class="fw-bold text-dark text-truncate" style="font-size: 0.85rem;">${item.tenSanPham}</div>
                                        <div class="d-flex justify-content-between align-items-center mt-1">
                                            <span class="text-danger fw-bold" style="font-size: 0.82rem;">${priceStr}</span>
                                            <span class="badge bg-secondary-subtle text-dark" style="font-size: 0.68rem;">${item.kieuDang}</span>
                                        </div>
                                    </div>
                                </a>
                            `;
                        });
                        html += `
                            <a href="/products?search=${encodeURIComponent(query)}" class="list-group-item list-group-item-action text-center text-primary py-2 fw-semibold" style="font-size: 0.78rem; background: #f8f9fa;">
                                Xem tất cả kết quả cho "${query}" <i class="fa-solid fa-arrow-right ms-1"></i>
                            </a>
                        `;
                        resultsContainer.innerHTML = html;
                        dropdown.classList.remove('d-none');
                    } else {
                        resultsContainer.innerHTML = `
                            <div class="p-3 text-center text-muted">
                                <i class="fa-regular fa-face-frown mb-1 d-block fs-5 opacity-50"></i>
                                Không tìm thấy sản phẩm phù hợp
                            </div>
                        `;
                        dropdown.classList.remove('d-none');
                    }
                } catch (err) {
                    console.error('Lỗi live search:', err);
                }
            }, 250);
        });

        // Đóng dropdown khi click ra ngoài
        document.addEventListener('click', (e) => {
            if (!searchInput.contains(e.target) && !dropdown.contains(e.target)) {
                dropdown.classList.add('d-none');
            }
        });
    }
});

// Hàm gọi API Size Advisor từ client
async function submitSizeAdvisor() {
    const height = document.getElementById('advisorHeight').value;
    const weight = document.getElementById('advisorWeight').value;
    const form = document.getElementById('advisorForm').value;
    const fit = document.getElementById('advisorFit').value;

    if (!height || !weight) {
        alert('Vui lòng nhập đầy đủ chiều cao và cân nặng!');
        return;
    }

    const btn = document.getElementById('btnRunAdvisor');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Đang phân tích...';

    try {
        const response = await fetch('/api/size-advisor', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ height, weight, form, fit })
        });
        const data = await response.json();

        if (data.success) {
            document.getElementById('advisorResultBox').classList.remove('d-none');
            document.getElementById('advisorRecommendedSize').innerText = 'Size ' + data.result.sizeGoiY;
            document.getElementById('advisorBmi').innerText = data.result.bmi;
            document.getElementById('advisorReason').innerText = data.result.lyDo;

            // Nếu đang ở trang chi tiết sản phẩm, cho phép tự động kích hoạt nút chọn size đó
            const applyBtn = document.getElementById('btnApplyRecommendedSize');
            if (applyBtn) {
                applyBtn.onclick = function() {
                    const allSizeBtns = document.querySelectorAll('.size-badge-btn');
                    if (allSizeBtns.length === 0) {
                        bootstrap.Modal.getInstance(document.getElementById('sizeAdvisorModal')).hide();
                        if (typeof showToast === 'function') {
                            showToast(`Đã ghi nhận Size ${data.result.sizeGoiY} phù hợp với bạn!`, 'success', 'Size Advisor');
                        }
                        if (!window.location.pathname.startsWith('/products')) {
                            setTimeout(() => { window.location.href = '/products'; }, 700);
                        }
                        return;
                    }
                    const targetBtn = document.querySelector(`.size-badge-btn[data-size="${data.result.sizeGoiY}"]`);
                    if (targetBtn) {
                        targetBtn.click();
                        bootstrap.Modal.getInstance(document.getElementById('sizeAdvisorModal')).hide();
                    } else {
                        if (typeof showToast === 'function') {
                            showToast(`Rất tiếc sản phẩm này hiện không có biến thể Size ${data.result.sizeGoiY}!`, 'warning', 'Thông báo');
                        } else {
                            alert(`Rất tiếc sản phẩm này hiện không có biến thể Size ${data.result.sizeGoiY}!`);
                        }
                    }
                };
            }
        }
    } catch (err) {
        alert('Lỗi kết nối máy chủ khi tính toán size: ' + err.message);
    } finally {
        btn.disabled = false;
        btn.innerHTML = '✨ Tính toán kích cỡ tối ưu';
    }
}
