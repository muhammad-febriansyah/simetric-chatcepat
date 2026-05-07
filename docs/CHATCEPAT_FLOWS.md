# ChatCepat — Flow Diagrams

> Visual flow diagrams untuk komponen utama ChatCepat. Dibuat pakai Mermaid syntax (bisa di-render di GitHub, GitLab, VSCode dengan Mermaid extension).

---

## 1. High-Level System Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        Browser[Browser/Mobile<br/>React 19 + Inertia]
    end

    subgraph "VPS - 16GB RAM"
        subgraph "Web Layer"
            Nginx[Nginx<br/>:443]
            PHP[PHP-FPM<br/>Laravel 13]
        end

        subgraph "Realtime"
            Reverb[Laravel Reverb<br/>:8080]
        end

        subgraph "Queue & Cache"
            Redis[(Redis 7)]
            Horizon[Laravel Horizon<br/>Queue Worker]
        end

        subgraph "Database"
            DB[(MySQL 8<br/>or PostgreSQL 16)]
        end

        subgraph "Node.js Gateway"
            Baileys[Baileys Gateway<br/>:3000<br/>WhatsApp Unofficial]
        end
    end

    subgraph "External Services"
        Meta[Meta Graph API<br/>WA Cloud / IG / FB]
        Telegram[Telegram Bot API]
        OpenAI[OpenAI GPT-4o/mini]
        Duitku[Duitku Payment]
        Google[Google OAuth +<br/>reCAPTCHA v3]
        S3[AWS S3<br/>Media Storage]
    end

    Browser <-->|HTTPS| Nginx
    Browser <-.->|WebSocket| Reverb
    Nginx --> PHP
    PHP --> DB
    PHP --> Redis
    PHP --> Reverb
    Horizon --> Redis
    Horizon --> DB
    PHP --> Baileys
    Baileys --> Redis
    PHP --> Meta
    PHP --> Telegram
    PHP --> OpenAI
    PHP --> Duitku
    PHP --> Google
    PHP --> S3
    Meta -.->|Webhook| Nginx
    Telegram -.->|Webhook| Nginx
    Baileys -.->|Webhook| Nginx
    Duitku -.->|Callback| Nginx

    style Browser fill:#3B82F6,color:#fff
    style PHP fill:#1E2A78,color:#fff
    style Reverb fill:#60A5FA,color:#fff
    style DB fill:#F59E0B,color:#fff
    style Redis fill:#EF4444,color:#fff
    style Baileys fill:#10B981,color:#fff
```

---

## 2. Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend (React)
    participant B as Backend (Laravel)
    participant R as reCAPTCHA v3
    participant DB as Database
    participant S as Session (Redis)

    Note over U,S: Email + Password Login
    U->>F: Enter email & password
    F->>R: getRecaptchaToken('login')
    R-->>F: token
    F->>B: POST /login {email, password, token}
    B->>R: Verify token (server-side)
    R-->>B: score (0.0 - 1.0)
    
    alt Score < 0.5
        B-->>F: 422 Suspicious activity
        F-->>U: Show error
    else Score >= 0.5
        B->>DB: Validate credentials
        alt Invalid
            B-->>F: 422 Invalid credentials
        else Valid
            B->>S: Create session
            B->>DB: Update last_login_at
            B-->>F: Redirect /dashboard (Inertia)
            F->>U: Redirect to dashboard
        end
    end

    Note over U,S: Google OAuth Login
    U->>F: Click "Login dengan Google"
    F->>B: GET /auth/google
    B-->>F: Redirect to Google
    F->>U: Redirect
    U->>B: Approve & callback /auth/google/callback?code=xxx
    B->>B: Exchange code for token
    B->>DB: Find or create user by google_id
    B->>S: Create session
    B-->>F: Redirect /dashboard
```

---

## 3. Incoming Message Flow (WhatsApp Cloud)

```mermaid
sequenceDiagram
    participant C as Customer
    participant M as Meta WA Cloud
    participant W as Webhook Endpoint
    participant Q as Queue (Redis)
    participant J as Job Worker
    participant DB as Database
    participant E as Reverb (WS)
    participant F as Frontend

    C->>M: Send WA message
    M->>W: POST /webhook/meta (with signature)
    W->>W: Verify signature
    W->>Q: Dispatch ProcessIncomingMessageJob
    W-->>M: 200 OK (immediate)

    J->>Q: Pick up job
    J->>DB: Find Channel by phone_number_id
    J->>DB: Find or create Contact
    J->>DB: Find or create Conversation
    J->>DB: Insert Message (direction: incoming)
    
    alt Message has media
        J->>M: Download media file
        J->>DB: Upload to S3, save URL
    end

    J->>E: Fire MessageReceived event
    E->>F: Broadcast to tenant.{id}.conversation.{id}
    F->>F: Update TanStack Query cache
    F->>F: Show toast notification
    F->>F: Update unread count

    J->>J: Check auto-reply rules
    
    alt Auto-reply triggered
        J->>Q: Dispatch GenerateAIReplyJob
    end
```

---

## 4. Outgoing Message Flow

```mermaid
sequenceDiagram
    participant U as Agent
    participant F as Frontend
    participant C as Controller
    participant A as SendMessageAction
    participant DB as Database
    participant Q as Queue
    participant J as SendMessageJob
    participant P as Provider API
    participant E as Reverb

    U->>F: Type message + click Send
    F->>F: LoadingButton: isLoading=true
    F->>C: POST /conversations/{id}/messages
    C->>C: FormRequest validation
    C->>A: execute(conversation, payload, user)
    A->>DB: Create Message (status: queued)
    A->>Q: Dispatch SendMessageJob
    A-->>C: Return Message
    C-->>F: Inertia response
    F->>F: Optimistic update message list
    F->>F: LoadingButton: isLoading=false

    J->>Q: Pick up job
    J->>DB: Get Channel + credentials (decrypted)
    J->>P: Send via API
    
    alt Success
        P-->>J: external_message_id
        J->>DB: Update Message (status: sent, external_id)
        J->>E: Fire MessageSent event
        E->>F: Update message status to "sent"
    else Failed
        J->>DB: Update Message (status: failed, reason)
        J->>Q: Retry with backoff (max 3x)
        E->>F: Notify failure
    end

    Note over P,E: Webhook updates
    P-->>F: Webhook: delivered
    F->>F: Update status ✓✓
    P-->>F: Webhook: read
    F->>F: Update status ✓✓ (cyan)
```

---

## 5. AI Auto-Reply Flow

```mermaid
flowchart TD
    Start([Incoming Message]) --> CheckEnabled{AI Auto-reply<br/>enabled?}
    CheckEnabled -->|No| End([End])
    CheckEnabled -->|Yes| CheckBusinessHours{Outside<br/>business hours?}
    
    CheckBusinessHours -->|No| CheckAgent{Any agent<br/>online?}
    CheckBusinessHours -->|Yes| Trigger
    
    CheckAgent -->|Yes| CheckKeywords{Specific<br/>keywords?}
    CheckAgent -->|No| Trigger
    
    CheckKeywords -->|Match| Trigger[Trigger AI Reply]
    CheckKeywords -->|No match| End

    Trigger --> BuildContext[Build conversation context<br/>Last 10 messages]
    BuildContext --> CheckQuota{Token quota<br/>available?}
    CheckQuota -->|No| NotifyAdmin[Notify admin:<br/>quota exhausted]
    CheckQuota -->|Yes| CallAI

    CallAI[Call OpenAI API<br/>Model: gpt-4o-mini]
    CallAI --> ProcessResponse[Process & sanitize response]
    ProcessResponse --> SendMessage[Dispatch SendMessageAction<br/>sent_by_ai = true]
    SendMessage --> TrackUsage[Update tokens_used_this_month]
    TrackUsage --> End

    style Start fill:#3B82F6,color:#fff
    style End fill:#94A3B8,color:#fff
    style Trigger fill:#10B981,color:#fff
    style NotifyAdmin fill:#F59E0B,color:#fff
```

---

## 6. Payment Flow (Duitku)

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant D as Duitku
    participant DB as Database
    participant E as Email

    U->>F: Click "Berlangganan Pro"
    F->>B: POST /billing/subscribe {plan_id}
    B->>DB: Create Subscription (pending)
    B->>DB: Create Invoice
    B->>D: Create Transaction<br/>{merchantOrderId, amount, callback}
    D-->>B: paymentUrl + reference
    B->>DB: Save duitku_reference
    B-->>F: Return paymentUrl
    F->>U: Redirect to Duitku page

    U->>D: Complete payment (VA/QRIS/etc)
    
    par Callback
        D->>B: POST /webhook/duitku<br/>(signature verified)
        B->>B: VerifyDuitkuSignature middleware
        B->>DB: Find Invoice by merchantOrderId
        
        alt Payment success
            B->>DB: Update Invoice (paid)
            B->>DB: Activate Subscription
            B->>DB: Update Tenant.plan_id
            B->>E: Send invoice email
        else Payment failed
            B->>DB: Update Invoice (failed)
            B->>DB: Cancel Subscription
        end
        B-->>D: 200 OK
    and Return URL
        D->>F: Redirect /billing/callback
        F->>B: GET /billing/status
        B->>DB: Check invoice status
        B-->>F: Status response
        F->>U: Show success/failed page
    end
```

---

## 7. Multi-Tenant Architecture

```mermaid
graph TB
    subgraph "User Login"
        Login[User Logs In]
        Login --> CurrentTenant{Has current_tenant_id?}
        CurrentTenant -->|Yes| LoadTenant[Load tenant context]
        CurrentTenant -->|No| FirstTenant[Load first tenant<br/>from tenant_user]
        FirstTenant --> LoadTenant
    end

    subgraph "Request Lifecycle"
        LoadTenant --> Middleware[EnsureTenantAccess<br/>middleware]
        Middleware --> SetContext[Set tenant context<br/>app('tenant')]
        SetContext --> Scope[Global scope on models<br/>where tenant_id]
        Scope --> Query[All queries<br/>auto-scoped]
    end

    subgraph "Switching Tenant"
        SwitchUI[User clicks workspace switcher]
        SwitchUI --> CheckPerm{User belongs<br/>to this tenant?}
        CheckPerm -->|No| Deny[403 Forbidden]
        CheckPerm -->|Yes| Update[Update users.current_tenant_id]
        Update --> Reload[Reload page<br/>new context]
    end

    style Login fill:#3B82F6,color:#fff
    style LoadTenant fill:#1E2A78,color:#fff
    style Deny fill:#EF4444,color:#fff
    style Reload fill:#10B981,color:#fff
```

---

## 8. Channel Connection Flow

```mermaid
flowchart TD
    Start([User: Connect Channel]) --> SelectType{Channel Type?}
    
    SelectType -->|WA Cloud| WACloud[Show WA Cloud form]
    SelectType -->|WA Baileys| Baileys[Show QR code page]
    SelectType -->|Instagram| IG[Meta OAuth flow]
    SelectType -->|Facebook| FB[Meta OAuth flow]
    SelectType -->|Telegram| TG[Show Bot Token form]

    WACloud --> WACloudForm[Input: phone_number_id,<br/>access_token,<br/>business_account_id]
    WACloudForm --> WACloudVerify[Test API call to Meta]
    WACloudVerify --> Save

    Baileys --> CallGW[Call Baileys Gateway<br/>POST /sessions]
    CallGW --> ShowQR[Display QR code<br/>real-time via WS]
    ShowQR --> ScanQR{User scans QR?}
    ScanQR -->|Yes| GWConnected[Gateway returns<br/>session_id]
    ScanQR -->|Timeout| Fail[Show error]
    GWConnected --> Save

    IG --> MetaOAuth[Redirect to Meta OAuth]
    MetaOAuth --> SelectPage[User selects FB Page<br/>connected to IG]
    SelectPage --> GetTokens[Exchange code for<br/>page_access_token]
    GetTokens --> Save

    FB --> MetaOAuth
    
    TG --> TGForm[Input: bot_token]
    TGForm --> TGVerify[Test getMe API]
    TGVerify --> SetWebhook[Set webhook URL]
    SetWebhook --> Save

    Save[Save Channel<br/>credentials ENCRYPTED]
    Save --> RegisterWebhook[Register provider webhook<br/>if needed]
    RegisterWebhook --> Success[Channel: connected ✓]

    style Start fill:#3B82F6,color:#fff
    style Success fill:#10B981,color:#fff
    style Fail fill:#EF4444,color:#fff
    style Save fill:#1E2A78,color:#fff
```

---

## 9. Broadcast Campaign Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant DB as Database
    participant Q as Queue
    participant J as BroadcastJob
    participant P as Provider API

    U->>F: Create broadcast campaign
    F->>F: TipTap editor for content
    F->>F: Select audience (tags/filter)
    F->>F: Set schedule (DatePicker)
    F->>B: POST /broadcasts {data}
    B->>B: Validate (FormRequest)
    B->>DB: Create Broadcast (draft)
    B->>DB: Calculate audience<br/>Insert broadcast_recipients
    B-->>F: Return broadcast_id
    F->>U: Show preview

    U->>F: Click "Send Now" or schedule
    F->>B: POST /broadcasts/{id}/execute
    B->>DB: Update status: scheduled
    B->>Q: Dispatch ExecuteBroadcastJob<br/>at scheduled_at

    Note over Q,J: At scheduled time
    J->>Q: Pick up job
    J->>DB: Update broadcast: running
    J->>DB: Get pending recipients
    
    loop For each recipient
        J->>P: Send template message<br/>(rate limited)
        alt Success
            P-->>J: external_message_id
            J->>DB: Update recipient: sent
        else Failed
            J->>DB: Update recipient: failed + error
        end
        J->>DB: Increment counters
    end

    J->>DB: Update broadcast: completed<br/>Final stats

    Note over P,DB: Webhook updates over time
    P-->>B: Delivered/read webhooks
    B->>DB: Update recipients status
```

---

## 10. Conversation List Loading (Frontend)

```mermaid
flowchart TD
    Start([Page Load /inbox]) --> InertiaProps[Inertia provides<br/>initial conversations data]
    InertiaProps --> InitQuery[useQuery<br/>initialData from props]
    
    InitQuery --> SubscribeWS[Subscribe to WebSocket<br/>tenant.{id} channel]
    
    SubscribeWS --> Render[Render ConversationList]
    Render --> CheckLoad{isLoading?}
    
    CheckLoad -->|Yes| Skeleton[Show 5x ConversationItemSkeleton]
    CheckLoad -->|No, but empty| Empty[Show EmptyState<br/>+ CTA "Mulai percakapan"]
    CheckLoad -->|No, with data| List[Render conversations]

    List --> Item[Each conversation:<br/>- Avatar with channel badge<br/>- Name<br/>- Last message preview<br/>- Timestamp<br/>- Unread badge]
    
    Item --> Virtual[TanStack Virtual<br/>for performance]

    SubscribeWS -.->|new message event| Update[Update query cache<br/>queryClient.setQueryData]
    Update --> Reorder[Move conversation to top]
    Reorder --> List

    Item -->|User clicks| ActiveChat[Load active chat<br/>navigate to /inbox/{id}]

    style Start fill:#3B82F6,color:#fff
    style Empty fill:#F59E0B,color:#fff
    style List fill:#10B981,color:#fff
    style Skeleton fill:#94A3B8,color:#fff
```

---

## 11. Component Dependency Tree (Frontend)

```mermaid
graph TD
    AppLayout[AppLayout]
    AppLayout --> TopNav[TopNav]
    AppLayout --> Sidebar[Sidebar]
    AppLayout --> PageContent[Page Content]

    TopNav --> Search[GlobalSearch<br/>Command + K]
    TopNav --> Notifs[NotificationBell]
    TopNav --> WorkspaceSwitch[WorkspaceSwitcher]
    TopNav --> UserMenu[UserMenu]

    Sidebar --> NavItem[NavItem x N]
    Sidebar --> UsageCard[UsageCard]

    PageContent --> InboxPage[InboxPage]
    InboxPage --> ConvList[ConversationList]
    InboxPage --> ChatThread[ChatThread]
    InboxPage --> DetailPanel[DetailPanel]

    ConvList --> ConvItem[ConversationItem x N]
    ConvList --> ConvSkeleton[ConversationItemSkeleton]
    ConvItem --> ChannelBadge[ChannelBadge]
    ConvItem --> Avatar[UserAvatar]

    ChatThread --> MessageList[MessageList]
    ChatThread --> Composer[MessageComposer]
    
    MessageList --> MessageBubble[MessageBubble x N]
    MessageBubble --> StatusIcon[StatusIcon ✓✓]
    
    Composer --> RichEditor[RichTextEditor TipTap]
    Composer --> EmojiPicker[EmojiPicker]
    Composer --> AttachButton[AttachButton]
    Composer --> SendButton[LoadingButton]

    PageContent --> ContactsPage[ContactsPage]
    ContactsPage --> DataTable[DataTable]
    DataTable --> Toolbar[DataTableToolbar]
    DataTable --> Pagination[DataTablePagination]
    DataTable --> ColumnFilter[FacetedFilter]

    PageContent --> BroadcastPage[BroadcastCreatePage]
    BroadcastPage --> Form[react-hook-form + Zod]
    Form --> RichEditor
    Form --> AudienceSelector[AudienceSelector]
    Form --> DatePicker[FormDatePicker]
    Form --> SubmitBtn[LoadingButton]

    style AppLayout fill:#1E2A78,color:#fff
    style InboxPage fill:#3B82F6,color:#fff
    style DataTable fill:#60A5FA,color:#fff
    style RichEditor fill:#F59E0B,color:#fff
    style LoadingButton fill:#10B981,color:#fff
```

---

## 12. Database ERD (Simplified)

```mermaid
erDiagram
    TENANTS ||--o{ TENANT_USER : has
    USERS ||--o{ TENANT_USER : belongs_to
    TENANTS ||--o{ CHANNELS : owns
    TENANTS ||--o{ CONTACTS : has
    TENANTS ||--o{ CONVERSATIONS : has
    TENANTS ||--o{ BROADCASTS : has
    TENANTS ||--o{ TEMPLATES : has
    TENANTS ||--o{ TAGS : has
    TENANTS ||--|| SUBSCRIPTIONS : has
    SUBSCRIPTIONS }o--|| PLANS : on
    SUBSCRIPTIONS ||--o{ INVOICES : generates

    CHANNELS ||--o{ CONVERSATIONS : routes
    CONTACTS ||--o{ CONTACT_CHANNELS : has
    CHANNELS ||--o{ CONTACT_CHANNELS : maps
    CONTACTS ||--o{ CONVERSATIONS : participates
    CONVERSATIONS ||--o{ MESSAGES : contains
    USERS ||--o{ MESSAGES : sends
    
    CONTACTS }o--o{ TAGS : tagged
    CONVERSATIONS ||--o| USERS : assigned_to

    BROADCASTS ||--o{ BROADCAST_RECIPIENTS : targets
    BROADCASTS }o--|| TEMPLATES : uses
    BROADCASTS }o--|| CHANNELS : sent_via

    TENANTS {
        bigint id PK
        string name
        string slug
        bigint plan_id FK
        json settings
        boolean is_active
    }

    CHANNELS {
        bigint id PK
        bigint tenant_id FK
        enum type
        string name
        string identifier
        json credentials "ENCRYPTED"
        enum status
        timestamp expires_at
    }

    CONVERSATIONS {
        bigint id PK
        bigint tenant_id FK
        bigint channel_id FK
        bigint contact_id FK
        bigint assigned_user_id FK
        enum status
        timestamp last_message_at
        int unread_count
    }

    MESSAGES {
        bigint id PK
        bigint conversation_id FK
        enum direction
        enum type
        text content
        string media_url
        string external_message_id
        enum status
        boolean sent_by_ai
        timestamp sent_at
    }

    CONTACTS {
        bigint id PK
        bigint tenant_id FK
        string name
        string phone
        string email
        json custom_fields
    }
```

---

## 13. Roadmap Gantt Chart

```mermaid
gantt
    title ChatCepat Development Roadmap
    dateFormat YYYY-MM-DD
    axisFormat %b %d

    section Foundation
    Setup & Auth                  :a1, 2026-05-08, 14d
    
    section Core Messaging
    Database & Models             :a2, after a1, 7d
    WhatsApp Cloud Integration    :a3, after a2, 10d
    Inbox UI + Realtime           :a4, after a2, 14d
    Contact Management            :a5, after a4, 5d

    section Multi-Channel
    Telegram Bot                  :a6, after a5, 5d
    Baileys Gateway               :a7, after a5, 7d
    Instagram & Facebook          :a8, after a7, 7d

    section Productivity
    Templates                     :a9, after a8, 5d
    Broadcasts                    :a10, after a9, 7d
    Tags & Team                   :a11, after a10, 5d

    section AI & Automation
    AI Auto-reply                 :a12, after a11, 7d
    Chatbot Flow Builder          :a13, after a12, 7d

    section Billing
    Plans & Duitku                :a14, after a13, 7d

    section Analytics
    Dashboard & Reports           :a15, after a14, 7d

    section Launch
    Polish & Beta                 :a16, after a15, 7d
```

---

**END OF FLOW DIAGRAMS**
