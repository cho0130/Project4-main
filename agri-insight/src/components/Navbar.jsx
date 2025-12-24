import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Sprout, TrendingUp, Settings, FileText, Mic } from 'lucide-react';

const Navbar = () => {
    const navItems = [
        { path: '/', icon: Home, label: '主頁' },
        { path: '/assistant', icon: Sprout, label: 'AI 助理' },
        { path: '/records', icon: TrendingUp, label: '產銷' },
        { path: '/reports', icon: FileText, label: '報告' },
        { path: '/smart-records', icon: Mic, label: '智慧紀錄' },
        // { path: '/settings', icon: Settings, label: '設定' },
    ];

    return (
        <div className="fixed bottom-6 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl px-6 py-4 shadow-2xl pointer-events-auto flex items-center gap-8 md:gap-12">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex flex-col items-center gap-1 transition-all duration-300 ${isActive ? 'text-starlight scale-110' : 'text-gray-400 hover:text-white'
                            }`
                        }
                    >
                        {({ isActive }) => (
                            <>
                                <item.icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                                <span className="text-[10px] font-medium">{item.label}</span>
                            </>
                        )}
                    </NavLink>
                ))}
            </div>
        </div>
    );
};

export default Navbar;
