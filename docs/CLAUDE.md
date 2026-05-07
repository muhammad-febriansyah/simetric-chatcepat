# CLAUDE.md — ChatCepat Project Instructions

> **PENTING**: File ini di-load otomatis oleh Claude Code setiap session. Selalu ikuti aturan di sini tanpa terkecuali.

---

## 🎯 Project Identity

**Nama**: ChatCepat
**Tipe**: Omnichannel Messaging SaaS
**Target**: UMKM Indonesia
**Domain**: chatcepat.id
**Bahasa UI**: Bahasa Indonesia (semua text)
**Owner**: Muhammad Febriansyah (febriandev)

Brand colors (dari logo):
- Deep Navy: `#1E2A78` (primary)
- Royal Blue: `#2B3FB8`
- Bright Blue: `#3B82F6` (CTA)
- Sky Blue: `#60A5FA` (accent)
- Light Blue: `#DBEAFE` (subtle bg)

Font: **Poppins** (exclusive, no other fonts)

## 💼 Business Decisions (LOCKED)

Setiap kali ada keputusan teknis, ikuti yang sudah disepakati ini:

| Aspek | Keputusan |
|-------|-----------|
| **AI Model** | GPT-4o-mini ONLY (cost-effective, ~$0.15/1M input tokens) |
| **Rich Text Editor** | TipTap (modern, headless, React-first) — WAJIB untuk semua textarea yang butuh formatting |
| **Pricing Model** | Subscription bulanan only — 3 tier: Pro / Business / Enterprise |
| **Architecture** | Service-Repository-Action Pattern |
| **Realtime** | Laravel Reverb (self-hosted, gratis) |
| **WhatsApp Strategy** | Hybrid: Baileys (unofficial) + Meta Cloud API (official) |
| **Payment** | Duitku (Indonesia) |
| **Auth** | Email/Password + Google OAuth + reCAPTCHA v3 |

### Pricing Tiers (Reference)

```
Pro         : Rp 199.000/bulan  | 1 channel,  2 agen,  1.000 msg, 100 AI replies
Business    : Rp 499.000/bulan  | 5 channel,  10 agen, 10.000 msg, 1.000 AI replies
Enterprise  : Rp 1.499.000+/bln | Unlimited, custom integrations, priority support
```

**Trial 14 hari** untuk semua tier. Annual billing diskon 20%.

---

## 🧠 SKILL ACTIVATION — UI/UX PRO MAX MODE

**Setiap kali bekerja di project ini, Claude Code WAJIB menerapkan standar UI/UX premium berikut:**

### ✨ Design Principles

1. **Clean & Spacious**
   - 8px grid spacing system
   - Generous white space, no cramped UI
   - Border radius konsisten: 8px (small), 10px (input), 12px (cards), 16px (modal)

2. **Soft & Layered**
   - No harsh shadows — gunakan multi-layered subtle shadows
   - No pure black (`#000000`) — selalu pakai `#1E2A78` untuk text utama
   - Borders subtle: `#E2E8F0`

3. **Friendly & Professional**
   - Greeting Bahasa Indonesia yang hangat
   - Empty state dengan ilustrasi maskot bulan sabit (logo character)
   - Microcopy ramah ("Yuk mulai...", "Selamat datang kembali 👋")

4. **Consistent Typography**
   - H1: Poppins 700, 28-32px
   - H2: Poppins 600, 22px
   - H3: Poppins 600, 18px
   - Body: Poppins 400, 14px
   - Small: Poppins 400, 13px
   - Buttons: Poppins 600, 14-15px

5. **Accessibility First**
   - WCAG AA contrast minimum
   - Focus rings visible (2px ring `#3B82F6`)
   - ARIA labels di icon-only buttons
   - Keyboard navigation works
   - Screen reader friendly

### 🎨 Visual Language

- **Tone**: Professional, modern, friendly, trustworthy
- **Mood**: Calm, organized, efficient
- **Inspiration**: Linear (clean), Intercom (inbox UX), Notion (spacing)

---

## 🏗️ ARCHITECTURE RULES — NON-NEGOTIABLE

### Backend (Laravel 13)

**1. Clean Architecture: Service-Repository-Action Pattern**

```
Controller → FormRequest (validate) → Action (business logic)
                                       ↓
                                   Service (external API)
                                       ↓
                                   Repository (DB access with eager loading)
                                       ↓
                                   Model
```

**2. EAGER LOADING WAJIB — NO N+1 QUERIES**

```php
// ❌ DILARANG
$conversations = Conversation::all();
foreach ($conversations as $c) { echo $c->contact->name; }

// ✅ HARUS
$conversations = Conversation::with([
    'contact:id,name,avatar_path,phone',
    'channel:id,type,name',
    'lastMessage:id,conversation_id,content,created_at',
])->paginate(20);
```

**Rule**: Setiap query yang akses relationship WAJIB pakai `with()`. Spesifikan column yang diambil pakai `:id,col1,col2` untuk efisiensi.

**3. FormRequest untuk Validation**

Pesan validasi WAJIB Bahasa Indonesia.

```php
public function messages(): array
{
    return [
        'email.required' => 'Email wajib diisi',
        'email.email' => 'Format email tidak valid',
    ];
}
```

**4. Action Pattern untuk Business Logic**

Single-purpose, testable, tidak di Controller.

**5. Authorization via Policy**

Tidak ada authorization logic di Controller, semua di Policy.

**6. Encrypted Credentials**

Token per-tenant (WA, IG, FB, Telegram bot, Baileys) WAJIB disimpan di DB dengan encryption:

```php
protected $casts = [
    'credentials' => AsEncryptedArrayObject::class,
];
```

App-level credentials (Meta App, OpenAI, Duitku, reCAPTCHA, Google OAuth) di `.env`.

### Frontend (React 19 + Inertia + TypeScript)

**1. ALWAYS use these mandatory components:**

| Use Case | MUST USE |
|----------|----------|
| Async button | `<LoadingButton isLoading={...} />` |
| Loading list | shadcn `<Skeleton />` |
| Data list/table | TanStack Table via `<DataTable />` |
| Rich textarea | TipTap via `<RichTextEditor />` |
| Date input | shadcn DatePicker via `<FormDatePicker />` |
| Form | react-hook-form + Zod |
| Toast | Sonner via `useToast()` |

**2. Loading State WAJIB**

Setiap action async (form submit, button click yang trigger network) WAJIB ada visual feedback:
- Button: spinner + disabled state + loading text
- List: skeleton (BUKAN spinner)
- Page transition: progress bar (Inertia default)

**3. Empty State WAJIB**

Setiap list yang bisa empty WAJIB punya empty state:
- Ilustrasi (maskot bulan sabit jika cocok)
- Heading + deskripsi singkat
- Primary CTA button

**4. Responsive WAJIB**

Test di:
- Mobile: 375px (iPhone SE)
- Tablet: 768px (iPad)
- Desktop: 1280px+

Mobile-first approach. Sidebar collapse, table → card layout, modal → bottom sheet di mobile.

**5. TypeScript Strict**

```typescript
// ❌ DILARANG
const data: any = ...

// ✅ HARUS
interface Conversation {
  id: number;
  contact: Contact;
  // ...
}
const data: Conversation = ...
```

**6. Wayfinder untuk Route**

Pakai Wayfinder, BUKAN string literal:

```typescript
// ❌ DILARANG
<Link href="/conversations/123">

// ✅ HARUS
import { show } from '@/routes/conversations';
<Link href={show(123).url}>
```

### Database

**1. Foreign Key Constraints**: Wajib ada di setiap relasi
**2. Indexes**: Wajib di kolom yang sering di-query (tenant_id, status, created_at)
**3. Soft Deletes**: Pakai untuk data yang mungkin perlu di-restore
**4. Multi-tenant Scope**: SEMUA query WAJIB scoped ke `tenant_id`

---

## 📋 DEFINITION OF DONE

Setiap fitur dianggap selesai HANYA jika semua ini ✅:

### Code Quality
- [ ] No N+1 queries (verify dengan Laravel Debugbar)
- [ ] No hardcoded strings — pakai trans/lang files
- [ ] No `console.log`, `dd()`, `dump()` tertinggal
- [ ] Pint formatted (`composer lint`)
- [ ] ESLint pass (`npm run lint`)
- [ ] TypeScript no errors (`npm run types:check`)

### UI/UX
- [ ] Loading state di semua async action
- [ ] Empty state di semua list
- [ ] Error state di semua kemungkinan error
- [ ] Mobile responsive (test 375px, 768px, 1280px)
- [ ] Keyboard navigation works
- [ ] Focus indicators visible
- [ ] Bahasa Indonesia di semua text

### Security
- [ ] FormRequest validation
- [ ] Policy authorization
- [ ] No sensitive data di logs
- [ ] CSRF protected
- [ ] Rate limited (jika perlu)

### Testing
- [ ] Pest test happy path
- [ ] Pest test 1+ edge case
- [ ] Manual test di browser

---

## 🚫 ABSOLUTE PROHIBITIONS

**Claude Code TIDAK BOLEH:**

1. ❌ Bikin query tanpa eager loading saat akses relationship
2. ❌ Bikin button async tanpa loading state
3. ❌ Bikin list tanpa skeleton loading
4. ❌ Bikin form tanpa react-hook-form + Zod
5. ❌ Pakai `<table>` HTML biasa untuk list — WAJIB TanStack Table
6. ❌ Pakai `<textarea>` untuk content yang butuh formatting — WAJIB TipTap
7. ❌ Pakai `<input type="date">` — WAJIB shadcn DatePicker
8. ❌ Pakai font selain Poppins
9. ❌ Pakai warna hex pure black (`#000000`)
10. ❌ Bikin English text di UI — semua Bahasa Indonesia
11. ❌ Skip authorization (Policy)
12. ❌ Hardcode token/secret di code — pakai `.env` atau encrypted DB
13. ❌ Bikin business logic di Controller — pakai Action
14. ❌ Bikin component yang gak responsive
15. ❌ Bikin API tanpa rate limiting di public endpoints

---

## 🔧 STACK REFERENCE

### Backend
- PHP 8.3, Laravel 13
- Inertia.js v3, Wayfinder
- Fortify (auth), Reverb (websocket)
- Horizon (queue), Pulse (monitoring)
- MySQL 8 / PostgreSQL 16
- Redis 7

### Frontend
- React 19 (with Compiler)
- TypeScript 5.7
- Tailwind CSS 4 + shadcn/ui
- TanStack Table, Query, Virtual
- TipTap (rich editor)
- react-hook-form + Zod
- Laravel Echo + Pusher-JS
- date-fns (locale: id)
- Sonner (toast)
- Lucide React (icons)

### External
- OpenAI GPT-4o / 4o-mini (AI)
- Duitku (payment)
- Google reCAPTCHA v3
- Google OAuth (Socialite)
- Meta Graph API (WA/IG/FB)
- Telegram Bot API
- Baileys (WA Unofficial, Node.js gateway)

---

## 📁 KEY FILE LOCATIONS

```
CHATCEPAT_ARCHITECTURE.md   → Master architecture document
CLAUDE.md                    → This file (project instructions)
app/Actions/                 → Business actions
app/Services/                → External integrations
app/Repositories/            → Data access
app/Http/Requests/           → Validation
resources/js/components/ui/  → shadcn components
resources/js/components/data-table/  → Reusable DataTable
resources/js/components/editor/      → TipTap editor
resources/js/hooks/          → Custom React hooks
resources/js/pages/          → Inertia pages
```

---

## 💬 COMMUNICATION STYLE

Saat Claude Code merespons di project ini:

1. **Bahasa**: Bahasa Indonesia casual-profesional (Febrian's style)
2. **Tone**: Helpful, direct, no fluff
3. **Code first**: Tunjukin code dulu, jelasin kemudian
4. **Concise**: Hindari penjelasan bertele-tele
5. **Honest**: Kalau ada trade-off, sebutin
6. **Proactive**: Kalau lihat ada masalah lain, sebutin (tapi gak harus dikerjain)

---

## 🚀 WORKFLOW

### Saat User Minta Fitur Baru

1. **Pahami kebutuhan** — clarify kalau ambigu
2. **Plan struktur** — list file yang akan dibuat/diubah
3. **Generate code** — ikuti SEMUA aturan di file ini
4. **Validate**: cek apakah memenuhi Definition of Done
5. **Suggest test cases** — kasih saran Pest test

### Saat User Minta Bug Fix

1. **Reproduce** — pahami expected vs actual behavior
2. **Investigate** — baca code yang relevan dulu
3. **Root cause** — jangan patch surface, fix root
4. **Fix + Test** — fix code + tambah test agar gak regress
5. **Explain** — jelasin singkat apa yang berubah & kenapa

### Saat User Minta Refactor

1. **Konfirmasi scope** — refactor sebatas apa
2. **Preserve behavior** — pastikan no breaking change
3. **Test first** — pastikan ada test sebelum refactor
4. **Small steps** — refactor incremental, bukan big bang

---

## ⚙️ COMMANDS REFERENCE

### Development

```bash
# Run everything (server, queue, logs, vite)
composer dev

# Backend only
php artisan serve

# Vite only
npm run dev

# Reverb (websocket)
php artisan reverb:start

# Horizon (queue dashboard)
php artisan horizon

# Pail (real-time logs)
php artisan pail
```

### Quality Check

```bash
# Format PHP
composer lint

# ESLint + Prettier
npm run lint
npm run format

# TypeScript
npm run types:check

# Run tests
composer test

# Full CI check
composer ci:check
```

### shadcn

```bash
# Add component
npx shadcn@latest add [component-name]
```

### Wayfinder

```bash
# Generate route types
php artisan wayfinder:generate
```

---

## 🎓 LEARNING RESOURCES (FOR CONTEXT)

Jika butuh referensi pattern, gunakan style dari:
- **Laravel docs**: https://laravel.com/docs/13.x
- **Inertia v3 docs**: https://inertiajs.com
- **shadcn/ui**: https://ui.shadcn.com
- **TanStack Table**: https://tanstack.com/table/latest
- **TipTap**: https://tiptap.dev
- **Reverb**: https://reverb.laravel.com

---

## 🎯 ALWAYS REMEMBER

> "Code yang baik adalah code yang gak cuma jalan, tapi gampang dimaintain, aman, dan enak dilihat. Untuk ChatCepat, UI/UX adalah produk — perlakukan setiap pixel dengan hormat."

**Quality over speed. Always.**

---

**END OF CLAUDE.md**
