# ChatCepat — Master Architecture & Flow Document

> **Versi**: 1.0
> **Tanggal**: 8 Mei 2026
> **Stack**: Laravel 13 + Inertia v3 + React 19 + TypeScript + Tailwind 4 + shadcn/ui
> **Owner**: Muhammad Febriansyah
> **Domain**: chatcepat.id

---

## 1. Product Overview

**ChatCepat** adalah platform omnichannel messaging SaaS untuk UMKM Indonesia yang menyatukan WhatsApp (official & unofficial), Instagram DM, Facebook Messenger, dan Telegram Bot ke dalam satu inbox kolaboratif.

### 1.1 Target User

- UMKM, toko online, F&B, jasa di Indonesia
- Tim customer service kecil-menengah (1-50 agen)
- Bisnis yang butuh broadcast & automation tanpa ribet

### 1.2 Kompetitor

- Qontak (mahal, enterprise-focused)
- Bales Otomatis (UMKM-focused, fitur basic)
- Wati (global, mahal di Indonesia)

### 1.3 Diferensiasi ChatCepat

- Harga lebih affordable, fokus UMKM Indonesia
- UI lebih modern, friendly mascot identity
- Hybrid official + unofficial WA (fleksibel)
- AI auto-reply built-in (powered by GPT-4o-mini)
- Bahasa Indonesia first

### 1.4 Pricing Model — Subscription Only

ChatCepat pakai **subscription bulanan** dengan 3 tier:

| Tier | Target | Harga/bulan (estimasi) | Quota |
|------|--------|-----------------------|-------|
| **Pro** | UMKM kecil, solo seller | Rp 199.000 | 1 channel, 2 agen, 1.000 pesan/bulan, AI 100 reply/bulan |
| **Business** | UMKM menengah, tim CS kecil | Rp 499.000 | 5 channel, 10 agen, 10.000 pesan/bulan, AI 1.000 reply/bulan, broadcast |
| **Enterprise** | Bisnis besar, multi-cabang | Rp 1.499.000+ | Unlimited channel & agen, 50.000+ pesan/bulan, AI unlimited, custom integrations, priority support |

**Penting**:
- Semua tier annual billing dapat **diskon 20%**
- Trial **14 hari** untuk semua tier (no credit card required)
- Quota reset setiap awal bulan
- Overage: tetap jalan, tapi notif ke admin untuk upgrade
- **Gak ada pay-per-use** — biar simple buat UMKM, prediktabel costnya

---

## 2. Tech Stack

### 2.1 Backend

| Tech | Purpose |
|------|---------|
| **PHP 8.3** | Runtime |
| **Laravel 13** | Framework utama |
| **Inertia.js Laravel v3** | SPA bridge |
| **Laravel Fortify** | Headless authentication |
| **Laravel Wayfinder** | Type-safe routing ke TypeScript |
| **Laravel Reverb** | WebSocket self-hosted (gratis) |
| **Laravel Horizon** | Queue management |
| **Laravel Boost** | MCP server untuk Claude Code |
| **Laravel Pulse** | Application monitoring |
| **MySQL 8 / PostgreSQL 16** | Database utama |
| **Redis 7** | Cache, queue, session, broadcasting |
| **Pest 4** | Testing framework |

### 2.2 Frontend

| Tech | Purpose |
|------|---------|
| **React 19** | UI library (with React Compiler) |
| **TypeScript 5.7** | Type safety |
| **Inertia React v3** | Page routing |
| **Tailwind CSS 4** | Styling |
| **shadcn/ui** | Component library |
| **Radix UI** | Headless primitives |
| **TanStack Table v8** | Data tables (REQUIRED) |
| **TanStack Query v5** | Server state management |
| **TanStack Virtual** | Long list virtualization |
| **TipTap** | Rich text editor (REQUIRED) |
| **react-day-picker** | Date picker (via shadcn) |
| **react-hook-form + Zod** | Form handling & validation |
| **Laravel Echo + Pusher-JS** | Realtime client |
| **Lucide React** | Icons |
| **Sonner** | Toast notifications |
| **date-fns** | Date utilities (locale: id) |
| **Vite 8** | Bundler |

### 2.3 External Services

| Service | Purpose | Storage |
|---------|---------|---------|
| **OpenAI GPT-4o-mini** | AI auto-reply, smart suggestions (cost-effective) | API Key di `.env` |
| **Duitku** | Payment gateway Indonesia | API Key di `.env` |
| **Google reCAPTCHA v3** | Bot protection | Site/Secret Key di `.env` |
| **Google OAuth** | Social login | Client ID/Secret di `.env` |
| **Meta Graph API** | WhatsApp Cloud, IG, FB | App credentials di `.env`, tenant tokens di DB (encrypted) |
| **Telegram Bot API** | Telegram messaging | Per-tenant bot token di DB (encrypted) |
| **Baileys (Node.js Gateway)** | WhatsApp Unofficial | Session di DB / file system |

### 2.4 Infrastructure

- **VPS**: 16GB RAM (Ubuntu 24.04 LTS)
- **Web Server**: Nginx + PHP-FPM
- **Process Manager**: Supervisor
- **SSL**: Let's Encrypt / Cloudflare
- **CDN**: Cloudflare
- **Storage**: Local + S3 compatible (untuk media)

---

## 3. Clean Architecture Pattern

ChatCepat pake **Service-Repository-Action Pattern** — paling cocok buat tim 1-3 orang, maintainable, dan testable.

### 3.1 Folder Structure (Backend)

```
app/
├── Actions/                    # Single-purpose business actions
│   ├── Auth/
│   │   ├── LoginAction.php
│   │   ├── RegisterAction.php
│   │   └── GoogleLoginAction.php
│   ├── Channels/
│   │   ├── ConnectWhatsAppCloudAction.php
│   │   ├── ConnectBaileysAction.php
│   │   ├── DisconnectChannelAction.php
│   │   └── RefreshChannelTokenAction.php
│   ├── Conversations/
│   │   ├── AssignConversationAction.php
│   │   ├── ResolveConversationAction.php
│   │   └── ArchiveConversationAction.php
│   ├── Messages/
│   │   ├── SendMessageAction.php
│   │   ├── ReceiveMessageAction.php
│   │   └── ScheduleMessageAction.php
│   ├── Broadcasts/
│   │   ├── CreateBroadcastAction.php
│   │   └── ExecuteBroadcastAction.php
│   └── Billing/
│       ├── CreateSubscriptionAction.php
│       ├── ChangePlanAction.php
│       ├── CancelSubscriptionAction.php
│       ├── RenewSubscriptionAction.php
│       └── HandleDuitkuCallbackAction.php
│
├── Services/                   # Business logic & external integrations
│   ├── AI/
│   │   ├── OpenAIService.php       # GPT-4o-mini wrapper
│   │   ├── AutoReplyService.php    # Auto-reply orchestration
│   │   └── PromptBuilder.php       # Build context from messages
│   ├── Channels/
│   │   ├── Contracts/
│   │   │   └── ChannelServiceInterface.php
│   │   ├── WhatsAppCloudService.php
│   │   ├── WhatsAppBaileysService.php
│   │   ├── InstagramService.php
│   │   ├── FacebookMessengerService.php
│   │   ├── TelegramService.php
│   │   └── ChannelServiceFactory.php
│   ├── Billing/
│   │   ├── DuitkuService.php           # Duitku API integration
│   │   ├── SubscriptionService.php     # Subscription lifecycle
│   │   ├── QuotaService.php            # Usage tracking & limits
│   │   ├── InvoiceService.php          # Invoice generation
│   │   └── PricingCalculator.php       # Pro-rate calculations
│   ├── Notifications/
│   │   └── NotificationService.php
│   └── Storage/
│       └── MediaUploadService.php
│
├── Repositories/               # Data access layer (with eager loading!)
│   ├── Contracts/
│   │   ├── ConversationRepositoryInterface.php
│   │   ├── MessageRepositoryInterface.php
│   │   └── ContactRepositoryInterface.php
│   ├── ConversationRepository.php
│   ├── MessageRepository.php
│   ├── ContactRepository.php
│   ├── ChannelRepository.php
│   └── BroadcastRepository.php
│
├── Models/                     # Eloquent models
│   ├── User.php
│   ├── Tenant.php
│   ├── Channel.php
│   ├── Conversation.php
│   ├── Message.php
│   ├── Contact.php
│   ├── Broadcast.php
│   ├── Template.php
│   ├── Automation.php
│   ├── Tag.php
│   ├── Subscription.php
│   ├── SubscriptionUsage.php
│   ├── Invoice.php
│   └── Plan.php
│
├── Http/
│   ├── Controllers/
│   │   ├── Auth/
│   │   ├── ConversationController.php
│   │   ├── MessageController.php
│   │   ├── ContactController.php
│   │   ├── ChannelController.php
│   │   ├── BroadcastController.php
│   │   ├── DashboardController.php
│   │   ├── Billing/
│   │   │   ├── SubscriptionController.php
│   │   │   ├── InvoiceController.php
│   │   │   └── PlanController.php
│   │   └── Webhooks/
│   │       ├── MetaWebhookController.php
│   │       ├── TelegramWebhookController.php
│   │       ├── BaileysWebhookController.php
│   │       └── DuitkuWebhookController.php
│   ├── Requests/               # Form Requests (validation)
│   │   ├── Auth/
│   │   ├── Channel/
│   │   ├── Message/
│   │   └── Broadcast/
│   ├── Resources/              # API Resources
│   │   ├── ConversationResource.php
│   │   ├── MessageResource.php
│   │   └── ContactResource.php
│   └── Middleware/
│       ├── EnsureTenantAccess.php
│       ├── VerifyMetaWebhook.php
│       └── VerifyDuitkuSignature.php
│
├── Events/                     # Broadcasting events
│   ├── MessageReceived.php
│   ├── MessageSent.php
│   ├── ConversationAssigned.php
│   ├── ChannelConnected.php
│   ├── ChannelDisconnected.php
│   ├── SubscriptionActivated.php
│   ├── SubscriptionCancelled.php
│   ├── SubscriptionExpired.php
│   ├── TrialEndingSoon.php
│   └── QuotaThresholdReached.php  # 80%, 100%
│
├── Listeners/
│   ├── BroadcastNewMessage.php
│   └── TriggerAutoReply.php
│
├── Jobs/                       # Queue jobs
│   ├── ProcessIncomingMessageJob.php
│   ├── SendMessageJob.php
│   ├── SendBroadcastMessageJob.php
│   ├── RefreshTokenJob.php
│   ├── GenerateAIReplyJob.php
│   ├── RenewSubscriptionJob.php
│   ├── SendInvoiceEmailJob.php
│   └── ResetMonthlyQuotaJob.php
│
├── Policies/                   # Authorization
│   ├── ConversationPolicy.php
│   ├── ChannelPolicy.php
│   └── BroadcastPolicy.php
│
├── Enums/                      # PHP 8.3 Enums
│   ├── ChannelType.php
│   ├── MessageDirection.php
│   ├── MessageStatus.php
│   ├── ConversationStatus.php
│   ├── PlanTier.php            # pro, business, enterprise
│   ├── BillingCycle.php        # monthly, yearly
│   ├── SubscriptionStatus.php  # trialing, active, past_due, cancelled, expired
│   └── InvoiceStatus.php       # pending, paid, failed, refunded
│
├── Casts/                      # Custom Eloquent casts
│   └── EncryptedCredentials.php
│
└── Exceptions/
    ├── ChannelException.php
    ├── PaymentException.php
    └── BroadcastException.php
```

### 3.2 Folder Structure (Frontend)

```
resources/js/
├── components/
│   ├── ui/                     # shadcn/ui components
│   ├── chat/
│   │   ├── ConversationList.tsx
│   │   ├── ConversationItem.tsx
│   │   ├── ConversationItemSkeleton.tsx
│   │   ├── MessageList.tsx
│   │   ├── MessageBubble.tsx
│   │   ├── MessageComposer.tsx
│   │   ├── ChannelBadge.tsx
│   │   ├── EmojiPicker.tsx
│   │   └── TypingIndicator.tsx
│   ├── data-table/             # TanStack Table reusable
│   │   ├── DataTable.tsx
│   │   ├── DataTableColumnHeader.tsx
│   │   ├── DataTablePagination.tsx
│   │   ├── DataTableToolbar.tsx
│   │   ├── DataTableViewOptions.tsx
│   │   └── DataTableFacetedFilter.tsx
│   ├── editor/                 # TipTap rich text editor
│   │   ├── RichTextEditor.tsx
│   │   ├── EditorToolbar.tsx
│   │   ├── EditorBubbleMenu.tsx
│   │   └── extensions/
│   │       ├── slash-command.ts
│   │       └── mention.ts
│   ├── form/
│   │   ├── FormField.tsx
│   │   ├── FormDatePicker.tsx
│   │   ├── FormDateRangePicker.tsx
│   │   ├── FormSelect.tsx
│   │   ├── FormFileUpload.tsx
│   │   └── FormRichEditor.tsx
│   ├── feedback/
│   │   ├── LoadingButton.tsx   # Button with loading state
│   │   ├── ConfirmDialog.tsx
│   │   ├── EmptyState.tsx
│   │   └── ErrorBoundary.tsx
│   ├── layout/
│   │   ├── AppShell.tsx
│   │   ├── Sidebar.tsx
│   │   ├── TopNav.tsx
│   │   └── PageHeader.tsx
│   └── shared/
│       ├── Logo.tsx
│       ├── UserAvatar.tsx
│       └── ChannelIcon.tsx
│
├── hooks/
│   ├── use-echo.ts             # Laravel Echo wrapper
│   ├── use-conversations.ts    # TanStack Query
│   ├── use-messages.ts
│   ├── use-debounce.ts
│   ├── use-media-query.ts
│   ├── use-toast.ts            # Sonner wrapper
│   └── use-tenant.ts
│
├── lib/
│   ├── echo.ts                 # Laravel Echo instance
│   ├── api.ts                  # Axios/fetch client
│   ├── query-client.ts         # TanStack Query client
│   ├── utils.ts                # cn(), formatters
│   ├── date.ts                 # date-fns wrappers (locale id)
│   ├── currency.ts             # IDR formatters
│   ├── recaptcha.ts            # reCAPTCHA v3 helper
│   └── constants.ts
│
├── pages/                      # Inertia pages
│   ├── Auth/
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   ├── ForgotPassword.tsx
│   │   └── ResetPassword.tsx
│   ├── Dashboard/
│   │   └── Index.tsx
│   ├── Inbox/
│   │   ├── Index.tsx
│   │   └── Show.tsx
│   ├── Contacts/
│   │   ├── Index.tsx
│   │   ├── Create.tsx
│   │   ├── Edit.tsx
│   │   └── Show.tsx
│   ├── Broadcasts/
│   │   ├── Index.tsx
│   │   ├── Create.tsx
│   │   └── Show.tsx
│   ├── Automations/
│   ├── Templates/
│   ├── Channels/
│   │   ├── Index.tsx
│   │   ├── Connect.tsx
│   │   └── WhatsAppCloud/
│   │   └── Baileys/
│   ├── Team/
│   ├── Tags/
│   ├── Billing/
│   │   ├── Plans.tsx              # Choose plan (pricing cards)
│   │   ├── Subscription.tsx       # Current subscription details
│   │   ├── Checkout.tsx           # Confirm before redirect to Duitku
│   │   ├── Invoices.tsx           # List all invoices (DataTable)
│   │   ├── InvoiceDetail.tsx      # Single invoice
│   │   ├── PaymentSuccess.tsx     # After successful payment
│   │   ├── PaymentFailed.tsx      # After failed payment
│   │   └── ChangePlan.tsx         # Upgrade/downgrade flow
│   └── Settings/
│
├── layouts/
│   ├── AuthLayout.tsx
│   ├── AppLayout.tsx           # Main authenticated layout
│   └── GuestLayout.tsx
│
├── types/
│   ├── conversation.ts
│   ├── message.ts
│   ├── contact.ts
│   ├── channel.ts
│   ├── broadcast.ts
│   ├── user.ts
│   ├── tenant.ts
│   └── inertia.d.ts            # Page props types
│
├── routes/                     # Auto-generated by Wayfinder
│
├── styles/
│   └── app.css
│
└── app.tsx
```

---

## 4. Database Schema

### 4.1 Core Tables

```sql
-- Multi-tenant
tenants (
  id, name, slug, logo_path, plan_id, trial_ends_at,
  settings (JSON), is_active, timezone, created_at, updated_at
)

-- Users (with multi-tenant pivot)
users (
  id, name, email, email_verified_at, password,
  google_id, avatar_path, current_tenant_id,
  remember_token, created_at, updated_at
)

tenant_user (
  tenant_id, user_id, role (owner|admin|agent|viewer),
  permissions (JSON), joined_at
)

-- Subscription & Billing
plans (
  id, name, slug, tier (pro|business|enterprise),
  price_monthly, price_yearly, currency (IDR),
  message_quota, channel_limit, agent_limit, ai_reply_quota,
  features (JSON), trial_days (default 14),
  is_active, is_popular, sort_order
)

subscriptions (
  id, tenant_id, plan_id, 
  status (trialing|active|past_due|cancelled|expired),
  billing_cycle (monthly|yearly),
  trial_ends_at, current_period_start, current_period_end,
  cancelled_at, ends_at,
  payment_method, duitku_reference, auto_renew, 
  created_at, updated_at
)

-- Track quota usage per period
subscription_usage (
  id, subscription_id, period_start, period_end,
  messages_sent, ai_replies_used, channels_active,
  agents_active, last_calculated_at
)

invoices (
  id, tenant_id, subscription_id, invoice_number,
  amount, tax, total, currency,
  status (pending|paid|failed|refunded),
  paid_at, duitku_reference, due_at,
  billing_period_start, billing_period_end,
  created_at
)

-- Channels (with ENCRYPTED credentials)
channels (
  id, tenant_id, type (enum), name, identifier,
  credentials (ENCRYPTED JSON),
  status (connected|disconnected|expired|banned),
  webhook_secret, last_health_check, expires_at,
  is_active, created_at, updated_at
)

-- Contacts (cross-channel customer)
contacts (
  id, tenant_id, name, phone, email, avatar_path,
  custom_fields (JSON), created_at, updated_at
)

contact_channels (
  id, contact_id, channel_id, channel_user_id (e.g., phone, IG handle),
  display_name, metadata (JSON), created_at
)

contact_tag (
  contact_id, tag_id
)

tags (
  id, tenant_id, name, color, created_at
)

-- Conversations
conversations (
  id, tenant_id, channel_id, contact_id,
  status (open|pending|resolved|archived),
  assigned_user_id (nullable), priority,
  last_message_at, unread_count, is_pinned,
  metadata (JSON), created_at, updated_at,
  resolved_at, resolved_by
)

-- Messages
messages (
  id, conversation_id, channel_id,
  direction (incoming|outgoing),
  type (text|image|video|audio|document|location|sticker|template),
  content (TEXT, can be HTML for rich text),
  media_url, media_metadata (JSON),
  reply_to_message_id (nullable, for quoted replies),
  external_message_id (provider's ID for idempotency),
  status (queued|sent|delivered|read|failed),
  sent_by_user_id (nullable, agent who sent),
  sent_by_ai (boolean),
  failure_reason, sent_at, delivered_at, read_at,
  created_at
)

-- Templates (WABA approved + custom)
templates (
  id, tenant_id, name, channel_type, category,
  language, content, variables (JSON), 
  status (draft|pending|approved|rejected),
  external_template_id, created_at, updated_at
)

-- Broadcasts
broadcasts (
  id, tenant_id, name, channel_id, template_id,
  audience_type (all|tag|custom_filter), audience_filter (JSON),
  scheduled_at, started_at, completed_at,
  total_recipients, sent_count, delivered_count, read_count, failed_count,
  status (draft|scheduled|running|completed|failed|cancelled),
  created_by, created_at
)

broadcast_recipients (
  id, broadcast_id, contact_id, status,
  sent_at, delivered_at, read_at, error
)

-- Automations (chatbot flows)
automations (
  id, tenant_id, name, trigger_type, trigger_conditions (JSON),
  actions (JSON), is_active, created_at, updated_at
)

-- AI & Settings
ai_settings (
  id, tenant_id, model, system_prompt, temperature,
  auto_reply_enabled, auto_reply_conditions (JSON),
  monthly_token_limit, tokens_used_this_month
)

-- Audit log
activity_log (
  id, log_name, description, subject_type, subject_id,
  causer_type, causer_id, properties (JSON), created_at
)

-- Notifications
notifications (
  id, type, notifiable_type, notifiable_id,
  data (JSON), read_at, created_at
)
```

### 4.2 Key Indexes

```sql
-- Performance critical indexes
CREATE INDEX idx_conversations_tenant_status ON conversations(tenant_id, status);
CREATE INDEX idx_conversations_assigned ON conversations(assigned_user_id, status);
CREATE INDEX idx_conversations_last_message ON conversations(last_message_at DESC);
CREATE INDEX idx_messages_conversation ON messages(conversation_id, created_at DESC);
CREATE INDEX idx_messages_external ON messages(external_message_id);
CREATE INDEX idx_contacts_tenant_phone ON contacts(tenant_id, phone);
CREATE INDEX idx_channels_tenant_type ON channels(tenant_id, type, is_active);
CREATE UNIQUE INDEX idx_contact_channel ON contact_channels(channel_id, channel_user_id);
```

---

## 5. Authentication & Security Flow

### 5.1 Login Flow (Email + Password)

```
User → Login Page → Submit form
  → reCAPTCHA v3 token generated client-side
  → POST /login with { email, password, recaptcha_token }
  → Backend:
    1. Verify reCAPTCHA score (>= 0.5)
    2. Rate limiting check (5 attempts / minute)
    3. Fortify validates credentials
    4. If 2FA enabled, redirect to 2FA challenge
    5. Create session, return Inertia redirect
  → Frontend redirects to /dashboard
  → AppLayout loads, fetch user + tenant context
```

### 5.2 Google OAuth Login

```
User clicks "Login dengan Google"
  → Redirect to /auth/google
  → Backend redirects to Google OAuth consent
  → User approves → Google redirects to /auth/google/callback?code=xxx
  → Backend:
    1. Exchange code for token
    2. Fetch Google user info
    3. Find or create user by google_id or email
    4. Auto-link to default tenant or onboarding
    5. Login user, create session
  → Redirect to /dashboard
```

### 5.3 Token Storage Strategy

| Token Type | Storage | Encryption |
|------------|---------|------------|
| App-level (Meta App ID/Secret, OpenAI key, Duitku, reCAPTCHA, Google OAuth) | `.env` | N/A (file-level) |
| Per-tenant channel tokens (WA Cloud, IG, FB, Telegram bot, Baileys session) | `channels.credentials` (DB) | `AsEncryptedArrayObject` cast |
| User session | Redis | Laravel session encryption |
| API tokens (if needed) | `personal_access_tokens` table | Hashed |

### 5.4 reCAPTCHA v3 Implementation

```typescript
// resources/js/lib/recaptcha.ts
export async function getRecaptchaToken(action: string): Promise<string> {
  return new Promise((resolve) => {
    window.grecaptcha.ready(() => {
      window.grecaptcha
        .execute(import.meta.env.VITE_RECAPTCHA_SITE_KEY, { action })
        .then(resolve);
    });
  });
}

// Usage in login form
const token = await getRecaptchaToken('login');
form.setData('recaptcha_token', token);
form.post(route('login'));
```

```php
// app/Services/RecaptchaService.php
class RecaptchaService
{
    public function verify(string $token, string $action, float $minScore = 0.5): bool
    {
        $response = Http::asForm()->post('https://www.google.com/recaptcha/api/siteverify', [
            'secret' => config('services.recaptcha.secret'),
            'response' => $token,
        ])->json();
        
        return ($response['success'] ?? false)
            && ($response['action'] ?? '') === $action
            && ($response['score'] ?? 0) >= $minScore;
    }
}
```

---

## 6. Messaging Flow

### 6.1 Incoming Message Flow (WhatsApp Cloud Example)

```
Customer sends WA message
  → Meta Cloud API receives
  → Meta sends webhook to https://chatcepat.id/webhook/meta
  → Laravel:
    1. VerifyMetaWebhook middleware checks signature
    2. MetaWebhookController dispatch ProcessIncomingMessageJob
    3. Job runs in queue:
       a. Find Channel by phone_number_id
       b. Find or create Contact
       c. Find or create Conversation
       d. Create Message record
       e. Download & store media if any
       f. Fire MessageReceived event
    4. Event Listeners:
       a. BroadcastNewMessage → Reverb → Frontend (real-time)
       b. TriggerAutoReply → Check automations & AI auto-reply
       c. UpdateConversationStats → unread_count, last_message_at
  → Frontend:
    - Echo listens 'tenant.{id}.conversation.{id}' channel
    - TanStack Query invalidates conversation query
    - Toast notification (if not in active chat)
    - Sound notification
```

### 6.2 Outgoing Message Flow

```
Agent types message in Composer
  → Click Send (LoadingButton shows spinner)
  → POST /conversations/{id}/messages
  → Backend:
    1. Validate via FormRequest
    2. SendMessageAction:
       a. Create Message record (status: queued)
       b. Dispatch SendMessageJob
    3. Return Inertia response with optimistic message
  → Frontend:
    - Message appears immediately (optimistic update)
    - LoadingButton stops loading
  → Queue processes SendMessageJob:
    1. Resolve ChannelService via factory
    2. Send via provider API (Meta/Telegram/Baileys)
    3. Update Message status to 'sent', store external_message_id
    4. Fire MessageSent event
    5. If failed, retry with exponential backoff (3x)
  → Webhook updates from provider:
    - delivered → status updated, broadcast to frontend
    - read → status updated, broadcast to frontend
    - failed → notify agent, mark for retry
```

### 6.3 Channel Service Interface

```php
// app/Services/Channels/Contracts/ChannelServiceInterface.php
interface ChannelServiceInterface
{
    public function sendText(string $to, string $text): MessageResult;
    public function sendMedia(string $to, MediaPayload $media): MessageResult;
    public function sendTemplate(string $to, Template $template, array $variables): MessageResult;
    public function getProfile(string $userId): ContactProfile;
    public function markAsRead(string $messageId): bool;
    public function isHealthy(): bool;
}
```

### 6.4 AI Auto-Reply Flow

```
Incoming message received
  → Check tenant.ai_settings.auto_reply_enabled
  → Evaluate auto_reply_conditions:
    - Outside business hours?
    - No agent online?
    - Specific keywords matched?
  → If condition met:
    1. Dispatch GenerateAIReplyJob
    2. Build context (last 10 messages from conversation)
    3. Call OpenAIService:
       - Model: gpt-4o-mini (cost-effective, ~$0.15 / 1M input tokens)
       - System prompt: tenant.ai_settings.system_prompt
       - Temperature: tenant.ai_settings.temperature (default 0.7)
       - Max tokens: 500 (cukup buat balasan singkat-medium)
    4. Track token usage
    5. Send response via SendMessageAction
    6. Mark message as sent_by_ai = true
```

---

## 7. Payment & Subscription Flow (Duitku)

### 7.1 Subscription Lifecycle

```
1. SIGNUP → Trial 14 hari (otomatis, tanpa payment)
   ↓
2. TRIAL ENDING (3 hari sebelum expired) → Email notif + banner
   ↓
3. CHOOSE PLAN → Pilih Pro/Business/Enterprise + monthly/yearly
   ↓
4. PAYMENT (Duitku) → Subscription jadi 'active'
   ↓
5. AUTO-RENEW (tiap bulan/tahun) → Generate invoice baru
   ↓
6. (Optional) UPGRADE/DOWNGRADE → Pro-rate calculation
   ↓
7. CANCEL → Tetep aktif sampai period end, lalu 'expired'
```

### 7.2 First-time Subscription Purchase Flow

```
User selects plan → Click "Berlangganan"
  → POST /billing/subscribe { plan_id, billing_cycle: monthly|yearly }
  → Backend:
    1. CreateSubscriptionAction:
       a. Calculate amount (yearly = monthly x 12 x 0.8 untuk diskon 20%)
       b. Create Subscription (status: pending_payment)
       c. Create Invoice (status: pending)
       d. Call DuitkuService.createTransaction():
          - merchantOrderId: invoice.invoice_number
          - paymentAmount: invoice.total
          - returnUrl: /billing/callback
          - callbackUrl: /webhook/duitku
       e. Receive paymentUrl from Duitku
  → Frontend redirects to Duitku payment page
  → User completes payment (VA/QRIS/EWallet/CC)
  → Duitku sends callback to /webhook/duitku
  → Backend:
    1. VerifyDuitkuSignature middleware
    2. HandleDuitkuCallbackAction:
       a. Verify signature with merchantKey
       b. Find Invoice by merchantOrderId
       c. Update Invoice status (paid)
       d. Activate Subscription:
          - status: active
          - current_period_start: now
          - current_period_end: now + 1 month (or 1 year)
       e. Update Tenant.plan_id
       f. Create initial subscription_usage record
       g. Send invoice email
       h. Fire SubscriptionActivated event
  → User redirected to /billing/success
```

### 7.3 Auto-Renewal Flow (Daily Cron)

```php
// Scheduled: app/Console/Kernel.php
$schedule->command('subscriptions:renew')->dailyAt('00:30');

// app/Console/Commands/RenewSubscriptionsCommand.php
1. Query subscriptions where:
   - status = 'active'
   - auto_renew = true
   - current_period_end <= today
2. For each subscription:
   - Create new Invoice
   - Charge via Duitku (tokenized payment if card saved)
   - On success: extend current_period_end
   - On failure: mark 'past_due', send reminder email
3. After 3 failed attempts (over 7 days):
   - Status → 'expired'
   - Tenant features locked (read-only mode)
```

### 7.4 Quota Tracking

Setiap pesan terkirim & AI reply harus **dicek quota dulu**:

```php
// app/Services/Subscription/QuotaService.php
class QuotaService
{
    public function canSendMessage(Tenant $tenant): bool
    {
        $usage = $this->getCurrentPeriodUsage($tenant);
        $plan = $tenant->subscription->plan;
        
        return $usage->messages_sent < $plan->message_quota;
    }
    
    public function canUseAI(Tenant $tenant): bool
    {
        $usage = $this->getCurrentPeriodUsage($tenant);
        $plan = $tenant->subscription->plan;
        
        return $usage->ai_replies_used < $plan->ai_reply_quota;
    }
    
    public function incrementMessageCount(Tenant $tenant): void
    {
        $this->getCurrentPeriodUsage($tenant)->increment('messages_sent');
    }
}
```

UI menampilkan progress bar quota di sidebar:
```
Pesan: 1.234 / 10.000  [████░░░░░░] 12%
AI Reply: 89 / 1.000   [█░░░░░░░░░] 9%
Channel: 3 / 5
Agen: 7 / 10
```

### 7.5 Upgrade/Downgrade Flow

```
User pilih plan baru → /billing/change-plan
  → Backend menghitung pro-rate:
    - Sisa hari period saat ini
    - Selisih harga plan baru vs lama
    - Refund/charge difference
  → Generate Invoice (jika upgrade) atau credit note (jika downgrade)
  → Update Subscription.plan_id
  → New quota berlaku immediate
```

### 7.6 Duitku Configuration

```php
// config/services.php
'duitku' => [
    'merchant_code' => env('DUITKU_MERCHANT_CODE'),
    'merchant_key' => env('DUITKU_MERCHANT_KEY'),
    'environment' => env('DUITKU_ENV', 'sandbox'), // sandbox | production
    'callback_url' => env('APP_URL') . '/webhook/duitku',
    'return_url' => env('APP_URL') . '/billing/callback',
],
```

---

## 8. Frontend UI/UX Standards

### 8.1 Loading States (MANDATORY)

**Every async action MUST show loading state.**

```tsx
// LoadingButton component
<LoadingButton 
  isLoading={form.processing} 
  loadingText="Mengirim..."
  type="submit"
>
  Kirim Pesan
</LoadingButton>

// Skeleton for lists
{isLoading ? (
  <div className="space-y-2">
    {Array.from({ length: 5 }).map((_, i) => (
      <ConversationItemSkeleton key={i} />
    ))}
  </div>
) : (
  conversations.map(conv => <ConversationItem key={conv.id} {...conv} />)
)}
```

### 8.2 Data Tables (TanStack Table v8)

**ALL list pages MUST use the reusable `DataTable` component.**

Features required:
- Sortable columns
- Faceted filters (status, tags, channels)
- Global search
- Column visibility toggle
- Pagination (server-side)
- Row selection with bulk actions
- Loading skeleton
- Empty state with CTA
- Responsive (cards on mobile, table on desktop)

```tsx
// Example usage
<DataTable
  columns={columns}
  data={contacts}
  isLoading={isLoading}
  pagination={{
    pageIndex,
    pageSize,
    pageCount,
    onPaginationChange: setPagination,
  }}
  filters={[
    { id: 'status', title: 'Status', options: statusOptions },
    { id: 'tags', title: 'Tag', options: tagOptions },
  ]}
  bulkActions={[
    { label: 'Tambah Tag', onClick: handleAddTag },
    { label: 'Export CSV', onClick: handleExport },
    { label: 'Hapus', onClick: handleDelete, variant: 'destructive' },
  ]}
/>
```

### 8.3 Rich Text Editor (TipTap)

**Use TipTap for any textarea that needs formatting** (broadcast content, templates, automation messages, internal notes).

```tsx
<RichTextEditor
  value={content}
  onChange={setContent}
  placeholder="Tulis pesan broadcast..."
  variables={['nama', 'tanggal', 'produk']} // Insert variables
  toolbar={['bold', 'italic', 'underline', 'link', 'list', 'variable']}
  maxLength={4096}
/>
```

Extensions to include:
- StarterKit
- Link
- Mention (for variable insertion)
- Placeholder
- CharacterCount
- Underline
- TextAlign

### 8.4 Date Picker

**ALL date inputs MUST use shadcn DatePicker (built on react-day-picker).**

Locale: Indonesian (`id`).

```tsx
<FormDatePicker
  label="Jadwalkan pada"
  value={date}
  onChange={setDate}
  minDate={new Date()}
  locale={id}
  placeholder="Pilih tanggal & jam"
  showTime
/>
```

### 8.5 Forms (react-hook-form + Zod)

**ALL forms MUST use react-hook-form + Zod schema validation.**

```tsx
const schema = z.object({
  name: z.string().min(2, 'Nama minimal 2 karakter'),
  email: z.string().email('Email tidak valid'),
  phone: z.string().regex(/^(\+62|0)8\d{8,12}$/, 'Format nomor Indonesia tidak valid'),
});

const form = useForm<z.infer<typeof schema>>({
  resolver: zodResolver(schema),
});
```

### 8.6 Responsive Breakpoints

```css
/* Tailwind 4 breakpoints */
sm: 640px   /* Mobile landscape */
md: 768px   /* Tablet */
lg: 1024px  /* Laptop */
xl: 1280px  /* Desktop */
2xl: 1536px /* Large desktop */
```

**Mobile-first approach. Every page MUST be tested on:**
- Mobile (375px - iPhone SE)
- Tablet (768px - iPad)
- Desktop (1280px+)

### 8.7 Color System (from logo)

```css
/* tailwind.config.js theme extension */
:root {
  --primary: 30 42 120;        /* #1E2A78 deep navy */
  --primary-foreground: 255 255 255;
  --secondary: 43 63 184;      /* #2B3FB8 royal blue */
  --accent: 59 130 246;        /* #3B82F6 bright blue */
  --accent-light: 96 165 250;  /* #60A5FA sky blue */
  --background: 255 255 255;
  --muted: 248 250 252;        /* #F8FAFC */
  --border: 226 232 240;       /* #E2E8F0 */
  --foreground: 30 42 120;     /* #1E2A78 */
  --muted-foreground: 100 116 139; /* #64748B */
  
  /* Brand gradient */
  --brand-gradient: linear-gradient(135deg, #1E2A78 0%, #3B82F6 50%, #60A5FA 100%);
}
```

### 8.8 Typography

```css
/* Poppins everywhere */
font-family: 'Poppins', system-ui, sans-serif;

/* Weights used: 400, 500, 600, 700 */
```

---

## 9. Backend Standards

### 9.1 Eager Loading (MANDATORY)

**EVERY query that accesses relationships MUST use eager loading.** No N+1 queries allowed.

```php
// ❌ WRONG (N+1)
$conversations = Conversation::all();
foreach ($conversations as $conv) {
    echo $conv->contact->name; // N+1!
}

// ✅ CORRECT
$conversations = Conversation::query()
    ->with([
        'contact:id,name,avatar_path,phone',
        'channel:id,type,name',
        'assignedUser:id,name,avatar_path',
        'lastMessage:id,conversation_id,content,type,created_at',
        'tags:id,name,color',
    ])
    ->withCount('messages')
    ->where('tenant_id', $tenantId)
    ->orderByDesc('last_message_at')
    ->paginate(20);
```

### 9.2 Repository Pattern Example

```php
// app/Repositories/ConversationRepository.php
class ConversationRepository implements ConversationRepositoryInterface
{
    public function paginateForTenant(
        int $tenantId,
        ConversationFilters $filters,
        int $perPage = 20
    ): LengthAwarePaginator {
        return Conversation::query()
            ->with([
                'contact:id,name,avatar_path,phone',
                'channel:id,type,name,identifier',
                'assignedUser:id,name,avatar_path',
                'lastMessage:id,conversation_id,content,type,direction,created_at',
                'tags:id,name,color',
            ])
            ->withCount(['messages as unread_count' => function ($q) {
                $q->where('direction', MessageDirection::Incoming)
                  ->whereNull('read_at');
            }])
            ->where('tenant_id', $tenantId)
            ->when($filters->status, fn($q, $s) => $q->where('status', $s))
            ->when($filters->channelId, fn($q, $id) => $q->where('channel_id', $id))
            ->when($filters->assignedTo, fn($q, $id) => $q->where('assigned_user_id', $id))
            ->when($filters->search, fn($q, $s) => $q->whereHas('contact', fn($q) => 
                $q->where('name', 'like', "%{$s}%")
                  ->orWhere('phone', 'like', "%{$s}%")
            ))
            ->orderByDesc('last_message_at')
            ->paginate($perPage);
    }
    
    public function findWithRelations(int $id, int $tenantId): ?Conversation
    {
        return Conversation::query()
            ->with(['contact', 'channel', 'assignedUser', 'tags'])
            ->where('tenant_id', $tenantId)
            ->find($id);
    }
}
```

### 9.3 Form Requests (Validation)

```php
// app/Http/Requests/Message/SendMessageRequest.php
class SendMessageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('reply', $this->route('conversation'));
    }
    
    public function rules(): array
    {
        return [
            'content' => 'required_without:media|string|max:4096',
            'type' => 'required|in:text,image,video,audio,document',
            'media' => 'nullable|file|max:16384', // 16MB
            'reply_to_message_id' => 'nullable|exists:messages,id',
        ];
    }
    
    public function messages(): array
    {
        return [
            'content.required_without' => 'Pesan tidak boleh kosong',
            'media.max' => 'Ukuran file maksimal 16MB',
        ];
    }
}
```

### 9.4 Action Pattern Example

```php
// app/Actions/Messages/SendMessageAction.php
class SendMessageAction
{
    public function __construct(
        private ChannelServiceFactory $channelFactory,
        private MessageRepository $messages,
    ) {}
    
    public function execute(
        Conversation $conversation,
        MessagePayload $payload,
        User $sender
    ): Message {
        return DB::transaction(function () use ($conversation, $payload, $sender) {
            $message = $this->messages->create([
                'conversation_id' => $conversation->id,
                'channel_id' => $conversation->channel_id,
                'direction' => MessageDirection::Outgoing,
                'type' => $payload->type,
                'content' => $payload->content,
                'media_url' => $payload->mediaUrl,
                'reply_to_message_id' => $payload->replyToId,
                'sent_by_user_id' => $sender->id,
                'status' => MessageStatus::Queued,
            ]);
            
            SendMessageJob::dispatch($message)
                ->onQueue('messages')
                ->afterCommit();
            
            return $message;
        });
    }
}
```

---

## 10. Realtime Architecture (Reverb)

### 10.1 Broadcast Channels

```php
// routes/channels.php
Broadcast::channel('tenant.{tenantId}', function ($user, $tenantId) {
    return $user->belongsToTenant($tenantId);
});

Broadcast::channel('tenant.{tenantId}.conversation.{conversationId}', function ($user, $tenantId, $conversationId) {
    return $user->canAccessConversation($conversationId);
});

Broadcast::channel('tenant.{tenantId}.user.{userId}', function ($user, $tenantId, $userId) {
    return $user->id === (int) $userId && $user->belongsToTenant($tenantId);
});
```

### 10.2 Events

```php
// app/Events/MessageReceived.php
class MessageReceived implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;
    
    public function __construct(public Message $message) {}
    
    public function broadcastOn(): array
    {
        return [
            new PrivateChannel("tenant.{$this->message->conversation->tenant_id}"),
            new PrivateChannel("tenant.{$this->message->conversation->tenant_id}.conversation.{$this->message->conversation_id}"),
        ];
    }
    
    public function broadcastWith(): array
    {
        return [
            'message' => MessageResource::make($this->message)->resolve(),
            'conversation_id' => $this->message->conversation_id,
        ];
    }
}
```

### 10.3 Frontend Echo Listener

```tsx
// resources/js/hooks/use-conversation-channel.ts
export function useConversationChannel(conversationId: number, tenantId: number) {
  const queryClient = useQueryClient();
  
  useEffect(() => {
    const channel = window.Echo.private(`tenant.${tenantId}.conversation.${conversationId}`);
    
    channel.listen('.message.received', (data: { message: Message }) => {
      queryClient.setQueryData<Message[]>(
        ['messages', conversationId],
        (old = []) => [...old, data.message]
      );
      
      toast.success('Pesan baru', { description: data.message.content });
    });
    
    return () => {
      window.Echo.leave(`tenant.${tenantId}.conversation.${conversationId}`);
    };
  }, [conversationId, tenantId, queryClient]);
}
```

---

## 11. Roadmap & Milestones

### Phase 1: Foundation (Week 1-2)
- [ ] Setup Laravel 13 + Inertia + React with all packages
- [ ] Setup Reverb, Horizon, Redis
- [ ] Auth: Login, Register, Google OAuth, reCAPTCHA v3
- [ ] Multi-tenancy foundation
- [ ] Base UI: AppLayout, Sidebar, TopNav (with logo & brand colors)
- [ ] Reusable components: DataTable, RichTextEditor, FormDatePicker, LoadingButton

### Phase 2: Core Messaging (Week 3-5)
- [ ] Database migrations & models
- [ ] Channel management (UI + backend)
- [ ] WhatsApp Cloud integration (Meta API)
- [ ] Webhook handlers + signature verification
- [ ] Inbox UI: Conversation list, message thread, composer
- [ ] Realtime via Reverb
- [ ] Contact management (DataTable)

### Phase 3: Multi-channel (Week 6-7)
- [ ] Telegram Bot integration (irazasyed/telegram-bot-sdk)
- [ ] Baileys gateway (Node.js separate service)
- [ ] Instagram DM integration
- [ ] Facebook Messenger integration

### Phase 4: Productivity (Week 8-9)
- [ ] Templates (CRUD + WABA approval)
- [ ] Broadcasts (campaign builder + execution)
- [ ] Tags & labels
- [ ] Team management & roles
- [ ] Internal notes on conversations

### Phase 5: Automation & AI (Week 10-11)
- [ ] AI auto-reply (OpenAI integration)
- [ ] Chatbot flow builder
- [ ] Smart reply suggestions
- [ ] Sentiment analysis

### Phase 6: Billing & Subscription (Week 12)
- [ ] Plans seeder (Pro, Business, Enterprise)
- [ ] Pricing page UI (3-tier pricing cards)
- [ ] Subscription flow (signup → trial → paid)
- [ ] Duitku integration
- [ ] Invoice generation (PDF)
- [ ] Quota tracking & display
- [ ] Auto-renewal cron job
- [ ] Upgrade/downgrade with pro-rate
- [ ] Email notifications (trial ending, payment success/failed)

### Phase 7: Analytics (Week 13)
- [ ] Dashboard with charts (Recharts)
- [ ] Reports export
- [ ] Agent performance leaderboard

### Phase 8: Polish & Launch (Week 14)
- [ ] Mobile responsive testing
- [ ] Performance optimization
- [ ] Security audit
- [ ] Documentation
- [ ] Beta launch with selected UMKM

---

## 12. NPM Packages Required

```bash
# Already installed (from package.json):
# react@19, @inertiajs/react@3, tailwindcss@4, shadcn deps, etc.

# To install:
npm install \
  @tanstack/react-table \
  @tanstack/react-query \
  @tanstack/react-virtual \
  @tiptap/react \
  @tiptap/starter-kit \
  @tiptap/extension-link \
  @tiptap/extension-placeholder \
  @tiptap/extension-character-count \
  @tiptap/extension-mention \
  @tiptap/extension-underline \
  @tiptap/extension-text-align \
  laravel-echo \
  pusher-js \
  date-fns \
  react-hook-form \
  @hookform/resolvers \
  zod \
  emoji-picker-react \
  react-dropzone \
  recharts \
  axios \
  react-google-recaptcha-v3
```

```bash
# shadcn components to add
npx shadcn@latest add button card input label textarea select dialog \
  alert alert-dialog badge skeleton scroll-area sheet tabs \
  command popover dropdown-menu avatar form table calendar \
  date-picker switch radio-group checkbox progress tooltip \
  hover-card context-menu separator accordion sonner
```

---

## 13. Composer Packages Required

```bash
# Core
composer require \
  laravel/reverb \
  laravel/horizon \
  laravel/pulse \
  laravel/sanctum \
  laravel/socialite \
  spatie/laravel-permission \
  spatie/laravel-activitylog \
  spatie/laravel-medialibrary \
  irazasyed/telegram-bot-sdk \
  openai-php/laravel \
  league/flysystem-aws-s3-v3 \
  pusher/pusher-php-server \
  predis/predis

# Multi-tenancy (pilih salah satu)
composer require stancl/tenancy
# atau
composer require spatie/laravel-multitenancy

# Dev
composer require --dev \
  barryvdh/laravel-debugbar \
  laravel/telescope
```

---

## 14. Environment Variables

```env
# App
APP_NAME=ChatCepat
APP_ENV=production
APP_KEY=base64:...
APP_DEBUG=false
APP_URL=https://chatcepat.id
APP_TIMEZONE=Asia/Jakarta
APP_LOCALE=id

# Database
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=chatcepat
DB_USERNAME=...
DB_PASSWORD=...

# Redis
REDIS_HOST=127.0.0.1
REDIS_PASSWORD=...
REDIS_PORT=6379

# Queue & Cache
QUEUE_CONNECTION=redis
CACHE_STORE=redis
SESSION_DRIVER=redis
BROADCAST_CONNECTION=reverb

# Reverb
REVERB_APP_ID=...
REVERB_APP_KEY=...
REVERB_APP_SECRET=...
REVERB_HOST=ws.chatcepat.id
REVERB_PORT=443
REVERB_SCHEME=https

# OpenAI
OPENAI_API_KEY=sk-...
OPENAI_ORGANIZATION=...
OPENAI_MODEL=gpt-4o-mini
OPENAI_MAX_TOKENS=500
OPENAI_TEMPERATURE=0.7

# Duitku
DUITKU_ENV=production
DUITKU_MERCHANT_CODE=...
DUITKU_MERCHANT_KEY=...

# Google OAuth
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_REDIRECT_URI=https://chatcepat.id/auth/google/callback

# reCAPTCHA v3
RECAPTCHA_SITE_KEY=...
RECAPTCHA_SECRET_KEY=...
RECAPTCHA_MIN_SCORE=0.5

# Meta (App-level)
META_APP_ID=...
META_APP_SECRET=...
META_API_VERSION=v21.0
META_WEBHOOK_VERIFY_TOKEN=random_string_here

# Baileys Gateway
BAILEYS_GATEWAY_URL=http://127.0.0.1:3000
BAILEYS_GATEWAY_SECRET=internal_shared_secret

# AWS S3 (media storage)
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_DEFAULT_REGION=ap-southeast-1
AWS_BUCKET=chatcepat-media
AWS_URL=https://...

# Frontend env (Vite)
VITE_APP_NAME="${APP_NAME}"
VITE_RECAPTCHA_SITE_KEY="${RECAPTCHA_SITE_KEY}"
VITE_REVERB_APP_KEY="${REVERB_APP_KEY}"
VITE_REVERB_HOST="${REVERB_HOST}"
VITE_REVERB_PORT="${REVERB_PORT}"
VITE_REVERB_SCHEME="${REVERB_SCHEME}"
```

---

## 15. Quality Checklist (Setiap PR Wajib)

Sebelum merge, semua checklist ini harus ✅:

### Backend
- [ ] Semua query pake **eager loading** (no N+1)
- [ ] FormRequest validation dengan pesan Bahasa Indonesia
- [ ] Authorization via Policy
- [ ] Action pattern untuk business logic
- [ ] Repository untuk data access kompleks
- [ ] Pest test minimal happy path + 1 edge case
- [ ] No `dd()`, `dump()`, atau `Log::info()` debugging tertinggal
- [ ] Pint formatting (`composer lint`)

### Frontend
- [ ] **LoadingButton** atau spinner di setiap async button
- [ ] **Skeleton** di setiap list yang loading
- [ ] **DataTable** (TanStack) untuk semua list
- [ ] **TipTap** untuk textarea yang butuh formatting
- [ ] **DatePicker** (shadcn) untuk semua input tanggal
- [ ] **react-hook-form + Zod** untuk semua form
- [ ] Responsive di mobile (375px), tablet (768px), desktop (1280px)
- [ ] Empty state dengan ilustrasi & CTA
- [ ] Error boundary di route level
- [ ] Toast notification untuk feedback (Sonner)
- [ ] Focus indicators visible
- [ ] Keyboard navigation works

### Security
- [ ] Token sensitive di-encrypt (DB) atau di `.env`
- [ ] reCAPTCHA v3 di semua public form
- [ ] CSRF token di semua POST
- [ ] Rate limiting di sensitive endpoints
- [ ] SQL injection protected (no raw queries unsafe)
- [ ] XSS protected (Tiptap content sanitized)
- [ ] Webhook signature verification

---

## 16. Performance Targets

| Metric | Target |
|--------|--------|
| Page load (LCP) | < 2.5s |
| API response (p95) | < 300ms |
| WebSocket latency | < 100ms |
| Database query (p95) | < 50ms |
| Bundle size (gzipped) | < 250KB initial |

---

**END OF DOCUMENT**

> Dokumen ini adalah single source of truth untuk ChatCepat. Setiap perubahan arsitektur major harus update dokumen ini.
