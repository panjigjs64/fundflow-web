// src/js/logic/profile.js
import { Storage } from '../data/storage.js';
import { Utils } from '../ui/utils.js';

export const Profile = {
    init: () => {
        const user = Storage.getCurrentUser();
        if (!user) {
            window.location.href = 'login.html';
            return;
        }

        // Isi data ke header
        document.getElementById('profileInitial').textContent = (user.fullName || '?').trim().charAt(0).toUpperCase();
        const meta = [user.institusi, user.tingkat, user.tahunLulus ? 'Lulus ' + user.tahunLulus : ''].filter(Boolean);
        document.getElementById('profileMeta').innerHTML = meta.map(m => `<span class="ff-pill">${m}</span>`).join('');
        document.getElementById('profileName').textContent = user.fullName;
        document.getElementById('profileEmail').textContent = user.email;

        // Isi data ke form (Akun)
        document.getElementById('inputName').value = user.fullName || '';
        document.getElementById('inputEmail').value = user.email || '';

        // Isi data ke form (Akademik) - Jika belum ada, biarkan kosong
        document.getElementById('inputInstitusi').value = user.institusi || '';
        document.getElementById('inputTingkat').value = user.tingkat || 'S1';
        document.getElementById('inputTahunLulus').value = user.tahunLulus || '';
        document.getElementById('inputTelepon').value = user.telepon || '';

        // Tombol Simpan
        const form = document.getElementById('profileForm');
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const newName = document.getElementById('inputName').value.trim();
            const institusi = document.getElementById('inputInstitusi').value.trim();
            const tingkat = document.getElementById('inputTingkat').value;
            const tahunLulus = document.getElementById('inputTahunLulus').value;
            const telepon = document.getElementById('inputTelepon').value.trim();

            if (!newName) {
                Utils.showToast('Nama tidak boleh kosong!', 'error');
                return;
            }
            if (!institusi || !tahunLulus || !telepon) {
                Utils.showToast('Data akademik wajib diisi lengkap!', 'error');
                return;
            }

            // Update data user
            user.fullName = newName;
            user.institusi = institusi;
            user.tingkat = tingkat;
            user.tahunLulus = tahunLulus;
            user.telepon = telepon;
            
            // Update sesi login
            Storage.setCurrentUser(user);

            // Update di daftar users
            const users = Storage.getUsers();
            const index = users.findIndex(u => u.id === user.id);
            if (index !== -1) {
                users[index] = user;
                localStorage.setItem('fundflow_users', JSON.stringify(users));
            }

            // Update header name
            document.getElementById('profileName').textContent = newName;

            Utils.showToast('Profil berhasil diperbarui!', 'success');
        });

        // Tombol Keluar (dipindah dari navbar)
        document.getElementById('logoutBtn').addEventListener('click', () => {
            if (confirm('Apakah kamu yakin ingin keluar?')) {
                Storage.logout();
                window.location.href = 'login.html';
            }
        });
    }
};
