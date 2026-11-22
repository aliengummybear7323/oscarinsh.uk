// The only setting: where the signup endpoint lives (must also match connect-src in index.html).
const API = "https://radius.k1ml.org/signup-api";

const f = document.getElementById("f");
const msg = document.getElementById("msg");
const btn = f.querySelector("button");

function show(text, isErr) {
  msg.textContent = text;
  msg.className = isErr ? "err" : "";
  msg.hidden = false;
}

// Invite links look like https://site/#invite=CODE (the fragment never reaches any server log).
const code = new URLSearchParams(location.hash.slice(1)).get("invite");
if (code) {
  f.invite.value = code;
  history.replaceState(null, "", location.pathname + location.search);
}

f.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (f.password.value !== f.confirm.value) return show("The passwords don't match.", true);
  btn.disabled = true;
  try {
    const r = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },   // keeps this a simple CORS request
      body: [f.invite.value.trim(), f.username.value.trim(), f.password.value].join("\n"),
      cache: "no-store",
      referrerPolicy: "no-referrer",
    });
    const text = (await r.text()).trim();
    if (!r.ok) throw new Error(text || "Error " + r.status);
    f.reset();
    f.hidden = true;
    show("Login created. Connect to the WiFi network and sign in with your username and password.");
  } catch (err) {
    show(err instanceof TypeError ? "Couldn't reach the server. Check your connection and try again." : err.message, true);
  } finally {
    btn.disabled = false;
  }
});
