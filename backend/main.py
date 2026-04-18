from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from jose import JWTError, jwt
from passlib.context import CryptContext
from datetime import datetime, timedelta

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://cozy-tarsier-cf0768.netlify.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------- SECURITY ----------------
SECRET_KEY = "aoz-secret-key-change-this"
ALGORITHM = "HS256"

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# ---------------- DATABASE (IN MEMORY) ----------------
users = {}
user_fleets = {}
user_events = {}

# ---------------- MODELS ----------------
class User(BaseModel):
    username: str
    password: str

class Fleet(BaseModel):
    id: int
    name: str
    endTime: int

class Event(BaseModel):
    id: int
    name: str
    endTime: int

# ---------------- AUTH HELPERS ----------------
def hash_password(password: str):
    return pwd_context.hash(password)

def verify_password(plain, hashed):
    return pwd_context.verify(plain, hashed)

def create_token(data: dict, expires_minutes=60):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=expires_minutes)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload.get("sub")
    except JWTError:
        return None

# ---------------- HEALTH ----------------
@app.get("/")
def home():
    return {"status": "AOZ backend running"}

# ---------------- AUTH ----------------
@app.post("/register")
def register(user: User):
    if user.username in users:
        raise HTTPException(status_code=400, detail="User exists")

    users[user.username] = {
        "username": user.username,
        "password": hash_password(user.password)
    }

    return {"message": "user created"}

@app.post("/login")
def login(user: User):
    db_user = users.get(user.username)

    if not db_user:
        raise HTTPException(status_code=400, detail="Invalid user")

    if not verify_password(user.password, db_user["password"]):
        raise HTTPException(status_code=400, detail="Invalid password")

    token = create_token({"sub": user.username})

    return {
        "access_token": token,
        "token_type": "bearer"
    }

# ---------------- FLEETS ----------------
@app.get("/fleets")
def get_fleets(token: str):
    username = get_current_user(token)

    if not username:
        raise HTTPException(status_code=401, detail="Invalid token")

    return user_fleets.get(username, [])

@app.post("/fleets")
def add_fleet(fleet: Fleet, token: str):
    username = get_current_user(token)

    if not username:
        raise HTTPException(status_code=401, detail="Invalid token")

    if username not in user_fleets:
        user_fleets[username] = []

    user_fleets[username].append(fleet)

    return {"message": "fleet added"}

@app.delete("/fleets/{fleet_id}")
def delete_fleet(fleet_id: int, token: str):
    username = get_current_user(token)

    if not username:
        raise HTTPException(status_code=401, detail="Invalid token")

    user_fleets[username] = [
        f for f in user_fleets.get(username, [])
        if f.id != fleet_id
    ]

    return {"message": "fleet deleted"}

# ---------------- EVENTS ----------------
@app.get("/events")
def get_events(token: str):
    username = get_current_user(token)

    if not username:
        raise HTTPException(status_code=401, detail="Invalid token")

    return user_events.get(username, [])

@app.post("/events")
def add_event(event: Event, token: str):
    username = get_current_user(token)

    if not username:
        raise HTTPException(status_code=401, detail="Invalid token")

    if username not in user_events:
        user_events[username] = []

    user_events[username].append(event)

    return {"message": "event added"}

@app.delete("/events/{event_id}")
def delete_event(event_id: int, token: str):
    username = get_current_user(token)

    if not username:
        raise HTTPException(status_code=401, detail="Invalid token")

    user_events[username] = [
        e for e in user_events.get(username, [])
        if e.id != event_id
    ]

    return {"message": "event deleted"}
print("forcing deploy")
