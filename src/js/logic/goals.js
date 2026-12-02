// src/js/logic/goals.js
import { Storage } from '../data/storage.js';
import { Utils } from '../ui/utils.js';
import { Icon } from '../ui/icons.js';

export const Goals = {
    data: null,
    selectedTargetIndex: null,

    achievementList: [
        { id: 'first_income', title: 'Pemasukan Pertama', desc: 'Mendapatkan pemasukan tambahan dari event.', icon: 'wallet' },
        { id: 'survive_month1', title: 'Survivor 30 Hari', desc: 'Bertahan 30 hari tanpa kehabisan saldo.', icon: 'shield-check' },
        { id: 'rich', title: 'Sultan', desc: 'Saldo mencapai Rp 10.000.000.', icon: 'crown' },
        { id: 'debt', title: 'Terlilit Utang', desc: 'Saldo minus. Hati-hati!', icon: 'trending-down' }
    ],

    init: () => {
        Goals.data = Storage.getSimulation();

        if (!Goals.data || !Goals.data.targets || Goals.data.targets.length === 0) {
            document.getElementById('goalsEmpty').classList.remove('hidden');
            document.getElementById('goalsFilled').classList.add('hidden');
            document.getElementById('achievementCard').classList.remove('hidden');
            Goals.renderAchievements();
            return;
        }

        document.getElementById('goalsEmpty').classList.add('hidden');
        document.getElementById('goalsFilled').classList.remove('hidden');
        document.getElementById('achievementCard').classList.remove('hidden');

        Goals.renderTargets();
        Goals.bindModal();
        Goals.renderAchievements();
    },

    renderTargets: () => {
        const container = document.getElementById('goalsFilled');
        container.innerHTML = '';

        Goals.data.targets.forEach((target, index) => {
            const progress = Math.min((target.terkumpul / target.nominal) * 100, 100);
            
            // Hitung sisa hari
            const endDate = new Date(target.tanggalAkhir);
            const today = new Date(); 
            const diffTime = endDate - today;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            const sisaHariText = diffDays > 0 ? `${diffDays} hari lagi` : 'Tenggat Lewat';

            // Format Tanggal
            const formatDate = (dateStr) => {
                const d = new Date(dateStr);
                return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
            };

            // Ikon & Warna
            let icon = 'target';
            let iconColor = 'text-primary-blue';
            let iconBg = 'bg-primary-blue/10';
            const lowerName = target.nama.toLowerCase();
            
            if (lowerName.includes('darurat')) { icon = 'shield-check'; iconBg = 'bg-danger-red/10'; iconColor = 'text-danger-red'; }
            else if (lowerName.includes('pendidikan') || lowerName.includes('ukt') || lowerName.includes('kuliah')) { icon = 'graduation-cap'; iconBg = 'bg-primary-blue/10'; }
            else if (lowerName.includes('laptop') || lowerName.includes('komputer') || lowerName.includes('hp')) { icon = 'laptop'; iconBg = 'bg-purple-100'; iconColor = 'text-dark-slate'; }
            else if (lowerName.includes('liburan') || lowerName.includes('travel')) { icon = 'plane'; iconBg = 'bg-primary-green/10'; iconColor = 'text-primary-green'; }

            // Card Layout Baru (Lebih Lega)
            const card = document.createElement('div');
            card.className = 'border border-border-gray rounded-2xl p-5 sm:p-6 hover:shadow-md transition-shadow';
            card.innerHTML = `
                <!-- Header: Ikon, Judul, dan Sisa Hari -->
                <div class="flex justify-between items-start mb-4">
                    <div class="flex gap-4 items-center">
                        <div class="w-14 h-14 ${iconBg} ${iconColor} rounded-xl flex items-center justify-center flex-shrink-0">
                            ${Icon(icon, 'ico-lg')}
                        </div>
                        <div>
                            <h3 class="font-bold text-lg text-dark-slate mb-1">${target.nama}</h3>
                            <p class="text-sm text-dark-slate/60 font-medium">Rp ${target.terkumpul.toLocaleString('id-ID')} <span class="text-dark-slate/40">/</span> Rp ${target.nominal.toLocaleString('id-ID')}</p>
                        </div>
                    </div>
                    <span class="text-xs font-semibold text-primary-green bg-primary-green/10 px-2.5 py-1 rounded-md whitespace-nowrap">${sisaHariText}</span>
                </div>
                
                <!-- Info Tanggal -->
                <div class="flex items-center gap-2 text-sm text-dark-slate/60 mb-5 ml-1">
                    ${Icon('calendar')}
                    <span>${formatDate(target.tanggalMulai)} - ${formatDate(target.tanggalAkhir)}</span>
                </div>

                <!-- Progress Bar -->
                <div class="w-full bg-border-gray rounded-full h-2 mb-5">
                    <div class="bg-primary-green h-2 rounded-full transition-all" style="width: ${progress}%"></div>
                </div>

                <!-- Tombol Nabung (Full Width di bawah) -->
                <button onclick="window.openContribution(${index})" class="w-full border-2 border-primary-green text-primary-green hover:bg-primary-green hover:text-white font-semibold py-2.5 rounded-xl transition text-sm flex items-center justify-center gap-2">
                    <span class="text-lg leading-none">+</span> Nabung
                </button>
            `;
            container.appendChild(card);
        });
    },

    renderAchievements: () => {
        const list = document.getElementById('listAchievements');
        const countEl = document.getElementById('achievementCount');
        if (!list) return;

        list.innerHTML = '';
        const unlocked = (Goals.data && Goals.data.achievements) || [];
        
        if (countEl) {
            countEl.textContent = `${unlocked.length} / ${Goals.achievementList.length}`;
        }

        Goals.achievementList.forEach(ach => {
            const isUnlocked = unlocked.includes(ach.id);
            
            const li = document.createElement('li');
            // Styling List: Padding lebih besar, gap lebih lega
            li.className = `flex items-center gap-4 p-4 rounded-xl border ${isUnlocked ? 'bg-white border-primary-green/30 shadow-sm' : 'bg-gray-50/50 border-border-gray opacity-60'}`;
            
            li.innerHTML = `
                <div class="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${isUnlocked ? 'bg-primary-green/15 text-primary-green' : 'bg-gray-200 text-dark-slate/40'}">
                    ${Icon(ach.icon, 'ico-md')}
                </div>
                <div>
                    <p class="font-bold text-sm text-dark-slate mb-0.5">${ach.title}</p>
                    <p class="text-xs text-dark-slate/60">${ach.desc}</p>
                </div>
            `;
            list.appendChild(li);
        });
    },

    bindModal: () => {
        window.openContribution = (index) => {
            Goals.selectedTargetIndex = index;
            const target = Goals.data.targets[index];
            document.getElementById('modalTargetName').textContent = target.nama;
            document.getElementById('modalSaldoBebas').textContent = `Rp ${Goals.data.currentBalance.toLocaleString('id-ID')}`;
            document.getElementById('contributionAmount').value = '';
            
            const modal = document.getElementById('contributionModal');
            modal.classList.remove('hidden');
            modal.classList.add('flex');
        };

        const cancelBtn = document.getElementById('cancelContributionBtn');
        const confirmBtn = document.getElementById('confirmContributionBtn');

        const newCancelBtn = cancelBtn.cloneNode(true);
        const newConfirmBtn = confirmBtn.cloneNode(true);
        cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);
        confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);

        newCancelBtn.addEventListener('click', () => {
            const modal = document.getElementById('contributionModal');
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        });

        newConfirmBtn.addEventListener('click', () => {
            const amount = Utils.parseRupiah(document.getElementById('contributionAmount').value);
            if (!amount || amount <= 0) {
                Utils.showToast('Masukkan jumlah yang valid!', 'error');
                return;
            }
            if (amount > Goals.data.currentBalance) {
                Utils.showToast('Saldo bebas tidak cukup!', 'error');
                return;
            }

            Goals.data.currentBalance -= amount;
            Goals.data.targets[Goals.selectedTargetIndex].terkumpul += amount;
            
            Goals.data.history.push({
                day: Goals.data.currentDay,
                type: 'contribution',
                amount: amount,
                description: `Kontribusi ke ${Goals.data.targets[Goals.selectedTargetIndex].nama}`
            });

            Storage.saveSimulation(Goals.data);

            const modal = document.getElementById('contributionModal');
            modal.classList.add('hidden');
            modal.classList.remove('flex');

            Utils.showToast('Berhasil menabung!', 'success');

            Goals.renderTargets();
        });
    }
};