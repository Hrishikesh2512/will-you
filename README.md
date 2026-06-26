# Will You? 💌

A tiny, beautiful, **deploy-anywhere** website that asks someone a question they
*can't* say no to. You fill in a quick form, get a magic link, and send it to the
person you like. When they open it:

1. 🌸 A soft, animated, floating-hearts world greets them by name
2. 💌 An envelope they tap to open
3. 💕 Your personal message reveals itself
4. ❓ The big question — with a **Yes** and a **No** button…
5. 😅 …except the **No** button runs away, shrinks, and begs — it can be pressed
   but never actually *chosen*. **Yes** keeps growing → 🎉 confetti celebration.

No backend, no database, no tracking. Everything you type lives **inside the link
itself** (base64 in the URL), so it works on any static host.

---

## Quick start (test locally)

```bash
cd will-you
python3 -m http.server 8000
# open http://localhost:8000
```

The first screen is the **builder**. Fill it in → copy your link → that link is
what you send.

---

## Deploy to GitHub Pages (free, ~2 minutes)

1. Create a new GitHub repo (e.g. `will-you`) and push these files:

   ```bash
   git add .
   git commit -m "Will You? site"
   git branch -M main
   git remote add origin https://github.com/<your-username>/will-you.git
   git push -u origin main
   ```

2. On GitHub: **Settings → Pages → Build and deployment**
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` / `/ (root)` → **Save**

3. Wait ~1 minute. Your site is live at:

   ```
   https://<your-username>.github.io/will-you/
   ```

4. Open that URL, fill in the form, copy the generated link, and **send it to her/him**. 💝

> Works exactly the same on Netlify, Vercel, Cloudflare Pages, or any static
> host — just drop the folder in.

---

## Customize

| What | Where |
|------|-------|
| Colors / gradient | `style.css` → `:root` variables at the top |
| The "No" button's begging lines | `script.js` → `noTexts` array |
| Default question & fallback message | `script.js` → `runRecipient()` defaults |
| Fonts | `<link>` in `index.html` (Google Fonts) |

Enjoy — and good luck. 🍀💞
