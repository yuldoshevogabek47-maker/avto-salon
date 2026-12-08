import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api, tokenOl, tokenSaqla } from "../api.js";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [yuklanmoqda, setYuklanmoqda] = useState(!!tokenOl());

  // Sahifa yangilanganda token bo'yicha foydalanuvchini tiklaydi
  useEffect(() => {
    if (!tokenOl()) return;
    api("/auth/me")
      .then((d) => setUser(d.user))
      .catch(() => tokenSaqla(null))
      .finally(() => setYuklanmoqda(false));
  }, []);

  const chiqishLokal = useCallback(() => { tokenSaqla(null); setUser(null); }, []);
  useEffect(() => {
    window.addEventListener("auth:chiqish", chiqishLokal);
    return () => window.removeEventListener("auth:chiqish", chiqishLokal);
  }, [chiqishLokal]);

  async function kirish(email, parol) {
    const d = await api("/auth/login", { method: "POST", body: { email, parol } });
    tokenSaqla(d.token);
    setUser(d.user);
  }
  async function royxatdanOtish(ism, email, parol) {
    const d = await api("/auth/register", { method: "POST", body: { ism, email, parol } });
    tokenSaqla(d.token);
    setUser(d.user);
  }
  async function chiqish() {
    try { await api("/auth/logout", { method: "POST" }); } catch {}
    chiqishLokal();
  }

  return (
    <AuthContext.Provider value={{ user, yuklanmoqda, kirish, royxatdanOtish, chiqish }}>
      {children}
    </AuthContext.Provider>
  );
}
