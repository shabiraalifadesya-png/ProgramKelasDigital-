/* =====================================================
   DIGIFIVE KELAS DIGITAL
   JAVASCRIPT VERSI BARU

   Data konten dibaca langsung dari HTML.
   JavaScript khusus untuk fungsi dan interaksi.
   ===================================================== */


/* =====================================================
   1. PENGATURAN DASAR
   ===================================================== */

const rupiah = angka => {
    return "Rp" + Math.round(angka).toLocaleString("id-ID");
};

const ambilElemen = id => {
    return document.getElementById(id);
};


/* =====================================================
   2. MEMBACA DATA KELAS DARI HTML
   ===================================================== */

function ambilDataKelas() {

    const kartu = document.querySelectorAll(
        "#courseCards .course-card"
    );

    const baris = document.querySelectorAll(
        "#scheduleRows tr"
    );

    return Array.from(kartu).map((card, index) => {

        const row = baris[index];

        const nama = card.querySelector("h3")?.textContent.trim() || "";

        const level = card.dataset.level || "";

        const jadwal =
            card.querySelector(".course-top span")?.textContent.trim() || "";

        const harga = Number(card.dataset.price);

        const kuota = Number(card.dataset.capacity);

        const terisi = Number(card.dataset.filled);

        const pertemuan = Number(
            row?.children[2]?.textContent.trim()
        );

        return {
            index,
            nama,
            level,
            jadwal,
            harga,
            kuota,
            terisi,
            pertemuan,
            sisa: kuota - terisi
        };

    });

}


/* =====================================================
   3. MEMPERBARUI STATUS KELAS
   ===================================================== */

function tentukanStatus(kelas) {

    if (kelas.sisa <= 0) {
        return "Penuh";
    }

    if (kelas.sisa <= 6) {
        return "Hampir Penuh";
    }

    return "Tersedia";

}


function perbaruiStatusKartu() {

    const kartu = document.querySelectorAll(
        "#courseCards .course-card"
    );

    const kelas = ambilDataKelas();

    kartu.forEach((card, index) => {

        const data = kelas[index];

        const status = tentukanStatus(data);

        const label = card.querySelector(".course-status");

        if (!label) return;

        label.textContent = status;

        label.classList.remove("full", "near");

        if (status === "Penuh") {
            label.classList.add("full");
        }

        if (status === "Hampir Penuh") {
            label.classList.add("near");
        }

    });

}


/* =====================================================
   4. FILTER KELAS
   ===================================================== */

function aktifkanFilter() {

    const areaFilter = ambilElemen("filters");

    const kartu = document.querySelectorAll(
        "#courseCards .course-card"
    );

    if (!areaFilter) return;

    areaFilter.addEventListener("click", event => {

        const tombol = event.target.closest(
            "button[data-level]"
        );

        if (!tombol) return;

        const levelDipilih = tombol.dataset.level;

        // Mengatur tombol aktif

        areaFilter.querySelectorAll(".filter-btn").forEach(btn => {

            btn.classList.toggle(
                "active",
                btn === tombol
            );

        });

        // Menampilkan kelas sesuai filter

        kartu.forEach(card => {

            const level = card.dataset.level;

            const tampil =
                levelDipilih === "Semua" ||
                level === levelDipilih;

            card.hidden = !tampil;

        });

    });

}


/* =====================================================
   5. MEMBACA DAN MEMPERBARUI TABEL JADWAL
   ===================================================== */

function tampilkanJadwal() {

    const kelas = ambilDataKelas();

    const baris = document.querySelectorAll(
        "#scheduleRows tr"
    );

    let totalSisa = 0;

    baris.forEach((row, index) => {

        const data = kelas[index];

        if (!data) return;

        const sisa = Math.max(0, data.sisa);

        totalSisa += sisa;

        // Memperbarui nama dan level

        const namaCell = row.children[0];

        namaCell.innerHTML = "";

        const nama = document.createElement("span");

        nama.textContent = data.nama;

        const level = document.createElement("span");

        level.className = "level-note";

        level.textContent = data.level;

        namaCell.append(nama, level);

        // Memperbarui jadwal

        row.children[1].textContent = data.jadwal;

        // Memperbarui pertemuan

        row.children[2].textContent = data.pertemuan;

        // Memperbarui harga

        row.children[3].textContent = rupiah(data.harga);

        // Memperbarui sisa kuota

        row.children[4].textContent =
            `${sisa} / ${data.kuota}`;

    });

    // Total kuota

    ambilElemen("totalSeats").textContent = totalSisa;

}


/* =====================================================
   6. MENGISI PILIHAN KELAS DARI HTML
   ===================================================== */

function isiPilihanKelas() {

    const kelas = ambilDataKelas();

    const dropdown = [
        ambilElemen("calcClass"),
        ambilElemen("regClass")
    ];

    dropdown.forEach(select => {

        if (!select) return;

        const nilaiSebelumnya = select.value;

        select.innerHTML = "";

        kelas.forEach(data => {

            const option = document.createElement("option");

            option.value = data.index;

            option.textContent =
                data.nama +
                (data.sisa <= 0 ? " — Penuh" : "");

            option.disabled = data.sisa <= 0;

            select.appendChild(option);

        });

        // Mempertahankan pilihan sebelumnya jika masih tersedia

        if (
            nilaiSebelumnya !== "" &&
            Number(nilaiSebelumnya) < kelas.length &&
            kelas[Number(nilaiSebelumnya)]?.sisa > 0
        ) {
            select.value = nilaiSebelumnya;
        } else {

            const pertamaTersedia = kelas.find(
                data => data.sisa > 0
            );

            if (pertamaTersedia) {
                select.value = pertamaTersedia.index;
            }

        }

    });

}


/* =====================================================
   7. MEMBACA PILIHAN GELOMBANG DARI HTML
   ===================================================== */

function ambilDiskonGelombang(select) {

    const option = select.options[select.selectedIndex];

    if (!option) return 0;

    const cocok = option.textContent.match(
        /(\d+(?:[.,]\d+)?)\s*%\s*diskon/i
    );

    return cocok ? Number(cocok[1].replace(",", ".")) : 0;

}


/* =====================================================
   8. DISKON ROMBONGAN
   ===================================================== */

function hitungDiskonRombongan(jumlah) {

    if (jumlah >= 5) {
        return 10;
    }

    if (jumlah >= 3) {
        return 5;
    }

    return 0;

}


/* =====================================================
   9. KALKULATOR PENDAFTARAN
   ===================================================== */

function hitungBiaya() {

    const selectKelas = ambilElemen("calcClass");

    const inputJumlah = ambilElemen("calcQty");

    const selectGelombang = ambilElemen("calcWave");

    if (
        !selectKelas ||
        !inputJumlah ||
        !selectGelombang
    ) return;

    const kelas = ambilDataKelas();

    const indeks = Number(selectKelas.value);

    const data = kelas[indeks];

    if (!data) return;

    const sisa = Math.max(0, data.sisa);

    // Mengatur jumlah peserta

    inputJumlah.min = 1;

    inputJumlah.max = Math.max(1, sisa);

    inputJumlah.disabled = sisa === 0;

    let jumlah = Math.max(
        1,
        Math.floor(Number(inputJumlah.value) || 1)
    );

    if (sisa > 0 && jumlah > sisa) {

        jumlah = sisa;

        inputJumlah.value = sisa;

    }

    if (sisa === 0) {

        jumlah = 0;

        inputJumlah.value = 1;

    }

    // Menghitung diskon

    const diskonWave =
        ambilDiskonGelombang(selectGelombang);

    const diskonRombongan =
        hitungDiskonRombongan(jumlah);

    const diskonTotal =
        diskonWave + diskonRombongan;

    // Menghitung harga

    const subtotal = data.harga * jumlah;

    const total =
        subtotal * (100 - diskonTotal) / 100;

    // Menampilkan hasil

    ambilElemen("unitPrice").textContent =
        rupiah(data.harga);

    ambilElemen("subtotal").textContent =
        rupiah(subtotal);

    ambilElemen("waveDiscount").textContent =
        diskonWave + "%";

    ambilElemen("groupDiscount").textContent =
        diskonRombongan + "%";

    ambilElemen("totalDiscount").textContent =
        diskonTotal + "%";

    ambilElemen("grandTotal").textContent =
        rupiah(total);

    // Informasi kuota

    ambilElemen("availabilityText").textContent =
        sisa === 0
            ? "Maaf, kelas ini sudah penuh."
            : `Sisa kuota kelas ini: ${sisa} peserta. Maksimal pendaftaran mengikuti sisa kuota.`;

}


/* =====================================================
   10. EVENT KALKULATOR
   ===================================================== */

["calcClass", "calcQty", "calcWave"].forEach(id => {

    const elemen = ambilElemen(id);

    elemen.addEventListener("input", hitungBiaya);

    elemen.addEventListener("change", hitungBiaya);

});


/* =====================================================
   11. FORMULIR PENDAFTARAN
   ===================================================== */

function aturJumlahPeserta() {

    const selectKelas = ambilElemen("regClass");

    const inputJumlah = ambilElemen("regQty");

    const kelas = ambilDataKelas();

    const indeks = Number(selectKelas.value);

    const data = kelas[indeks];

    if (!data) return;

    const sisa = Math.max(0, data.sisa);

    inputJumlah.min = 1;

    inputJumlah.max = Math.max(1, sisa);

    inputJumlah.disabled = sisa === 0;

    if (sisa === 0) {

        inputJumlah.value = 1;

    } else if (Number(inputJumlah.value) > sisa) {

        inputJumlah.value = sisa;

    }

}


// Ketika kelas berubah

ambilElemen("regClass").addEventListener(
    "change",
    aturJumlahPeserta
);


// Validasi input jumlah peserta

ambilElemen("regQty").addEventListener(
    "input",
    () => {

        const kelas = ambilDataKelas();

        const indeks = Number(
            ambilElemen("regClass").value
        );

        const data = kelas[indeks];

        if (!data) return;

        const input = ambilElemen("regQty");

        const jumlah = Number(input.value);

        if (jumlah > data.sisa && data.sisa > 0) {

            input.value = data.sisa;

        }

    }
);


/* =====================================================
   12. PROSES PENDAFTARAN
   ===================================================== */

ambilElemen("registrationForm").addEventListener(
    "submit",
    event => {

        event.preventDefault();

        const form = event.currentTarget;

        if (!form.reportValidity()) return;

        const kelas = ambilDataKelas();

        const indeks = Number(
            ambilElemen("regClass").value
        );

        const data = kelas[indeks];

        const jumlah = Number(
            ambilElemen("regQty").value
        );

        const message = ambilElemen("successMessage");

        if (!data || data.sisa <= 0) {

            message.style.color = "#b72f3c";

            message.textContent =
                "Pendaftaran gagal. Kelas sudah penuh.";

            return;

        }

        if (
            jumlah < 1 ||
            jumlah > data.sisa ||
            !Number.isInteger(jumlah)
        ) {

            message.style.color = "#b72f3c";

            message.textContent =
                `Pendaftaran gagal. Sisa kuota hanya ${data.sisa} peserta.`;

            return;

        }

        // Diskon

        const selectGelombang = ambilElemen("regWave");

        const diskonWave =
            ambilDiskonGelombang(selectGelombang);

        const diskonRombongan =
            hitungDiskonRombongan(jumlah);

        const diskonTotal =
            diskonWave + diskonRombongan;

        // Total pembayaran

        const subtotal = data.harga * jumlah;

        const total =
            subtotal * (100 - diskonTotal) / 100;

        // Data peserta

        const nama = ambilElemen("fullName").value.trim();

        const metode = new FormData(form).get("payment");

        // Pesan hasil pendaftaran

        message.style.color = "#16845b";

        message.textContent =
            `Pendaftaran berhasil divalidasi! Terima kasih ${nama}. Kelas: ${data.nama}. Jumlah: ${jumlah} peserta. Metode pembayaran: ${metode}. Total pembayaran: ${rupiah(total)}. (Simulasi, data belum tersimpan ke server.)`;

    }
);


/* =====================================================
   13. PROGRAM UNGGULAN
   ===================================================== */

/*
   Konten program unggulan saat ini berada di HTML.

   Untuk mengganti judul dan deskripsi,
   edit langsung #featureTitle dan #featureDesc.

   Tombol carousel belum berpindah program karena
   HTML saat ini hanya memiliki satu program unggulan.
*/


/* =====================================================
   14. NAVIGASI MOBILE
   ===================================================== */

const menuToggle = ambilElemen("menuToggle");

const navbar = ambilElemen("nav");

menuToggle.addEventListener("click", () => {

    const terbuka = navbar.classList.toggle("open");

    menuToggle.setAttribute(
        "aria-expanded",
        String(terbuka)
    );

    menuToggle.setAttribute(
        "aria-label",
        terbuka ? "Tutup menu" : "Buka menu"
    );

});


// Menutup menu setelah navigasi diklik

navbar.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", () => {

        navbar.classList.remove("open");

        menuToggle.setAttribute(
            "aria-expanded",
            "false"
        );

        menuToggle.setAttribute(
            "aria-label",
            "Buka menu"
        );

    });

});


/* =====================================================
   15. FAQ
   ===================================================== */

// Hanya satu pertanyaan FAQ terbuka pada satu waktu

document.querySelectorAll(".faq-list details").forEach(item => {

    item.addEventListener("toggle", () => {

        if (!item.open) return;

        document.querySelectorAll(".faq-list details").forEach(other => {

            if (other !== item) {
                other.open = false;
            }

        });

    });

});


/* =====================================================
   16. INISIALISASI WEBSITE
   ===================================================== */

// Memperbarui status kelas

perbaruiStatusKartu();

// Memperbarui tabel jadwal

tampilkanJadwal();

// Mengisi dropdown dari HTML

isiPilihanKelas();

// Menghitung biaya awal

hitungBiaya();

// Mengatur batas kuota formulir

aturJumlahPeserta();

// Mengaktifkan filter kelas

aktifkanFilter();



/* =====================================================
   SELESAI
   DIGIFIVE KELAS DIGITAL
   ===================================================== */