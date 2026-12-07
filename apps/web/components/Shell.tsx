'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
const links=[['Dashboard','/'],['Grocery List','/list'],['Pantry','/pantry'],['Recipes','/recipes'],['Scan','/import'],['Prices','/prices']];
export function Shell({children}:{children:React.ReactNode}) {
 const [online,setOnline]=useState(true);
 useEffect(()=>{const update=()=>setOnline(navigator.onLine);update();window.addEventListener('online',update);window.addEventListener('offline',update);return()=>{window.removeEventListener('online',update);window.removeEventListener('offline',update)}},[]);
 return <><header className="sticky top-0 z-20 border-b bg-white/95 backdrop-blur"><div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3"><Link href="/" className="font-bold text-blue-700">🛒 Smart Grocery</Link><nav className="hidden gap-4 md:flex">{links.map(([n,p])=><Link className="text-sm font-medium text-slate-600 hover:text-blue-700" href={p} key={p}>{n}</Link>)}</nav><Link href="/login" className="text-sm font-semibold text-blue-700">Account</Link></div></header>
 {!online&&<div className="bg-amber-100 px-4 py-2 text-center text-sm text-amber-900">You are offline. Cached list and pantry data remain available; changes will sync when online.</div>}
 <main className="mx-auto min-h-[80vh] max-w-6xl px-4 py-6 pb-24">{children}</main>
 <nav className="fixed bottom-0 left-0 right-0 z-20 flex justify-around border-t bg-white p-2 md:hidden">{links.slice(0,5).map(([n,p])=><Link className="px-2 py-2 text-xs font-medium" href={p} key={p}>{n}</Link>)}</nav></>;
}
