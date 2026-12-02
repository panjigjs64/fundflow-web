// src/js/data/storage.js

const STORAGE_KEYS = {
    USERS: 'fundflow_users',
    CURRENT_USER: 'fundflow_current_user',
    SIMULATION: 'fundflow_simulation_data'
};

export const Storage = {
    // --- Manajemen User ---
    
    // Ambil semua user yang terdaftar
    getUsers: () => {
        const users = localStorage.getItem(STORAGE_KEYS.USERS);
        return users ? JSON.parse(users) : [];
    },

    // Simpan user baru ke daftar
    saveUser: (user) => {
        const users = Storage.getUsers();
        users.push(user);
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    },

    // Cari user berdasarkan email
    findUserByEmail: (email) => {
        const users = Storage.getUsers();
        return users.find(user => user.email === email);
    },

    // --- Manajemen Sesi (Login) ---
    
    // Simpan user yang sedang login
    setCurrentUser: (user) => {
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    },

    // Ambil user yang sedang login
    getCurrentUser: () => {
        const user = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
        return user ? JSON.parse(user) : null;
    },

    // Logout (hapus sesi)
    logout: () => {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
        //localStorage.removeItem(STORAGE_KEYS.SIMULATION);
    },

     // Simpan data setup simulasi
    saveSimulation: (data) => {
        localStorage.setItem(STORAGE_KEYS.SIMULATION, JSON.stringify(data));
    },

    // Ambil data simulasi
    getSimulation: () => {
        const data = localStorage.getItem(STORAGE_KEYS.SIMULATION);
        return data ? JSON.parse(data) : null;
    },

    // Hapus data simulasi (untuk reset)
    clearSimulation: () => {
        localStorage.removeItem(STORAGE_KEYS.SIMULATION);
    }
};