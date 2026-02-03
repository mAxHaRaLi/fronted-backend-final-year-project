import React from 'react';

const Table = ({ columns = [], data = [], className = '' }) => {
    return (
        <div className={`overflow-x-auto bg-white rounded-lg shadow ${className}`}>
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        {columns.map((col) => (
                            <th key={col.key} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                {col.label}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {data.length === 0 && (
                        <tr>
                            <td colSpan={columns.length} className="px-4 py-6 text-center text-sm text-gray-500">
                                No records found
                            </td>
                        </tr>
                    )}
                    {data.map((row) => (
                        <tr key={row._id || row.id} className="hover:bg-gray-50">
                            {columns.map((col) => (
                                <td key={col.key} className="px-4 py-3 align-top text-sm text-gray-700">
                                    {col.render ? col.render(row) : row[col.key]}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default Table;
