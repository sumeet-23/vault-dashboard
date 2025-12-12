import { X, Check, ArrowRight } from 'lucide-react';

interface DiffModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    original: string;
    updated: string;
    highlightA?: string;
    highlightB?: string;
}

export function DiffModal({ isOpen, onClose, onConfirm, title, original, updated, highlightA, highlightB }: DiffModalProps) {
    if (!isOpen) return null;

    const renderValue = (val: string) => {
        if (!highlightA && !highlightB) return val;

        const parts = val.split(',');
        return (
            <div className="flex flex-wrap gap-1 font-mono text-sm">
                {parts.map((part, i) => {
                    let bg = 'bg-gray-100';
                    if (part.trim() === highlightA) bg = 'bg-yellow-200 text-yellow-800 border-yellow-300 border';
                    if (part.trim() === highlightB) bg = 'bg-green-200 text-green-800 border-green-300 border';

                    return (
                        <span key={i} className={`px-1 rounded ${bg}`}>
                            {part}
                            {i < parts.length - 1 && <span className="text-gray-400 ml-1">,</span>}
                        </span>
                    )
                })}
            </div>
        )
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="bg-gray-50 px-6 py-4 border-b flex justify-between items-center">
                    <h3 className="text-lg font-bold text-gray-900">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    <div className="grid grid-cols-[1fr,auto,1fr] gap-4 items-start">
                        <div className="bg-red-50 p-4 rounded-lg border border-red-100">
                            <div className="text-xs uppercase tracking-wide text-red-500 font-bold mb-2">Original Value</div>
                            <div className="break-all text-sm text-gray-700">{renderValue(original)}</div>
                        </div>

                        <div className="pt-8 text-gray-400">
                            <ArrowRight />
                        </div>

                        <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                            <div className="text-xs uppercase tracking-wide text-green-500 font-bold mb-2">New Value</div>
                            <div className="break-all text-sm text-gray-700">{renderValue(updated)}</div>
                        </div>
                    </div>

                    <div className="bg-blue-50 text-blue-800 text-sm p-3 rounded flex gap-2">
                        <span className="font-bold">Note:</span>
                        This action will immediately update the configuration file in Vault.
                    </div>
                </div>

                <div className="px-6 py-4 bg-gray-50 border-t flex justify-end gap-3">
                    <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium transition">
                        Cancel
                    </button>
                    <button onClick={onConfirm} className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg font-medium transition flex items-center gap-2">
                        <Check size={16} />
                        Confirm Update
                    </button>
                </div>
            </div>
        </div>
    );
}
