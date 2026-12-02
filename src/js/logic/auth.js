// src/js/logic/auth.js
import { Storage } from '../data/storage.js';

document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // LOGIKA REGISTER (Halaman register.html)
    // ==========================================
    const registerForm = document.getElementById('registerForm');
    
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Mencegah form reload halaman

            // 1. Ambil nilai dari input
            const fullName = document.getElementById('fullName').value.trim();
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirmPassword').value;

            // 2. Validasi Input
            if (password.length < 6) {
                alert('Kata sandi minimal 6 karakter!');
                return;
            }
            if (password !== confirmPassword) {
                alert('Konfirmasi kata sandi tidak cocok!');
                return;
            }

            // 3. Cek apakah email sudah terdaftar
            if (Storage.findUserByEmail(email)) {
                alert('Email sudah terdaftar! Silakan gunakan email lain atau login.');
                return;
            }

            // 4. Buat objek user baru
            const newUser = {
                id: Date.now().toString(), // ID unik sederhana
                fullName: fullName,
                email: email,
                password: password,
                createdAt: new Date().toISOString()
            };

            // 5. Simpan ke LocalStorage via Storage Layer
            Storage.saveUser(newUser);
            Storage.setCurrentUser(newUser); // Langsung login setelah daftar

            alert('Pendaftaran berhasil! Silakan lengkapi profil Anda.');
            
            // Arahkan ke Complete Profile, BUKAN dashboard
            window.location.href = 'complete-profile.html';
            
            // 6. Redirect ke Dashboard
            // window.location.href = 'dashboard.html';
            console.log('User berhasil didaftarkan:', newUser);
        });
    }

    // ==========================================
    // LOGIKA LOGIN (Halaman login.html)
    // ==========================================
    const loginForm = document.getElementById('loginForm');

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // 1. Ambil nilai dari input
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;

            // 2. Cari user berdasarkan email
            const user = Storage.findUserByEmail(email);

            // 3. Validasi Kredensial
            if (!user) {
                alert('Email tidak ditemukan! Silakan daftar terlebih dahulu.');
                return;
            }

            if (user.password !== password) {
                alert('Kata sandi salah! Silakan coba lagi.');
                return;
            }

            // 4. Login Berhasil
            Storage.setCurrentUser(user);
            alert(`Login berhasil! Selamat datang kembali, ${user.fullName}.`);

            // 5. Redirect ke Dashboard
            window.location.href = 'dashboard.html';
            console.log('User berhasil login:', user);
        });
    }
});