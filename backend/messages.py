import sqlite3
from pathlib import Path

db_path = Path(__file__).with_name("matching.db")


def get_connection():
    connection = sqlite3.connect(db_path)
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def send_message(senderid, recipientid, body):
    text = (body or "").strip()
    if not text:
        raise ValueError("Message cannot be empty")
    if len(text) > 1000:
        raise ValueError("Message must be less than 1000 characters")

    connection = get_connection()
    try:
        cursor = connection.cursor()
        cursor.execute("""
            INSERT INTO messages (senderid, recipientid, body)
            VALUES (?, ?, ?)
        """, (senderid, recipientid, text))
        connection.commit()
        messageid = cursor.lastrowid
    finally:
        connection.close()

    return {
        "messageid": messageid,
        "senderid": senderid,
        "recipientid": recipientid,
        "body": text
    }


def get_conversation(userid, otherid):
    connection = get_connection()
    cursor = connection.cursor()
    cursor.execute("""
        SELECT messageid, senderid, recipientid, body, senttime
        FROM messages
        WHERE (senderid = ? AND recipientid = ?)
           OR (senderid = ? AND recipientid = ?)
        ORDER BY messageid ASC
    """, (userid, otherid, otherid, userid))
    rows = cursor.fetchall()
    connection.close()
    return [
        {
            "messageid": row[0],
            "senderid": row[1],
            "recipientid": row[2],
            "body": row[3],
            "senttime": row[4]
        }
        for row in rows
    ]


def get_message_contacts(userid):
    """
    Only users this person has MATCHED with. 
    Users with an active conversation show first,
    then the rest alphabetically.
    """
    connection = get_connection()
    cursor = connection.cursor()
    cursor.execute("""
        SELECT
            u.userid,
            u.name,
            u.username,
            (
                SELECT m.body FROM messages m
                WHERE (m.senderid = u.userid AND m.recipientid = ?)
                   OR (m.senderid = ? AND m.recipientid = u.userid)
                ORDER BY m.messageid DESC LIMIT 1
            ) AS last_body,
            (
                SELECT m.messageid FROM messages m
                WHERE (m.senderid = u.userid AND m.recipientid = ?)
                   OR (m.senderid = ? AND m.recipientid = u.userid)
                ORDER BY m.messageid DESC LIMIT 1
            ) AS last_id
        FROM matches mt
        JOIN users u
            ON u.userid = CASE
                WHEN mt.user1id = ? THEN mt.user2id
                ELSE mt.user1id
            END
        WHERE mt.user1id = ? OR mt.user2id = ?
        ORDER BY (last_id IS NULL), last_id DESC, u.name ASC
    """, (userid, userid, userid, userid, userid, userid, userid))
    rows = cursor.fetchall()
    connection.close()
    return [
        {
            "userid": row[0],
            "name": row[1],
            "username": row[2],
            "lastMessage": row[3],
            "hasConversation": row[4] is not None
        }
        for row in rows
    ]
