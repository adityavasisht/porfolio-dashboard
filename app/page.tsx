'use client';

import { useState, useEffect } from 'react';

interface StockData {
  id: string;
  name: string;
  sector: string;
  purchasePrice: number;
  qty: number;
  cmp: number;
}

export default function Dashboard() {
  const [data, setData] = useState<StockData[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  async function getData() {
    try {
      const res = await fetch('/api/portfolio');
      const d = await res.json();
      
      if (Array.isArray(d)) {
        setData(d);
        setErr('');
      } else if (d.error) {
        setErr(`Backend Error: ${d.error}`);
      } else {
        setErr('Received invalid data format from API.');
      }
    } catch (e) {
      setErr('Error loading data');
    }
    setLoading(false);
  }

  useEffect(() => {
    getData();
    const interval = setInterval(getData, 15000);
    return () => clearInterval(interval);
  }, []);

  let totalInv = 0;
  let totalVal = 0;

  data.forEach((s) => {
    totalInv += s.purchasePrice * s.qty;
    totalVal += s.cmp * s.qty;
  });

  const grouped: Record<string, StockData[]> = {};
  data.forEach((s) => {
    if (!grouped[s.sector]) grouped[s.sector] = [];
    grouped[s.sector].push(s);
  });

  if (loading) return <div className="p-6 text-lg">Loading...</div>;
  if (err) return <div className="p-6 text-red-600">{err}</div>;

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      <h1 className="text-3xl font-bold mb-4 text-gray-900">
        Portfolio Dashboard
      </h1>


      <div className="mb-6 p-4 bg-white rounded shadow flex gap-6 text-gray-800 font-medium border border-gray-200">
        <div>Invested: ₹{totalInv.toLocaleString()}</div>
        <div>Value: ₹{totalVal.toLocaleString()}</div>
        <div
          className={
            totalVal - totalInv >= 0
              ? 'text-green-700 font-semibold'
              : 'text-red-700 font-semibold'
          }
        >
          Gain: ₹{(totalVal - totalInv).toFixed(2)}
        </div>
      </div>


      {Object.keys(grouped).map((sec) => {
        const stocks = grouped[sec];

        let secInv = 0;
        let secVal = 0;

        stocks.forEach((s) => {
          secInv += s.purchasePrice * s.qty;
          secVal += s.cmp * s.qty;
        });

        const secGain = secVal - secInv;

        return (
          <div
            key={sec}
            className="mb-8 bg-white rounded-lg shadow p-4 border border-gray-200"
          >

            <div className="flex justify-between items-center mb-3 border-b pb-2">
              <h2 className="text-xl font-semibold text-blue-700">
                {sec}
              </h2>

              <div className="text-sm flex gap-4 text-gray-700 font-medium">
                <span>₹{secInv.toLocaleString()}</span>
                <span>₹{secVal.toLocaleString()}</span>
                <span
                  className={
                    secGain >= 0 ? 'text-green-700' : 'text-red-700'
                  }
                >
                  ₹{secGain.toFixed(2)}
                </span>
              </div>
            </div>


            <div className="overflow-auto max-h-100">
              <table className="w-full text-sm border border-gray-300">
                <thead className="bg-gray-300 sticky top-0 text-gray-900">
                  <tr>
                    <th className="p-2 border">Name</th>
                    <th className="p-2 border">Buy</th>
                    <th className="p-2 border">Qty</th>
                    <th className="p-2 border">Investment</th>
                    <th className="p-2 border">%</th>
                    <th className="p-2 border">CMP</th>
                    <th className="p-2 border">Value</th>
                    <th className="p-2 border">Gain</th>
                  </tr>
                </thead>

                <tbody>
                  {stocks.map((s) => {
                    const inv = s.purchasePrice * s.qty;
                    const val = s.cmp * s.qty;
                    const gain = val - inv;
                    const perc = totalInv
                      ? ((inv / totalInv) * 100).toFixed(2)
                      : '0';

                    return (
                      <tr
                        key={s.id}
                        className="hover:bg-gray-100 transition"
                      >
                        <td className="p-2 border font-semibold text-gray-900">
                          {s.name}
                        </td>
                        <td className="p-2 border text-gray-800">
                          ₹{s.purchasePrice}
                        </td>
                        <td className="p-2 border text-gray-800">
                          {s.qty}
                        </td>
                        <td className="p-2 border text-gray-800">
                          ₹{inv.toLocaleString()}
                        </td>
                        <td className="p-2 border text-gray-800">
                          {perc}%
                        </td>
                        <td className="p-2 border font-semibold text-gray-900">
                          ₹{s.cmp}
                        </td>
                        <td className="p-2 border text-gray-800">
                          ₹{val.toLocaleString()}
                        </td>
                        <td
                          className={`p-2 border font-semibold ${
                            gain >= 0
                              ? 'text-green-700 bg-green-50'
                              : 'text-red-700 bg-red-50'
                          }`}
                        >
                          ₹{gain.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}