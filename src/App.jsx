// src/App.jsx
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import BottomNav from "./components/BottomNav";
import Dashboard from "./pages/Dashboard";
import Pencatatan from "./pages/Pencatatan";
import Rekapan from "./pages/Rekapan";

function App() {
    return (
        <BrowserRouter>
            {/* Container utama untuk membatasi lebar di layar besar (opsional) */}
            <div className="min-h-screen bg-gray-50 max-w-md mx-auto relative shadow-xl overflow-hidden">

                {/* Area Halaman */}
                <div className="h-screen overflow-y-auto pb-24">
                    <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/catat" element={<Pencatatan />} />
                        <Route path="/rekapan" element={<Rekapan />} />
                    </Routes>
                </div>

                {/* Navigasi Bawah */}
                <BottomNav />
            </div>
        </BrowserRouter>
    );
}

export default App;