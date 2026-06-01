# Medium Clone — ပရောဂျက် အကျဉ်းချုပ် (မြန်မာ)

## ၁။ ပရောဂျက်အကြောင်း

**Medium Clone** သည် Medium လို စာဖတ်ခြင်း၊ ရေးသားခြင်း၊ လိုက်ကြည့်ခြင်း (follow)၊ စာရင်းသွင်းခြင်း (library) စတဲ့ လုပ်ဆောင်ချက်များကို လေ့ကျင့်ရန် တည်ဆောက်ထားသော **Full-stack မိုဘိုင်း + ဝဘ်** အက်ပ်ဖြစ်သည်။

| အပိုင်း | နည်းပညာ | အခန်းကဏ္ဍ |
|--------|----------|------------|
| **Backend** | Node.js, Express, MongoDB, JWT | API၊ အသုံးပြုသူ၊ ဆောင်းပါး၊ စာရင်း |
| **Frontend** | React Native, Expo SDK 56 | iOS / Android (Expo Go) + Web ဘရောက်ဇာ |
| **Database** | MongoDB | အသုံးပြုသူ၊ ဆောင်းပါး၊ follow၊ library ဒေတာ |

---

## ၂။ ဖိုင်တွဲဖွဲ့စည်းပုံ

```
medium-clone/
├── backend/
│   ├── server.js          # Express server (port 5001)
│   ├── .env               # MONGO_URI, JWT_SECRET, PORT
│   ├── models/            # User, Article, List
│   ├── routes/            # auth, articles, users, library
│   └── middleware/        # JWT auth
│
└── frontend/
    ├── App.js             # Splash → Auth → Main app
    ├── app.json           # Expo config
    ├── src/
    │   ├── screens/       # Home, Explore, Library, Profile, Login...
    │   ├── navigation/    # Tab + Stack navigator
    │   ├── hooks/         # useAuth (login state)
    │   └── services/      # api.js (Axios → backend)
    └── package.json
```

---

## ၃။ အဓိက လုပ်ဆောင်ချက်များ

| မျက်နှာပြင် | လုပ်ဆောင်ချက် |
|-------------|----------------|
| Splash | Logo + loading animation |
| Login / Register | JWT token ဖြင့် ဝင်ရောက်ခြင်း |
| Home | For You feed (ဆောင်းပါးများ) |
| Following | လိုက်ကြည့်ထားသူများ၏ feed |
| Explore | ရှာဖွေခြင်း + Trending |
| Library | စာရင်းများ ဖန်တီးခြင်း / ဆောင်းပါးထည့်ခြင်း |
| Profile | ပရိုဖိုင်၊ follow |

### API အဓိက endpoints

| Method | URL | ဖော်ပြချက် |
|--------|-----|-------------|
| POST | `/api/auth/register` | အကောင့်ဖွင့်ခြင်း |
| POST | `/api/auth/login` | ဝင်ရောက်ခြင်း |
| GET | `/api/articles` | Home feed |
| GET | `/api/articles/trending` | Trending |
| GET | `/api/articles/search?q=` | ရှာဖွေခြင်း |
| POST | `/api/articles/:id/clap` | Clap |
| POST | `/api/users/:id/follow` | Follow / Unfollow |
| GET/POST | `/api/library` | Library lists |

---

## ၄။ ဒေသတွင်း (Local) မှာ အလုပ်လုပ်နည်း

### လိုအပ်ချက်များ
- Node.js 18+
- MongoDB (local သို့မဟုတ် MongoDB Atlas)
- Expo Go (ဖုန်း) သို့မဟုတ် ဘရောက်ဇာ (Web)

### Backend
```bash
cd backend
npm install
# .env → MONGO_URI, JWT_SECRET, PORT=5001
brew services start mongodb/brew/mongodb-community@7.0   # macOS
npm run dev
# → "MongoDB Connected" ပေါ်ရမည်
```

### Frontend
```bash
cd frontend
npm install --legacy-peer-deps
npx expo start -c
# w = Web  |  QR = Expo Go (ဖုန်း)
```

### မှတ်ချက်များ (ဒီစက်ပိုင်းတွင် ပြင်ဆင်ပြီးသား)
- Port **5001** — macOS AirPlay က 5000 ကို သုံးနေသည်
- Web API: `http://localhost:5001/api`
- Expo Go SDK 56 — App Store မှ Expo Go နောက်ဆုံးဗားရှင်း လိုအပ်သည်

---

## ၅။ လက်ရှိ ကန့်သတ်ချက်များ

- **Real-time (တိုက်ရိုက်)** မပါသေးပါ — clap, feed အသစ်များ refresh လုပ်မှ မြင်ရသည် (REST API သာ)
- ဆောင်းပါးပုံ upload (multer ရှိသော်လည်း UI ပြည့်စုံမှု စစ်ရန်)
- Production security (rate limit, HTTPS only cookies) ထပ်မံ လိုအပ်သည်

---

## ၆။ Production သို့ Deploy — နောက်ထပ် အဆင့်များ

### အဆင့် ၁ — Database (MongoDB Atlas) ☁️

1. [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) တွင် free cluster ဖန်တီးပါ
2. Database User + Network Access (0.0.0.0/0 သို့မဟုတ် host IP) သတ်မှတ်ပါ
3. Connection string ကို ကူးယူပါ  
   ဥပမာ: `mongodb+srv://USER:PASS@cluster.mongodb.net/medium-clone`
4. Production `.env` တွင်:
   ```
   MONGO_URI=mongodb+srv://...
   JWT_SECRET=<အရှည်၊ကြုံရာမဟုတ်သော random string>
   PORT=5001
   NODE_ENV=production
   ```

---

### အဆင့် ၂ — Backend API Deploy 🚀

**ရွေးချယ်စရာ platform များ:**

| Platform | အကြံပြုချက် |
|----------|-------------|
| [Railway](https://railway.app) | စတင်ရလွယ်၊ MongoDB plugin |
| [Render](https://render.com) | Free tier ရှိသည် |
| [Fly.io](https://fly.io) | Docker ဖြင့် deploy |
| VPS (DigitalOcean, AWS EC2) | ထိန်းချုပ်မှု များသော်လည်း setup ရှည် |

**လုပ်ရမည့်အရာများ:**
1. `backend` folder ကို GitHub repo တွင် push လုပ်ပါ
2. Platform တွင် **Node** service ဖန်တီးပြီး root = `backend`
3. Start command: `node server.js` (သို့မဟုတ် `npm start` — `package.json` တွင် script ထည့်ပါ)
4. Environment variables: `MONGO_URI`, `JWT_SECRET`, `PORT`
5. Deploy ပြီးပါက URL ရမည် — ဥပမာ `https://your-api.onrender.com`

**`package.json` (backend) တွင် ထည့်သွင်းရန်:**
```json
"scripts": {
  "start": "node server.js",
  "dev": "nodemon server.js"
}
```

**CORS:** Production frontend domain ကို `server.js` တွင် ခွင့်ပြုရန်:
```js
app.use(cors({ origin: ['https://your-web-app.com', 'exp://'] }));
```

---

### အဆင့် ၃ — Frontend Deploy 📱🌐

#### A) Web (အမြန်ဆုံး)

```bash
cd frontend
npx expo export --platform web
# dist/ သို့မဟုတ် hosting platform ကို upload
```

**Hosting:** Vercel, Netlify, Expo EAS Hosting

**အရေးကြီး:** `frontend/src/services/api.js` တွင် production API URL သတ်မှတ်ပါ:
```js
const BASE_URL = 'https://your-api.onrender.com/api';
```
သို့မဟုတ် environment variable: `EXPO_PUBLIC_API_URL`

#### B) Android / iOS (App Store / Play Store)

```bash
npm install -g eas-cli
eas login
cd frontend
eas build:configure
eas build --platform android   # APK / AAB
eas build --platform ios       # Apple Developer account လိုသည်
eas submit                     # Store သို့ တင်ခြင်း
```

---

### အဆင့် ၄ — Real-time အက်ပ်အဖြစ် တိုးချဲ့ခြင်း ⚡

လက်ရှိ app သည် **REST** သာဖြစ်သည်။ အောက်ပါ features များကို ထပ်မံ လိုအပ်ပါက:

| လိုအပ်ချက် | နည်းပညာ |
|------------|----------|
| Live clap count | Socket.io သို့မဟုတ် Firebase Realtime Database |
| အသစ် ဆောင်းပါး notification | WebSocket + push (Expo Notifications) |
| Online status | Socket.io rooms |

**အကြံပြု အဆင့်များ:**
1. Backend တွင် `socket.io` ထည့်ပြီး `server.js` နှင့် HTTP server ကို တစ်ခုတည်းဖြင့် run ခြင်း
2. `clap`, `new article` events emit လုပ်ခြင်း
3. Frontend တွင် `socket.io-client` ဖြင့် subscribe လုပ်ခြင်း
4. Push notifications အတွက် `expo-notifications` + FCM/APNs

---

### အဆင့် ၅ — Production Checklist ✅

- [ ] `JWT_SECRET` ကို ခိုင်မာသော random string ဖြင့် ပြောင်းပါ
- [ ] `.env` ကို Git သို့ **မတင်ပါနှင့်** (`.gitignore` စစ်ပါ)
- [ ] HTTPS only (platform များက အများအားဖြင့် ပေးသည်)
- [ ] MongoDB Atlas IP whitelist / VPC
- [ ] API rate limiting (`express-rate-limit`)
- [ ] Error logging (Sentry, Logtail)
- [ ] Frontend `EXPO_PUBLIC_API_URL` ဖြင့် environment ခွဲခြင်း
- [ ] Backup strategy (Atlas automatic backup)

---

## ၇။ အကြံပြု Deploy လမ်းကြောင်း (စတင်သူများ)

```
၁. MongoDB Atlas     →  cloud database
၂. Render / Railway  →  backend API (https://...)
၃. Vercel            →  Expo web export
၄. EAS Build         →  Android APK (optional)
၅. Socket.io         →  real-time (phase 2)
```

**ခန့်မှန်းကြာချိန်:**  
- Backend + DB cloud: ၁–၂ နာရီ  
- Web live: နောက်ထပ် ၁ နာရီ  
- App store: ၁–၂ ရက် (review အပါအဝင်)

---

## ၈။ အသုံးဝင်သော လင့်ခ်များ

- [Expo EAS Build](https://docs.expo.dev/build/introduction/)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- [Render Node Deploy](https://render.com/docs/deploy-node-express-app)
- [Socket.io](https://socket.io/docs/v4/)

---

*ဖန်တီးသည့်ရက်စွဲ: ၂၀၂၆ ခုနှစ်၊ ဇွန်လ*  
*ပရောဂျက် လမ်းညွှန် — Medium Clone (React Native + Node.js)*
