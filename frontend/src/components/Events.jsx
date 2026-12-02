import { useState, useEffect } from 'react'

function Events({ userid }) {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [attendees, setAttendees] = useState({});

  async function loadEvents(searchTerm = "") {
    try {
      const response = await fetch(
        `http://localhost:8000/events?search=${encodeURIComponent(searchTerm)}`
      );
      if (!response.ok) {
        throw new Error("Failed to load events");
      }

      const data = await response.json();
      setEvents(data.events);

      for (const event of data.events) {
        await loadAttendees(event.eventid);
      }

    } catch (error) {
      console.error("Failed to load events", error);
      alert(error.message);
    }
  }

  async function loadAttendees(eventid) {
    try {
      const response = await fetch(
        `http://localhost:8000/events/${eventid}/attendees`
      );

      if (!response.ok) {
        throw new Error("Failed to load attendees");
      }

      const data = await response.json();

      setAttendees((previous) => ({
        ...previous,
        [eventid]: data.attendees
      }));

    } catch (error) {
      console.error("Failed to load attendees", error);
      alert(error.message);
    }
  }

  async function createEvent(e) {
    e.preventDefault();

    try {
      const response = await fetch("http://localhost:8000/events", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          organizer: userid,
          name: name,
          description: description,
          location: location,
          date: date,
          time: time
        })
      });

      if (!response.ok) {
        throw new Error("Failed to create event");
      }

      setName("");
      setDescription("");
      setLocation("");
      setDate("");
      setTime("");
      setShowForm(false);

      loadEvents(search);

    } catch (error) {
      console.error("Failed to create event", error);
      alert(error.message);
    }
  }

  async function joinEvent(eventid) {
    try {
      const response = await fetch(
        `http://localhost:8000/events/${eventid}/join`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            userid: userid
          })
        }
      );

      if (!response.ok) {
        throw new Error("Failed to join event");
      }

      await loadAttendees(eventid);

    } catch (error) {
      console.error("Failed to join event", error);
      alert(error.message);
    }
  }

  async function leaveEvent(eventid) {
    try {
      const response = await fetch(
        `http://localhost:8000/events/${eventid}/leave?userid=${userid}`,
        {
          method: "DELETE"
        }
      );

      if (!response.ok) {
        throw new Error("Failed to leave event");
      }

      await loadAttendees(eventid);

    } catch (error) {
      console.error("Failed to leave event", error);
      alert(error.message);
    }
  }

  function isAttending(eventid) {
    if (!attendees[eventid]) {
      return false;
    }

    return attendees[eventid].some(
      (attendee) => Number(attendee.userid) === Number(userid)
    );
  }

  useEffect(() => {
    loadEvents();
  }, [userid]);

  return (
    <div className="eventsScreen">
      <h2>Events</h2>
      <button onClick={() => setShowForm(!showForm)}>
        Create Event
      </button>

      {showForm && (
        <form className="eventForm" onSubmit={createEvent}>
          <input
            type="text"
            placeholder="Event name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <textarea
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <input
            type="text"
            placeholder="Location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            required
          />

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />

          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            required
          />

          <button type="submit">Submit Event</button>
        </form>
      )}
      <div className="eventSearch">
        <input
          type="text"
          placeholder="Search events..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button onClick={() => loadEvents(search)}>
          Search
        </button>
      </div>
      <div className="eventsList">
        {events.map((event) => (
          <div className="card eventCard" key={event.eventid}>
            <h3>{event.name}</h3>
            <p>{event.description}</p>
            <p>Location: {event.location}</p>
            <p>Date: {event.date}</p>
            <p>Time: {event.time}</p>
            <button
              disabled={!attendees[event.eventid]}
              onClick={() => {
                if (isAttending(event.eventid)) {
                  leaveEvent(event.eventid);
                } else {
                  joinEvent(event.eventid);
                }
              }}
            >
              {isAttending(event.eventid) ? "Leave Event" : "Join Event"}
            </button>
            <div className="eventAttendees">
              <h4>Attendees</h4>

              {attendees[event.eventid] && (
                <div>
                  <p>Total: {attendees[event.eventid].length}</p>

                  {attendees[event.eventid].map((attendee) => (
                    <p key={attendee.userid}>{attendee.name}</p>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Events;