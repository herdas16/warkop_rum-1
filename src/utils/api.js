// src/utils/api.js
const API_URL = "https://script.google.com/macros/s/AKfycbwovTEElS9V3FoPF3-rt4N4O_8H8_Bc3n9EzrpdiHgorS9TzNk3IKNg-pbmUNE3l3iElw/exec";

export const fetchRiwayat = async () => {
    try {
        const response = await fetch(API_URL);
        const result = await response.json();
        return result.data || [];
    } catch (error) {
        console.error("Gagal mengambil data:", error);
        return [];
    }
};

export const simpanTransaksi = async (data) => {
    if (!navigator.onLine) {
        // Mode Offline: Simpan ke antrian localStorage
        const queue = JSON.parse(localStorage.getItem("offlineQueue") || "[]");
        queue.push(data);
        localStorage.setItem("offlineQueue", JSON.stringify(queue));
        return { status: "offline", pesan: "Tersimpan offline. Akan disinkronkan saat koneksi pulih." };
    }

    // Mode Online: Kirim langsung
    try {
        const response = await fetch(API_URL, {
            method: "POST",
            body: JSON.stringify(data),
        });
        return await response.json();
    } catch (error) {
        console.error("Gagal menyimpan data:", error);
        throw error;
    }
};

export const syncOfflineData = async () => {
    if (!navigator.onLine) return;

    const queue = JSON.parse(localStorage.getItem("offlineQueue") || "[]");
    if (queue.length === 0) return;

    console.log(`Menyinkronkan ${queue.length} data tertunda...`);

    for (let i = 0; i < queue.length; i++) {
        try {
            await fetch(API_URL, {
                method: "POST",
                body: JSON.stringify(queue[i]),
            });
        } catch (error) {
            console.error("Gagal sync data ke-" + i, error);
            return; // Berhenti jika gagal di tengah jalan
        }
    }

    // Bersihkan antrian jika semua berhasil
    localStorage.removeItem("offlineQueue");
    console.log("Sinkronisasi offline selesai!");
};