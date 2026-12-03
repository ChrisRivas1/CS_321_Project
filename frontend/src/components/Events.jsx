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
    <>
    <div className='profileLayout'>
      <div className='sectionCard profileHeader'>
        <div className='profileHeaderText'>
          <h2 className='pageTitle'>Events</h2>
          <p className='bioText'>Find something to do or setup your own meetup</p>
        </div>
        <div className='headerButtons'>
          <button className="appButton btnPrimary" onClick={() => setShowForm(!showForm)}>
            Create Event
          </button>
        </div>
      </div>
      {showForm && (
        <div className='sectionCard'>
          <h3 className='sectionTitle'>New Event</h3>
          <form className="formStack" onSubmit={createEvent}>
            <lable className="field">Event Name
              <input className='textInput'
                type="text"
                placeholder="Event name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </lable>
            <lable className="field">Event Description
              <textarea className='textInput bioInput'
                placeholder="Tell us about the event..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </lable>
            <lable className="field">Event Location
              <input className='textInput'
                type="text"
                placeholder="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
            </lable>
            <lable className="field">Event Date
              <input className='textInput'
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </lable>
            <lable className="field">Event Date
              <input className='textInput'
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
              />
            </lable>
          <button className="appButton btnPrimary" type="submit">Submit Event</button>
        </form>
      </div>
      )}
      <div className='searchRow'>
        <input className='textInput'
          type="text"
          placeholder="Search for events..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="appButton btnSecondary" onClick={() => loadEvents(search)}>
          🔍
        </button>
      </div>
      {events.length === 0 && (
        <div className='sectionCard'>
          <p className='bioText'>No events found.</p>
        </div>
      )}
      <div className='eventsGrid'>
        {events.map((event) => (
          <div className="sectionCard eventCard" key={event.eventid}>
            <h3 className='sectionTitle'>{event.name}</h3>
            <p className='bioText'>{event.description}</p>
            <div className='eventDetails'>
              <span>📍 {event.location}</span>
              <span>🗓️ {event.date}</span>
              <span>🕑 {event.time}</span>
            </div>
            <button className={isAttending(event.eventid) ? "appButton btnSecondary" : "appButton btnPrimary"}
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
              <h4 className='sectionSubtitle'>
                Attendees{attendees[event.eventid] ? `: ${attendees[event.eventid].length}` : ""}
              </h4>
              {attendees[event.eventid] && (
                attendees[event.eventid].length === 0 
                  ? <p className="bioText">No one yet. Be the first!</p>
                :<div className='tagList'>
                  {attendees[event.eventid].map((attendee) => (
                    <span className='appTag' key={attendee.userid}>{attendee.name}</span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
    <div className="eventsScreen">
      <div className="eventsList">
      </div>
    </div>
  </>);
}

export default Events;