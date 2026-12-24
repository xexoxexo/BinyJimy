import React from 'react';

export default function Register() {
  return (
    <div className="flex flex-col min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-sm p-8 border rounded-lg shadow-sm">
        <h1 className="text-2xl font-bold mb-6 text-center">Buat Akun Baru</h1>
        
        {/* Placeholder untuk Dynamic Auth Register */}
        <div className="space-y-4">
          <input 
            type="email" 
            placeholder="Email" 
            className="w-full border p-2 rounded"
          />
          <input 
            type="password" 
            placeholder="Password" 
            className="w-full border p-2 rounded"
          />
          <button className="w-full bg-green-600 text-white py-2 rounded">
            Daftar
          </button>
        </div>
      </div>
    </div>
  );
}
