import React, { useState, useEffect } from "react";
import { fetchRiwayat } from "../utils/api";
import { Wallet, TrendingUp, TrendingDown, CalendarDays } from "lucide-react";

export default function Rekapan() {
    const [riwayatRaw, setRiwayatRaw] = useState([]);
    const [riwayatFiltered, setRiwayatFiltered] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("hari"); // Opsi: hari, minggu, bulan, semua
    const [ringkasan, setRingkasan] = useState({ masuk: 0, keluar: 0, laba: 0 });

    // State untuk filter Bulan & Tahun
    const dateNow = new Date();
    const [selectedMonth, setSelectedMonth] = useState(String(dateNow.getMonth() + 1).padStart(2, '0'));
    const [selectedYear, setSelectedYear] = useState(String(dateNow.getFullYear()));

    useEffect(() => {
        loadRiwayat();
    }, []);

    // Filter otomatis berjalan ulang jika data, tab filter, bulan, atau tahun berubah
    useEffect(() => {
        applyFilter();
    }, [riwayatRaw, filter, selectedMonth, selectedYear]);

    const loadRiwayat = async () => {
        setLoading(true);
        const data = await fetchRiwayat();
        const sortedData = data.sort((a, b) => new Date(b.waktu) - new Date(a.waktu));
        setRiwayatRaw(sortedData);
        setLoading(false);
    };

    const applyFilter = () => {
        if (riwayatRaw.length === 0) return;

        const now = new Date();
        const todayStr = now.toISOString().split("T")[0]; // YYYY-MM-DD

        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(now.getDate() - 7);

        let filtered = [];

        if (filter === "hari") {
            filtered = riwayatRaw.filter(item => String(item.waktu).startsWith(todayStr));
        } else if (filter === "minggu") {
            filtered = riwayatRaw.filter(item => new Date(item.waktu) >= sevenDaysAgo);
        } else if (filter === "bulan") {
            // Filter berdasarkan kombinasi Tahun-Bulan yang dipilih user
            const filterBulanStr = `${selectedYear}-${selectedMonth}`;
            filtered = riwayatRaw.filter(item => String(item.waktu).startsWith(filterBulanStr));
        } else {
            filtered = riwayatRaw;
        }

        setRiwayatFiltered(filtered);

        let totalMasuk = 0;
        let totalKeluar = 0;
        filtered.forEach(item => {
            if (item.tipe === "Pemasukan") totalMasuk += Number(item.nominal);
            if (item.tipe === "Pengeluaran") totalKeluar += Number(item.nominal);
        });

        setRingkasan({
            masuk: totalMasuk,
            keluar: totalKeluar,
            laba: totalMasuk - totalKeluar
        });
    };

    const formatWaktu = (isoString) => {
        const date = new Date(isoString);
        return date.toLocaleDateString("id-ID", { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    };

    const formatRp = (angka) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(angka);

    // Daftar nama bulan untuk dropdown
    const namaBulan = [
        { value: "01", label: "Januari" }, { value: "02", label: "Februari" },
        { value: "03", label: "Maret" }, { value: "04", label: "April" },
        { value: "05", label: "Mei" }, { value: "06", label: "Juni" },
        { value: "07", label: "Juli" }, { value: "08", label: "Agustus" },
        { value: "09", label: "September" }, { value: "10", label: "Oktober" },
        { value: "11", label: "November" }, { value: "12", label: "Desember" }
    ];

    // Bikin list tahun dari 2026 sampai tahun saat ini + 1
    const listTahun = Array.from(new Array(5), (val, index) => String(2026 + index));

    return (
        <div className="p-5 mb-24 max-w-md mx-auto">
            {/* Header */}
            <div className="mb-6 mt-2">
                <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">Laporan Keuangan</h1>
            </div>

            {/* Filter Tabs */}
            <div className="flex space-x-2 bg-gray-100 p-1.5 rounded-2xl mb-5 overflow-x-auto shadow-inner">
                {["hari", "minggu", "bulan", "semua"].map((f) => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`flex-1 py-2 px-3 rounded-xl text-sm font-bold capitalize transition-all whitespace-nowrap ${filter === f ? "bg-white text-blue-600 shadow-sm transform scale-100" : "text-gray-500 hover:text-gray-700"
                            }`}
                    >
                        {f}
                    </button>
                ))}
            </div>

            {/* Dropdown Bulan & Tahun (Hanya muncul jika tab "bulan" aktif) */}
            {filter === "bulan" && (
                <div className="flex gap-3 mb-5 animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className="flex-1 relative">
                        <select
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(e.target.value)}
                            className="w-full p-3.5 pl-4 pr-10 appearance-none border border-gray-200 rounded-2xl bg-white focus:ring-2 focus:ring-blue-500 outline-none font-bold text-gray-700 shadow-sm"
                        >
                            {namaBulan.map(b => (
                                <option key={b.value} value={b.value}>{b.label}</option>
                            ))}
                        </select>
                        <CalendarDays className="absolute right-4 top-3.5 text-gray-400 pointer-events-none" size={20} />
                    </div>

                    <div className="w-1/3 relative">
                        <select
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(e.target.value)}
                            className="w-full p-3.5 px-4 appearance-none border border-gray-200 rounded-2xl bg-white focus:ring-2 focus:ring-blue-500 outline-none font-bold text-gray-700 shadow-sm"
                        >
                            {listTahun.map(t => (
                                <option key={t} value={t}>{t}</option>
                            ))}
                        </select>
                    </div>
                </div>
            )}

            {/* Kartu Ringkasan (Sync dengan Dashboard) */}
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden mb-8">
                <div className="absolute -right-4 -top-4 opacity-10">
                    <Wallet size={120} />
                </div>

                <div className="relative z-10 mb-4">
                    <p className="text-blue-100 text-sm font-semibold mb-1 uppercase tracking-wider">Laba Bersih ({filter})</p>
                    <h2 className={`text-4xl font-black tracking-tight ${ringkasan.laba < 0 ? "text-red-300" : "text-white"}`}>
                        {formatRp(ringkasan.laba)}
                    </h2>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-blue-500/30 pt-4">
                    <div>
                        <p className="text-blue-200 text-xs font-medium mb-1 uppercase tracking-wider">Pemasukan</p>
                        <p className="text-green-300 font-bold text-lg">{formatRp(ringkasan.masuk)}</p>
                    </div>
                    <div>
                        <p className="text-blue-200 text-xs font-medium mb-1 uppercase tracking-wider">Pengeluaran</p>
                        <p className="text-red-300 font-bold text-lg">{formatRp(ringkasan.keluar)}</p>
                    </div>
                </div>
            </div>

            {/* List Rincian Transaksi */}
            <h3 className="text-xl font-bold text-gray-800 mb-4">Rincian Transaksi</h3>
            {loading ? (
                <p className="text-center text-gray-500 py-4 font-medium animate-pulse">Memuat data...</p>
            ) : riwayatFiltered.length === 0 ? (
                <div className="bg-gray-50 border border-dashed border-gray-300 rounded-3xl p-8 text-center">
                    <p className="text-gray-500 font-medium">Belum ada transaksi di periode ini.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {riwayatFiltered.map((item, index) => (
                        <div key={index} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center transition-all hover:shadow-md">
                            <div className="flex items-center gap-3">
                                {/* Ikon kecil untuk setiap item */}
                                <div className={`p-2 rounded-xl ${item.tipe === "Pemasukan" ? "bg-green-50" : "bg-red-50"}`}>
                                    {item.tipe === "Pemasukan" ? <TrendingUp size={20} className="text-green-500" /> : <TrendingDown size={20} className="text-red-500" />}
                                </div>
                                <div>
                                    <p className="font-extrabold text-gray-800">{item.kategori}</p>
                                    <p className="text-xs font-medium text-gray-400 mt-0.5">{formatWaktu(item.waktu)} • {item.keterangan}</p>
                                </div>
                            </div>
                            <p className={`font-black text-lg ${item.tipe === "Pemasukan" ? "text-green-600" : "text-red-600"}`}>
                                {item.tipe === "Pemasukan" ? "+" : "-"}{formatRp(item.nominal)}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}