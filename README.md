# Food Finder Cambodia

A polished, mobile-first food discovery platform for Cambodia. Community-submitted
restaurants and food spots are moderated by administrators before appearing publicly.

**Stack:** React (Vite) · Node.js · Express · MongoDB · JWT · Cloudinary

---

## Features

- Premium responsive home, category, nearby, detail, account, and admin interfaces
- Infinite scrolling restaurant lists that preserve loaded results
- GPS nearby discovery with city fallback and saved location
- Interactive image slider, fullscreen gallery, save/share actions
- Food categories including Khmer, noodles, street food, seafood, cafés, desserts, and halal
- 47+ halal/muslim-friendly listings across Cambodia
- 12 Phnom Penh listings enriched from Have Halal Will Travel
- Phone, email, Telegram, website, and Google Maps contact actions
- 5-slide promotional carousel managed from the admin dashboard
- User signup / login with secure password hashing
- Submit food spots (pending → admin approval → public)
- Food detail pages with map, hours, distance, image gallery, and reviews
- Up to 6 photos per listing, stored in Cloudinary in production
- Reviews with star ratings (1–5)
- Full admin dashboard: foods, reviews, users, promotions
- Demo listings clearly labeled **Demo Listing**
- Approved community listings show **✓ Verified**
- Accessible keyboard focus, reduced-motion support, safe-area mobile navigation

---

## Requirements

- Node.js 18+
- MongoDB (local or Atlas)
- Cloudinary account for production image storage

---

## 1. Install dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

---

## 2. Configure environment

Copy the example and edit if needed:

```bash
cd backend
cp .env.example .env
```

Default `.env` values:

```
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/foodfinder_cambodia
JWT_SECRET=change_this_to_a_long_random_secret_in_production
JWT_EXPIRES_IN=7d
ADMIN_EMAIL=admin@foodfinder.kh
ADMIN_PASSWORD=Admin@123456
ADMIN_NAME=Food Finder Admin
CORS_ORIGIN=http://localhost:5173,http://localhost:5174
UPLOAD_MAX_MB=5
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
NODE_ENV=development
```

**Important:** Change `JWT_SECRET` and `ADMIN_PASSWORD` before any real deployment.
Cloudinary values are optional for local development. When they are present, new
restaurant and promotion uploads are stored in Cloudinary instead of local disk.

---

## 3. Start MongoDB

**Local MongoDB:**

```bash
# macOS (Homebrew)
brew services start mongodb-community

# Linux (systemd)
sudo systemctl start mongod

# Docker
docker run -d -p 27017:27017 --name mongo mongo:7
```

Or use a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster and set `MONGODB_URI` accordingly.

---

## 4. Seed the database (admin + demo data)

```bash
cd backend
npm run seed
```

This creates:

- Admin account (`ADMIN_EMAIL` / `ADMIN_PASSWORD`)
- ~12 demo food listings (labeled **Demo Listing**)
- 5 default promotions for the home carousel

To add the enriched halal/muslim-friendly Google Maps directory:

```bash
cd backend
npm run seed:halal
```

This adds or updates mapped restaurant records with Google Maps photos, source links,
phone numbers, websites, coordinates, ratings, and addresses when available.

To add the 12 Phnom Penh listings from Have Halal Will Travel:

```bash
cd backend
npm run seed:hhwt
```

This adds the new listings and updates existing matches with HHWT source links,
photos, opening hours, ratings, addresses, and Google Maps links.

---

## 5. Start the backend

```bash
cd backend
npm run dev
# → http://localhost:5002 in the current workspace configuration
```

Health check: [http://localhost:5002/api/health](http://localhost:5002/api/health)

---

## 6. Start the frontend

```bash
cd frontend
npm run dev
# → https://localhost:5174 in the current workspace configuration
```

The Vite dev server proxies `/api` and `/uploads` to the backend. HTTPS is enabled
locally so browser location access works on localhost and phone-network testing.

---

## URLs

| Service   | URL                          |
|-----------|------------------------------|
| Frontend  | https://localhost:5174       |
| Backend   | http://localhost:5002        |
| API health| http://localhost:5002/api/health |
| Admin UI  | https://localhost:5174/admin/login |

---

## Create / use the admin account

After seeding:

- **Email:** `admin@foodfinder.kh` (or value of `ADMIN_EMAIL`)
- **Password:** `Admin@123456` (or value of `ADMIN_PASSWORD`)

Open **https://localhost:5174/admin/login** and sign in.

---

## How to test the complete flow

1. **User signup** → `/signup` → create an account  
2. **User login** → `/login`  
3. **Add Food** → `/add-food` → fill form, optionally use GPS, submit  
   → Status becomes **pending** (not visible on public home)  
4. **Admin login** → `/admin/login`  
5. **Admin → Foods** → filter **pending** → **Approve**  
6. Listing appears on Home / Nearby / Category with **✓ Verified**  
7. Open the food detail page → image slider, map, hours, distance, phone/email/Telegram
8. Logged-in user writes a review (1–5 stars)  
9. Admin → Reviews → can delete inappropriate reviews  
10. Admin → Users / Promotions → manage as needed  

Demo listings are always labeled **Demo Listing** and are separate from real community submissions.

---

## Project structure

```
food-finder-cambodia/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── config/
│   │   ├── utils/
│   │   ├── services/
│   │   ├── server.js
│   │   ├── seed.js
│   │   ├── seedHalal.js
│   │   └── seedHHWT.js
│   ├── uploads/
│   ├── .env
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
└── README.md
```

---

## Security notes

- Passwords are hashed with bcrypt (never stored in plain text)
- JWT authentication; admin routes protected by role middleware
- Image uploads validated (type + size), optimized, and stored in Cloudinary in production
- Local disk upload fallback remains available for development
- Infinite scrolling preserves all loaded restaurants
- Location uses HTTPS, saved position, low-accuracy fallback, and manual city selection
- No passwords or secrets returned from APIs
- Configure CORS and strong secrets for production

---

## Deployment

### Backend environment

Set these values on your backend hosting provider:

```env
PORT=5000
MONGODB_URI=<MongoDB Atlas connection string>
JWT_SECRET=<long random secret>
CORS_ORIGIN=https://your-frontend-domain.com
CLOUDINARY_CLOUD_NAME=<Cloudinary cloud name>
CLOUDINARY_API_KEY=<Cloudinary API key>
CLOUDINARY_API_SECRET=<Cloudinary API secret>
NODE_ENV=production
```

When Cloudinary credentials are present, uploaded restaurant and promotion images are
stored in Cloudinary. Without credentials, the backend keeps the local upload fallback
for development.

### Frontend environment

Create `frontend/.env.production`:

```env
VITE_API_URL=https://your-backend-domain.com
```

Build and deploy:

```bash
npm run build --prefix frontend
```

The generated `frontend/dist` folder can be deployed to Vercel, Netlify, Cloudflare Pages,
or another static host. Configure your host to rewrite all routes to `index.html` for
React Router. Set `VITE_API_URL` to the deployed backend URL before building.

### Production checklist

- Use a strong `JWT_SECRET` and change the admin password.
- Use MongoDB Atlas and a restricted database user.
- Set `CORS_ORIGIN` to the exact frontend domain(s), comma-separated.
- Add Cloudinary credentials and verify a test upload.
- Set `NODE_ENV=production`.
- Configure HTTPS on both frontend and backend.
- Use a static-host SPA rewrite to `index.html`.

---

## License

MIT — built for Food Finder Cambodia.
