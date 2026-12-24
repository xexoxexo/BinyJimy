import React from 'react';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-grow flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-4xl font-bold mb-4">Ekonomi Sirkular AI</h1>
        <p className="text-lg mb-8 max-w-md">
          Perpanjang usia barang, kurangi limbah. Pindai barang Anda sekarang dengan teknologi AI kami.
        </p>
        
        <div className="mb-8 w-full max-w-sm aspect-video bg-gray-200 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-400">
          <p className="text-gray-600">Simulasi AI Scanner</p>
        </div>

        <Link href="/scanner" className="bg-green-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-green-700 transition">
          Scan Barang
        </Link>
      </main>
    </div>
  );
}
