const defaultBanks = [
    { id: 1, nama: "BCA KPR", program: "Fix 3 Tahun", bungaFixed: 4.25, masaFixed: 3, bungaFloating: 11.0 },
    { id: 2, nama: "Bank Mandiri", program: "KPR Milenial / Fix 3Th", bungaFixed: 4.50, masaFixed: 3, bungaFloating: 11.25 },
    { id: 3, nama: "BNI Griya", program: "Fix Berjenjang 3Th", bungaFixed: 4.75, masaFixed: 3, bungaFloating: 11.5 },
    { id: 4, nama: "BRI KPR", program: "Suku Bunga Promo 2Th", bungaFixed: 3.95, masaFixed: 2, bungaFloating: 11.5 },
    { id: 5, nama: "BTN KPR Platinum", program: "Fix 2 Tahun", bungaFixed: 4.99, masaFixed: 2, bungaFloating: 11.75 },
    { id: 6, nama: "CIMB Niaga Xtra", program: "Fix 3 Tahun", bungaFixed: 4.65, masaFixed: 3, bungaFloating: 11.25 }
];

let daftarBank = [...defaultBanks];

function formatRupiah(angka) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0
    }).format(angka);
}

function hitungAnuitas(pokok, bungaTahunan, tenorTahun) {
    if (pokok <= 0) return 0;
    const r = (bungaTahunan / 100) / 12;
    const n = tenorTahun * 12;
    if (r === 0) return pokok / n;
    return (pokok * r) / (1 - Math.pow(1 + r, -n));
}

function getParameter() {
    const harga = parseFloat(document.getElementById('hargaProperti').value) || 0;
    const dpPersen = parseFloat(document.getElementById('dpPersen').value) || 0;
    const tenor = parseInt(document.getElementById('tenorTahun').value) || 15;
    const nominalDp = harga * (dpPersen / 100);
    const pokok = Math.max(0, harga - nominalDp);
    const biayaAwal = pokok * 0.05;
    return { harga, dpPersen, tenor, nominalDp, pokok, biayaAwal };
}

function hitungSimulasi() {
    const { harga, tenor, nominalDp, pokok, biayaAwal } = getParameter();

    document.getElementById('hargaPropertiText').textContent = formatRupiah(harga);
    document.getElementById('dpNominalText').textContent = `Nominal DP: ${formatRupiah(nominalDp)}`;
    document.getElementById('tenorBulanText').textContent = `Total ${tenor * 12} kali angsuran`;
    document.getElementById('pokokPinjaman').textContent = formatRupiah(pokok);
    document.getElementById('estimasiBiayaAwal').textContent = formatRupiah(biayaAwal);
    document.getElementById('totalDanaSiap').textContent = formatRupiah(nominalDp + biayaAwal);

    const tbody = document.getElementById('tabelBank');
    tbody.innerHTML = '';

    const sortedBank = [...daftarBank].sort((a, b) => a.bungaFixed - b.bungaFixed);

    sortedBank.forEach((bank, idx) => {
        const cicilanFixed = hitungAnuitas(pokok, bank.bungaFixed, tenor);
        const cicilanFloating = hitungAnuitas(pokok, bank.bungaFloating, tenor);
        const minGaji = cicilanFixed / 0.30;

        const badge = idx === 0
            ? `<span class="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-100 text-emerald-800">Terendah</span>`
            : '';

        const row = `
            <tr class="hover:bg-slate-50 transition">
                <td class="py-4 px-6">
                    <div class="font-semibold text-slate-900 flex items-center">${bank.nama} ${badge}</div>
                    <div class="text-xs text-slate-500">${bank.program}</div>
                </td>
                <td class="py-4 px-4 font-semibold text-blue-700">${bank.bungaFixed.toFixed(2)}%</td>
                <td class="py-4 px-4 text-slate-600">${bank.masaFixed} Tahun</td>
                <td class="py-4 px-4 font-bold text-slate-900">${formatRupiah(cicilanFixed)}</td>
                <td class="py-4 px-4 text-slate-500 text-xs">
                    <div class="font-medium text-slate-700">${formatRupiah(cicilanFloating)}</div>
                    <div>(bunga ${bank.bungaFloating}%)</div>
                </td>
                <td class="py-4 px-4 text-slate-700 font-medium">${formatRupiah(minGaji)}</td>
                <td class="py-4 px-6 text-right space-x-2">
                    <button onclick="lihatAmortisasi(${bank.id})"
                        class="text-xs font-medium text-blue-700 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition cursor-pointer">
                        Jadwal Angsuran
                    </button>
                </td>
            </tr>
        `;
        tbody.insertAdjacentHTML('beforeend', row);
    });
}

function lihatAmortisasi(bankId) {
    const bank = daftarBank.find(b => b.id === bankId);
    if (!bank) return;

    const { tenor, pokok } = getParameter();
    const totalBulan = tenor * 12;
    const bulanFixed = bank.masaFixed * 12;

    document.getElementById('modalTitle').textContent = `Jadwal Angsuran — ${bank.nama}`;
    document.getElementById('modalSubtitle').textContent =
        `Plafon ${formatRupiah(pokok)} | Tenor ${tenor} Tahun | Fixed ${bank.bungaFixed}% (${bank.masaFixed} Th) -> Floating ${bank.bungaFloating}%`;

    const tbody = document.getElementById('tabelAmortisasi');
    tbody.innerHTML = '';

    let sisaPinjaman = pokok;

    for (let bulan = 1; bulan <= totalBulan; bulan++) {
        const isFixed = bulan <= bulanFixed;
        const rateTahunan = isFixed ? bank.bungaFixed : bank.bungaFloating;
        const rateBulanan = (rateTahunan / 100) / 12;
        const sisaBulan = totalBulan - bulan + 1;

        const angsuran = (sisaPinjaman * rateBulanan) / (1 - Math.pow(1 + rateBulanan, -sisaBulan));
        const bungaBulanIni = sisaPinjaman * rateBulanan;
        const pokokBulanIni = angsuran - bungaBulanIni;
        sisaPinjaman = Math.max(0, sisaPinjaman - pokokBulanIni);

        const periodeBadge = isFixed
            ? `<span class="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-xs font-medium">Fixed (${rateTahunan}%)</span>`
            : `<span class="px-2 py-0.5 rounded bg-amber-50 text-amber-700 text-xs font-medium">Floating (${rateTahunan}%)</span>`;

        const tr = `
            <tr class="hover:bg-slate-50">
                <td class="py-2 px-4 font-medium text-slate-700">${bulan}</td>
                <td class="py-2 px-4">${periodeBadge}</td>
                <td class="py-2 px-4 font-semibold text-slate-900">${formatRupiah(angsuran)}</td>
                <td class="py-2 px-4 text-slate-600">${formatRupiah(pokokBulanIni)}</td>
                <td class="py-2 px-4 text-slate-500">${formatRupiah(bungaBulanIni)}</td>
                <td class="py-2 px-4 font-medium text-slate-800">${formatRupiah(sisaPinjaman)}</td>
            </tr>
        `;
        tbody.insertAdjacentHTML('beforeend', tr);
    }

    const modal = document.getElementById('modalAmortisasi');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function tutupModal() {
    const modal = document.getElementById('modalAmortisasi');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

function tambahBank() {
    const nama = document.getElementById('customBankName').value.trim();
    const rate = parseFloat(document.getElementById('customFixedRate').value);
    const year = parseInt(document.getElementById('customFixedYear').value);
    const floating = parseFloat(document.getElementById('customFloatingRate').value) || 11.5;

    if (!nama || isNaN(rate) || isNaN(year)) {
        alert('Mohon lengkapi nama bank, bunga fixed (%), dan masa fixed (tahun).');
        return;
    }

    daftarBank.push({
        id: Date.now(),
        nama: nama,
        program: `Custom Fix ${year}Th`,
        bungaFixed: rate,
        masaFixed: year,
        bungaFloating: floating
    });

    document.getElementById('customBankName').value = '';
    document.getElementById('customFixedRate').value = '';
    document.getElementById('customFixedYear').value = '';
    document.getElementById('customFloatingRate').value = '';
    hitungSimulasi();
}

function resetDefault() {
    document.getElementById('hargaProperti').value = 500000000;
    document.getElementById('dpPersen').value = 20;
    document.getElementById('tenorTahun').value = 15;
    daftarBank = [...defaultBanks];
    hitungSimulasi();
}

function exportCSV() {
    const { tenor, pokok } = getParameter();
    const sortedBank = [...daftarBank].sort((a, b) => a.bungaFixed - b.bungaFixed);

    let csv = "Nama Bank,Program,Bunga Fixed (%),Masa Fixed (Tahun),Cicilan Fixed,Est Floating (%),Cicilan Floating,Min Gaji
";
    sortedBank.forEach(b => {
        const cFixed = Math.round(hitungAnuitas(pokok, b.bungaFixed, tenor));
        const cFloat = Math.round(hitungAnuitas(pokok, b.bungaFloating, tenor));
        const minGaji = Math.round(cFixed / 0.30);
        csv += `"${b.nama}","${b.program}",${b.bungaFixed},${b.masaFixed},${cFixed},${b.bungaFloating},${cFloat},${minGaji}
`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Simulasi_KPR_Multibank_${tenor}Th.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

['hargaProperti', 'dpPersen', 'tenorTahun'].forEach(id => {
    document.getElementById(id).addEventListener('input', hitungSimulasi);
});

hitungSimulasi();
