'use client';

import Link from 'next/link';

export default function DashboardPage() {
    return (
        <div className="flex-1 p-8 flex flex-col items-center justify-center text-center">
            <div className="bg-white p-12 rounded-2xl shadow-sm border border-gray-100 max-w-2xl">
                <img src="https://img.freepik.com/free-vector/data-network-illustration_24908-57774.jpg?w=826&t=st=1708700000~exp=1708700600~hmac=..." alt="Dashboard" className="w-64 h-auto mx-auto mb-8 opacity-80 rounded-lg" />
                {/* Using placeholder or generic illustration logic if real image not available, but user asked for "good looking". I'll use standard Tailwind styling to look good without external deps. */}

                <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <span className="text-4xl">👋</span>
                </div>

                <h2 className="text-3xl font-bold text-gray-900 mb-4">Welcome to Vault Config Manager</h2>
                <p className="text-gray-500 mb-8 max-w-md mx-auto">
                    Select a configuration file from the sidebar to start editing, or use the bulk update tool to manage facility IDs across the system.
                </p>

                <div className="flex gap-4 justify-center">
                    <Link href="/dashboard/editor?path=pipelines/shield/operations/ops.config.properties" className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
                        Open Configuration Editor
                    </Link>
                    <Link href="/bulk" className="bg-white text-gray-700 border border-gray-300 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition">
                        Bulk Tools
                    </Link>
                </div>
            </div>
        </div>
    );
}
