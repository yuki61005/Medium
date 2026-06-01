# Medium Clone - React Native + Node.js

## Project Structure
```
medium-clone/
├── backend/          ← Node.js + Express + MongoDB
└── frontend/         ← React Native
```

## Backend Setup

**MongoDB is required.** Auth and articles will fail with 500/503 if the database is not running.

```bash
# macOS (one-time install)
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

Or use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (free tier) and put your connection string in `backend/.env` as `MONGO_URI`.

```bash
cd backend
npm install
# Check MONGO_URI in .env
npm run dev
# → Server running on port 5001
# → MongoDB Connected   ← must see this line
```

## Frontend Setup

```bash
cd frontend
npm install

# Android Emulator ဖွင့်ပြီးမှ
npx react-native run-android
```

## API Endpoints

| Method | URL | Description |
|--------|-----|-------------|
| POST | /api/auth/register | Register |
| POST | /api/auth/login | Login |
| GET | /api/articles | Home feed |
| GET | /api/articles/following | Following feed |
| GET | /api/articles/trending | Trending |
| GET | /api/articles/search?q= | Search |
| POST | /api/articles/:id/clap | Clap |
| POST | /api/users/:id/follow | Follow/Unfollow |
| GET | /api/library | My lists |
| POST | /api/library | Create list |

## Screens
- ✅ Splash Screen (Logo + Loading animation)
- ✅ Login / Register
- ✅ Home (For You feed)
- ✅ Following (tabs)
- ✅ Explore (Search + Trending)
- ✅ Library (Lists)
- ✅ Profile
