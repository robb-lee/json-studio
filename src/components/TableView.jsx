import React, { useState, useMemo } from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown, Download, Table } from 'lucide-react';
import useJsonStore from '../store/useJsonStore';

const TableView = () => {
  const { parsedData } = useJsonStore();
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc');

  const columns = useMemo(() => {
    if (!Array.isArray(parsedData) || parsedData.length === 0) return [];
    
    const allKeys = new Set();
    parsedData.forEach(item => {
      if (typeof item === 'object' && item !== null) {
        Object.keys(item).forEach(key => allKeys.add(key));
      }
    });
    
    return Array.from(allKeys);
  }, [parsedData]);

  const sortedData = useMemo(() => {
    if (!Array.isArray(parsedData)) return [];
    if (!sortColumn) return parsedData;

    return [...parsedData].sort((a, b) => {
      const aVal = a[sortColumn];
      const bVal = b[sortColumn];

      if (aVal === undefined || aVal === null) return 1;
      if (bVal === undefined || bVal === null) return -1;

      let comparison = 0;
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        comparison = aVal.localeCompare(bVal);
      } else if (typeof aVal === 'number' && typeof bVal === 'number') {
        comparison = aVal - bVal;
      } else {
        comparison = String(aVal).localeCompare(String(bVal));
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [parsedData, sortColumn, sortDirection]);

  const handleSort = (column) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const exportToCSV = () => {
    if (!Array.isArray(parsedData) || parsedData.length === 0) return;

    const csvContent = [
      columns.join(','),
      ...sortedData.map(row =>
        columns.map(col => {
          const value = row[col];
          if (value === null || value === undefined) return '';
          if (typeof value === 'object') return JSON.stringify(value).replace(/"/g, '""');
          if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return String(value);
        }).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'table_data.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getCellValue = (value) => {
    if (value === null) return <span className="text-gray-400">null</span>;
    if (value === undefined) return <span className="text-gray-400">undefined</span>;
    if (typeof value === 'boolean') return <span className="text-purple-400 font-medium">{value.toString()}</span>;
    if (typeof value === 'number') return <span className="text-blue-400 font-medium">{value}</span>;
    if (typeof value === 'string') return <span className="text-green-400">"{value}"</span>;
    if (typeof value === 'object') return <span className="text-gray-500 text-xs">{JSON.stringify(value)}</span>;
    return String(value);
  };

  if (!Array.isArray(parsedData)) {
    return (
      <div className="h-full flex flex-col bg-gray-900">
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <h2 className="text-lg font-semibold text-white">Table View</h2>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-gray-800 flex items-center justify-center mx-auto mb-4">
              <Table className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-300 text-sm mb-1">Table view unavailable</p>
            <p className="text-gray-500 text-xs">Only available for array data</p>
          </div>
        </div>
      </div>
    );
  }

  if (parsedData.length === 0) {
    return (
      <div className="h-full flex flex-col bg-gray-900">
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <h2 className="text-lg font-semibold text-white">Table View</h2>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-gray-800 flex items-center justify-center mx-auto mb-4">
              <Table className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-300 text-sm mb-1">No data to display</p>
            <p className="text-gray-500 text-xs">Array is empty</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-900">
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        <h2 className="text-lg font-semibold text-white">Table View</h2>
        <button
          onClick={exportToCSV}
          className="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-500 transition-colors flex items-center gap-1"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>
      
      <div className="flex-1 overflow-auto">
        <table className="w-full">
          <thead className="bg-gray-800 sticky top-0 z-10">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider border-b border-gray-700">
                #
              </th>
              {columns.map(column => (
                <th
                  key={column}
                  className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider border-b border-gray-700 cursor-pointer hover:bg-gray-700 transition-colors"
                  onClick={() => handleSort(column)}
                >
                  <div className="flex items-center gap-2">
                    <span className="truncate">{column}</span>
                    {sortColumn === column ? (
                      sortDirection === 'asc' ? (
                        <ArrowUp className="w-3 h-3 text-blue-400" />
                      ) : (
                        <ArrowDown className="w-3 h-3 text-blue-400" />
                      )
                    ) : (
                      <ArrowUpDown className="w-3 h-3 text-gray-500" />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-gray-900">
            {sortedData.map((row, index) => (
              <tr
                key={index}
                className="hover:bg-gray-800 border-b border-gray-700 transition-colors"
              >
                <td className="px-4 py-3 text-sm text-gray-400">
                  {index + 1}
                </td>
                {columns.map(column => (
                  <td
                    key={column}
                    className="px-4 py-3 text-sm font-mono max-w-xs truncate"
                    title={typeof row[column] === 'object' ? JSON.stringify(row[column]) : String(row[column])}
                  >
                    {getCellValue(row[column])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TableView;