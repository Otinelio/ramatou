import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UtensilsCrossed, Sparkles, Wrench, Bell, Shirt, Plus, Minus, Trash2, Send, X } from "lucide-react";
import { waLink, HOTEL } from "@/lib/hotel";

export const Route = createFileRoute("/chambre/$roomNumber")({
  head: () => ({
    meta: [{ title: "Service en chambre — Ramatou Plage" }, { name: "robots", content: "noindex" }],
  }),
  component: RoomServicePage,
});

type CartItem = { id: string; label: string; qty: number; cat: string; meta?: string };

const menu = {
  food: [
    { id: "cafe", label: "Café / Thé", price: "1500 FCFA" },
    { id: "petit-dej", label: "Petit-déjeuner continental", price: "4500 FCFA" },
    { id: "club", label: "Club Sandwich frites", price: "5000 FCFA" },
    { id: "poisson", label: "Poisson grillé du jour", price: "8000 FCFA" },
    { id: "salade", label: "Salade Atlantique", price: "4500 FCFA" },
    { id: "dessert", label: "Dessert maison", price: "3000 FCFA" },
    { id: "biere", label: "Bière locale", price: "1500 FCFA" },
    { id: "cocktail", label: "Cocktail tropical", price: "4500 FCFA" },
    { id: "eau", label: "Bouteille d'eau", price: "1000 FCFA" },
  ],
  housekeeping: [
    { id: "serviettes", label: "Serviettes supplémentaires" },
    { id: "draps", label: "Changement de draps" },
    { id: "menage", label: "Nettoyage de la chambre" },
    { id: "produits", label: "Produits de toilette" },
    { id: "oreiller", label: "Oreiller supplémentaire" },
  ],
  laundry: [
    { id: "chemise", label: "Chemise" }, { id: "pantalon", label: "Pantalon" },
    { id: "robe", label: "Robe" }, { id: "tshirt", label: "T-shirt" },
    { id: "souligne", label: "Sous-vêtements" },
  ],
};

function RoomServicePage() {
  const { roomNumber } = Route.useParams();
  const [name, setName] = useState("");
  const [showWelcome, setShowWelcome] = useState(true);
  const [tab, setTab] = useState<"food" | "house" | "maint" | "wake" | "laundry">("food");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [maint, setMaint] = useState("");
  const [wakeTime, setWakeTime] = useState("");
  const [showCart, setShowCart] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(`guest_${roomNumber}`);
    if (saved) { setName(saved); setShowWelcome(false); }
  }, [roomNumber]);

  const saveName = () => {
    if (!name.trim()) return;
    localStorage.setItem(`guest_${roomNumber}`, name);
    setShowWelcome(false);
  };

  const add = (item: { id: string; label: string }, cat: string) => {
    setCart(c => {
      const e = c.find(x => x.id === item.id);
      if (e) return c.map(x => x.id === item.id ? { ...x, qty: x.qty + 1 } : x);
      return [...c, { id: item.id, label: item.label, qty: 1, cat }];
    });
  };
  const inc = (id: string, d: number) => setCart(c => c.flatMap(x => x.id === id ? (x.qty + d <= 0 ? [] : [{ ...x, qty: x.qty + d }]) : [x]));
  const remove = (id: string) => setCart(c => c.filter(x => x.id !== id));

  const sendOrder = () => {
    if (cart.length === 0 && !maint && !wakeTime) return;
    const lines: string[] = [];
    if (cart.length) lines.push(...cart.map(c => `• ${c.qty}x ${c.label} (${c.cat})`));
    if (maint) lines.push(`🔧 Maintenance : ${maint}`);
    if (wakeTime) lines.push(`☎️ Réveil : ${wakeTime}`);
    const msg = `🛎️ *ROOM SERVICE*
*${HOTEL.name}*
─────────────────────
🔑 Chambre : ${roomNumber}
👤 Client : ${name}
─────────────────────
${lines.join("\n")}
─────────────────────
⏰ ${new Date().toLocaleTimeString("fr-FR")}`;
    // log
    const log = JSON.parse(localStorage.getItem("orders") || "[]");
    log.unshift({ id: Date.now(), room: roomNumber, name, items: cart, maint, wakeTime, time: new Date().toISOString(), status: "Nouveau" });
    localStorage.setItem("orders", JSON.stringify(log.slice(0, 100)));
    window.open(waLink(msg), "_blank");
    setCart([]); setMaint(""); setWakeTime(""); setShowCart(false);
  };

  return (
    <div className="min-h-screen bg-ivory">
      {/* Welcome modal */}
      <AnimatePresence>
        {showWelcome && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[200] gradient-ocean flex items-center justify-center p-6">
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="bg-ivory rounded-3xl p-8 max-w-md w-full text-center shadow-elegant">
              <div className="font-accent text-coral text-lg">Bienvenue</div>
              <h1 className="font-display text-4xl text-navy mt-2">Chambre {roomNumber}</h1>
              <p className="text-muted-foreground mt-4 text-sm">Pour mieux vous servir, dites-nous votre prénom :</p>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="Votre prénom"
                className="mt-6 w-full px-4 py-3 rounded-xl border border-border outline-none focus:border-ocean text-center text-lg" />
              <button onClick={saveName} className="mt-4 w-full py-3.5 rounded-full bg-coral text-ivory font-medium">
                Continuer
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="sticky top-0 z-30 bg-ivory/90 backdrop-blur-xl border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-coral uppercase tracking-widest">Service en chambre</div>
            <div className="font-display text-xl text-navy">Chambre {roomNumber} · {name}</div>
          </div>
          <button onClick={() => setShowCart(true)} className="relative px-4 py-2 rounded-full bg-ocean text-ivory text-sm">
            Panier
            {(cart.length > 0 || maint || wakeTime) && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-coral text-[10px] flex items-center justify-center">
                {cart.reduce((s, c) => s + c.qty, 0) + (maint ? 1 : 0) + (wakeTime ? 1 : 0)}
              </span>
            )}
          </button>
        </div>
        <div className="container mx-auto px-4 pb-3 flex gap-2 overflow-x-auto">
          {[
            { k: "food", icon: UtensilsCrossed, l: "Restaurant" },
            { k: "house", icon: Sparkles, l: "Housekeeping" },
            { k: "maint", icon: Wrench, l: "Maintenance" },
            { k: "wake", icon: Bell, l: "Réveil" },
            { k: "laundry", icon: Shirt, l: "Blanchisserie" },
          ].map(({ k, icon: I, l }) => (
            <button key={k} onClick={() => setTab(k as typeof tab)}
              className={`shrink-0 flex items-center gap-2 px-4 py-2 rounded-full text-sm transition-colors ${tab === k ? "bg-navy text-ivory" : "bg-muted text-navy"}`}>
              <I size={16} /> {l}
            </button>
          ))}
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 pb-32">
        {tab === "food" && (
          <div className="space-y-3">
            {menu.food.map(it => (
              <ItemRow key={it.id} title={it.label} sub={it.price} onAdd={() => add(it, "Restaurant")} />
            ))}
          </div>
        )}
        {tab === "house" && (
          <div className="space-y-3">{menu.housekeeping.map(it => <ItemRow key={it.id} title={it.label} onAdd={() => add(it, "Housekeeping")} />)}</div>
        )}
        {tab === "laundry" && (
          <div className="space-y-3">{menu.laundry.map(it => <ItemRow key={it.id} title={it.label} onAdd={() => add(it, "Blanchisserie")} />)}</div>
        )}
        {tab === "maint" && (
          <div className="bg-card rounded-2xl p-6 border border-border">
            <h3 className="font-display text-2xl text-navy">Signaler un problème</h3>
            <p className="text-sm text-muted-foreground mt-1">Décrivez la panne ou le souci technique :</p>
            <textarea value={maint} onChange={e => setMaint(e.target.value)} placeholder="Ex : la climatisation ne fonctionne plus..."
              className="mt-4 w-full px-4 py-3 rounded-xl border border-border min-h-32 outline-none focus:border-ocean" />
          </div>
        )}
        {tab === "wake" && (
          <div className="bg-card rounded-2xl p-6 border border-border">
            <h3 className="font-display text-2xl text-navy">Service de réveil</h3>
            <p className="text-sm text-muted-foreground mt-1">À quelle heure souhaitez-vous être réveillé ?</p>
            <input type="time" value={wakeTime} onChange={e => setWakeTime(e.target.value)}
              className="mt-4 w-full px-4 py-3 rounded-xl border border-border text-2xl text-center outline-none focus:border-ocean" />
          </div>
        )}
      </main>

      {/* Cart drawer */}
      <AnimatePresence>
        {showCart && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-navy/60" onClick={() => setShowCart(false)}>
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 25 }}
              className="absolute bottom-0 inset-x-0 bg-ivory rounded-t-3xl max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between p-6 border-b border-border">
                <h3 className="font-display text-2xl text-navy">Récapitulatif</h3>
                <button onClick={() => setShowCart(false)}><X /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-3">
                {cart.length === 0 && !maint && !wakeTime && <p className="text-muted-foreground text-center py-8">Panier vide</p>}
                {cart.map(c => (
                  <div key={c.id} className="flex items-center gap-3 p-3 rounded-xl bg-muted">
                    <div className="flex-1">
                      <div className="font-medium text-navy">{c.label}</div>
                      <div className="text-xs text-muted-foreground">{c.cat}</div>
                    </div>
                    <button onClick={() => inc(c.id, -1)} className="w-8 h-8 rounded-full bg-ivory border border-border flex items-center justify-center"><Minus size={14} /></button>
                    <span className="w-6 text-center font-medium">{c.qty}</span>
                    <button onClick={() => inc(c.id, 1)} className="w-8 h-8 rounded-full bg-ivory border border-border flex items-center justify-center"><Plus size={14} /></button>
                    <button onClick={() => remove(c.id)} className="text-coral"><Trash2 size={16} /></button>
                  </div>
                ))}
                {maint && <div className="p-3 rounded-xl bg-muted"><b>🔧 Maintenance :</b> {maint}</div>}
                {wakeTime && <div className="p-3 rounded-xl bg-muted"><b>☎️ Réveil :</b> {wakeTime}</div>}
              </div>
              <div className="p-6 border-t border-border">
                <button onClick={sendOrder} disabled={cart.length === 0 && !maint && !wakeTime}
                  className="w-full py-4 rounded-full bg-coral text-ivory font-medium disabled:opacity-50 flex items-center justify-center gap-2">
                  <Send size={18} /> Envoyer la demande
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ItemRow({ title, sub, onAdd }: { title: string; sub?: string; onAdd: () => void }) {
  return (
    <div className="flex items-center justify-between p-4 rounded-2xl bg-card border border-border">
      <div>
        <div className="font-medium text-navy">{title}</div>
        {sub && <div className="text-xs text-muted-foreground">{sub}</div>}
      </div>
      <button onClick={onAdd} className="w-10 h-10 rounded-full bg-ocean text-ivory flex items-center justify-center hover:scale-110 transition-transform">
        <Plus size={18} />
      </button>
    </div>
  );
}
