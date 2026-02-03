import React from 'react';

const Confirm = ({ open, title = 'Confirm', message, onConfirm, onCancel }) => {
    if (!open) return null;
    return (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-lg w-full max-w-md">
                <div className="p-4 border-b">
                    <h3 className="text-lg font-medium">{title}</h3>
                </div>
                <div className="p-4">
                    <p className="mb-4 text-sm text-gray-700">{message}</p>
                    <div className="flex justify-end gap-2">
                        <button onClick={onCancel} className="px-4 py-2 bg-gray-200 rounded">Cancel</button>
                        <button onClick={onConfirm} className="px-4 py-2 bg-red-600 text-white rounded">Confirm</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Confirm;
