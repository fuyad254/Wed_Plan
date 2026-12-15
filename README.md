[README-Frontend.md](https://github.com/user-attachments/files/36384268/README-Frontend.md)
# 💍 WedPlan — Wedding Planning, Beautifully Organized

<p align="center">
  <strong>Plan your forever with the right people by your side.</strong><br/>
  A wedding service discovery and planning platform connecting couples with wedding professionals.
</p>

<p align="center">
  <a href="https://wed-plan-snowy.vercel.app">🌐 Live Website</a> ·
  <a href="https://github.com/fuyad254/Wed_Plan">💻 Frontend Repository</a> ·
  <a href="https://github.com/fuyad254/Wed_Plan_Server">⚙️ Backend Repository</a>
</p>

---

## ✨ About WedPlan

**WedPlan** helps couples discover wedding services and manage important parts of their wedding journey in one place. It also gives vendors a dedicated workflow for publishing services and handling booking requests, while administrators can oversee platform activity.

The project is built as a full-stack web application with a Next.js frontend and a separate Express/MongoDB API.

## 🌸 What the Platform Offers

### 💐 For Customers
- Discover approved and available wedding services.
- Browse services by category and location.
- Search services by service name, vendor name, or description.
- View service details.
- Submit booking requests and review booking status.
- Access a customer overview with booking statistics.

### 🏛️ For Vendors
- Publish and manage wedding service listings.
- View their published services and booking requests.
- Update service information and booking request statuses.
- Track service activity and booking-related overview metrics.
- Access premium subscription status.

### 🛡️ For Administrators
- Review and manage service listings.
- View registered users and manage account status.
- Monitor platform transactions.
- Access platform-wide overview statistics.

### 💳 Payments & Membership
- Stripe is integrated on the backend for checkout-session verification.
- A successfully verified paid checkout is recorded.
- Verified users are upgraded to the premium subscription plan.

## 🧰 Tech Stack

| Area | Technologies |
| --- | --- |
| Framework | Next.js 16, React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4, shadcn/ui |
| UI & Motion | Base UI, Motion, Lucide React |
| Authentication | Better Auth, MongoDB adapter |
| Notifications | React Hot Toast |
| Payments | Stripe |
| Deployment | Vercel |

## 🗂️ Project Structure

The frontend is organized as a Next.js App Router application:

```text
Wed_Plan/
├── public/              # Static assets
├── src/
│   ├── app/             # App Router pages, layouts and route handlers
│   └── components/      # Reusable UI components
├── package.json
├── next.config.ts
└── tsconfig.json
```

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/fuyad254/Wed_Plan.git
cd Wed_Plan
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a local `.env.local` file and add the environment values required by the frontend authentication, database adapter, payment flow, and backend API integration.

> Use the exact variable names expected by the application code and your deployment environment. Never commit real secrets, API keys, or database credentials.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Create a production build

```bash
npm run build
npm run start
```

## 🔗 Related Links

- **Live application:** https://wed-plan-snowy.vercel.app
- **Frontend source:** https://github.com/fuyad254/Wed_Plan
- **Backend source:** https://github.com/fuyad254/Wed_Plan_Server

## 🧩 Backend Integration

The frontend works with the companion [WedPlan Server](https://github.com/fuyad254/Wed_Plan_Server), which provides REST endpoints for service discovery, bookings, vendor operations, administration, and payment verification.

See the backend repository README for API route groups and server configuration.

## 🔐 Security Notes

- Keep database credentials and Stripe secret keys in environment variables.
- Do not expose server-only secrets in client-side code.
- Authenticated API operations require a valid session token.
- Role-restricted operations are intended for customers, vendors, and administrators respectively.

## 👨‍💻 Project

Built by **Fuyad**.

If you find this project interesting, feel free to explore the repositories and try the live application.

---

<p align="center">
  Made with care for every couple planning their forever. 💍
</p>
