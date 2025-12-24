import React from 'react';
import Navbar from './Navbar';

const Layout = ({ children }) => {
    return (
        <div className="min-h-screen bg-deepPurple text-white font-sans relative overflow-hidden selection:bg-starlight selection:text-deepPurple">
            {/* Background Effects */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-900/40 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-900/40 rounded-full blur-[120px]" />
                <div className="absolute top-[20%] right-[20%] w-[20%] h-[20%] bg-starlight/10 rounded-full blur-[80px]" />

                {/* Stars (Simulated with small dots) */}
                <div className="absolute top-[15%] left-[10%] w-1 h-1 bg-white rounded-full opacity-60 animate-pulse" />
                <div className="absolute top-[45%] right-[15%] w-1.5 h-1.5 bg-starlight rounded-full opacity-40 animate-pulse delay-700" />
                <div className="absolute bottom-[30%] left-[20%] w-1 h-1 bg-white rounded-full opacity-50 animate-pulse delay-300" />
            </div>

            {/* Content Area */}
            <div className="relative z-10 pb-24 px-4 pt-6 max-w-md mx-auto md:max-w-2xl lg:max-w-4xl min-h-screen flex flex-col">
                {children}
            </div>

            {/* Navigation */}
            <Navbar />
        </div>
    );
};

export default Layout;
