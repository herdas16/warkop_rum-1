import React, { useState, useEffect } from "react";
import { fetchRiwayat, syncOfflineData } from "../utils/api";
import { useNavigate } from "react-router-dom";
import { Wallet, TrendingUp, TrendingDown, PlusCircle } from "lucide-react";

export default function Dashboard() {
    const [data, setData] = useState({ pemasukan: 0, pengeluaran: 0, laba: 0 });
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        syncOfflineData().then(() => {
            loadData();
        });

        window.addEventListener("online", syncOfflineData);
        return () => window.removeEventListener("online", syncOfflineData);
    }, []);

    const loadData = async () => {
        setLoading(true);
        const riwayat = await fetchRiwayat();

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
        <div className="p-5 mb-24 max-w-md mx-auto">
            {/* Header Baru yang Lebih Bold & Keren */}
            <div className="mb-8 mt-4 text-center">
                <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-indigo-600 tracking-tighter drop-shadow-sm">
                    Warkop Rum
                </h1>
                <div className="inline-block mt-3 px-4 py-1.5 bg-blue-50 rounded-full border border-blue-100">
                    <p className="text-blue-800 text-sm font-bold tracking-wide uppercase">
                        Ringkasan Hari Ini
                    </p>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center items-center h-40">
                    <p className="text-gray-500 animate-pulse font-medium">Memuat data hari ini...</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {/* Kartu Utama: Laba Bersih */}
                    <div className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-3xl p-7 shadow-xl relative overflow-hidden transform transition-all hover:scale-[1.02]">
                        {/* Dekorasi Ikon Transparan */}
                        <div className="absolute -right-4 -bottom-4 opacity-10 transform -rotate-12">
                            <Wallet size={140} />
                        </div>

                        <div className="relative z-10 text-center">
                            <p className="text-blue-100 text-sm font-semibold mb-2 uppercase tracking-widest">Laba Bersih</p>
                            <h2 className="text-5xl font-black tracking-tight">{formatRp(data.laba)}</h2>
                        </div>
                    </div>

                    {/* Kartu Grid: Pemasukan & Pengeluaran */}
                    <div className="grid grid-cols-2 gap-4">
                        {/* Pemasukan */}
                        <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-md flex flex-col justify-center items-center text-center">
                            <div className="bg-green-100 p-3 rounded-2xl mb-3">
                                <TrendingUp size={24} className="text-green-600" />
                            </div>
                            <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-1">Pemasukan</p>
                            <p className="text-green-600 font-black text-2xl">{formatRp(data.pemasukan)}</p>
                        </div>

                        {/* Pengeluaran */}
                        <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-md flex flex-col justify-center items-center text-center">
                            <div className="bg-red-100 p-3 rounded-2xl mb-3">
                                <TrendingDown size={24} className="text-red-600" />
                            </div>
                            <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-1">Pengeluaran</p>
                            <p className="text-red-600 font-black text-2xl">{formatRp(data.pengeluaran)}</p>
                        </div>
                    </div>

                    {/* Garis Pembatas Halus */}
                    <div className="py-2">
                        <div className="w-full h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>
                    </div>

                    {/* Tombol Raksasa untuk Orang Tua */}
                    <button
                        onClick={() => navigate('/catat')}
                        className="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white rounded-[2rem] p-6 shadow-xl flex items-center justify-center gap-5 transform transition-all active:scale-95"
                    >
                        <div className="bg-white/20 p-2 rounded-full">
                            <PlusCircle size={40} className="text-white" />
                        </div>
                        <div className="text-left">
                            <span className="block text-3xl font-black tracking-tight">CATAT!</span>
                            <span className="block text-green-100 text-sm font-medium mt-1">Tambah pemasukan baru</span>
                        </div>
                    </button>

                </div>
            )}
        </div>
    );
}