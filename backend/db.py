
import sqlite3
from pathlib import Path

db_path = Path(__file__).with_name("matching.db")
connection = sqlite3.connect(db_path)

cursor = connection.cursor()

cursor.execute("PRAGMA foreign_keys = ON")

cursor.execute("""
CREATE TABLE IF NOT EXISTS users (
    userid INTEGER PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    age INTEGER NOT NULL CHECK (age >= 18),
    bio TEXT,
    password_hash TEXT
)
""")

try:
    cursor.execute("""
    ALTER TABLE users ADD COLUMN bio TEXT
    """)
except sqlite3.OperationalError:
    pass

# Add password storage to existing databases without deleting users.
cursor.execute("PRAGMA table_info(users)")
existing_columns = [column[1] for column in cursor.fetchall()]

if "password_hash" not in existing_columns:
    cursor.execute("""
    ALTER TABLE users ADD COLUMN password_hash TEXT
    """)

cursor.execute("""
CREATE TABLE IF NOT EXISTS interests (
    interestid INTEGER PRIMARY KEY,
    interestname TEXT NOT NULL UNIQUE
)
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS user_interests(
    interestid INTEGER NOT NULL,
    userid INTEGER NOT NULL,
    PRIMARY KEY (userid, interestid),
    FOREIGN KEY (userid) REFERENCES users(userid),
    FOREIGN KEY (interestid) REFERENCES interests(interestid)
)
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS availability (
    availabilityid INTEGER PRIMARY KEY,
    userid INTEGER,
    day TEXT NOT NULL,
    starttime TEXT NOT NULL,
    endtime TEXT NOT NULL,
    FOREIGN KEY (userid) REFERENCES users(userid)
)
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS matches (
    matchid INTEGER PRIMARY KEY,
    user1id INTEGER,
    user2id INTEGER,
    FOREIGN KEY (user1id) REFERENCES users(userid),
    FOREIGN KEY (user2id) REFERENCES users(userid)
)
""")

interests = [
        "Tennis", "Basketball", "Film", "Music",
        "Soccer", "Dance", "Fitness", "Travel",
        "Cooking", "Books", "Anime", "Art",
        "Technology", "Hiking", "Traveling",
        "Cycling", "Yoga", "Running", "Fishing",
        "Photography", "Fashion", "Chess", "Gardening",
        "Bowling"
    ]
for i in range(len(interests)):
    cursor.execute("""
        INSERT OR IGNORE INTO interests (interestid, interestname)
        VALUES (?, ?)
    """, (i + 1, interests[i]))

cursor.execute("""
CREATE TABLE IF NOT EXISTS relationships (
    goalid INTEGER PRIMARY KEY,
    goalname TEXT NOT NULL UNIQUE
)
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS user_relationships(
    goalid INTEGER NOT NULL,
    userid INTEGER NOT NULL,
    PRIMARY KEY (userid, goalid),
    FOREIGN KEY (userid) REFERENCES users(userid),
    FOREIGN KEY (goalid) REFERENCES relationships(goalid)
)
""")
relationships = [
        "Friend", "Sports Partner", "Music Partner",
        "Activity Partner", "Study Partner", "Gaming Partner",
        "Networking", "Language Exchange Partner"
    ]
for i in range(len(relationships)):
    cursor.execute("""
        INSERT OR IGNORE INTO relationships (goalid, goalname)
        VALUES (?, ?)
    """, (i + 1, relationships[i]))

cursor.execute("""
CREATE TABLE IF NOT EXISTS languages (
    languageid INTEGER PRIMARY KEY,
    languagename TEXT NOT NULL UNIQUE
)
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS user_languages(
    languageid INTEGER NOT NULL,
    userid INTEGER NOT NULL,
    PRIMARY KEY (userid, languageid),
    FOREIGN KEY (userid) REFERENCES users(userid),
    FOREIGN KEY (languageid) REFERENCES languages(languageid)
)
""")
languages = [
        "English", "Chinese", "Hindi",
        "Spanish", "Arabic", "Persian", "French",
        "Bengali", "Portuguese", "Urdu", "Vietnamese",
        "Japanese", "Russian", "German", "Italian"
    ]
for i in range(len(languages)):
    cursor.execute("""
        INSERT OR IGNORE INTO languages (languageid, languagename)
        VALUES (?, ?)
    """, (i + 1, languages[i]))

cursor.execute("""
CREATE TABLE IF NOT EXISTS time_slots(
    slotid INTEGER PRIMARY KEY,
    day TEXT NOT NULL,
    period TEXT NOT NULL,
    UNIQUE (day, period)
)
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS user_availability(
    userid INTEGER NOT NULL,
    slotid INTEGER NOT NULL,
    PRIMARY KEY (userid, slotid),
    FOREIGN KEY (userid) REFERENCES users(userid),
    FOREIGN KEY (slotid) REFERENCES time_slots(slotid)
)
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS swipes (
    swipeid INTEGER PRIMARY KEY,
    swiperid INTEGER NOT NULL,
    swipeeid INTEGER NOT NULL,
    liked INTEGER NOT NULL,
    UNIQUE (swiperid, swipeeid),
    FOREIGN KEY (swiperid) REFERENCES users(userid),
    FOREIGN KEY (swipeeid) REFERENCES users(userid)
)
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS events (
    eventid INTEGER PRIMARY KEY,
    organizer INTEGER NOT NULL,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    location TEXT NOT NULL,
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    FOREIGN KEY (organizer) REFERENCES users(userid)
)
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS attendees (
    eventid INTEGER NOT NULL,
    userid INTEGER NOT NULL,
    PRIMARY KEY (eventid, userid),
    FOREIGN KEY (eventid) REFERENCES events(eventid),
    FOREIGN KEY (userid) REFERENCES users(userid)
)
""")

### Messages

cursor.execute("""
CREATE TABLE IF NOT EXISTS messages (
    messageid INTEGER PRIMARY KEY,
    senderid INTEGER NOT NULL,
    recipientid INTEGER NOT NULL,
    body TEXT NOT NULL,
    senttime TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (senderid) REFERENCES users(userid),
    FOREIGN KEY (recipientid) REFERENCES users(userid)
)
""")

days = [
        "Monday", "Tuesday", "Wednesday","Thursday",
        "Friday", "Saturday", "Sunday"
    ]

periods = [
        "Morning", "Afternoon", "Evening", "Night"
    ]

for day in days:
    for period in periods:
        cursor.execute("""
            INSERT OR IGNORE INTO time_slots (day, period)
            VALUES (?, ?)
        """, (day, period))

connection.commit()
connection.close()
