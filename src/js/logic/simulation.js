// src/js/logic/simulation.js
import { Storage } from '../data/storage.js';
import { Utils } from '../ui/utils.js';
import { Icon } from '../ui/icons.js';

export const Simulation = {
    currentStep: 1,
    totalSteps: 4,
    data: {
        periode: '',
        saldoAwal: 0,
        currentBalance: 0,
        currentDay: 1,
        currentMonth: 1,
        maxDays: 30,
        bebanWajib: [],
        targets: [],
        wants: [],
        history: []
    },

    init: () => {
        Simulation.bindEvents();
        Simulation.updateUI();
        Simulation.renderTargetList();
        
        Utils.formatRupiahInput(document.getElementById('saldoAwal'));
        Utils.formatRupiahInput(document.getElementById('jumlahBeban'));
        Utils.formatRupiahInput(document.getElementById('nominalTarget'));
        Utils.formatRupiahInput(document.getElementById('jumlahAwalTarget'));
    },

    bindEvents: () => {
        const nextBtn = document.getElementById('nextBtn');
        const prevBtn = document.getElementById('prevBtn');
        const addBebanBtn = document.getElementById('addBebanBtn');
        const addTargetBtn = document.getElementById('addTargetBtn');

        if (!nextBtn) return;

        nextBtn.addEventListener('click', () => {
            if (Simulation.validateStep()) {
                if (Simulation.currentStep < Simulation.totalSteps) {
                    Simulation.currentStep++;
                    Simulation.updateUI();
                } else {
                    Simulation.finish();
                }
            }
        });

        prevBtn.addEventListener('click', () => {
            if (Simulation.currentStep > 1) {
                Simulation.currentStep--;
                Simulation.updateUI();
            }
        });

        if (addBebanBtn) {
            addBebanBtn.addEventListener('click', () => {
                const nama = document.getElementById('namaBeban').value.trim();
                const jumlah = Utils.parseRupiah(document.getElementById('jumlahBeban').value);

                if (!nama || jumlah <= 0) {
                    Utils.showToast('Isi nama dan jumlah beban dengan benar!', 'error');
                    return;
                }

                Simulation.data.bebanWajib.push({ nama, jumlah });
                document.getElementById('namaBeban').value = '';
                document.getElementById('jumlahBeban').value = '';
                Simulation.renderBebanList();
            });
        }

        if (addTargetBtn) {
            addTargetBtn.addEventListener('click', () => {
                const nama = document.getElementById('namaTarget').value.trim();
                const nominal = Utils.parseRupiah(document.getElementById('nominalTarget').value);
                const jumlahAwal = Utils.parseRupiah(document.getElementById('jumlahAwalTarget').value);
                const tanggalMulai = document.getElementById('tanggalMulai').value;
                const tanggalAkhir = document.getElementById('tanggalAkhir').value;

                if (!nama || nominal <= 0) {
                    Utils.showToast('Isi nama dan nominal target dengan benar!', 'error');
                    return;
                }
                if (!tanggalMulai || !tanggalAkhir) {
                    Utils.showToast('Isi tanggal mulai dan tanggal akhir!', 'error');
                    return;
                }
                if (new Date(tanggalAkhir) <= new Date(tanggalMulai)) {
                    Utils.showToast('Tanggal akhir harus lebih besar dari tanggal mulai!', 'error');
                    return;
                }

                const totalAlokasiSaatIni = Simulation.data.targets.reduce((sum, t) => sum + t.terkumpul, 0);
                if (totalAlokasiSaatIni + jumlahAwal > Simulation.data.saldoAwal) {
                    Utils.showToast('Total alokasi target melebihi saldo awal! Kurangi jumlah awal.', 'error');
                    return;
                }

                Simulation.data.targets.push({
                    nama,
                    nominal,
                    terkumpul: jumlahAwal,
                    tanggalMulai,
                    tanggalAkhir
                });

                document.getElementById('namaTarget').value = '';
                document.getElementById('nominalTarget').value = '';
                document.getElementById('jumlahAwalTarget').value = '';
                document.getElementById('tanggalMulai').value = '';
                document.getElementById('tanggalAkhir').value = '';

                Simulation.renderTargetList();
                Utils.showToast('Target berhasil ditambahkan!', 'success');
            });
        }
    },

    validateStep: () => {
        if (Simulation.currentStep === 1) {
            const periode = document.getElementById('periode').value;
            const saldo = Utils.parseRupiah(document.getElementById('saldoAwal').value);
            if (saldo <= 0) {
                Utils.showToast('Saldo awal harus diisi dan lebih dari 0!', 'error');
                return false;
            }
            Simulation.data.periode = periode;
            Simulation.data.saldoAwal = saldo;
        } 
        else if (Simulation.currentStep === 2) {
            if (Simulation.data.bebanWajib.length === 0) {
                Utils.showToast('Minimal masukkan 1 beban wajib!', 'error');
                return false;
            }
        } 
        else if (Simulation.currentStep === 3) {
            if (Simulation.data.targets.length === 0) {
                Utils.showToast('Minimal masukkan 1 target!', 'error');
                return false;
            }
            const totalAlokasi = Simulation.data.targets.reduce((sum, t) => sum + t.terkumpul, 0);
            if (totalAlokasi > Simulation.data.saldoAwal) {
                Utils.showToast('Total alokasi target melebihi saldo awal! Kurangi jumlah awal.', 'error');
                return false;
            }
        }
        return true;
    },

    updateUI: () => {
        document.querySelectorAll('.step-content').forEach(el => el.classList.add('hidden'));
        document.getElementById(`step-${Simulation.currentStep}`).classList.remove('hidden');

        const progress = (Simulation.currentStep / Simulation.totalSteps) * 100;
        document.getElementById('progressBar').style.width = `${progress}%`;

        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');

        if (Simulation.currentStep === 1) {
            prevBtn.classList.add('hidden');
        } else {
            prevBtn.classList.remove('hidden');
        }

        if (Simulation.currentStep === Simulation.totalSteps) {
            nextBtn.textContent = 'Selesai & Simpan';
            nextBtn.classList.remove('bg-primary-blue', 'hover:bg-primary-blue-dark');
            nextBtn.classList.add('bg-primary-green', 'hover:bg-green-600');
            Simulation.renderSummary();
        } else {
            nextBtn.textContent = 'Selanjutnya';
            nextBtn.classList.remove('bg-primary-green', 'hover:bg-green-600');
            nextBtn.classList.add('bg-primary-blue', 'hover:bg-primary-blue-dark');
        }
    },

    renderBebanList: () => {
        const list = document.getElementById('listBeban');
        list.innerHTML = '';
        Simulation.data.bebanWajib.forEach((item, index) => {
            const li = document.createElement('li');
            li.className = 'flex justify-between items-center bg-light-bg p-3 rounded-lg border border-border-gray animate-fade-in';
            li.innerHTML = `
                <span class="font-medium">${item.nama}</span>
                <div class="flex items-center gap-3">
                    <span class="text-danger-red font-semibold">Rp ${item.jumlah.toLocaleString('id-ID')}</span>
                    <button type="button" onclick="window.removeBeban(${index})" class="text-danger-red hover:bg-red-100 p-1.5 rounded-lg transition" aria-label="Hapus">${Icon('x')}</button>
                </div>
            `;
            list.appendChild(li);
        });
    },

    renderTargetList: () => {
        const list = document.getElementById('listTarget');
        if (!list) return;
        
        list.innerHTML = '';
        Simulation.data.targets.forEach((item, index) => {
            const li = document.createElement('li');
            li.className = 'flex justify-between items-center bg-white p-3 rounded-lg border border-border-gray animate-fade-in';
            li.innerHTML = `
                <div>
                    <p class="font-semibold text-dark-slate">${item.nama}</p>
                    <p class="text-xs text-dark-slate/60">Terkumpul: Rp ${item.terkumpul.toLocaleString('id-ID')} / Rp ${item.nominal.toLocaleString('id-ID')}</p>
                </div>
                <button type="button" onclick="window.removeTarget(${index})" class="text-danger-red hover:bg-red-50 p-2 rounded-lg transition" aria-label="Hapus">${Icon('x')}</button>
            `;
            list.appendChild(li);
        });

        const totalAlokasi = Simulation.data.targets.reduce((sum, t) => sum + t.terkumpul, 0);
        const saldoTersisa = Simulation.data.saldoAwal - totalAlokasi;
        const infoEl = document.getElementById('saldoTersisaInfo');
        if (infoEl) {
            infoEl.textContent = `Rp ${saldoTersisa.toLocaleString('id-ID')}`;
            if (saldoTersisa < 0) {
                infoEl.classList.remove('text-primary-blue');
                infoEl.classList.add('text-danger-red');
            } else {
                infoEl.classList.remove('text-danger-red');
                infoEl.classList.add('text-primary-blue');
            }
        }
    },

    renderSummary: () => {
        const summary = document.getElementById('summary');
        const totalBeban = Simulation.data.bebanWajib.reduce((sum, item) => sum + item.jumlah, 0);
        const totalAlokasi = Simulation.data.targets.reduce((sum, t) => sum + t.terkumpul, 0);
        
        let targetHTML = Simulation.data.targets.map(t => 
            `<div class="flex justify-between pl-4">
                <span class="text-dark-slate/60">- ${t.nama}</span>
                <span class="font-semibold text-primary-green">Rp ${t.terkumpul.toLocaleString('id-ID')}</span>
            </div>`
        ).join('');

        summary.innerHTML = `
            <div class="flex justify-between border-b border-border-gray pb-2">
                <span class="text-dark-slate/60">Periode:</span>
                <span class="font-semibold capitalize">${Simulation.data.periode}</span>
            </div>
            <div class="flex justify-between border-b border-border-gray pb-2">
                <span class="text-dark-slate/60">Saldo Awal:</span>
                <span class="font-semibold">Rp ${Simulation.data.saldoAwal.toLocaleString('id-ID')}</span>
            </div>
            <div class="flex justify-between border-b border-border-gray pb-2">
                <span class="text-dark-slate/60">Total Beban Wajib:</span>
                <span class="font-semibold text-danger-red">Rp ${totalBeban.toLocaleString('id-ID')}</span>
            </div>
            <div class="border-b border-border-gray pb-2">
                <div class="flex justify-between">
                    <span class="text-dark-slate/60">Alokasi Target:</span>
                    <span class="font-semibold text-primary-green">Rp ${totalAlokasi.toLocaleString('id-ID')}</span>
                </div>
                ${targetHTML}
            </div>
            <div class="flex justify-between pt-2">
                <span class="text-dark-slate/60 font-bold">Sisa Saldo Bebas (Setelah Beban):</span>
                <span class="font-bold text-primary-blue">Rp ${(Simulation.data.saldoAwal - totalAlokasi - totalBeban).toLocaleString('id-ID')}</span>
            </div>
        `;
    },

    finish: () => {
        const totalAlokasi = Simulation.data.targets.reduce((sum, t) => sum + t.terkumpul, 0);
        const totalBeban = Simulation.data.bebanWajib.reduce((sum, item) => sum + item.jumlah, 0);
        
        // Saldo berjalan = saldo awal - alokasi target - beban wajib (potong di awal bulan)
        Simulation.data.currentBalance = Simulation.data.saldoAwal - totalAlokasi - totalBeban;
        
        const periode = Simulation.data.periode;
        if (periode === 'mingguan') Simulation.data.maxDays = 7;
        else if (periode === 'bulanan') Simulation.data.maxDays = 30;
        else if (periode === 'semester') Simulation.data.maxDays = 180;
        else if (periode === 'tahunan') Simulation.data.maxDays = 365;

        // Catat history pemotongan beban awal
        Simulation.data.history.push({
            day: 1,
            month: 1,
            type: 'monthly_expense',
            amount: totalBeban,
            description: `Beban Wajib Bulan ke-1`
        });

        Storage.saveSimulation(Simulation.data);
        Utils.showToast('Simulasi berhasil disimpan!', 'success');
        
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1000);
    }
};

window.removeBeban = (index) => {
    Simulation.data.bebanWajib.splice(index, 1);
    Simulation.renderBebanList();
};

window.removeTarget = (index) => {
    Simulation.data.targets.splice(index, 1);
    Simulation.renderTargetList();
};

window.fillTarget = (nama, kategori) => {
    document.getElementById('namaTarget').value = nama;
    // Kamu bisa menambahkan logika untuk auto-fill nominal jika mau
};

// Fungsi global untuk mengisi form target dari rekomendasi
window.fillTarget = (nama) => {
    const inputNama = document.getElementById('namaTarget');
    if (inputNama) {
        inputNama.value = nama;
        inputNama.focus(); // Fokuskan kursor ke input
    }
};