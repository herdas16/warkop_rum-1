// src/pages/Pencatatan.jsx
import React, { useState } from "react";
import { simpanTransaksi } from "../utils/api";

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
        setKategori(opsiKategori[newTipe][0]); // Reset kategori sesuai tipe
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

            // Hilangkan pesan sukses setelah 3 detik
            setTimeout(() => setStatus({ loading: false, msg: "", isError: false }), 3000);
        } catch (error) {
            setStatus({ loading: false, msg: "Gagal menyimpan. Coba lagi.", isError: true });
        }
    };

    return (
        <div className="p-4 mb-20 max-w-md mx-auto">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Catat Transaksi</h1>

            <div className="flex bg-gray-100 p-1 rounded-xl mb-6">
                <button
                    className={`flex-1 py-2 rounded-lg font-medium transition-colors ${tipe === "Pemasukan" ? "bg-green-500 text-white shadow" : "text-gray-500"}`}
                    onClick={() => handleTipeChange("Pemasukan")}
                >
                    Pemasukan
                </button>
                <button
                    className={`flex-1 py-2 rounded-lg font-medium transition-colors ${tipe === "Pengeluaran" ? "bg-red-500 text-white shadow" : "text-gray-500"}`}
                    onClick={() => handleTipeChange("Pengeluaran")}
                >
                    Pengeluaran
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm text-gray-600 mb-1">Nominal (Rp)</label>
                    <input
                        type="number"
                        value={nominal}
                        onChange={(e) => setNominal(e.target.value)}
                        className="w-full text-2xl p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                        placeholder="0"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm text-gray-600 mb-1">Kategori</label>
                    <select
                        value={kategori}
                        onChange={(e) => setKategori(e.target.value)}
                        className="w-full p-3 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                        {opsiKategori[tipe].map((kat) => (
                            <option key={kat} value={kat}>{kat}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-sm text-gray-600 mb-1">Keterangan (Opsional)</label>
                    <textarea
                        value={keterangan}
                        onChange={(e) => setKeterangan(e.target.value)}
                        className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                        placeholder="Contoh: Meja 3 - Indomie Telur"
                        rows="2"
                    ></textarea>
                </div>

                {status.msg && (
                    <div className={`p-3 text-sm rounded-lg ${status.isError ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"}`}>
                        {status.msg}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={status.loading}
                    className={`w-full py-4 text-white font-bold rounded-xl mt-4 transition-opacity ${status.loading ? "opacity-70 bg-gray-400" : tipe === "Pemasukan" ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"
                        }`}
                >
                    {status.loading ? "Menyimpan..." : "Simpan Transaksi"}
                </button>
            </form>
        </div>
    );
}