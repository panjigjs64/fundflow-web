// src/js/ui/utils.js
import { Icon } from './icons.js';

export const Utils = {
    // 1. Toast Notification (Pengganti alert)
    showToast: (message, type = 'success') => {
        // Hapus toast lama jika ada
        const existingToast = document.getElementById('fundflow-toast');
        if (existingToast) existingToast.remove();

        const toast = document.createElement('div');
        toast.id = 'fundflow-toast';
        
        // Warna berdasarkan tipe
        const bgColor = type === 'success' ? 'bg-primary-green' : 
                        type === 'error' ? 'bg-danger-red' : 'bg-primary-blue';
        const icon = Icon(type === 'success' ? 'circle-check' : type === 'error' ? 'circle-x' : 'info', 'ico-md');

        toast.className = `fixed top-20 right-4 z-[999] ${bgColor} text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 animate-slide-in`;
        toast.innerHTML = `
            ${icon}
            <span class="font-medium">${message}</span>
        `;

        document.body.appendChild(toast);

        // Hilangkan otomatis setelah 3 detik
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    },

    // 2. Format Angka ke Rupiah saat mengetik (Input Form)
    formatRupiahInput: (inputElement) => {
        inputElement.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, ''); // Hapus semua karakter non-angka
            if (value) {
                value = parseInt(value, 10).toLocaleString('id-ID'); // Format dengan titik
            }
            e.target.value = value;
        });
    },

    // 3. Ambil Angka dari Input yang terformat Rupiah
    parseRupiah: (stringValue) => {
        if (!stringValue) return 0;
        // Hapus titik, ubah jadi integer
        return parseInt(stringValue.toString().replace(/\./g, ''), 10) || 0;
    }
};