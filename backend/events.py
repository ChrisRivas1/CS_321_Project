from users import get_connection

def create_event(organizer, name, description, location, date, time):
    connection = get_connection()
    try:
        cursor = connection.cursor()
        cursor.execute("""
            INSERT INTO events (
                organizer, name, description, location, date, time
            )
            VALUES (?, ?, ?, ?, ?, ?)
        """, (organizer, name, description, location, date, time))

        connection.commit()
        eventid = cursor.lastrowid
    finally:
        connection.close()

    return eventid

def get_events(search=""):
    connection = get_connection()
    cursor = connection.cursor()

    search = "%" + search + "%"

    cursor.execute("""
        SELECT eventid, organizer, name, description,
               location, date, time
        FROM events
        WHERE name LIKE ?
        OR description LIKE ?
        OR location LIKE ?
        ORDER BY date, time
    """, (search, search, search))
    rows = cursor.fetchall()

    events = []

    for row in rows:
        events.append({
            "eventid": row[0],
            "organizer": row[1],
            "name": row[2],
            "description": row[3],
            "location": row[4],
            "date": row[5],
            "time": row[6]
        })

    connection.close()
    return events

def join_event(eventid, userid):
    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute("""
            INSERT OR IGNORE INTO attendees (eventid, userid)
            VALUES (?, ?)
        """, (eventid, userid))

        connection.commit()
    finally:
        connection.close()

def leave_event(eventid, userid):
    connection = get_connection()

    try:
        cursor = connection.cursor()

        cursor.execute("""
            DELETE FROM attendees
            WHERE eventid = ? AND userid = ?
        """, (eventid, userid))

        connection.commit()
    finally:
        connection.close()

def get_attendees(eventid):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT users.userid, users.name
        FROM attendees
        JOIN users ON attendees.userid = users.userid
        WHERE attendees.eventid = ?
    """, (eventid,))

    rows = cursor.fetchall()

    attendees = []

    for row in rows:
        attendees.append({
            "userid": row[0],
            "name": row[1]
        })

    connection.close()
    return attendees

def get_event(eventid):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT eventid, organizer, name, description,
               location, date, time
        FROM events
        WHERE eventid = ?
    """, (eventid,))

    row = cursor.fetchone()
    connection.close()

    if row is None:
        return None

    return {
        "eventid": row[0],
        "organizer": row[1],
        "name": row[2],
        "description": row[3],
        "location": row[4],
        "date": row[5],
        "time": row[6]
    }