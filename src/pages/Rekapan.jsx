// src/pages/Rekapan.jsx
import React, { useState, useEffect } from "react";
import { fetchRiwayat } from "../utils/api";

export default function Rekapan() {
    const [riwayatRaw, setRiwayatRaw] = useState([]);
    const [riwayatFiltered, setRiwayatFiltered] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("hari"); // Opsi: hari, minggu, bulan, semua
    const [ringkasan, setRingkasan] = useState({ masuk: 0, keluar: 0, laba: 0 });

    // Load data dari API saat halaman pertama kali dibuka
    useEffect(() => {
        loadRiwayat();
    }, []);

    // Jalankan ulang fungsi filter setiap kali data mentah atau tab filter berubah
    useEffect(() => {
        applyFilter();
    }, [riwayatRaw, filter]);

    const loadRiwayat = async () => {
        setLoading(true);
        const data = await fetchRiwayat();
        // Urutkan dari yang terbaru
        const sortedData = data.sort((a, b) => new Date(b.waktu) - new Date(a.waktu));
        setRiwayatRaw(sortedData);
        setLoading(false);
    };

    const applyFilter = () => {
        if (riwayatRaw.length === 0) return;

        const now = new Date();
        const todayStr = now.toISOString().split("T")[0];
        const currentMonthStr = todayStr.substring(0, 7); // Format: YYYY-MM

        // Kalkulasi untuk 7 Hari Terakhir
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(now.getDate() - 7);

        let filtered = [];

        // Logika Filter
        if (filter === "hari") {
            filtered = riwayatRaw.filter(item => String(item.waktu).startsWith(todayStr));
        } else if (filter === "minggu") {
            filtered = riwayatRaw.filter(item => new Date(item.waktu) >= sevenDaysAgo);
        } else if (filter === "bulan") {
            filtered = riwayatRaw.filter(item => String(item.waktu).startsWith(currentMonthStr));
        } else {
            filtered = riwayatRaw;
        }

        setRiwayatFiltered(filtered);

        // Hitung Ringkasan (Masuk, Keluar, Laba)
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

    // Fungsi mempercantik tampilan format tanggal
    const formatWaktu = (isoString) => {
        const date = new Date(isoString);
        return date.toLocaleDateString("id-ID", { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    };

    // Fungsi format Rupiah
    const formatRp = (angka) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(angka);

    return (
        <div className="p-4 mb-20">
            <h1 className="text-2xl font-bold text-gray-800 mb-4">Laporan Keuangan</h1>

            {/* Filter Tabs */}
            <div className="flex space-x-2 bg-gray-100 p-1 rounded-xl mb-6 overflow-x-auto">
                {["hari", "minggu", "bulan", "semua"].map((f) => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`flex-1 py-1.5 px-3 rounded-lg text-sm font-medium capitalize transition-colors whitespace-nowrap ${filter === f ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
                            }`}
                    >
                        {f}
                    </button>
                ))}
            </div>

            {/* Kartu Ringkasan */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-6">
                <div className="mb-4">
                    <p className="text-gray-500 text-xs font-medium">Laba Bersih ({filter})</p>
                    <h2 className={`text-2xl font-bold ${ringkasan.laba >= 0 ? "text-green-600" : "text-red-600"}`}>
                        {formatRp(ringkasan.laba)}
                    </h2>
                </div>
                <div className="grid grid-cols-2 gap-4 border-t border-gray-100 pt-4">
                    <div>
                        <p className="text-gray-500 text-xs font-medium mb-1">Total Pemasukan</p>
                        <p className="text-green-600 font-bold">{formatRp(ringkasan.masuk)}</p>
                    </div>
                    <div>
                        <p className="text-gray-500 text-xs font-medium mb-1">Total Pengeluaran</p>
                        <p className="text-red-600 font-bold">{formatRp(ringkasan.keluar)}</p>
                    </div>
                </div>
            </div>

            {/* List Rincian Transaksi */}
            <h3 className="text-lg font-bold text-gray-800 mb-3">Rincian Transaksi</h3>
            {loading ? (
                <p className="text-center text-gray-500 py-4">Memuat data...</p>
            ) : riwayatFiltered.length === 0 ? (
                <p className="text-center text-gray-500 py-4">Tidak ada data untuk periode ini.</p>
            ) : (
                <div className="space-y-3">
                    {riwayatFiltered.map((item, index) => (
                        <div key={index} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex justify-between items-center">
                            <div>
                                <p className="font-semibold text-gray-800">{item.kategori}</p>
                                <p className="text-xs text-gray-400 mt-0.5">{formatWaktu(item.waktu)} • {item.keterangan}</p>
                            </div>
                            <p className={`font-bold ${item.tipe === "Pemasukan" ? "text-green-600" : "text-red-600"}`}>
                                {item.tipe === "Pemasukan" ? "+" : "-"}{formatRp(item.nominal)}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}