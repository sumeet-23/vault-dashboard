'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, Edit, Save, X, FileText } from 'lucide-react';
import Link from 'next/link';
import { DiffModal } from '@/app/components/DiffModal';

interface ConfigItem {
    key: string;
    value: string;
    description: string;
}

function EditorContent() {
    const searchParams = useSearchParams();
    const path = searchParams.get('path');

    const [configs, setConfigs] = useState<ConfigItem[]>([]);
    const [search, setSearch] = useState('');
    const [editingKey, setEditingKey] = useState<string | null>(null);
    const [editForm, setEditForm] = useState<ConfigItem | null>(null);

    const [isDiffOpen, setIsDiffOpen] = useState(false);
    const [pendingUpdate, setPendingUpdate] = useState<{ key: string, original: string, new: string } | null>(null);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (path) fetchConfigs(path);
    }, [path]);

    const fetchConfigs = async (configPath: string) => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch(`/api/config?path=${encodeURIComponent(configPath)}`);
            const data = await res.json();
            if (res.ok) {
                setConfigs(data);
            } else {
                setError(data.error || 'Failed to load');
                setConfigs([]);
            }
        } catch (error) {
            console.error(error);
            setError('Network error');
        } finally {
            setLoading(false);
        }
    };

    const startEdit = (item: ConfigItem) => {
        setEditingKey(item.key);
        setEditForm({ ...item });
    };

    const cancelEdit = () => {
        setEditingKey(null);
        setEditForm(null);
    };

    const initiateSave = () => {
        if (!editForm || !configs) return;
        const original = configs.find(c => c.key === editForm.key);
        if (!original) return;

        if (original.value !== editForm.value) {
            // Value changed, show diff
            setPendingUpdate({
                key: editForm.key,
                original: original.value,
                new: editForm.value
            });
            setIsDiffOpen(true);
        } else {
            // Only description changed or no change, just save
            confirmSave();
        }
    };

    const confirmSave = async () => {
        if (!editForm || !path) return;
        try {
            const res = await fetch('/api/config', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...editForm, path }),
            });
            if (res.ok) {
                setEditingKey(null);
                setEditForm(null);
                setIsDiffOpen(false);
                setPendingUpdate(null);
                fetchConfigs(path);
            } else {
                alert('Failed to save');
            }
        } catch (error) {
            alert('Error saving');
        }
    };

    const filteredConfigs = configs.filter(c =>
        c.key.toLowerCase().includes(search.toLowerCase()) ||
        c.description.toLowerCase().includes(search.toLowerCase()) ||
        c.value.toLowerCase().includes(search.toLowerCase())
    );

    if (!path) {
        return (
            <div className="flex items-center justify-center p-12 text-gray-500">
                Please select a file from the sidebar.
            </div>
        )
    }

    return (
        <div className="h-full flex flex-col bg-gray-50 overflow-hidden">
            <DiffModal
                isOpen={isDiffOpen}
                onClose={() => setIsDiffOpen(false)}
                onConfirm={confirmSave}
                title={`Confirm Changes for ${pendingUpdate?.key}`}
                original={pendingUpdate?.original || ''}
                updated={pendingUpdate?.new || ''}
            />

            {/* Toolbar */}
            <div className="bg-white border-b px-8 py-4 flex justify-between items-center shadow-sm z-10">
                <div className="flex items-center gap-3">
                    <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
                        <FileText size={20} />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-gray-900 leading-none">Configuration Editor</h1>
                        <p className="text-xs text-gray-500 mt-1 font-mono">{path}</p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <Link
                        href={`/bulk?path=${encodeURIComponent(path || '')}`}
                        className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-md transition border border-gray-200"
                    >
                        Bulk Tools
                    </Link>
                    <div className="relative w-64">
                        <Search className="absolute left-3 top-2.5 text-gray-400 w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Search keys..."
                            className="w-full pl-9 pr-4 py-2 text-sm border bg-gray-50 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-8">
                <div className="max-w-7xl mx-auto">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        {loading ? (
                            <div className="p-12 text-center text-gray-500 animate-pulse">Loading configuration...</div>
                        ) : error ? (
                            <div className="p-12 text-center text-red-500">{error}</div>
                        ) : (
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wider font-semibold border-b">
                                    <tr>
                                        <th className="p-4 w-1/4">Key</th>
                                        <th className="p-4 w-1/3">Value</th>
                                        <th className="p-4">Description</th>
                                        <th className="p-4 w-20 text-center">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {filteredConfigs.map((config) => (
                                        <tr key={config.key} className="hover:bg-blue-50/30 transition-colors group">
                                            <td className="p-4 font-mono text-sm text-gray-700 font-medium select-all">
                                                {config.key}
                                            </td>

                                            <td className="p-4">
                                                {editingKey === config.key ? (
                                                    <textarea
                                                        className="w-full border-2 border-blue-500 rounded-md p-2 text-sm font-mono focus:outline-none min-h-[80px]"
                                                        value={editForm?.value}
                                                        onChange={(e) => setEditForm(prev => prev ? { ...prev, value: e.target.value } : null)}
                                                    />
                                                ) : (
                                                    <div className="text-sm text-gray-600 font-mono break-all line-clamp-2" title={config.value}>
                                                        {config.value}
                                                    </div>
                                                )}
                                            </td>

                                            <td className="p-4">
                                                {editingKey === config.key ? (
                                                    <input
                                                        type="text"
                                                        className="w-full border-2 border-blue-500 rounded-md p-2 text-sm focus:outline-none"
                                                        placeholder="Enter description..."
                                                        value={editForm?.description}
                                                        onChange={(e) => setEditForm(prev => prev ? { ...prev, description: e.target.value } : null)}
                                                    />
                                                ) : (
                                                    <span className={`text-sm ${config.description ? 'text-gray-700' : 'text-gray-300 italic'}`}>
                                                        {config.description || 'No description'}
                                                    </span>
                                                )}
                                            </td>

                                            <td className="p-4 text-center">
                                                {editingKey === config.key ? (
                                                    <div className="flex items-center justify-center gap-2">
                                                        <button onClick={initiateSave} className="p-1.5 bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition">
                                                            <Save size={16} />
                                                        </button>
                                                        <button onClick={cancelEdit} className="p-1.5 bg-red-100 text-red-700 rounded-md hover:bg-red-200 transition">
                                                            <X size={16} />
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <button
                                                        onClick={() => startEdit(config)}
                                                        className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-100 rounded-md transition opacity-0 group-hover:opacity-100"
                                                    >
                                                        <Edit size={16} />
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                    <div className="mt-4 text-right text-xs text-gray-400">
                        Showing {filteredConfigs.length} items
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function EditorPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <EditorContent />
        </Suspense>
    )
}
