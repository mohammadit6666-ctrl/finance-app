let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let selectedType = 'income';
let editingId = null;
let editingType = 'income';

// Elements
const totalIncome = document.getElementById('total-income');
const totalExpense = document.getElementById('total-expense');
const totalNet = document.getElementById('total-net');
const transactionList = document.getElementById('transaction-list');
const amountInput = document.getElementById('amount');
const descInput = document.getElementById('description');
const submitBtn = document.getElementById('submit-btn');

const confirmModal = document.getElementById('confirm-modal');
const modalText = document.getElementById('modal-text');
const btnConfirm = document.getElementById('btn-confirm');
const btnCancel = document.getElementById('btn-cancel');

const editModal = document.getElementById('edit-modal');
const editAmount = document.getElementById('edit-amount');
const editDesc = document.getElementById('edit-description');
const btnSaveEdit = document.getElementById('btn-save-edit');
const btnCancelEdit = document.getElementById('btn-cancel-edit');

// Type toggle
document.querySelectorAll('.form-card .type-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.form-card .type-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedType = btn.dataset.type;
    });
});

// Format number
function formatNumber(num) {
    return num.toLocaleString('fa-IR');
}

// Get today date
function getToday() {
    return new Date().toLocaleDateString('fa-IR');
}

// Render
function render() {
    let income = 0, expense = 0;
    transactions.forEach(t => {
        if (t.type === 'income') income += t.amount;
        else expense += t.amount;
    });
    const net = income - expense;

    totalIncome.textContent = formatNumber(income) + ' تومان';
    totalExpense.textContent = formatNumber(expense) + ' تومان';
    totalNet.textContent = formatNumber(net) + ' تومان';
    totalNet.style.color = net >= 0 ? '#a8f5c8' : '#ffb3b3';

    if (transactions.length === 0) {
        transactionList.innerHTML = '<div class="empty-state">هنوز تراکنشی ثبت نشده 📭</div>';
        return;
    }

    transactionList.innerHTML = [...transactions].reverse().map(t => `
        <div class="transaction-item">
            <div class="transaction-info">
                <div class="desc">${t.description}</div>
                <div class="date">${t.date}</div>
            </div>
            <div class="transaction-amount ${t.type}">
                ${t.type === 'income' ? '+' : '-'}${formatNumber(t.amount)} تومان
            </div>
            <div class="transaction-actions">
                <button class="action-btn" onclick="openEdit('${t.id}')">✏️</button>
                <button class="action-btn" onclick="deleteTransaction('${t.id}')">🗑️</button>
            </div>
        </div>
    `).join('');
}

// Submit
submitBtn.addEventListener('click', () => {
    const amount = parseInt(amountInput.value);
    const desc = descInput.value.trim();

    if (!amount || amount <= 0) { alert('مبلغ را وارد کنید'); return; }
    if (!desc) { alert('توضیح را وارد کنید'); return; }

    const typeLabel = selectedType === 'income' ? 'درآمد' : 'هزینه';
    modalText.textContent = `ثبت ${typeLabel} به مبلغ ${formatNumber(amount)} تومان با توضیح "${desc}"`;
    confirmModal.classList.add('show');
});

btnConfirm.addEventListener('click', () => {
    const amount = parseInt(amountInput.value);
    const desc = descInput.value.trim();

    transactions.push({
        id: Date.now().toString(),
        type: selectedType,
        amount: amount,
        description: desc,
        date: getToday()
    });

    localStorage.setItem('transactions', JSON.stringify(transactions));
    amountInput.value = '';
    descInput.value = '';
    confirmModal.classList.remove('show');
    render();
});

btnCancel.addEventListener('click', () => {
    confirmModal.classList.remove('show');
});

// Delete
function deleteTransaction(id) {
    if (confirm('این تراکنش حذف شود؟')) {
        transactions = transactions.filter(t => t.id !== id);
        localStorage.setItem('transactions', JSON.stringify(transactions));
        render();
    }
}

// Edit
function openEdit(id) {
    const t = transactions.find(t => t.id === id);
    if (!t) return;
    editingId = id;
    editingType = t.type;
    editAmount.value = t.amount;
    editDesc.value = t.description;

    document.getElementById('edit-income-btn').classList.toggle('active', t.type === 'income');
    document.getElementById('edit-expense-btn').classList.toggle('active', t.type === 'expense');

    editModal.classList.add('show');
}

document.querySelectorAll('#edit-modal .type-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('#edit-modal .type-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        editingType = btn.dataset.type;
    });
});

btnSaveEdit.addEventListener('click', () => {
    const amount = parseInt(editAmount.value);
    const desc = editDesc.value.trim();
    if (!amount || amount <= 0) { alert('مبلغ را وارد کنید'); return; }
    if (!desc) { alert('توضیح را وارد کنید'); return; }

    transactions = transactions.map(t =>
        t.id === editingId ? { ...t, type: editingType, amount, description: desc } : t
    );
    localStorage.setItem('transactions', JSON.stringify(transactions));
    editModal.classList.remove('show');
    render();
});

btnCancelEdit.addEventListener('click', () => {
    editModal.classList.remove('show');
});

render();
