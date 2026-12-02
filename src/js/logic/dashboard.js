// src/js/logic/dashboard.js
import { Storage } from '../data/storage.js';
import { Utils } from '../ui/utils.js';
import { Icon } from '../ui/icons.js';

export const Dashboard = {
    data: null,

    eventList: [
        // Tipe: Expense (Mengurangi Saldo)
        { id: 1, type: 'expense', title: 'Layar Hp Retak', desc: 'Handphone kamu tidak sengaja terjatuh dan butuh perbaikan.', cost: 100000, consequence: 150000 },
        { id: 2, type: 'expense', title: 'Sakit Demam', desc: 'Kamu demam tinggi dan harus membeli obat serta periksa ke dokter.', cost: 150000, consequence: 200000 },
        { id: 8, type: 'expense', title: 'Motor Mogok', desc: 'Motor kamu mogok di tengah jalan dan harus ditarik ke bengkel.', cost: 75000, consequence: 120000 },
        { id: 9, type: 'expense', title: 'Kebanjiran', desc: 'Kamar kos kamu kebanjiran, beberapa barang elektronik rusak.', cost: 200000, consequence: 300000 },
        { id: 10, type: 'expense', title: 'Teman Pinjam Uang', desc: 'Temanmu mendesak butuh uang untuk keperluan darurat.', cost: 50000, consequence: 50000 },
        
        // Tipe: Income (Menambah Saldo)
        { id: 3, type: 'income', title: 'Dapat Beasiswa', desc: 'Selamat! Kamu mendapatkan beasiswa prestasi semester ini.', reward: 500000, consequence: 0 },
        { id: 4, type: 'income', title: 'Proyek Freelance', desc: 'Kamu menyelesaikan proyek desain kecil dan mendapat bayaran.', reward: 200000, consequence: 0 },
        
        // Tipe: Neutral (Opsional)
        { id: 5, type: 'neutral', title: 'Diskon Belanja', desc: 'Ada diskon besar-besaran di toko online. Mau belanja?', cost: 50000, consequence: 0 },
        { id: 6, type: 'neutral', title: 'Nonton Bioskop', desc: 'Temanmu mengajak nonton film baru. Mau ikut?', cost: 50000, consequence: 0 },
        { id: 7, type: 'neutral', title: 'Kado Ulang Tahun', desc: 'Sahabatmu ulang tahun. Mau belikan kado?', cost: 75000, consequence: 0 }
    ],

    achievementList: [
        { id: 'first_income', title: 'Pemasukan Pertama', desc: 'Mendapatkan pemasukan tambahan dari event.', icon: 'wallet' },
        { id: 'survive_month1', title: 'Bertahan Hidup', desc: 'Berhasil melewati Bulan ke-1.', icon: 'shield-check' },
        { id: 'rich', title: 'Sultan', desc: 'Saldo mencapai Rp 10.000.000.', icon: 'crown' },
        { id: 'debt', title: 'Terlilit Utang', desc: 'Saldo minus. Hati-hati!', icon: 'trending-down' }
    ],

    init: () => {
        Dashboard.data = Storage.getSimulation();
        const user = Storage.getCurrentUser();

        if (Dashboard.data && !Dashboard.data.achievements) {
            Dashboard.data.achievements = [];
        }

        if (user) {
            const userNameEl = document.getElementById('userName');
            if (userNameEl) userNameEl.textContent = user.fullName;
        }

        if (!Dashboard.data) {
            document.getElementById('emptyState').classList.remove('hidden');
            document.getElementById('filledState').classList.add('hidden');
        } else {
            document.getElementById('emptyState').classList.add('hidden');
            document.getElementById('filledState').classList.remove('hidden');
            Dashboard.renderData();
            Dashboard.bindNextDayButton();
            Dashboard.bindResetButton();
            Dashboard.bindWantButton();
            Dashboard.renderWants();
            
            Utils.formatRupiahInput(document.getElementById('jumlahWant'));
        }
    },

    renderData: () => {
        if (!Dashboard.data) return;

        try {
            const { saldoAwal, currentBalance, bebanWajib, targets, currentDay, maxDays, currentMonth } = Dashboard.data;

            const totalPengeluaran = bebanWajib.reduce((sum, item) => sum + item.jumlah, 0);
            const saldoSaatIni = currentBalance;
            const totalPemasukan = saldoAwal;

            document.getElementById('totalSaldo').textContent = `Rp ${saldoSaatIni.toLocaleString('id-ID')}`;
            document.getElementById('totalPemasukan').textContent = `Rp ${totalPemasukan.toLocaleString('id-ID')}`;
            document.getElementById('totalPengeluaran').textContent = `Rp ${totalPengeluaran.toLocaleString('id-ID')}`;

            const currentDayEl = document.getElementById('currentDay');
            const maxDaysEl = document.getElementById('maxDays');
            const currentMonthEl = document.getElementById('currentMonth');
            if (currentDayEl) currentDayEl.textContent = currentDay;
            if (maxDaysEl) maxDaysEl.textContent = maxDays;
            if (currentMonthEl) currentMonthEl.textContent = currentMonth || 1;

            const tbody = document.getElementById('bebanTableBody');
            tbody.innerHTML = '';
            bebanWajib.forEach(item => {
                const tr = document.createElement('tr');
                tr.className = 'border-b border-border-gray/50 last:border-0';
                tr.innerHTML = `
                    <td class="py-3 text-dark-slate">${item.nama}</td>
                    <td class="py-3 text-right font-semibold text-danger-red">Rp ${item.jumlah.toLocaleString('id-ID')}</td>
                `;
                tbody.appendChild(tr);
            });

            Dashboard.checkLowBalance(saldoSaatIni, totalPemasukan);
            Dashboard.checkAchievements();
            Dashboard.renderCharts(bebanWajib, targets, saldoSaatIni);
        } catch (error) {
            console.error("Error di renderData:", error);
        }
    },

    checkLowBalance: (saldoSaatIni, totalPemasukan) => {
        const warningBanner = document.getElementById('warningBanner');
        if (!warningBanner) return;
        const threshold = totalPemasukan * 0.3;
        if (saldoSaatIni < threshold && saldoSaatIni >= 0) {
            warningBanner.classList.remove('hidden');
        } else {
            warningBanner.classList.add('hidden');
        }
    },

    checkAchievements: () => {
        const data = Dashboard.data;
        if (!data.achievements) data.achievements = [];
        let newUnlocked = false;
        let unlockedTitle = '';

        if (data.currentBalance >= 10000000 && !data.achievements.includes('rich')) {
            data.achievements.push('rich');
            newUnlocked = true; unlockedTitle = 'Sultan';
        }
        if (data.currentBalance < 0 && !data.achievements.includes('debt')) {
            data.achievements.push('debt');
            newUnlocked = true; unlockedTitle = 'Terlilit Utang';
        }
        if (data.currentMonth > 1 && !data.achievements.includes('survive_month1')) {
            data.achievements.push('survive_month1');
            newUnlocked = true; unlockedTitle = 'Bertahan Hidup';
        }

        if (newUnlocked) {
            Storage.saveSimulation(data);
            Utils.showToast(`Pencapaian baru terbuka: ${unlockedTitle}`, 'success');
        }
    },

    renderWants: () => {
        const list = document.getElementById('listWants');
        if (!list) return;

        list.innerHTML = '';
        const wants = Dashboard.data.wants || [];

        if (wants.length === 0) {
            list.innerHTML = `<li class="text-sm text-dark-slate/50 italic py-2">Belum ada keinginan pribadi yang dicatat.</li>`;
            return;
        }

        wants.forEach((item, index) => {
            const li = document.createElement('li');
            li.className = 'flex justify-between items-center bg-light-bg p-3 rounded-lg border border-border-gray animate-fade-in';
            li.innerHTML = `
                <span class="font-medium text-dark-slate">${item.nama}</span>
                <div class="flex items-center gap-3">
                    <span class="text-danger-red font-semibold">Rp ${item.jumlah.toLocaleString('id-ID')}</span>
                    <button type="button" onclick="window.removeWant(${index})" class="text-danger-red hover:bg-red-100 p-1.5 rounded-lg transition" aria-label="Hapus">${Icon('x')}</button>
                </div>
            `;
            list.appendChild(li);
        });
    },

    bindWantButton: () => {
        const addBtn = document.getElementById('addWantBtn');
        if (!addBtn) return;

        const newAddBtn = addBtn.cloneNode(true);
        addBtn.parentNode.replaceChild(newAddBtn, addBtn);

        newAddBtn.addEventListener('click', () => {
            const nama = document.getElementById('namaWant').value.trim();
            const jumlah = Utils.parseRupiah(document.getElementById('jumlahWant').value);

            if (!nama || jumlah <= 0) {
                Utils.showToast('Isi nama dan jumlah keinginan dengan benar!', 'error');
                return;
            }

            if (jumlah > Dashboard.data.currentBalance) {
                Utils.showToast('Saldo tidak cukup untuk memenuhi keinginan ini!', 'error');
                return;
            }

            Dashboard.data.currentBalance -= jumlah;
            
            if (!Dashboard.data.wants) Dashboard.data.wants = [];
            Dashboard.data.wants.push({ nama, jumlah });

            Storage.saveSimulation(Dashboard.data);

            document.getElementById('namaWant').value = '';
            document.getElementById('jumlahWant').value = '';

            Dashboard.renderWants();
            Dashboard.renderData();
            Utils.showToast('Keinginan berhasil dicatat!', 'success');
        });
    },

    bindNextDayButton: () => {
        const nextDayBtn = document.getElementById('nextDayBtn');
        if (nextDayBtn) {
            const newBtn = nextDayBtn.cloneNode(true);
            nextDayBtn.parentNode.replaceChild(newBtn, nextDayBtn);
            
            newBtn.addEventListener('click', () => {
                Dashboard.advanceDay();
            });
        }
    },

    advanceDay: () => {
        const data = Dashboard.data;
        data.currentDay++;

        if (data.currentDay > data.maxDays) {
            data.currentMonth = (data.currentMonth || 1) + 1;
            data.currentDay = 1;
            
            const totalBeban = data.bebanWajib.reduce((sum, item) => sum + item.jumlah, 0);
            const sisaSaldo = data.currentBalance;
            data.currentBalance = (sisaSaldo + data.saldoAwal) - totalBeban;

            data.history.push({ day: 1, month: data.currentMonth, type: 'monthly_income', amount: data.saldoAwal, description: `Pemasukan Bulan ke-${data.currentMonth}` });
            data.history.push({ day: 1, month: data.currentMonth, type: 'monthly_expense', amount: totalBeban, description: `Beban Wajib Bulan ke-${data.currentMonth}` });
            
            Utils.showToast(`Bulan ke-${data.currentMonth} dimulai!`, 'info');
        }

        // Rekam saldo harian untuk grafik
        if (!data.dailyBalances) data.dailyBalances = [];
        data.dailyBalances.push({
            day: data.currentDay,
            month: data.currentMonth || 1,
            balance: data.currentBalance
        });

        Storage.saveSimulation(data);
        Dashboard.triggerRandomEvent();
        Dashboard.updateDayUI();
    },

    updateDayUI: () => {
        const currentDayEl = document.getElementById('currentDay');
        const currentMonthEl = document.getElementById('currentMonth');
        const maxDaysEl = document.getElementById('maxDays');
        
        if (currentDayEl) currentDayEl.textContent = Dashboard.data.currentDay;
        if (currentMonthEl) currentMonthEl.textContent = Dashboard.data.currentMonth || 1;
        if (maxDaysEl) maxDaysEl.textContent = Dashboard.data.maxDays;
        
        Dashboard.renderData();
    },

    renderCharts: (bebanWajib, targets, saldoSaatIni) => {
        const expenseCanvas = document.getElementById("expenseChart");
        const goalCanvas = document.getElementById("goalChart");

        if (!expenseCanvas || !goalCanvas) return;

        const existingExpenseChart = Chart.getChart("expenseChart");
        if (existingExpenseChart) existingExpenseChart.destroy();
        
        const existingGoalChart = Chart.getChart("goalChart");
        if (existingGoalChart) existingGoalChart.destroy();

        const ctxExpense = expenseCanvas.getContext('2d');
        new Chart(ctxExpense, {
            type: 'doughnut',
            data: {
                labels: bebanWajib.map(item => item.nama),
                datasets: [{
                    data: bebanWajib.map(item => item.jumlah),
                    backgroundColor: ['#3399FF', '#33CC66', '#E95252', '#334155', '#F8FAFC'],
                    borderWidth: 0
                }]
            },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
        });

        const totalNominal = targets.reduce((sum, t) => sum + t.nominal, 0);
        const totalTerkumpul = targets.reduce((sum, t) => sum + t.terkumpul, 0);
        
        let progress = 0;
        if (totalNominal > 0) {
            progress = Math.min((totalTerkumpul / totalNominal) * 100, 100);
        }
        if (progress < 0) progress = 0;

        const ctxGoal = goalCanvas.getContext('2d');
        new Chart(ctxGoal, {
            type: 'doughnut',
            data: {
                labels: ['Tercapai', 'Sisa'],
                datasets: [{
                    data: [progress, 100 - progress],
                    backgroundColor: ['#3399FF', '#D9D9D9'],
                    borderWidth: 0,
                    cutout: '75%'
                }]
            },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { enabled: false } } }
        });

        const goalPercentageEl = document.getElementById('goalPercentage');
        const goalNameEl = document.getElementById('goalName');
        if (goalPercentageEl) goalPercentageEl.textContent = `${Math.round(progress)}%`;
        if (goalNameEl) goalNameEl.textContent = `Total ${targets.length} Target`;
    },

    // --- LOGIKA GACHA EVENT ---
    triggerRandomEvent: () => {
        const chance = Math.random();
        if (chance > 0.5) return; // 50% peluang event muncul setiap hari

        // Sistem Gacha (Bobot)
        const roll = Math.random() * 100; 
        let selectedType = 'expense';

        if (roll < 50) {
            selectedType = 'expense'; // 50% peluang (Sering)
        } else if (roll < 80) {
            selectedType = 'neutral'; // 30% peluang (Sedang)
        } else {
            selectedType = 'income';  // 20% peluang (Langka)
        }

        const filteredEvents = Dashboard.eventList.filter(e => e.type === selectedType);
        
        if (filteredEvents.length > 0) {
            const randomEvent = filteredEvents[Math.floor(Math.random() * filteredEvents.length)];
            Dashboard.showEventModal(randomEvent);
        }
    },

    showEventModal: (event) => {
        const modal = document.getElementById('eventModal');
        if (!modal) return;

        const iconContainer = document.getElementById('eventIconContainer');
        const icon = document.getElementById('eventIcon');
        
        document.getElementById('eventTitle').textContent = event.title;
        document.getElementById('eventDescription').textContent = event.desc;
        
        let displayAmount = 0;
        let amountLabel = '';

        iconContainer.className = 'w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4';
        const costEl = document.getElementById('eventCost');
        
        if (event.type === 'income') {
            displayAmount = event.reward;
            amountLabel = 'Potensi Pemasukan';
            iconContainer.classList.add('bg-primary-green/10');
            icon.innerHTML = Icon('wallet', 'ico-xl'); icon.className = 'text-primary-green';
            costEl.className = 'text-lg font-bold text-primary-green';
        } else if (event.type === 'neutral') {
            displayAmount = event.cost;
            amountLabel = 'Biaya Opsional';
            iconContainer.classList.add('bg-yellow-100');
            icon.innerHTML = Icon('gift', 'ico-xl'); icon.className = 'text-yellow-600';
            costEl.className = 'text-lg font-bold text-yellow-600';
        } else {
            displayAmount = event.cost;
            amountLabel = 'Total Pengeluaran';
            iconContainer.classList.add('bg-danger-red/10');
            icon.innerHTML = Icon('triangle-alert', 'ico-xl'); icon.className = 'text-danger-red';
            costEl.className = 'text-lg font-bold text-danger-red';
        }

        costEl.textContent = `Rp ${displayAmount.toLocaleString('id-ID')}`;
        document.getElementById('eventCostLabel').textContent = amountLabel;
        
        // --- LOGIKA DANA DARURAT ---
        const emergencyBtn = document.getElementById('useEmergencyFundBtn');
        const emergencyTarget = Dashboard.data.targets.find(t => t.nama.toLowerCase().includes('darurat'));
        
        if (event.type === 'expense' && emergencyTarget && emergencyTarget.terkumpul >= event.cost) {
            emergencyBtn.classList.remove('hidden');
            emergencyBtn.innerHTML = `${Icon('shield-check')} Gunakan Dana Darurat (Sisa: Rp ${emergencyTarget.terkumpul.toLocaleString('id-ID')})`;
            
            const newEmergencyBtn = emergencyBtn.cloneNode(true);
            emergencyBtn.parentNode.replaceChild(newEmergencyBtn, emergencyBtn);
            
            newEmergencyBtn.addEventListener('click', () => {
                Dashboard.useEmergencyFund(event, emergencyTarget);
            });
        } else {
            emergencyBtn.classList.add('hidden');
        }
        // ---------------------------

        modal.classList.remove('hidden');
        modal.classList.add('flex');

        const payBtn = document.getElementById('payEventBtn');
        const ignoreBtn = document.getElementById('ignoreEventBtn');
        
        if (event.type === 'income') {
            payBtn.textContent = 'Ambil Hadiah';
            payBtn.className = 'flex-1 bg-primary-green hover:bg-green-600 text-white font-semibold py-3 rounded-lg transition shadow-md';
            ignoreBtn.classList.add('hidden');
        } else if (event.type === 'neutral') {
            payBtn.textContent = 'Terima';
            payBtn.className = 'flex-1 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-3 rounded-lg transition shadow-md';
            ignoreBtn.classList.remove('hidden');
            ignoreBtn.textContent = 'Tolak';
        } else {
            payBtn.textContent = 'Bayar Sekarang';
            payBtn.className = 'flex-1 bg-danger-red hover:bg-red-600 text-white font-semibold py-3 rounded-lg transition shadow-md';
            ignoreBtn.classList.remove('hidden');
            ignoreBtn.textContent = 'Abaikan (-50%)';
        }

        const newPayBtn = payBtn.cloneNode(true);
        const newIgnoreBtn = ignoreBtn.cloneNode(true);
        payBtn.parentNode.replaceChild(newPayBtn, payBtn);
        ignoreBtn.parentNode.replaceChild(newIgnoreBtn, ignoreBtn);

        newPayBtn.addEventListener('click', () => Dashboard.processEvent(event, 'accept'));
        newIgnoreBtn.addEventListener('click', () => Dashboard.processEvent(event, 'ignore'));
    },

    processEvent: (event, action) => {
        let amountChange = 0;
        let message = '';
        let toastType = 'info';

        if (action === 'accept') {
            if (event.type === 'income') {
                amountChange = event.reward;
                message = `Kamu mendapatkan Rp ${amountChange.toLocaleString('id-ID')} dari ${event.title}.`;
                toastType = 'success';
            } else {
                amountChange = -event.cost;
                message = `Kamu membayar Rp ${Math.abs(amountChange).toLocaleString('id-ID')} untuk ${event.title}.`;
                toastType = 'error';
            }
        } else {
            if (event.type === 'income') return;
            if (event.type === 'neutral') {
                message = `Kamu memilih untuk tidak melakukan apa-apa. Saldo aman.`;
            } else {
                const penalty = event.cost * 0.5;
                amountChange = -penalty;
                message = `Kamu mengabaikan ${event.title}. Konsekuensinya, kamu tetap harus membayar denda 50% sebesar Rp ${penalty.toLocaleString('id-ID')}.`;
                toastType = 'error';
            }
        }

        Dashboard.data.currentBalance += amountChange;
        Dashboard.data.history.push({
            day: Dashboard.data.currentDay,
            type: action === 'accept' ? `event_${event.type}` : `event_ignored`,
            amount: amountChange,
            description: event.title
        });

        Storage.saveSimulation(Dashboard.data);
        const modal = document.getElementById('eventModal');
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        Utils.showToast(message, toastType);
        Dashboard.renderData();
    },

    useEmergencyFund: (event, target) => {
        target.terkumpul -= event.cost;
        
        Dashboard.data.history.push({
            day: Dashboard.data.currentDay,
            type: 'emergency_fund',
            amount: -event.cost,
            description: `Gunakan Dana Darurat untuk ${event.title}`
        });

        Storage.saveSimulation(Dashboard.data);

        const modal = document.getElementById('eventModal');
        modal.classList.add('hidden');
        modal.classList.remove('flex');

        Utils.showToast(`Berhasil menggunakan Dana Darurat untuk ${event.title}!`, 'success');
        Dashboard.renderData();
    },

    bindResetButton: () => {
        const resetBtn = document.getElementById('resetSimulationBtn');
        if (resetBtn) {
            const newBtn = resetBtn.cloneNode(true);
            resetBtn.parentNode.replaceChild(newBtn, resetBtn);
            newBtn.addEventListener('click', () => {
                if (confirm('Apakah kamu yakin ingin menghapus semua data simulasi?') && confirm('Data tidak bisa dikembalikan. Lanjutkan?')) {
                    Storage.clearSimulation();
                    window.location.reload();
                }
            });
        }
    }
};

window.removeWant = (index) => {
    const want = Dashboard.data.wants[index];
    if (!want) return;
    if (confirm(`Hapus keinginan "${want.nama}" dan kembalikan saldo Rp ${want.jumlah.toLocaleString('id-ID')}?`)) {
        Dashboard.data.currentBalance += want.jumlah;
        Dashboard.data.wants.splice(index, 1);
        Storage.saveSimulation(Dashboard.data);
        Dashboard.renderWants();
        Dashboard.renderData();
        Utils.showToast('Keinginan dibatalkan, saldo dikembalikan.', 'info');
    }
};