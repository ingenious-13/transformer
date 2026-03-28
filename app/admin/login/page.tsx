"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    setError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError(error.message);
    } else {
      window.location.href = "/admin";
    }
    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-[#0b0b0b] flex items-center justify-center">
      <div className="border border-white/10 p-10 w-full max-w-md">
        <h1 className="text-white font-bold text-2xl mb-8 tracking-widest text-center">ADMIN OVERRIDE</h1>
        <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-transparent border border-white/20 text-white p-3 mb-4 outline-none" />
        <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-transparent border border-white/20 text-white p-3 mb-6 outline-none" />
        {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}
        <button onClick={handleLogin} disabled={loading} className="w-full bg-white text-black py-3 font-bold tracking-widest hover:bg-white/90 transition">
          {loading ? "AUTHORIZING..." : "AUTHORIZE"}
        </button>
      </div>
    </main>
  );
}
