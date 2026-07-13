import React, { useState } from "react";
import { simpanTransaksi } from "../utils/api";
import { Save, CheckCircle } from "lucide-react";

export default function Pencatatan() {
    const [tipe, setTipe] = useState("Pemasukan");
    const [kategori, setKategori] = useState("Orderan");
    const [nominal, setNominal] = useState("");
    const [keterangan, setKeterangan] = useState("");
    const [status, setStatus] = useState({ loading: false, msg: "", isError: false });

    const opsiKategori = {
        Pemasukan: ["Orderan", "Lain-lain"],
        Pengeluaran: ["Belanja", "Operasional", "Sosial"],
    };

    const handleTipeChange = (newTipe) => {
        setTipe(newTipe);
        setKategori(opsiKategori[newTipe][0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!nominal) return;

        setStatus({ loading: true, msg: "", isError: false });

        const payload = {
            id: `TRX-${Date.now()}`,
            waktu: new Date().toISOString(),
            tipe,
            kategori,
            nominal: Number(nominal),
            keterangan: keterangan || "-",
        };

        try {
            const res = await simpanTransaksi(payload);
            setStatus({ loading: false, msg: res.pesan, isError: false });
            setNominal("");
            setKeterangan("");

            setTimeout(() => setStatus({ loading: false, msg: "", isError: false }), 3000);
        } catch (error) {
            setStatus({ loading: false, msg: "Gagal menyimpan. Coba lagi.", isError: true });
        }
    };

    return (
        <div className="p-5 mb-24 max-w-md mx-auto">
            {/* Header Centered & Bold */}
            <div className="mb-8 mt-4 text-center">
                <h1 className="text-4xl font-black text-gray-800 tracking-tight drop-shadow-sm">
                    Catat Transaksi
                </h1>
            </div>

            {/* Toggle Pemasukan / Pengeluaran bergaya Pill Premium */}
            <div className="flex bg-gray-100 p-2 rounded-3xl mb-8 shadow-inner">
                <button
                    className={`flex-1 py-3.5 rounded-2xl font-black text-lg transition-all ${tipe === "Pemasukan"
                            ? "bg-gradient-to-r from-emerald-400 to-green-500 text-white shadow-md transform scale-100"
                            : "text-gray-500 hover:text-gray-700"
                        }`}
                    onClick={() => handleTipeChange("Pemasukan")}
                >
                    Pemasukan
                </button>
                <button
                    className={`flex-1 py-3.5 rounded-2xl font-black text-lg transition-all ${tipe === "Pengeluaran"
                            ? "bg-gradient-to-r from-rose-400 to-red-500 text-white shadow-md transform scale-100"
                            : "text-gray-500 hover:text-gray-700"
                        }`}
                    onClick={() => handleTipeChange("Pengeluaran")}
                >
                    Pengeluaran
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

                {/* Input Nominal (Besar & Jelas) */}
                <div>
                    <label className="block text-gray-500 text-xs font-bold uppercase tracking-widest mb-2 ml-2">
                        Nominal (Rp)
                    </label>
                    <div className="relative">
                        <span className="absolute left-5 top-5 text-xl font-black text-gray-400">Rp</span>
                        <input
                            type="number"
                            value={nominal}
                            onChange={(e) => setNominal(e.target.value)}
                            className="w-full text-4xl font-black p-4 pl-14 bg-white border border-gray-200 rounded-3xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all shadow-sm"
                            placeholder="0"
                            required
                        />
                    </div>
                </div>

                {/* Input Kategori */}
                <div>
                    <label className="block text-gray-500 text-xs font-bold uppercase tracking-widest mb-2 ml-2">
                        Kategori
                    </label>
                    <select
                        value={kategori}
                        onChange={(e) => setKategori(e.target.value)}
                        className="w-full p-4 text-xl font-bold text-gray-700 bg-white border border-gray-200 rounded-3xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all shadow-sm appearance-none"
                    >
                        {opsiKategori[tipe].map((kat) => (
                            <option key={kat} value={kat}>{kat}</option>
                        ))}
                    </select>
                </div>

                {/* Input Keterangan */}
                <div>
                    <label className="block text-gray-500 text-xs font-bold uppercase tracking-widest mb-2 ml-2">
                        Keterangan (Opsional)
                    </label>
                    <textarea
                        value={keterangan}
                        onChange={(e) => setKeterangan(e.target.value)}
                        className="w-full p-4 text-lg font-medium text-gray-700 bg-white border border-gray-200 rounded-3xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all shadow-sm"
                        placeholder="Contoh: Meja 3 - Es Kopi"
                        rows="2"
                    ></textarea>
                </div>

                {/* Alert Sukses/Gagal */}
                {status.msg && (
                    <div className={`p-4 text-sm font-bold rounded-2xl flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 ${status.isError ? "bg-red-50 text-red-600 border border-red-100" : "bg-green-50 text-green-600 border border-green-100"
                        }`}>
                        <CheckCircle size={20} />
                        {status.msg}
                    </div>
                )}

                {/* Tombol Simpan Raksasa */}
                <button
                    type="submit"
                    disabled={status.loading}
                    className={`w-full mt-4 rounded-[2rem] p-6 shadow-xl flex items-center justify-center gap-4 transform transition-all active:scale-95 ${status.loading
                            ? "opacity-70 bg-gray-400 text-white"
                            : tipe === "Pemasukan"
                                ? "bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white"
                                : "bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white"
                        }`}
                >
                    <Save size={32} />
                    <span className="text-2xl font-black tracking-tight">
                        {status.loading ? "Menyimpan..." : "Simpan Transaksi"}
                    </span>
                </button>
            </form>
        </div>
    );
}