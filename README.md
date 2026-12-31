# Short Content Denier

Block the endless short-video feeds without blocking the whole app.

Short Content Denier is an Android app with a Django backend. You choose when
Instagram Reels and YouTube Shorts are off limits. If you open one during that time,
the app takes you straight back. Messages, posts and normal videos keep working.

## What works today

| Feature | Status |
| --- | --- |
| Block Instagram Reels on Android | Working |
| Block YouTube Shorts on Android | Working |
| Schedules per platform (days, hours, overnight, all day) | Working |
| Account sign-up, with rules synced to your account | Working |
| Block the TikTok feed | Not yet: you can save a rule, but nothing is blocked |
| Block statistics | API only, the app does not send or show them yet |
| Remote detector updates | API only, the app uses built-in detectors |
| iOS and web | No blocking |

## How it works

```text
 Expo app  <── rules over HTTPS/JSON ──>  Django API  <──>  SQLite / PostgreSQL
    │
    │ copies the rules to the phone
    ▼
 Android accessibility service ──> sees Reels or Shorts ──> presses Back
```

1. You sign in and set a schedule. The app saves it to the API.
2. The app keeps a copy of your rules on the phone, so blocking also works offline.
3. An Android accessibility service watches only Instagram and YouTube. It looks for
   the view IDs of the Reels or Shorts player.
4. If the player is visible and your schedule is active, it presses Back and shows
   "Reels is blocked right now" (or "Shorts").

It tries Back at most twice per visit, so it cannot get stuck in a loop. If a rule
cannot be read, it allows the content.

**Privacy:** the service checks view IDs on the screen. It does not read or send
messages or captions, and what you watch is not sent to the server.

## Project structure

```text
scd/                    Django REST API
  blocker/              Models, views, serializers and tests
  config/               Settings and URLs
scd-expo-api/           Expo / React Native app
  src/screens/          Login, home, schedule and account screens
  src/api/              API client
  modules/scd-blocker/  Native Android blocker (Kotlin)
api-files/              Standalone copy of the TypeScript API client
```

## Run it locally

You need:

- Python 3.12+, or Docker
- Node.js 22.13+ (or 24.3+)
- Android Studio with the Android SDK, and an Android phone or emulator

### 1. Start the backend

```bash
cd scd
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
export DEBUG=1
python manage.py migrate
python manage.py runserver
```

The API is now at `http://localhost:8000`, using SQLite.

Or use Docker, which includes PostgreSQL and serves the API at `http://localhost:8001`:

```bash
cd scd
docker compose up --build
```

### 2. Start the app

The blocker is native code, so **Expo Go will not block anything**. Build the app
instead. In a second terminal, with your phone or emulator connected:

```bash
cd scd-expo-api
npm install
adb reverse tcp:8000 tcp:8000
npm run android
```

`adb reverse` lets the phone reach the backend on your computer. If you used Docker,
run `adb reverse tcp:8000 tcp:8001` instead.

To use another server, set its address in `scd-expo-api/.env`:

```bash
EXPO_PUBLIC_API_URL=https://api.example.com
```

## Use the app

1. **Create an account** with a username and password.
2. **Turn on the blocker:** open Android Settings > Accessibility >
   Short Content Denier, and enable it. The exact path varies by phone. Without this
   step, nothing is blocked.
3. **Switch on** Instagram Reels or YouTube Shorts. The default schedule is Monday to
   Friday, 08:00 to 17:00, in the `Africa/Nairobi` timezone.
4. **Tap a platform** to change its days and hours, or choose All day.
5. **Open Reels or Shorts** during the schedule. You should be taken back.

An end time earlier than the start time means overnight: `22:00` to `06:00` on Monday
runs until Tuesday morning.

### If nothing is blocked

- Check that the accessibility service is still enabled.
- Check that the rule is on and the current day and time are inside the schedule.
  New rules use Nairobi time, and the app has no timezone setting yet.
- Make sure you are using the built app, not Expo Go.
- An Instagram or YouTube update may have renamed its view IDs. They are listed in
  `TARGETS` in `ScdService.kt`.

"Cannot reach the server" usually means the backend is stopped or `adb reverse` needs
to be run again after reconnecting the phone.

## API

All endpoints need an `Authorization: Bearer <access token>` header except register,
token and token refresh. Access tokens last 15 minutes and refresh tokens 30 days.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/register/` | Create an account |
| POST | `/api/token/` | Log in and get tokens |
| POST | `/api/token/refresh/` | Get a new access token |
| DELETE | `/api/me/` | Delete your account and its data |
| GET | `/api/rules/` | List your rules |
| PUT | `/api/rules/<platform>/` | Create or update a rule |
| POST | `/api/devices/` | Register a device |
| GET, PUT | `/api/stats/` | Read or report daily block counts |
| GET | `/api/detector-configs/` | Get active detector signatures |

`<platform>` is `instagram`, `youtube` or `tiktok`. Example:

```bash
curl -X POST http://localhost:8000/api/token/ \
  -H "Content-Type: application/json" \
  -d '{"username": "demo", "password": "your-password"}'

curl -X PUT http://localhost:8000/api/rules/youtube/ \
  -H "Authorization: Bearer <access token>" \
  -H "Content-Type: application/json" \
  -d '{
    "mutation_id": "7f0c2f0e-6a55-4c0e-9d53-0d6a2f1b8c11",
    "version": 0,
    "enabled": true,
    "days": [0, 1, 2, 3, 4],
    "start": "08:00",
    "end": "17:00",
    "timezone": "Africa/Nairobi"
  }'
```

- `days` runs from `0` (Monday) to `6` (Sunday). Equal start and end times mean all day.
- `version` is `0` for a new rule, otherwise the version you last received. If the rule
  has changed since then, you get a `409` with the current rule.
- `mutation_id` is a new UUID for each change. Reuse it only to retry the same change.

## Backend configuration

| Variable | Purpose | Default |
| --- | --- | --- |
| `DEBUG` | `1` turns on development mode | Off |
| `SECRET_KEY` | Django secret, required when `DEBUG` is off | None |
| `ALLOWED_HOSTS` | Comma-separated hostnames | `localhost,127.0.0.1` |
| `DB_NAME` | Set it to use PostgreSQL instead of SQLite | None |
| `DB_USER`, `DB_PASSWORD` | PostgreSQL login | Empty |
| `DB_HOST`, `DB_PORT` | PostgreSQL address | `localhost`, `5432` |

The Docker setup is for development only. See [scd/README.md](scd/README.md) for
production notes.

## Checks

```bash
# Backend, from scd/ with DEBUG=1
python manage.py test

# App, from scd-expo-api/
npm run lint
npx tsc --noEmit
```

## Built with

Django, Django REST Framework, Simple JWT, PostgreSQL, Expo, React Native, TypeScript
and Kotlin.
