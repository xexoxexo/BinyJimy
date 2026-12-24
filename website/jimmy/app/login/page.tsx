import React from 'react';

export default function Login() {
  return (
    <div className="flex flex-col min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-sm p-8 border rounded-lg shadow-sm">
        <h1 className="text-2xl font-bold mb-6 text-center">Masuk ke Akun</h1>
        
        {/* Placeholder untuk Dynamic Auth */}
        <div className="space-y-4">
          <button className="w-full bg-blue-600 text-white py-2 rounded">
            Login dengan Google
          </button>
          <button className="w-full border py-2 rounded">
            Lanjut sebagai Tamu
          </button>
        </div>
      </div>
    </div>
  );
}
