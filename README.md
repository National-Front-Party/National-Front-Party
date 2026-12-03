<div align="center">

# 🏛️ National Front Party

### Official Web Platform & Administration Dashboard

A bilingual-ready, **Arabic-first (RTL)** platform that powers the public website of the National Front Party
and gives party staff a complete dashboard to manage members, requests, news, and government-sector catalogs.

<br/>

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-4B32C3?style=for-the-badge&logo=eslint&logoColor=white)

[![Facebook](https://img.shields.io/badge/Facebook-Official%20Page-1877F2?style=flat-square&logo=facebook&logoColor=white)](https://www.facebook.com/ElgabhaElwatanya/)

</div>

---

##  Preview

###  Public Website

<table>
  <tr>
    <td align="center" width="50%">
      <img src="assets/screenshots/one.png" alt="Landing page" />
      <br/><b>Landing Page</b>
      <br/><sub>Party identity, leadership, governorate secretariats, parliamentary body, and government links.</sub>
    </td>
    <td align="center" width="50%">
      <img src="assets/screenshots/two.png" alt="Join request form" />
      <br/><b>Join Request & Governorates</b>
      <br/><sub>Citizens apply for membership online; secretariats are organized per governorate.</sub>
    </td>
  </tr>
</table>

###  Admin Dashboard

<table>
  <tr>
    <td align="center" colspan="2">
      <img src="assets/screenshots/dash --one.jpg" alt="Dashboard overview" />
      <br/><b>Dashboard Overview</b>
      <br/><sub>Live counters for join requests, open service requests, published news, and staff, plus a quick review queue.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="assets/screenshots/dash --three.jpg." alt="News management" />
      <br/><b>News & Press Articles</b>
      <br/><sub>Editorial workflow with draft, in-review, changes-requested, and published states, plus search and filters.</sub>
    </td>
    <td align="center" width="50%">
      <img src="assets/screenshots/dash --two.jpg" alt="Ministries and sectors" />
      <br/><b>Ministries & Sectors</b>
      <br/><sub>Approved government catalogs used by service requests, with slugs, display order, and approval status.</sub>
    </td>
  </tr>
</table>

---

##  Features

| | Feature | Description |
|---|---|---|
|  | **Public Website** | Home page, about the party, vision, and party leadership. |
|  | **Governorate Secretariats** | Browse secretariats and their leaders for every governorate. |
|  | **Central Secretariats** | Dedicated sections for central party secretariats. |
|  | **Parliamentary & Government Units** | Shows the parliamentary body (Senate, House, local councils) and links with ministries. |
|  | **Online Membership** | Join form with name, mobile number, and sector, reviewed from the dashboard. |
|  | **Request Management** | Review membership requests and service requests in one place. |
|  | **News & Articles** | Full editorial lifecycle with status tracking, media sources, and featured articles. |
|  | **Organizational Content** | Manage the structural content shown on the website. |
|  | **Ministries & Sectors** | Approved catalogs with activation and approval states. |
|  | **Staff & Roles** | Employee management with role-based access (e.g. System Administrator). |
|  | **Audit Log** | Track important actions performed inside the system. |

---

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js](https://nextjs.org) (App Router) |
| Language | TypeScript |
| ORM | [Prisma](https://www.prisma.io) |
| Database | PostgreSQL |
| Linting | ESLint |
| Fonts | [Geist](https://vercel.com/font) via `next/font` |
| UI | Arabic-first, fully RTL, responsive design |

---

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL running locally or remotely

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/National-Front-Party/National-Front-Party.git
cd National-Front-Party

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
# then edit .env and set your DATABASE_URL and other values

# 4. Apply database migrations and generate the Prisma client
npx prisma migrate deploy
npx prisma generate

# 5. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Useful Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run start` | Run the production build |
| `npm run lint` | Lint the codebase |

---

## 📂 Project Structure

```
National-Front-Party/
├── app/               # Next.js routes (public site + dashboard)
├── components/        # Reusable UI components
├── lib/               # Shared helpers and utilities
├── prisma/            # Prisma schema and migrations
├── generated/prisma/  # Generated Prisma client
├── data/mock/         # Mock data for development
├── public/            # Static assets
├── assets/            # ERD diagram and README screenshots
├── scripts/           # Utility scripts
└── proxy.js           # Request proxy (with tests in proxy.test.js)
```

---

## 🤝 Contributing

1. Fork the repository
2. Create your branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

<div align="center">

### 👨‍💻 Developed by Eng. Seif El-Din and Eng. Haneen Ateem

[![LinkedIn](https://img.shields.io/badge/Seif%20El--Din-LinkedIn-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/seifeldeen-div/)
[![LinkedIn](https://img.shields.io/badge/Haneen%20Ateem-LinkedIn-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/haneen-waleed-abedlwahed/)

</div>
