(() => {
  "use strict";
  const API_BASE = (document.documentElement.dataset.pinApiBase || "").replace(/\/$/, "");
  const tokenKey = "navith_pin_session";
  const form = document.getElementById("navithPinForm");
  const input = document.getElementById("navithPinInput");
  const button = document.getElementById("navithPinSubmit");
  const error = document.getElementById("navithPinError");
  if (!form || !input || !button || !error) return;
  const endpoint = (path) => API_BASE + "/api/security/" + path;
  const unlock = () => { document.body.classList.remove("pin-locked"); input.value = ""; error.textContent = ""; };
  const checkSession = async () => {
    const token = sessionStorage.getItem(tokenKey);
    if (!token) return;
    try {
      const r = await fetch(endpoint("session"), { headers: { Authorization: "Bearer " + token }, cache: "no-store" });
      if (!r.ok) throw new Error("expired");
      unlock();
    } catch { sessionStorage.removeItem(tokenKey); }
  };
  document.body.classList.add("pin-locked");
  checkSession();
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const pin = input.value.trim();
    if (!/^\d{6}$/.test(pin)) { error.textContent = "Enter all 6 digits."; return; }
    button.disabled = true; button.textContent = "Verifying…"; error.textContent = "";
    try {
      const r = await fetch(endpoint("verify-pin"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pin }), cache: "no-store" });
      const data = await r.json().catch(() => ({}));
      if (!r.ok || !data.ok || !data.token) { error.textContent = data.error || "Invalid or expired PIN."; input.value = ""; input.focus(); return; }
      sessionStorage.setItem(tokenKey, data.token); unlock();
    } catch { error.textContent = "Security service unavailable. Please try again later."; }
    finally { button.disabled = false; button.textContent = "Unlock Expense Tracker"; }
  });
})();