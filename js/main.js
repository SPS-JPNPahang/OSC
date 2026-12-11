/**
 * ============================================
 * ONE STOP CENTRE - MAIN JAVASCRIPT
 * Slider, menu telefon, kesan butang, pop-up Permit
 * ============================================
 */

document.addEventListener('DOMContentLoaded', function () {

    // ========================================
    // 1. SLIDER BANNER
    // ========================================
    const slidesBox = document.getElementById('slides');
    const indexBox = document.getElementById('slider-index');
    const slider = document.getElementById('slider');
    let current = 0;
    let timer = null;

    if (slidesBox && typeof slidesData !== 'undefined' && slidesData.length) {

        slidesData.forEach(function (s, i) {
            const slide = document.createElement('div');
            slide.className = 'slide' + (i === 0 ? ' active' : '');

            const bg = document.createElement('div');
            bg.className = 'slide-bg';
            bg.style.backgroundImage = "url('" + s.image + "')";

            const img = document.createElement('img');
            img.src = s.image;
            img.alt = 'Banner ' + (i + 1);
            img.loading = i === 0 ? 'eager' : 'lazy';

            slide.appendChild(bg);
            if (s.link) {
                const a = document.createElement('a');
                a.href = s.link;
                a.target = '_blank';
                a.rel = 'noopener';
                a.appendChild(img);
                slide.appendChild(a);
            } else {
                slide.appendChild(img);
            }
            slidesBox.appendChild(slide);

            // Butang nombor 01, 02, ...
            const btn = document.createElement('button');
            btn.textContent = (i + 1 < 10 ? '0' : '') + (i + 1);
            btn.setAttribute('aria-label', 'Banner ' + (i + 1));
            if (i === 0) btn.classList.add('active');
            btn.addEventListener('click', function () { goTo(i); restart(); });
            indexBox.appendChild(btn);
        });

        const slides = slidesBox.querySelectorAll('.slide');
        const nums = indexBox.querySelectorAll('button');

        function goTo(n) {
            slides[current].classList.remove('active');
            nums[current].classList.remove('active');
            current = (n + slides.length) % slides.length;
            slides[current].classList.add('active');
            nums[current].classList.add('active');
        }

        function restart() {
            clearInterval(timer);
            if (slides.length > 1) {
                timer = setInterval(function () { goTo(current + 1); }, sliderSettings.autoPlayInterval || 7000);
            }
        }

        document.getElementById('slide-prev').addEventListener('click', function () { goTo(current - 1); restart(); });
        document.getElementById('slide-next').addEventListener('click', function () { goTo(current + 1); restart(); });

        // Berhenti bila mouse atas banner
        slider.addEventListener('mouseenter', function () { clearInterval(timer); });
        slider.addEventListener('mouseleave', restart);

        // Leret (swipe) di telefon
        let startX = 0;
        slider.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
        slider.addEventListener('touchend', function (e) {
            const dx = e.changedTouches[0].clientX - startX;
            if (Math.abs(dx) > 40) { goTo(current + (dx < 0 ? 1 : -1)); restart(); }
        });

        restart();
    }

    // ========================================
    // 2. MENU TELEFON
    // ========================================
    const menuBtn = document.getElementById('menu-btn');
    const nav = document.getElementById('main-nav');

    menuBtn.addEventListener('click', function () {
        const open = nav.classList.toggle('open');
        menuBtn.innerHTML = open ? '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
    });

    nav.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () {
            nav.classList.remove('open');
            menuBtn.innerHTML = '<i class="fas fa-bars"></i>';
        });
    });

    // Tanda menu aktif ikut bahagian yang sedang dilihat
    const links = nav.querySelectorAll('.nav-link');
    const sections = [
        { id: 'utama', el: document.getElementById('pengumuman') },
        { id: 'apps', el: document.getElementById('apps') }
    ];
    window.addEventListener('scroll', function () {
        const atApps = sections[1].el.getBoundingClientRect().top < window.innerHeight * 0.4;
        links.forEach(function (l) {
            const href = l.getAttribute('href');
            const on = atApps ? href === '#apps' : (href === '#utama');
            l.classList.toggle('active', on && !l.classList.contains('nav-cta'));
        });
    }, { passive: true });

    // ========================================
    // 3. KESAN BUTANG "HOP" BILA DIKLIK
    // ========================================
    document.querySelectorAll('.app').forEach(function (app) {
        app.addEventListener('click', function () {
            app.classList.remove('hop');
            void app.offsetWidth; // ulang animasi
            app.classList.add('hop');
        });
    });

    // ========================================
    // 4. POP-UP PILIHAN PERMIT
    // ========================================
    const popup = document.getElementById('permit-popup');

    function openPopup() {
        popup.classList.add('open');
        popup.setAttribute('aria-hidden', 'false');
    }

    function closePopup() {
        popup.classList.remove('open');
        popup.setAttribute('aria-hidden', 'true');
    }

    document.getElementById('app-permit').addEventListener('click', function () {
        setTimeout(openPopup, 250); // biar kesan "hop" dilihat dulu
    });

    document.getElementById('permit-close').addEventListener('click', closePopup);

    popup.addEventListener('click', function (e) {
        if (e.target === popup) closePopup();
    });

    // Tutup pop-up selepas pilih satu permit
    popup.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () { setTimeout(closePopup, 400); });
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closePopup();
    });
});
