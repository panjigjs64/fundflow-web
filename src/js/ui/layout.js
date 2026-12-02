// src/js/ui/layout.js
import { Storage } from '../data/storage.js';

export const Layout = {
    render: () => {
        const user = Storage.getCurrentUser();

        if (!user) {
            window.location.href = 'login.html';
            return;
        }

        // Font grafik mengikuti Montserrat
        if (window.Chart) {
            window.Chart.defaults.font.family = "'Montserrat', sans-serif";
        }

        const currentPath = window.location.pathname;
        const link = (page, label) =>
            `<a href="${page}" class="ff-link ${currentPath.includes(page) ? 'active' : ''}">${label}</a>`;
        const initial = (user.fullName || '?').trim().charAt(0).toUpperCase();

        const navbarHTML = `
            <nav class="ff-nav">
                <div class="ff-nav-inner">
                    <a href="dashboard.html" class="ff-brand">
                        <img src="../assets/logo.png" alt="">
                        <span>FundFlow</span>
                    </a>

                    <div class="ff-links" id="ffLinks">
                        ${link('dashboard.html', 'Dashboard')}
                        ${link('goals.html', 'Goals')}
                        ${link('insight.html', 'Insight')}
                        ${link('profile.html', 'Profile')}
                    </div>

                    <div class="ff-right">
                        <a href="profile.html" class="ff-user" aria-label="Buka profil">
                            <div class="ff-user-text">
                                <b>${user.fullName}</b>
                                <span>${user.email}</span>
                            </div>
                            <div class="ff-avatar">${initial}</div>
                        </a>
                        <button id="ffBurger" class="ff-burger" aria-label="Buka menu" aria-expanded="false"><span></span></button>
                    </div>
                </div>
            </nav>
        `;

        const footerHTML = `
            <footer class="ff-footer">
                <div class="ff-footer-inner">
                    <div>
                        <a href="dashboard.html" class="ff-brand"><img src="../assets/logo.png" alt=""><span>FundFlow</span></a>
                        <p>Simulasi pengelolaan keuangan untuk mahasiswa. Latihan mengatur uang, mencatat pengeluaran, dan mencapai target tanpa risiko.</p>
                    </div>
                    <div>
                        <h4>Menu</h4>
                        <ul>
                            <li><a href="dashboard.html">Dashboard</a></li>
                            <li><a href="goals.html">Goals</a></li>
                            <li><a href="insight.html">Insight</a></li>
                            <li><a href="profile.html">Profile</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4>Mulai</h4>
                        <ul>
                            <li><a href="simulation.html">Mulai simulasi</a></li>
                            <li><a href="profile.html">Ubah profil</a></li>
                        </ul>
                    </div>
                </div>
                <div class="ff-footer-bar">&copy; ${new Date().getFullYear()} FundFlow. Dibuat untuk mahasiswa Indonesia.</div>
            </footer>
        `;

        document.body.insertAdjacentHTML('afterbegin', navbarHTML);
        document.body.insertAdjacentHTML('beforeend', footerHTML);

        // Menu mobile
        const burger = document.getElementById('ffBurger');
        const links = document.getElementById('ffLinks');
        burger.addEventListener('click', () => {
            const open = links.classList.toggle('open');
            burger.setAttribute('aria-expanded', open);
        });
    }
};
