// src/js/logic/insight.js
import { Storage } from '../data/storage.js';

export const Insight = {
    init: () => {
        const data = Storage.getSimulation();

        if (!data) {
            document.getElementById('insightEmpty').classList.remove('hidden');
            document.getElementById('insightPreview').classList.remove('hidden');
            document.getElementById('insightFilled').classList.add('hidden');
            return;
        }

        document.getElementById('insightEmpty').classList.add('hidden');
        document.getElementById('insightPreview').classList.add('hidden');
        document.getElementById('insightFilled').classList.remove('hidden');

        // Panggil render dengan try-catch agar jika 1 error, yang lain tetap jalan
        try {
            Insight.renderAnalysis(data);
        } catch (e) { console.error("Error di renderAnalysis:", e); }

        try {
            Insight.renderTrendChart(data);
        } catch (e) { console.error("Error di renderTrendChart:", e); }

        try {
            Insight.renderPerformanceTable(data);
        } catch (e) { console.error("Error di renderPerformanceTable:", e); }
    },

    renderTrendChart: (data) => {
        const canvas = document.getElementById('trendChart');
        if (!canvas) return;

        const existingChart = Chart.getChart("trendChart");
        if (existingChart) existingChart.destroy();

        const ctx = canvas.getContext('2d');
        
        // Ambil data riwayat saldo harian
        let chartData = [];
        let labels = [];

        if (data.dailyBalances && data.dailyBalances.length > 0) {
            // Map data ke format Chart.js
            labels = data.dailyBalances.map(item => `Bln ${item.month} H${item.day}`);
            chartData = data.dailyBalances.map(item => item.balance);
            
            // Tambahkan titik awal (Hari ke-1 Bulan ke-1) jika belum ada di riwayat
            if (labels[0] !== 'Bln 1 H1') {
                labels.unshift('Awal');
                chartData.unshift(data.saldoAwal);
            }
        } else {
            // Fallback: Jika data lama belum punya dailyBalances, gambar garis lurus
            labels = ['Awal', 'Saat Ini'];
            chartData = [data.saldoAwal, data.currentBalance];
        }

        if (typeof Chart === 'undefined') return;

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Saldo',
                    data: chartData,
                    borderColor: '#33CC66',
                    backgroundColor: 'rgba(51, 204, 102, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.3, // Sedikit melengkung
                    pointRadius: chartData.length < 30 ? 3 : 0, // Tampilkan titik jika data sedikit
                    pointHoverRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `Rp ${context.parsed.y.toLocaleString('id-ID')}`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        // Tidak dipaksa 0 agar grafik dinamis
                        beginAtZero: false, 
                        grid: { color: '#f0f0f0', borderDash: [5, 5] },
                        ticks: {
                            callback: function(value) {
                                // Format: 5.2jt, 10jt, dll
                                if (value >= 1000000) return 'Rp ' + (value / 1000000).toFixed(1) + 'jt';
                                if (value >= 1000) return 'Rp ' + (value / 1000).toFixed(0) + 'rb';
                                return 'Rp ' + value;
                            }
                        }
                    },
                    x: {
                        grid: { display: false },
                        ticks: {
                            maxTicksLimit: 10 // Batasi label X agar tidak terlalu padat
                        }
                    }
                }
            }
        });
    },

    renderAnalysis: (data) => {
        let habitText = "Kamu belum memiliki pengeluaran rutin yang signifikan.";
        if (data.bebanWajib && data.bebanWajib.length > 0) {
            const largest = data.bebanWajib.reduce((prev, current) => (prev.jumlah > current.jumlah) ? prev : current);
            const totalBeban = data.bebanWajib.reduce((sum, item) => sum + item.jumlah, 0);
            const percentage = ((largest.jumlah / totalBeban) * 100).toFixed(1);
            habitText = `Kamu menghabiskan sebagian besar uangmu untuk <strong>${largest.nama}</strong>, yaitu ${percentage}% dari total beban wajibmu.`;
        }
        const habitEl = document.getElementById('habitText');
        if (habitEl) habitEl.innerHTML = habitText;

        let totalWants = 0;
        if (data.wants) {
            totalWants = data.wants.reduce((sum, item) => sum + item.jumlah, 0);
        }
        
        let savingText = "";
        if (totalWants > 0) {
            const potensiHemat = Math.round(totalWants * 0.5);
            savingText = `Kamu sudah menghabiskan Rp ${totalWants.toLocaleString('id-ID')} untuk keinginan. Jika dikurangi, kamu bisa berhemat sekitar <strong>Rp ${potensiHemat.toLocaleString('id-ID')}</strong>.`;
        } else {
            savingText = "Bagus! Kamu belum mengeluarkan uang untuk keinginan pribadi. Pertahankan!";
        }
        const savingEl = document.getElementById('savingText');
        if (savingEl) savingEl.innerHTML = savingText;

        let riskText = "";
        const sisaHari = data.maxDays - data.currentDay;
        if (data.currentBalance < 0) {
            riskText = "<strong>Bahaya!</strong> Saldomu sedang minus. Kamu berisiko gagal menyelesaikan simulasi ini.";
        } else if (data.currentBalance < (data.saldoAwal * 0.3)) {
            riskText = `Saldo tersisa tinggal <strong>Rp ${data.currentBalance.toLocaleString('id-ID')}</strong>. Berhematlah untuk ${sisaHari} hari ke depan.`;
        } else {
            riskText = "Kondisi keuanganmu saat ini aman. Terus pantau pengeluaranmu agar tetap stabil.";
        }
        const riskEl = document.getElementById('riskText');
        if (riskEl) riskEl.innerHTML = riskText;

        let goalAdjustText = "";
        if (data.targets && data.targets.length > 0) {
            const totalTarget = data.targets.reduce((sum, t) => sum + t.nominal, 0);
            const totalTerkumpul = data.targets.reduce((sum, t) => sum + t.terkumpul, 0);
            const progress = ((totalTerkumpul / totalTarget) * 100).toFixed(0);
            goalAdjustText = `Alokasi saat ini mencapai <strong>${progress}%</strong> dari total target Rp ${totalTarget.toLocaleString('id-ID')}.`;
        } else {
            goalAdjustText = "Kamu belum menetapkan target keuangan.";
        }
        const goalAdjustEl = document.getElementById('goalAdjustText');
        if (goalAdjustEl) goalAdjustEl.innerHTML = goalAdjustText;
    },

    renderPerformanceTable: (data) => {
        const container = document.getElementById('insightPerformanceTable');
        if (!container) return;

        container.innerHTML = '';

        const targets = [];
        if (data.bebanWajib) {
            data.bebanWajib.forEach(item => {
                const aktual = (item.jumlah / data.maxDays) * (data.currentDay - 1);
                targets.push({ nama: item.nama, target: item.jumlah, aktual: aktual, type: 'Beban Wajib' });
            });
        }

        const wantsGrouped = {};
        if (data.wants) {
            data.wants.forEach(want => {
                if (!wantsGrouped[want.nama]) wantsGrouped[want.nama] = 0;
                wantsGrouped[want.nama] += want.jumlah;
            });
        }
        Object.keys(wantsGrouped).forEach(nama => {
            targets.push({ nama: nama, target: 0, aktual: wantsGrouped[nama], type: 'Keinginan Pribadi' });
        });

        if (targets.length === 0) {
            container.innerHTML = `<p class="text-center text-dark-slate/60 py-10">Belum ada data pengeluaran.</p>`;
            return;
        }

        targets.forEach(item => {
            const diff = item.aktual - item.target;
            
            let eff = 0;
            if (item.target > 0) eff = (item.aktual / item.target) * 100;
            else if (item.aktual > 0) eff = 100;

            let trendText = '= Stabil';
            let trendColor = 'text-dark-slate';
            let diffColor = 'text-dark-slate';
            let effColor = 'text-dark-slate';

            if (diff > 0) {
                trendText = '> Naik'; trendColor = 'text-danger-red'; diffColor = 'text-danger-red'; effColor = 'text-danger-red';
            } else if (diff < 0) {
                trendText = '< Turun'; trendColor = 'text-primary-green'; diffColor = 'text-primary-green'; effColor = 'text-primary-green';
            }

            const fmt = (num) => `Rp ${Math.abs(Math.round(num)).toLocaleString('id-ID')}`;
            const fmtDiff = (num) => `${num > 0 ? '+' : num < 0 ? '-' : ''}${fmt(num)}`;

            const card = document.createElement('div');
            card.className = 'bg-white rounded-2xl shadow-sm border border-border-gray p-6';
            card.innerHTML = `
                <div class="mb-4 border-b border-border-gray/50 pb-3">
                    <p class="text-xs font-bold text-dark-slate/50 uppercase tracking-wider mb-1">${item.type}</p>
                    <h3 class="font-bold text-xl text-dark-slate">${item.nama}</h3>
                </div>
                
                <div class="grid grid-cols-2 sm:grid-cols-5 gap-4 text-sm items-start">
                    <div><p class="text-dark-slate/50 mb-1">Target</p><p class="font-bold text-dark-slate">${item.target > 0 ? fmt(item.target) : '-'}</p></div>
                    <div><p class="text-dark-slate/50 mb-1">Aktual</p><p class="font-bold text-dark-slate">${fmt(item.aktual)}</p></div>
                    <div><p class="text-dark-slate/50 mb-1">DIFF</p><p class="font-bold ${diffColor}">${item.target > 0 ? fmtDiff(diff) : '-'}</p></div>
                    <div><p class="text-dark-slate/50 mb-1">EFF</p><p class="font-bold ${effColor}">${item.target > 0 ? eff.toFixed(1) + '%' : '-'}</p></div>
                    <div><p class="text-dark-slate/50 mb-1">Trend</p><p class="font-bold ${trendColor}">${trendText}</p></div>
                </div>
            `;
            container.appendChild(card);
        });
    }
};