'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, Folder, LogOut, Menu, X, ChevronDown, ChevronRight, File } from 'lucide-react';
import { signOut, useSession } from "next-auth/react";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const { data: session, status } = useSession();
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [isHovered, setIsHovered] = useState(false);

    if (status === 'loading') return null;
    if (status === 'unauthenticated') {
        router.push('/');
        return null;
    }

    const user = session?.user?.name || session?.user?.email || 'User';
    const isExpanded = sidebarOpen || isHovered;

    return (
        <div className="h-screen bg-gray-50 flex font-sans overflow-hidden">
            {/* Sidebar Container - Placeholder for Layout */}
            <div
                className={`transition-all duration-300 ease-in-out flex-shrink-0 relative
                    ${sidebarOpen ? 'w-64' : 'w-20'}
                    hidden md:block
                `}
            />

            {/* Actual Sidebar - Fixed/Absolute for Hover Effect */}
            <aside
                onMouseEnter={() => !sidebarOpen && setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className={`bg-gray-900 text-white transition-all duration-300 ease-in-out flex flex-col
                    ${isExpanded ? 'w-64' : 'w-20'}
                    fixed h-full z-50 left-0 top-0 shadow-xl
                `}
            >
                {/* Header */}
                <div className="h-16 flex items-center justify-between px-4 border-b border-gray-800 flex-shrink-0">
                    {isExpanded ? (
                        <span className="text-xl font-bold tracking-wider animate-fadeIn">VAULT<span className="text-blue-500">UI</span></span>
                    ) : (
                        <span className="text-xl font-bold tracking-wider text-center w-full">V<span className="text-blue-500">UI</span></span>
                    )}

                    {isExpanded && (
                        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 hover:bg-gray-800 rounded text-gray-400">
                            {sidebarOpen ? <X size={20} /> : <div className="text-xs border px-1 rounded">PIN</div>}
                        </button>
                    )}
                </div>

                {/* Navigation */}
                <nav className="flex-1 py-6 space-y-2 px-2 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700">
                    <NavItem icon={<LayoutDashboard size={20} />} label="Overview" href="/dashboard" isOpen={isExpanded} />

                    <div className={`pt-4 pb-2 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider transition-opacity duration-200 ${!isExpanded && 'opacity-0 hidden'}`}>
                        File Explorer
                    </div>

                    {/* Only show FileTree when expanded to avoid glitching */}
                    <div className={`transition-opacity duration-300 ${isExpanded ? 'opacity-100' : 'opacity-0 hidden'}`}>
                        <FileTree isOpen={isExpanded} />
                    </div>

                    {!isExpanded && (
                        <div className="flex justify-center py-4 text-gray-500">
                            <Folder size={20} />
                        </div>
                    )}
                </nav>

                {/* Footer */}
                <div className="p-4 border-t border-gray-800 flex-shrink-0">
                    <div className={`flex items-center ${isExpanded ? 'gap-3' : 'justify-center'}`}>
                        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold flex-shrink-0">
                            {user.charAt(0).toUpperCase()}
                        </div>
                        {isExpanded && (
                            <div className="flex-1 overflow-hidden animate-fadeIn">
                                <p className="text-sm font-medium truncate">{user}</p>
                                <button onClick={() => signOut()} className="text-xs text-gray-400 hover:text-white flex items-center gap-1 mt-1">
                                    <LogOut size={12} /> Logout
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
                {children}
            </main>
        </div>
    );
}

function NavItem({ icon, label, href, isOpen }: { icon: React.ReactNode, label: string, href: string, isOpen: boolean }) {
    const pathname = usePathname();
    const isActive = pathname === href;

    return (
        <Link
            href={href}
            className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors 
            ${isActive ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}
            ${!isOpen && 'justify-center'}
          `}
            title={!isOpen ? label : ''}
        >
            <div className="flex-shrink-0">{icon}</div>
            {isOpen && <span className="text-sm font-medium whitespace-nowrap overflow-hidden animate-fadeIn">{label}</span>}
        </Link>
    );
}

function FileTree({ isOpen }: { isOpen: boolean }) {
    if (!isOpen) return null;
    return (
        <div className="pl-2 space-y-1">
            <RecursiveTree path="pipelines" />
        </div>
    );
}

function RecursiveTree({ path, level = 0 }: { path: string, level?: number }) {
    const [items, setItems] = useState<{ name: string, isDirectory: boolean, path: string }[]>([]);
    const [expanded, setExpanded] = useState(false);
    const [loaded, setLoaded] = useState(false);

    // Auto-expand 'pipelines' initially or load on click
    useEffect(() => {
        if (path === 'pipelines' && !loaded) {
            loadItems();
            setExpanded(true);
        }
    }, []);

    const loadItems = async () => {
        try {
            const res = await fetch(`/api/files?path=${encodeURIComponent(path)}`);
            if (res.ok) {
                const data = await res.json();
                setItems(data);
                setLoaded(true);
            }
        } catch (e) { console.error(e); }
    };

    const toggle = () => {
        if (!expanded && !loaded) {
            loadItems();
        }
        setExpanded(!expanded);
    }

    const name = path.split('/').pop() || path;

    return (
        <div>
            <div
                className={`flex items-center gap-2 p-2 hover:bg-gray-800 rounded cursor-pointer text-gray-300 select-none
                    ${level > 0 ? 'ml-4' : ''}
                `}
                onClick={toggle}
            >
                {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                <Folder size={16} className="text-yellow-500" />
                <span className="truncate">{name}</span>
            </div>

            {expanded && (
                <div className="ml-2 border-l border-gray-700">
                    {items.map(item => (
                        item.isDirectory ? (
                            <RecursiveTree key={item.path} path={item.path} level={level + 1} />
                        ) : (
                            <Link
                                key={item.path}
                                href={`/dashboard/editor?path=${item.path}`}
                                className={`flex items-center gap-2 p-2 hover:bg-gray-800 rounded cursor-pointer text-gray-300 hover:text-white ml-6`}
                            >
                                <File size={14} className="text-blue-400 min-w-[14px]" />
                                <span className="truncate text-sm">{item.name}</span>
                            </Link>
                        )
                    ))}
                </div>
            )}
        </div>
    )
}
