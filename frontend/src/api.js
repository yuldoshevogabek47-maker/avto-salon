// Backend bilan aloqa uchun yagona joy. React bazaga bevosita ulanmaydi.
const TOKEN_KALIT = "token";

export const tokenOl = () => { try { return localStorage.getItem(TOKEN_KALIT); } catch { return null; } };
export const tokenSaqla = (t) => { try { t ? localStorage.setItem(TOKEN_KALIT, t) : localStorage.removeItem(TOKEN_KALIT); } catch {} };

export async function api(yol, { method = "GET", body, signal } = {}) {
  const token = tokenOl();
  let javob;
  try {
    javob = await fetch("/api" + yol, {
      method,
      signal,
      headers: { ...(body && { "Content-Type": "application/json" }), ...(token && { Authorization: "Bearer " + token }) },
      body: body && JSON.stringify(body),
    });
  } catch (e) {
    if (e.name === "AbortError") throw e;
    const x = new Error("Serverga ulanib bo'lmadi. Backend ishga tushganini tekshiring.");
    x.status = 0;
    throw x;
  }
  const data = await javob.json().catch(() => ({}));
  if (!javob.ok) {
    // Token eskirgan bo'lsa, foydalanuvchi avtomatik tizimdan chiqariladi
    if (javob.status === 401 && token && !yol.startsWith("/auth/login") && !yol.startsWith("/auth/register")) {
      window.dispatchEvent(new Event("auth:chiqish"));
    }
    const x = new Error(data.xato || "Xatolik yuz berdi");
    x.status = javob.status;
    throw x;
  }
  return data;
}
