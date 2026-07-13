// src/components/BottomNav.jsx
import React from "react";
import { NavLink } from "react-router-dom";
import { LayoutDashboard, PlusCircle, ReceiptText } from "lucide-react";

export default function BottomNav() {
    const navItems = [
        { to: "/", icon: <LayoutDashboard size={24} />, label: "Dashboard" },
        { to: "/catat", icon: <PlusCircle size={24} />, label: "Catat" },
        { to: "/rekapan", icon: <ReceiptText size={24} />, label: "Rekapan" },
    ];

    return (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around p-3 pb-safe z-50">
            {navItems.map((item) => (
                <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                        `flex flex-col items-center p-2 rounded-xl transition-colors ${isActive ? "text-blue-600 bg-blue-50" : "text-gray-500 hover:bg-gray-50"
                        }`
                    }
                >
                    {item.icon}
                    <span className="text-[11px] font-medium mt-1">{item.label}</span>
                </NavLink>
            ))}
        </div>
    );
}