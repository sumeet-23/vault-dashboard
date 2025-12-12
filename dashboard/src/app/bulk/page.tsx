'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { ArrowLeft, RefreshCw, CheckCircle, AlertTriangle, Eye, ArrowRight } from 'lucide-react';
import { DiffModal } from '@/app/components/DiffModal';

interface PreviewItem {
    key: string;
    original: string;
    new: string;
}

import { useSearchParams } from 'next/navigation';
// ... imports

export default function BulkUpdatePage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <BulkUpdateContent />
        </Suspense>
    );
}

function BulkUpdateContent() {
    const searchParams = useSearchParams();
    const initialPath = searchParams.get('path') || 'pipelines/shield/operations/ops.config.properties';

    const [refId, setRefId] = useState('');
    const [targetId, setTargetId] = useState('');
    const [path, setPath] = useState(initialPath);

    const [loading, setLoading] = useState(false);
    const [previewData, setPreviewData] = useState<PreviewItem[]>([]);
    const [isPreviewMode, setIsPreviewMode] = useState(true);
    const [successMsg, setSuccessMsg] = useState('');

    const [modalOpen, setModalOpen] = useState(false);
    const [selectedPreview, setSelectedPreview] = useState<PreviewItem | null>(null);

    const handlePreview = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!refId || !targetId) return;

        setLoading(true);
        setPreviewData([]);
        setSuccessMsg('');

        try {
            const res = await fetch('/api/bulk', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refId, targetId, path, preview: true }),
            });
            const data = await res.json();

            if (res.ok) {
                setPreviewData(data.changes || []);
                setIsPreviewMode(true);
            } else {
                alert(data.error);
            }
        } catch (err) {
            alert('Network error');
        } finally {
            setLoading(false);
        }
    };

    const handleConfirmUpdate = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/bulk', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refId, targetId, path, preview: false }),
            });
            const data = await res.json();

            if (res.ok) {
                setSuccessMsg(`Successfully updated ${data.updates} configurations.`);
                setPreviewData([]);
                setIsPreviewMode(false);
            } else {
                alert(data.error);
            }
        } catch (err) {
            alert('Network error');
        } finally {
            setLoading(false);
        }
    };

    const openDiff = (item: PreviewItem) => {
        setSelectedPreview(item);
        setModalOpen(true);
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8 font-sans">
            <DiffModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                onConfirm={() => setModalOpen(false)}
                title="Preview Change"
                original={selectedPreview?.original || ''}
                updated={selectedPreview?.new || ''}
                highlightA={refId}
                highlightB={targetId}
            />

            <div className="max-w-4xl mx-auto">
                <Link href="/dashboard" className="flex items-center text-gray-500 hover:text-gray-900 mb-8 transition">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Dashboard
                </Link>

                <div className="bg-white rounded-lg shadow-lg overflow-hidden grid md:grid-cols-3">
                    {/* Sidebar Form */}
                    <div className="p-8 md:col-span-1 bg-gray-50 border-r">
                        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                            <RefreshCw className="w-5 h-5 text-blue-600" />
                            Bulk Update
                        </h2>

                        <form onSubmit={handlePreview} className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Target Path</label>
                                <input
                                    type="text"
                                    className="w-full p-2 border border-gray-300 rounded text-sm bg-gray-100"
                                    value={path}
                                    disabled
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Reference ID (A)
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. 5266"
                                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={refId}
                                    onChange={(e) => setRefId(e.target.value)}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    New ID (B)
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. 9999"
                                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={targetId}
                                    onChange={(e) => setTargetId(e.target.value)}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading || !refId || !targetId}
                                className={`w-full py-2 px-4 rounded-md text-white font-medium flex justify-center items-center gap-2 transition
                  ${loading ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'}
                `}
                            >
                                {loading ? 'Analyzing...' : 'Preview Changes'}
                            </button>
                        </form>
                    </div>

                    {/* Result Area */}
                    <div className="p-8 md:col-span-2">
                        {successMsg ? (
                            <div className="h-full flex flex-col items-center justify-center text-center text-green-600">
                                <CheckCircle className="w-16 h-16 mb-4" />
                                <h3 className="text-2xl font-bold">Update Complete!</h3>
                                <p className="mt-2 text-gray-600">{successMsg}</p>
                                <button onClick={() => setSuccessMsg('')} className="mt-8 text-blue-600 underline">Start New Update</button>
                            </div>
                        ) : previewData.length > 0 ? (
                            <div>
                                <h3 className="text-lg font-bold text-gray-800 mb-4 flex justify-between items-center">
                                    <span>Previewing {previewData.length} Changes</span>
                                    <button
                                        onClick={handleConfirmUpdate}
                                        className="bg-green-600 text-white px-4 py-2 rounded shadow hover:bg-green-700 transition flex items-center gap-2 text-sm"
                                    >
                                        <CheckCircle size={16} /> Confirm & Apply
                                    </button>
                                </h3>

                                <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                                    {previewData.map((item) => (
                                        <div key={item.key} className="p-4 border rounded-lg hover:bg-gray-50 transition group cursor-pointer" onClick={() => openDiff(item)}>
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="font-mono text-xs font-bold text-gray-700 bg-gray-200 px-2 py-1 rounded inline-block">
                                                    {item.key}
                                                </div>
                                                <Eye size={16} className="text-gray-400 group-hover:text-blue-500" />
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-gray-500">
                                                <span className="truncate max-w-[150px]">{item.original}</span>
                                                <ArrowRight size={14} />
                                                <span className="truncate max-w-[150px] font-medium text-gray-800">{item.new}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-center text-gray-400">
                                <div className="bg-gray-100 p-6 rounded-full mb-4">
                                    <Eye className="w-8 h-8" />
                                </div>
                                <p>Enter Facility IDs to see a preview of changes <br /> before applying them.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
