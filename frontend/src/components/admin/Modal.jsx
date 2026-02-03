import React from 'react';

const Modal = ({ open, onClose, title, children, size = 'md' }) => {
    if (!open) return null;
    const sizes = {
        sm: 'max-w-sm',
        md: 'max-w-md',
        lg: 'max-w-3xl',
    };
    return (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
            <div className={`bg-white rounded-lg shadow-lg w-full ${sizes[size]}`}>
                <div className="flex items-center justify-between p-4 border-b">
                    <h3 className="text-lg font-medium">{title}</h3>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">Close</button>
                </div>
                <div className="p-4">{children}</div>
            </div>
        </div>
    );
};

export default Modal;
