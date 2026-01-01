import { X, Check, Music } from 'lucide-react';
import React from 'react';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
            <div className="bg-[#1a1a20] border border-white/10 w-full max-w-sm rounded-3xl p-6 relative z-10 shadow-2xl animate-[fadeIn_0.2s_ease-out]">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-white">{title}</h3>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-white/10 transition-colors">
                        <X size={20} className="text-gray-400" />
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
};

interface PromptModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (value: string) => void;
    title: string;
    description?: string;
    placeholder?: string;
    defaultValue?: string;
}

export const PromptModal: React.FC<PromptModalProps> = ({ isOpen, onClose, onSubmit, title, description, placeholder, defaultValue = '' }) => {
    const [value, setValue] = React.useState(defaultValue);

    React.useEffect(() => {
        if (isOpen) setValue(defaultValue);
    }, [isOpen, defaultValue]);

    if (!isOpen) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title}>
            {description && <p className="text-gray-400 mb-4 text-sm">{description}</p>}
            <input
                autoFocus
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={placeholder}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white mb-6 focus:border-primary focus:outline-none"
                onKeyDown={(e) => e.key === 'Enter' && onSubmit(value)}
            />
            <div className="flex gap-3 justify-end">
                <button onClick={onClose} className="px-4 py-2 text-gray-400 hover:text-white">Cancel</button>
                <button
                    onClick={() => onSubmit(value)}
                    disabled={!value.trim()}
                    className="px-6 py-2 bg-primary text-white rounded-xl font-medium disabled:opacity-50"
                >
                    Confirm
                </button>
            </div>
        </Modal>
    );
};

interface ConfirmModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    description: string;
    confirmText?: string;
    isDestructive?: boolean;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({ isOpen, onClose, onConfirm, title, description, confirmText = 'Confirm', isDestructive = false }) => {
    if (!isOpen) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title}>
            <p className="text-gray-400 mb-6">{description}</p>
            <div className="flex gap-3 justify-end">
                <button onClick={onClose} className="px-4 py-2 text-gray-400 hover:text-white">Cancel</button>
                <button
                    onClick={onConfirm}
                    className={`px-6 py-2 rounded-xl font-medium text-white ${isDestructive ? 'bg-red-500/20 text-red-400 border border-red-500/50 hover:bg-red-500/30' : 'bg-primary'}`}
                >
                    {confirmText}
                </button>
            </div>
        </Modal>
    );
};
