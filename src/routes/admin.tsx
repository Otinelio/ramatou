import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LayoutDashboard, Calendar, BedDouble, Bell, Image, QrCode, Settings, LogOut, Lock } from "lucide-react";
import { rooms } from "@/data/hotel";
import { HOTEL } from "@/lib/hotel";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — Ramatou Plage" }, { name: "robots", content: "noindex" }] }),
  component: AdminPage,
});

type Order = { id: number; room: string; name: string; items: { label: string; qty: number; cat: string }[]; maint?: string; wakeTime?: string; time: string; status: string };

function AdminPage() {
  const [auth, setAuth] = useState(false);
  const [pin, setPin] = useState("");
  const [tab, setTab] = useState<"dash" | "res" | "rooms" | "orders" | "gallery" | "qr" | "settings">("dash");

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!localStorage.getItem("admin_pin")) localStorage.setItem("admin_pin", "1234");
    if (sessionStorage.getItem("admin_ok") === "1") setAuth(true);
  }, []);

  const login = () => {
    if (pin === localStorage.getItem("admin_pin")) {
      sessionStorage.setItem("admin_ok", "1"); setAuth(true);
    } else alert("Code incorrect");
  };

  if (!auth) {
    return (
      <div className="min-h-screen gradient-ocean flex items-center justify-center p-6">
        <div className="bg-ivory rounded-3xl p-8 max-w-sm w-full text-center shadow-elegant">
          <Lock className="mx-auto text-ocean mb-4" />
          <h1 className="font-display text-3xl text-navy">Admin</h1>
          <p className="text-sm text-muted-foreground mt-2">Code PIN à 4 chiffres (défaut : 1234)</p>
          <input type="password" inputMode="numeric" maxLength={4} value={pin} onChange={e => setPin(e.target.value)}
            onKeyDown={e => e.key === "Enter" && login()}
            className="mt-6 w-full px-4 py-3 text-center text-3xl tracking-[0.5em] border border-border rounded-xl outline-none focus:border-ocean" />
          <button onClick={login} className="mt-4 w-full py-3 rounded-full bg-coral text-ivory font-medium">Connexion</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-muted">
      <aside className="w-64 bg-navy text-ivory min-h-screen p-6 hidden md:flex flex-col">
        <div className="font-display text-2xl mb-1">Ramatou</div>
        <div className="text-xs text-ivory/60 uppercase tracking-widest mb-10">Admin</div>
        <nav className="space-y-1 flex-1">
          {[
            { k: "dash", icon: LayoutDashboard, l: "Dashboard" },
            { k: "res", icon: Calendar, l: "Réservations" },
            { k: "rooms", icon: BedDouble, l: "Chambres" },
            { k: "orders", icon: Bell, l: "Room Service" },
            { k: "gallery", icon: Image, l: "Galerie" },
            { k: "qr", icon: QrCode, l: "QR Codes" },
            { k: "settings", icon: Settings, l: "Paramètres" },
          ].map(({ k, icon: I, l }) => (
            <button key={k} onClick={() => setTab(k as typeof tab)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-colors ${tab === k ? "bg-coral text-ivory" : "hover:bg-ivory/10"}`}>
              <I size={18} /> {l}
            </button>
          ))}
        </nav>
        <button onClick={() => { sessionStorage.removeItem("admin_ok"); setAuth(false); }}
          className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm hover:bg-ivory/10">
          <LogOut size={16} /> Déconnexion
        </button>
      </aside>

      <main className="flex-1 p-6 md:p-10 overflow-x-hidden">
        {tab === "dash" && <Dashboard />}
        {tab === "res" && <Reservations />}
        {tab === "rooms" && <RoomsAdmin />}
        {tab === "orders" && <Orders />}
        {tab === "gallery" && <GalleryAdmin />}
        {tab === "qr" && <QRCodes />}
        {tab === "settings" && <SettingsPanel />}
      </main>
    </div>
  );
}

function Dashboard() {
  const orders = readOrders();
  const newOrders = orders.filter(o => o.status === "Nouveau").length;
  return (
    <div>
      <h1 className="font-display text-4xl text-navy">Tableau de bord</h1>
      <p className="text-muted-foreground">Aperçu de l'activité de l'hôtel</p>
      <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="Chambres" value="15" />
        <Stat label="Commandes en attente" value={String(newOrders)} highlight />
        <Stat label="Total room service" value={String(orders.length)} />
        <Stat label="Statut WhatsApp" value="✓ Configuré" />
      </div>
    </div>
  );
}
function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`p-6 rounded-2xl ${highlight ? "bg-coral text-ivory" : "bg-card border border-border"}`}>
      <div className={`text-xs uppercase tracking-wider ${highlight ? "text-ivory/80" : "text-muted-foreground"}`}>{label}</div>
      <div className="font-display text-4xl mt-2">{value}</div>
    </div>
  );
}

function Reservations() {
  const [list, setList] = useState<{ id: number; name: string; phone: string; type: string; arrival: string; status: string }[]>(
    () => JSON.parse((typeof window !== "undefined" && localStorage.getItem("reservations")) || "[]")
  );
  const [f, setF] = useState({ name: "", phone: "", type: "Standard", arrival: "" });
  const add = () => {
    const next = [...list, { id: Date.now(), ...f, status: "En attente" }];
    setList(next); localStorage.setItem("reservations", JSON.stringify(next));
    setF({ name: "", phone: "", type: "Standard", arrival: "" });
  };
  const setStatus = (id: number, status: string) => {
    const next = list.map(r => r.id === id ? { ...r, status } : r);
    setList(next); localStorage.setItem("reservations", JSON.stringify(next));
  };
  const del = (id: number) => {
    const next = list.filter(r => r.id !== id);
    setList(next); localStorage.setItem("reservations", JSON.stringify(next));
  };
  return (
    <div>
      <h1 className="font-display text-4xl text-navy">Réservations</h1>
      <div className="mt-6 grid md:grid-cols-5 gap-2 bg-card p-4 rounded-2xl border border-border">
        <input placeholder="Nom" value={f.name} onChange={e => setF({...f, name: e.target.value})} className="px-3 py-2 rounded-lg border border-border" />
        <input placeholder="Téléphone" value={f.phone} onChange={e => setF({...f, phone: e.target.value})} className="px-3 py-2 rounded-lg border border-border" />
        <select value={f.type} onChange={e => setF({...f, type: e.target.value})} className="px-3 py-2 rounded-lg border border-border">
          <option>Standard</option><option>Vue Mer</option><option>Suite</option>
        </select>
        <input type="date" value={f.arrival} onChange={e => setF({...f, arrival: e.target.value})} className="px-3 py-2 rounded-lg border border-border" />
        <button onClick={add} className="bg-ocean text-ivory rounded-lg">Ajouter</button>
      </div>
      <div className="mt-6 space-y-2">
        {list.length === 0 && <p className="text-muted-foreground">Aucune réservation enregistrée.</p>}
        {list.map(r => (
          <div key={r.id} className="bg-card border border-border p-4 rounded-xl flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-40">
              <div className="font-medium text-navy">{r.name}</div>
              <div className="text-xs text-muted-foreground">{r.phone} · {r.type} · {r.arrival}</div>
            </div>
            <select value={r.status} onChange={e => setStatus(r.id, e.target.value)}
              className={`px-3 py-1.5 rounded-full text-xs ${r.status === "Confirmé" ? "bg-tropical text-ivory" : r.status === "Annulé" ? "bg-destructive text-ivory" : "bg-sand text-navy"}`}>
              <option>En attente</option><option>Confirmé</option><option>Annulé</option>
            </select>
            <button onClick={() => del(r.id)} className="text-coral text-sm">Suppr.</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function RoomsAdmin() {
  const [states, setStates] = useState<Record<number, string>>(
    () => JSON.parse((typeof window !== "undefined" && localStorage.getItem("room_states")) || "{}")
  );
  const set = (n: number, v: string) => {
    const next = { ...states, [n]: v };
    setStates(next); localStorage.setItem("room_states", JSON.stringify(next));
  };
  return (
    <div>
      <h1 className="font-display text-4xl text-navy">Chambres (15)</h1>
      <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {Array.from({ length: 15 }, (_, i) => i + 1).map(n => {
          const s = states[n] || "Libre";
          const color = s === "Occupée" ? "bg-coral text-ivory" : s === "Maintenance" ? "bg-sand text-navy" : "bg-tropical text-ivory";
          return (
            <div key={n} className="p-4 rounded-2xl bg-card border border-border flex items-center justify-between">
              <div>
                <div className="font-display text-2xl text-navy">Chambre {n}</div>
                <div className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs ${color}`}>{s}</div>
              </div>
              <select value={s} onChange={e => set(n, e.target.value)} className="px-3 py-2 rounded-lg border border-border text-sm">
                <option>Libre</option><option>Occupée</option><option>Maintenance</option>
              </select>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function readOrders(): Order[] {
  if (typeof window === "undefined") return [];
  return JSON.parse(localStorage.getItem("orders") || "[]");
}

function Orders() {
  const [list, setList] = useState<Order[]>(readOrders);
  useEffect(() => {
    const t = setInterval(() => {
      const fresh = readOrders();
      if (fresh.length > list.length) {
        try { new Audio("https://cdn.jsdelivr.net/gh/naptha/tesseract.js@master/.github/img/dingdong.mp3").play().catch(() => {}); } catch {}
        setList(fresh);
      }
    }, 3000);
    return () => clearInterval(t);
  }, [list.length]);
  const setStatus = (id: number, status: string) => {
    const next = list.map(o => o.id === id ? { ...o, status } : o);
    setList(next); localStorage.setItem("orders", JSON.stringify(next));
  };
  return (
    <div>
      <h1 className="font-display text-4xl text-navy">Room Service</h1>
      <p className="text-muted-foreground">Flux des commandes en chambre · Actualisation auto</p>
      <div className="mt-6 space-y-3">
        {list.length === 0 && <p className="text-muted-foreground">Aucune commande pour le moment.</p>}
        {list.map(o => (
          <div key={o.id} className="bg-card border border-border p-5 rounded-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-display text-xl text-navy">Chambre {o.room} — {o.name}</div>
                <div className="text-xs text-muted-foreground">{new Date(o.time).toLocaleString("fr-FR")}</div>
              </div>
              <select value={o.status} onChange={e => setStatus(o.id, e.target.value)}
                className={`px-3 py-1.5 rounded-full text-xs ${o.status === "Livré" ? "bg-tropical text-ivory" : o.status === "En cours" ? "bg-sand text-navy" : "bg-coral text-ivory"}`}>
                <option>Nouveau</option><option>En cours</option><option>Livré</option>
              </select>
            </div>
            <ul className="mt-3 text-sm space-y-1">
              {o.items?.map((it, i) => <li key={i}>• {it.qty}x {it.label} <span className="text-muted-foreground">({it.cat})</span></li>)}
              {o.maint && <li>🔧 Maintenance : {o.maint}</li>}
              {o.wakeTime && <li>☎️ Réveil : {o.wakeTime}</li>}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function GalleryAdmin() {
  const [imgs, setImgs] = useState<string[]>(() => JSON.parse((typeof window !== "undefined" && localStorage.getItem("gallery_extra")) || "[]"));
  const [url, setUrl] = useState("");
  const add = () => {
    if (!url) return;
    const n = [...imgs, url]; setImgs(n); localStorage.setItem("gallery_extra", JSON.stringify(n)); setUrl("");
  };
  const del = (i: number) => {
    const n = imgs.filter((_, k) => k !== i); setImgs(n); localStorage.setItem("gallery_extra", JSON.stringify(n));
  };
  return (
    <div>
      <h1 className="font-display text-4xl text-navy">Galerie</h1>
      <div className="mt-4 flex gap-2">
        <input placeholder="URL de l'image" value={url} onChange={e => setUrl(e.target.value)} className="flex-1 px-3 py-2 rounded-lg border border-border" />
        <button onClick={add} className="px-4 bg-ocean text-ivory rounded-lg">Ajouter</button>
      </div>
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
        {imgs.map((u, i) => (
          <div key={i} className="relative group">
            <img src={u} alt="" className="w-full h-32 object-cover rounded-xl" />
            <button onClick={() => del(i)} className="absolute top-1 right-1 bg-coral text-ivory text-xs px-2 py-1 rounded-full opacity-0 group-hover:opacity-100">×</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function QRCodes() {
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  return (
    <div>
      <h1 className="font-display text-4xl text-navy">QR Codes des chambres</h1>
      <p className="text-muted-foreground">Imprimez et placez dans chaque chambre</p>
      <button onClick={() => window.print()} className="mt-4 px-5 py-2 rounded-full bg-ocean text-ivory text-sm">Imprimer</button>
      <div className="mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 print:grid-cols-3">
        {Array.from({ length: 15 }, (_, i) => i + 1).map(n => {
          const url = `${origin}/chambre/${n}`;
          const qr = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(url)}`;
          return (
            <div key={n} className="bg-card border border-border p-4 rounded-2xl text-center">
              <div className="font-display text-xl text-navy">Chambre {n}</div>
              <img src={qr} alt={`QR ${n}`} className="w-full mt-2" />
              <div className="text-[10px] text-muted-foreground mt-2 break-all">{url}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SettingsPanel() {
  const [wa, setWa] = useState(typeof window !== "undefined" ? localStorage.getItem("hotel_wa") || HOTEL.whatsapp : HOTEL.whatsapp);
  const [pin, setPin] = useState("");
  return (
    <div className="max-w-xl">
      <h1 className="font-display text-4xl text-navy">Paramètres</h1>
      <div className="mt-6 space-y-6">
        <div>
          <label className="text-xs uppercase tracking-wider text-muted-foreground">Numéro WhatsApp (international, sans +)</label>
          <input value={wa} onChange={e => setWa(e.target.value)} className="mt-2 w-full px-4 py-3 rounded-xl border border-border" />
          <button onClick={() => { localStorage.setItem("hotel_wa", wa); alert("Enregistré (édition complète à faire dans le code src/lib/hotel.ts)"); }}
            className="mt-2 px-4 py-2 rounded-full bg-ocean text-ivory text-sm">Sauvegarder</button>
        </div>
        <div>
          <label className="text-xs uppercase tracking-wider text-muted-foreground">Nouveau code PIN</label>
          <input type="password" maxLength={4} value={pin} onChange={e => setPin(e.target.value)} className="mt-2 w-full px-4 py-3 rounded-xl border border-border" />
          <button onClick={() => { if (pin.length === 4) { localStorage.setItem("admin_pin", pin); setPin(""); alert("Code PIN modifié"); } }}
            className="mt-2 px-4 py-2 rounded-full bg-coral text-ivory text-sm">Changer le PIN</button>
        </div>
        <div className="bg-card border border-border p-4 rounded-xl text-sm space-y-1">
          <div><b>Hôtel :</b> {HOTEL.name}</div>
          <div><b>Adresse :</b> {HOTEL.address}</div>
          <div><b>Chambres :</b> {rooms.length} types · 15 chambres au total</div>
        </div>
      </div>
    </div>
  );
}
