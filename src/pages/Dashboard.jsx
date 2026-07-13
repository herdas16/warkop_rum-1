// src/pages/Dashboard.jsx
import React, { useState, useEffect } from "react";
import { fetchRiwayat, syncOfflineData } from "../utils/api";

export default function Dashboard() {
    const [data, setData] = useState({ pemasukan: 0, pengeluaran: 0, laba: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Jalankan sync offline dulu jika ada internet
        syncOfflineData().then(() => {
            loadData();
        });

        window.addEventListener("online", syncOfflineData);
        return () => window.removeEventListener("online", syncOfflineData);
    }, []);

    const loadData = async () => {
        setLoading(true);
        const riwayat = await fetchRiwayat();

        // Filter data hari ini
        const hariIni = new Date().toISOString().split("T")[0];
        const dataHariIni = riwayat.filter((item) => String(item.waktu).startsWith(hariIni));

        let masuk = 0;
        let keluar = 0;

        dataHariIni.forEach((item) => {
            if (item.tipe === "Pemasukan") masuk += Number(item.nominal);
            if (item.tipe === "Pengeluaran") keluar += Number(item.nominal);
        });

        setData({
            pemasukan: masuk,
            pengeluaran: keluar,
            laba: masuk - keluar,
        });
        setLoading(false);
    };

    const formatRp = (angka) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(angka);

    return (
        <div className="p-4 mb-20">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard Warkop Rum</h1>

            {loading ? (
                <p className="text-center text-gray-500 mt-10">Memuat data hari ini...</p>
            ) : (
                <div className="space-y-4">
                    <div className="bg-blue-600 text-white rounded-2xl p-5 shadow-lg">
                        <p className="text-blue-100 text-sm font-medium">Laba Bersih Hari Ini</p>
                        <h2 className="text-3xl font-bold mt-1">{formatRp(data.laba)}</h2>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
                            <p className="text-gray-500 text-xs font-medium mb-1">Pemasukan</p>
                            <p className="text-green-600 font-bold text-lg">{formatRp(data.pemasukan)}</p>
                        </div>
                        <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
                            <p className="text-gray-500 text-xs font-medium mb-1">Pengeluaran</p>
                            <p className="text-red-600 font-bold text-lg">{formatRp(data.pengeluaran)}</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}