/* ═══════════════════════════════════════════════════════
   SENARAI BANNER - ONE STOP CENTRE SPS JPN PAHANG

   CARA GUNA:
   - Letak gambar dalam folder: images/slider/
   - Saiz cadangan: 1200 x 400 piksel
   - Tambah banner: salin satu baris { image: '...' } dan tukar nama fail
   - Buang banner: padam baris itu
   - Tukar susunan: alih baris ke atas / bawah
   - Pautan (pilihan): tambah link: 'https://...' jika banner perlu dibuka bila diklik
═══════════════════════════════════════════════════════ */

const slidesData = [
    { image: 'images/slider/slide1.jpg' },
    { image: 'images/slider/slide2.jpg' },
    { image: 'images/slider/slide3.jpg' },
    { image: 'images/slider/slide4.jpg' },
    { image: 'images/slider/slide5.jpg' }

    // Contoh banner dengan pautan:
    // { image: 'images/slider/slide6.jpg', link: 'https://contoh.com' }
];

/* Tetapan slider */
const sliderSettings = {
    autoPlayInterval: 7000   // 7000 = 7 saat setiap banner
};
