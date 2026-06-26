"use client";

import { useState, useCallback, useEffect } from "react";

const ADMIN_USER = "admin";
const ADMIN_PASS = "napoynico";

function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState(false);
  const s = { sand: "#F7F3EE", ink: "#1A1612", border: "#E2DDD8", accent: "#D4622A", muted: "#8C8278" };

  function attempt() {
    if (user.trim() === ADMIN_USER && pass === ADMIN_PASS) {
      sessionStorage.setItem("auth", "1");
      onLogin();
    } else {
      setError(true);
      setTimeout(() => setError(false), 1500);
    }
  }

  return (
    <div style={{ maxWidth: 480, margin: "0 auto", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: s.sand, padding: 24, fontFamily: "DM Sans, sans-serif" }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>🧳</div>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: s.ink, marginBottom: 4 }}>Divisor de Gastos</h1>
      <p style={{ fontSize: 13, color: s.muted, marginBottom: 32 }}>Ingresa tus credenciales para continuar</p>
      <div style={{ width: "100%", background: "#fff", border: `1px solid ${s.border}`, borderRadius: 16, padding: 24 }}>
        <label style={{ display: "block", fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", color: s.muted, marginBottom: 6 }}>Usuario</label>
        <input
          autoFocus
          style={{ width: "100%", padding: "10px 14px", border: `1.5px solid ${error ? "#C0392B" : s.border}`, borderRadius: 10, fontFamily: "DM Sans, sans-serif", fontSize: 15, background: s.sand, outline: "none", marginBottom: 14, boxSizing: "border-box" }}
          placeholder="admin"
          value={user}
          onChange={(e) => setUser(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && attempt()}
        />
        <label style={{ display: "block", fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", color: s.muted, marginBottom: 6 }}>Contraseña</label>
        <input
          type="password"
          style={{ width: "100%", padding: "10px 14px", border: `1.5px solid ${error ? "#C0392B" : s.border}`, borderRadius: 10, fontFamily: "DM Sans, sans-serif", fontSize: 15, background: s.sand, outline: "none", marginBottom: error ? 8 : 20, boxSizing: "border-box" }}
          placeholder="••••••••"
          value={pass}
          onChange={(e) => setPass(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && attempt()}
        />
        {error && <p style={{ fontSize: 12, color: "#C0392B", marginBottom: 16 }}>Usuario o contraseña incorrectos</p>}
        <button onClick={attempt}
          style={{ width: "100%", padding: 13, background: s.accent, color: "white", border: "none", borderRadius: 12, fontFamily: "DM Sans, sans-serif", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>
          Entrar
        </button>
      </div>
    </div>
  );
}

interface Person {
  id: string;
  name: string;
  emoji: string;
  color: string;
  bg: string;
}

interface Expense {
  id: string;
  desc: string;
  amount: number;
  payerId: string;
  participantIds: string[];
  currency: string;
}

interface Settlement {
  from: Person;
  to: Person;
  amount: number;
}

const PALETTE = [
  { color: "#D4622A", bg: "#FAE9E0" },
  { color: "#7B5EA7", bg: "#EDE6F5" },
  { color: "#2A7A4B", bg: "#D0EAD9" },
  { color: "#2563EB", bg: "#DBEAFE" },
  { color: "#B45309", bg: "#FEF3C7" },
  { color: "#BE185D", bg: "#FCE7F3" },
  { color: "#0E7490", bg: "#CFFAFE" },
];

const EMOJIS = ["🧑", "👵", "👩", "🧔", "👦", "👧", "🧒", "👴", "🧓", "🤵", "👸", "🦸"];
const CURRENCIES = ["$", "€", "£", "¥", "R$", "S/.", "COP"];

function genId() {
  return Math.random().toString(36).slice(2, 9);
}

function computeBalances(people: Person[], expenses: Expense[]): Record<string, number> {
  const b: Record<string, number> = {};
  people.forEach((p) => (b[p.id] = 0));
  expenses.forEach((e) => {
    if (e.participantIds.length === 0) return;
    const share = e.amount / e.participantIds.length;
    e.participantIds.forEach((id) => { if (b[id] !== undefined) b[id] -= share; });
    if (b[e.payerId] !== undefined) b[e.payerId] += e.amount;
  });
  return b;
}

function computeSettlements(people: Person[], balances: Record<string, number>): Settlement[] {
  const byId = Object.fromEntries(people.map((p) => [p.id, p]));
  const debtors = people
    .filter((p) => balances[p.id] < -0.005)
    .map((p) => ({ person: p, amount: -balances[p.id] }));
  const creditors = people
    .filter((p) => balances[p.id] > 0.005)
    .map((p) => ({ person: p, amount: balances[p.id] }));

  const result: Settlement[] = [];
  let i = 0, j = 0;
  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].amount, creditors[j].amount);
    if (pay > 0.005) result.push({ from: byId[debtors[i].person.id], to: byId[creditors[j].person.id], amount: pay });
    debtors[i].amount -= pay;
    creditors[j].amount -= pay;
    if (debtors[i].amount < 0.005) i++;
    if (creditors[j].amount < 0.005) j++;
  }
  return result;
}

function PersonChip({ person, selected, onClick }: { person: Person; selected: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        borderColor: selected ? person.color : "#E2DDD8",
        background: selected ? person.bg : "#F7F3EE",
        color: selected ? person.color : "#8C8278",
        border: `2px solid ${selected ? person.color : "#E2DDD8"}`,
        borderRadius: 12,
        padding: "8px 4px",
        fontFamily: "DM Sans, sans-serif",
        fontSize: 13,
        fontWeight: 500,
        cursor: "pointer",
        textAlign: "center",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transition: "all 0.15s",
      }}
    >
      <span style={{ fontSize: 18, lineHeight: 1, marginBottom: 3 }}>{person.emoji}</span>
      <span style={{ maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", padding: "0 2px" }}>{person.name}</span>
    </button>
  );
}

function Avatar({ person, size = 44 }: { person: Person; size?: number }) {
  return (
    <div style={{ width: size, height: size, background: person.bg, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>
      {person.emoji}
    </div>
  );
}

type Tab = "agregar" | "gastos" | "balances" | "personas";

export default function Home() {
  const [authed, setAuthed] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const [tab, setTab] = useState<Tab>("agregar");
  const [currency, setCurrency] = useState("$");
  const [tripName, setTripName] = useState("Viaje en familia ✈️");

  const DEFAULT_PEOPLE: Person[] = [
    { id: "p1", name: "Yo", emoji: "🧑", color: "#D4622A", bg: "#FAE9E0" },
    { id: "p2", name: "Abuela", emoji: "👵", color: "#7B5EA7", bg: "#EDE6F5" },
    { id: "p3", name: "Hermana", emoji: "👩", color: "#2A7A4B", bg: "#D0EAD9" },
  ];

  const [people, setPeople] = useState<Person[]>(DEFAULT_PEOPLE);
  const [expenses, setExpenses] = useState<Expense[]>([]);

  // Hydrate from localStorage once on mount
  useEffect(() => {
    if (sessionStorage.getItem("auth") === "1") setAuthed(true);
    try {
      const saved = localStorage.getItem("splitwise_v1");
      if (saved) {
        const data = JSON.parse(saved);
        if (data.people) setPeople(data.people);
        if (data.expenses) setExpenses(data.expenses);
        if (data.currency) setCurrency(data.currency);
        if (data.tripName) setTripName(data.tripName);
      }
    } catch { /* ignore corrupted data */ }
    setHydrated(true);
  }, []);

  // Persist to localStorage on every change (after hydration)
  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("splitwise_v1", JSON.stringify({ people, expenses, currency, tripName }));
  }, [people, expenses, currency, tripName, hydrated]);

  const [desc, setDesc] = useState("");
  const [amount, setAmount] = useState("");
  const [payerId, setPayerId] = useState<string | null>(null);
  const [participantIds, setParticipantIds] = useState<Set<string>>(new Set());

  const [newName, setNewName] = useState("");
  const [newEmoji, setNewEmoji] = useState("🧑");
  const [editingPerson, setEditingPerson] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  const toggleParticipant = useCallback((id: string) => {
    setParticipantIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  function addExpense() {
    if (!desc.trim()) return alert("Escribe una descripción");
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) return alert("Ingresa un monto válido");
    if (!payerId) return alert("Selecciona quién pagó");
    if (participantIds.size === 0) return alert("Selecciona entre quiénes se divide");
    setExpenses((prev) => [...prev, { id: genId(), desc: desc.trim(), amount: amt, payerId, participantIds: [...participantIds], currency }]);
    setDesc(""); setAmount(""); setPayerId(null); setParticipantIds(new Set());
  }

  function addPerson() {
    if (!newName.trim()) return alert("Ingresa un nombre");
    const idx = people.length % PALETTE.length;
    setPeople((prev) => [...prev, { id: genId(), name: newName.trim(), emoji: newEmoji, ...PALETTE[idx] }]);
    setNewName(""); setNewEmoji("🧑");
  }

  function removePerson(id: string) {
    setExpenses((prev) =>
      prev.filter((e) => e.payerId !== id)
        .map((e) => ({ ...e, participantIds: e.participantIds.filter((p) => p !== id) }))
        .filter((e) => e.participantIds.length > 0)
    );
    setPeople((prev) => prev.filter((p) => p.id !== id));
    if (payerId === id) setPayerId(null);
    setParticipantIds((prev) => { const n = new Set(prev); n.delete(id); return n; });
  }

  function savePersonName(id: string) {
    if (!editName.trim()) return;
    setPeople((prev) => prev.map((p) => p.id === id ? { ...p, name: editName.trim() } : p));
    setEditingPerson(null);
  }

  const byId = Object.fromEntries(people.map((p) => [p.id, p]));
  const balances = computeBalances(people, expenses);
  const settlements = computeSettlements(people, balances);
  const totalSpent = expenses.reduce((s, e) => s + e.amount, 0);
  const fmt = (n: number, curr = currency) =>
    `${curr}${Math.abs(n).toLocaleString("es", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const chipCols = people.length <= 3 ? `repeat(3, 1fr)` : people.length === 4 ? `repeat(4, 1fr)` : `repeat(3, 1fr)`;

  const tabLabels: Record<Tab, string> = { agregar: "＋ Agregar", gastos: "📋 Gastos", balances: "⚖️ Balance", personas: "👥 Personas" };

  const s = {
    sand: "#F7F3EE", ink: "#1A1612", muted: "#8C8278", accent: "#D4622A",
    border: "#E2DDD8", card: "#FFFFFF", green: "#2A7A4B",
  };

  if (!hydrated) return null; // prevent SSR mismatch
  if (!authed) return <LoginScreen onLogin={() => setAuthed(true)} />;

  return (
    <div style={{ maxWidth: 480, margin: "0 auto", minHeight: "100vh", display: "flex", flexDirection: "column", fontFamily: "DM Sans, sans-serif" }}>

      {/* Header */}
      <header style={{ background: s.ink, color: "white", padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div
            style={{ fontSize: 10, color: "#aaa", textTransform: "uppercase", letterSpacing: "1px", marginBottom: 4, outline: "none", cursor: "text" }}
            contentEditable suppressContentEditableWarning
            onBlur={(e) => setTripName(e.currentTarget.textContent || tripName)}
          >
            {tripName}
          </div>
          <h1 style={{ fontSize: 18, fontWeight: 600 }}>Divisor de Gastos</h1>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <select value={currency} onChange={(e) => setCurrency(e.target.value)}
            style={{ fontSize: 12, background: "rgba(255,255,255,0.1)", color: "white", border: "1px solid rgba(255,255,255,0.2)", borderRadius: 8, padding: "4px 8px", cursor: "pointer" }}>
            {CURRENCIES.map((c) => <option key={c} value={c} style={{ color: "#000" }}>{c}</option>)}
          </select>
          <button
            onClick={() => { sessionStorage.removeItem("auth"); setAuthed(false); }}
            style={{ fontSize: 11, color: "#aaa", background: "none", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 8, padding: "4px 8px", cursor: "pointer", fontFamily: "DM Sans, sans-serif" }}
            title="Cerrar sesión"
          >
            Salir
          </button>
          <span style={{ fontSize: 26 }}>🧳</span>
        </div>
      </header>

      {/* Tabs */}
      <div style={{ display: "flex", background: s.card, borderBottom: `1px solid ${s.border}` }}>
        {(Object.keys(tabLabels) as Tab[]).map((t) => (
          <button key={t} onClick={() => setTab(t)} style={{
            flex: 1, padding: "13px 4px", fontSize: 11.5, fontWeight: 500,
            color: tab === t ? s.accent : s.muted, background: "none",
            border: "none", borderBottom: `2px solid ${tab === t ? s.accent : "transparent"}`,
            cursor: "pointer", fontFamily: "DM Sans, sans-serif", transition: "color 0.15s",
          }}>
            {tabLabels[t]}
          </button>
        ))}
      </div>

      {/* Body */}
      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>

        {/* ── AGREGAR ── */}
        {tab === "agregar" && (
          <div style={{ background: s.card, borderRadius: 16, padding: 20, border: `1px solid ${s.border}` }}>
            <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Nuevo gasto</h2>

            <label style={{ display: "block", fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", color: s.muted, marginBottom: 6 }}>Descripción</label>
            <input
              style={{ width: "100%", padding: "10px 14px", border: `1.5px solid ${s.border}`, borderRadius: 10, fontFamily: "DM Sans, sans-serif", fontSize: 15, background: s.sand, outline: "none", marginBottom: 14, boxSizing: "border-box" }}
              placeholder="Ej: Cena en restaurante"
              value={desc} onChange={(e) => setDesc(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addExpense()}
              onFocus={(e) => (e.target.style.borderColor = s.accent)}
              onBlur={(e) => (e.target.style.borderColor = s.border)}
            />

            <label style={{ display: "block", fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", color: s.muted, marginBottom: 6 }}>Monto</label>
            <div style={{ display: "flex", alignItems: "center", border: `1.5px solid ${s.border}`, borderRadius: 10, background: s.sand, marginBottom: 14, padding: "10px 14px", gap: 8 }}>
              <span style={{ color: s.muted, fontWeight: 500 }}>{currency}</span>
              <input
                type="number" min="0" step="0.01"
                style={{ flex: 1, border: "none", background: "transparent", fontFamily: "DM Sans, sans-serif", fontSize: 15, outline: "none" }}
                placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addExpense()}
              />
            </div>

            <label style={{ display: "block", fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", color: s.muted, marginBottom: 6 }}>¿Quién pagó?</label>
            <div style={{ display: "grid", gridTemplateColumns: chipCols, gap: 8, marginBottom: 14 }}>
              {people.map((p) => <PersonChip key={p.id} person={p} selected={payerId === p.id} onClick={() => setPayerId(p.id)} />)}
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
              <label style={{ fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", color: s.muted }}>¿Entre quiénes se divide?</label>
              <button onClick={() => setParticipantIds(new Set(people.map((p) => p.id)))}
                style={{ fontSize: 11, color: s.accent, background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>
                Todos
              </button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: chipCols, gap: 8, marginBottom: 20 }}>
              {people.map((p) => <PersonChip key={p.id} person={p} selected={participantIds.has(p.id)} onClick={() => toggleParticipant(p.id)} />)}
            </div>

            <button onClick={addExpense}
              style={{ width: "100%", padding: 13, background: s.accent, color: "white", border: "none", borderRadius: 12, fontFamily: "DM Sans, sans-serif", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>
              Agregar gasto
            </button>
          </div>
        )}

        {/* ── GASTOS ── */}
        {tab === "gastos" && (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12, fontSize: 13, color: s.muted }}>
              <span>Total gastado</span>
              <span style={{ fontFamily: "DM Mono, monospace", fontWeight: 600, color: s.ink }}>{fmt(totalSpent)}</span>
            </div>
            {expenses.length === 0 ? (
              <div style={{ textAlign: "center", color: s.muted, padding: "48px 20px" }}>
                <div style={{ fontSize: 40, marginBottom: 8 }}>🧾</div>
                <p style={{ fontSize: 14 }}>No hay gastos aún.<br />¡Agrega el primero!</p>
              </div>
            ) : (
              [...expenses].reverse().map((e) => {
                const payer = byId[e.payerId];
                return (
                  <div key={e.id} style={{ display: "flex", alignItems: "center", background: s.card, borderRadius: 12, padding: "14px 16px", marginBottom: 10, border: `1px solid ${s.border}` }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 14, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e.desc}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 3 }}>
                        {payer && <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: payer.color, flexShrink: 0 }} />}
                        <span style={{ fontSize: 12, color: s.muted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          Pagó {payer?.name} · {e.participantIds.map((id) => byId[id]?.name).filter(Boolean).join(", ")}
                        </span>
                      </div>
                    </div>
                    <span style={{ fontFamily: "DM Mono, monospace", fontSize: 15, fontWeight: 500, margin: "0 12px" }}>{fmt(e.amount, e.currency)}</span>
                    <button onClick={() => deleteExpense(e.id)}
                      style={{ background: "none", border: "none", cursor: "pointer", color: s.muted, fontSize: 16, padding: 4 }}>✕</button>
                  </div>
                );
              })
            )}
          </>
        )}

        {/* ── BALANCES ── */}
        {tab === "balances" && (
          <>
            <div style={{ fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.8px", color: s.muted, marginBottom: 10 }}>Resumen por persona</div>
            {people.map((p) => {
              const b = balances[p.id] ?? 0;
              const color = b > 0.005 ? s.green : b < -0.005 ? "#C0392B" : s.muted;
              const label = b > 0.005 ? `Le deben ${fmt(b)}` : b < -0.005 ? `Debe ${fmt(-b)}` : "Está al día";
              return (
                <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 14, background: s.card, borderRadius: 12, padding: 16, marginBottom: 10, border: `1px solid ${s.border}` }}>
                  <Avatar person={p} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{p.name}</div>
                    <div style={{ fontSize: 12, color, marginTop: 2 }}>{label}</div>
                  </div>
                  <span style={{ fontFamily: "DM Mono, monospace", fontSize: 16, fontWeight: 500, color }}>
                    {b >= 0 ? "+" : ""}{fmt(b)}
                  </span>
                </div>
              );
            })}

            <div style={{ fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.8px", color: s.muted, marginBottom: 10, marginTop: 24 }}>Cómo saldar cuentas</div>
            <div style={{ background: s.card, borderRadius: 16, padding: 18, border: `1px solid ${s.border}` }}>
              {settlements.length === 0 ? (
                <p style={{ textAlign: "center", padding: 16, fontSize: 14, color: expenses.length > 0 ? s.green : s.muted }}>
                  {expenses.length > 0 ? "✅ ¡Todos están al día!" : "Agrega gastos para ver cómo saldar"}
                </p>
              ) : (
                settlements.map((st, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: i < settlements.length - 1 ? `1px solid ${s.border}` : "none", fontSize: 14 }}>
                    <span style={{ fontWeight: 600 }}>{st.from.emoji} {st.from.name}</span>
                    <span style={{ flex: 1, textAlign: "center", color: s.muted, fontSize: 18 }}>→</span>
                    <span style={{ fontWeight: 600 }}>{st.to.emoji} {st.to.name}</span>
                    <span style={{ fontFamily: "DM Mono, monospace", fontWeight: 500, color: s.accent }}>{fmt(st.amount)}</span>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {/* ── PERSONAS ── */}
        {tab === "personas" && (
          <>
            <div style={{ fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.8px", color: s.muted, marginBottom: 10 }}>Participantes</div>
            {people.map((p) => (
              <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 12, background: s.card, borderRadius: 12, padding: "12px 14px", marginBottom: 10, border: `1px solid ${s.border}` }}>
                <Avatar person={p} size={40} />
                {editingPerson === p.id ? (
                  <input autoFocus
                    style={{ flex: 1, padding: "6px 10px", border: `1.5px solid ${s.accent}`, borderRadius: 8, fontSize: 14, fontFamily: "DM Sans, sans-serif", outline: "none" }}
                    value={editName} onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") savePersonName(p.id); if (e.key === "Escape") setEditingPerson(null); }}
                    onBlur={() => savePersonName(p.id)}
                  />
                ) : (
                  <span style={{ flex: 1, fontSize: 14, fontWeight: 600 }}>{p.name}</span>
                )}
                <button onClick={() => { setEditingPerson(p.id); setEditName(p.name); }}
                  style={{ fontSize: 12, padding: "4px 8px", border: `1px solid ${s.border}`, borderRadius: 8, background: "none", cursor: "pointer", color: s.muted }}>✏️</button>
                <button onClick={() => removePerson(p.id)}
                  style={{ fontSize: 12, padding: "4px 8px", border: `1px solid ${s.border}`, borderRadius: 8, background: "none", cursor: "pointer", color: "#C0392B" }}>✕</button>
              </div>
            ))}

            <div style={{ background: s.card, borderRadius: 16, padding: 18, border: `1px solid ${s.border}`, marginTop: 16 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Agregar persona</h3>
              <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
                {EMOJIS.map((em) => (
                  <button key={em} onClick={() => setNewEmoji(em)}
                    style={{ fontSize: 18, width: 36, height: 36, borderRadius: 8, border: `2px solid ${newEmoji === em ? s.accent : s.border}`, background: newEmoji === em ? "#FAE9E0" : s.sand, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {em}
                  </button>
                ))}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  style={{ flex: 1, padding: "10px 14px", border: `1.5px solid ${s.border}`, borderRadius: 10, fontFamily: "DM Sans, sans-serif", fontSize: 14, background: s.sand, outline: "none" }}
                  placeholder="Nombre"
                  value={newName} onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addPerson()}
                  onFocus={(e) => (e.target.style.borderColor = s.accent)}
                  onBlur={(e) => (e.target.style.borderColor = s.border)}
                />
                <button onClick={addPerson}
                  style={{ padding: "10px 16px", background: s.accent, color: "white", border: "none", borderRadius: 10, fontFamily: "DM Sans, sans-serif", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                  Agregar
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );

  function deleteExpense(id: string) {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }
}
