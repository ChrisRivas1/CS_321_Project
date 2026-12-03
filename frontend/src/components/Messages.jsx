
import { useState, useEffect, useRef } from 'react'
import './Messages.css'

function Messages({ userid, recipient }) {
  return (
    <MessagePanel
      key={userid}
      userid={userid}
      recipient={recipient}
    />
  )
}

function MessagePanel({ userid, recipient }) {
  const storageKey = `meeting-messages-${userid}`

  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [activeUser, setActiveUser] = useState(null)
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')

  const bottomRef = useRef(null)
  const searchRef = useRef(null)

  const [chats, setChats] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem(storageKey)
      ) || {}
    } catch {
      return {}
    }
  })

  // Load actual profiles from the backend.
  useEffect(() => {
    async function loadUsers() {
      setLoading(true)
      setError('')

      try {
        const response = await fetch(
          `http://localhost:8000/users/${userid}/candidates`
        )

        if (!response.ok) {
          throw new Error('Unable to load users.')
        }

        const data = await response.json()

        setUsers(
          (data.candidates || []).filter(
            user => String(user.userid) !== String(userid)
          )
        )
      } catch (error) {
        setError(error.message)
      } finally {
        setLoading(false)
      }
    }

    loadUsers()
  }, [userid])

  // Open the profile selected from Explore.
  useEffect(() => {
    if (
      recipient &&
      String(recipient.userid) !== String(userid)
    ) {
      setActiveUser(recipient)
      setNewMessage('')
    }
  }, [recipient, userid])

  // Save local conversation history.
  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify(chats)
      )
    } catch (error) {
      console.error('Unable to save messages', error)
    }
  }, [chats, storageKey])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest'
    })
  }, [chats, activeUser])

  function getInitials(name) {
    return (name || 'User')
      .trim()
      .split(/\s+/)
      .map(word => word[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
  }

  // Combine available profiles and existing conversations.
  const allUsers = Array.from(
    new Map(
      [
        ...Object.values(chats).map(chat => chat.user),
        ...users,
        ...(activeUser ? [activeUser] : [])
      ].map(user => [String(user.userid), user])
    ).values()
  )

  const filteredUsers = allUsers.filter(user => {
    const query = search.trim().toLowerCase()

    const matchesSearch =
      (user.name || '').toLowerCase().includes(query) ||
      (user.username || '').toLowerCase().includes(query)

    const matchesFilter =
      filter === 'all' ||
      Boolean(chats[user.userid]?.messages.length)

    return matchesSearch && matchesFilter
  })

  const activeMessages = activeUser
    ? chats[activeUser.userid]?.messages || []
    : []

  function selectUser(user) {
    setActiveUser(user)
    setNewMessage('')
  }

  function startNewChat() {
    setFilter('all')
    setSearch('')
    searchRef.current?.focus()
  }

  function sendMessage(event) {
    event.preventDefault()

    const text = newMessage.trim()

    if (!text || !activeUser) return

    const message = {
      id: crypto.randomUUID(),
      text: text,
      sender: 'me',
      time: new Date().toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit'
      })
    }

    setChats(previous => ({
      ...previous,
      [activeUser.userid]: {
        user: activeUser,
        messages: [
          ...(previous[activeUser.userid]?.messages || []),
          message
        ]
      }
    }))

    setNewMessage('')
  }

  return (
    <section className="msg-page">

      <header className="msg-page-header">
        <div>
          <span className="msg-eyebrow">
            YOUR COMMUNITY
          </span>

          <h1>Messages</h1>

          <p>
            Connect with other users and plan your next meeting.
          </p>
        </div>

        <button
          className="msg-primary"
          onClick={startNewChat}
        >
          + New Chat
        </button>
      </header>

      <div className="msg-layout">

        <aside className="msg-sidebar">

          <div className="msg-sidebar-header">
            <h2>People</h2>

            <span className="msg-count">
              {allUsers.length} users
            </span>
          </div>

          <input
            ref={searchRef}
            className="msg-search"
            placeholder="Search users..."
            aria-label="Search users"
            value={search}
            onChange={event =>
              setSearch(event.target.value)
            }
          />

          <div className="msg-filters">

            <button
              className={filter === 'all' ? 'selected' : ''}
              onClick={() => setFilter('all')}
            >
              All Users
            </button>

            <button
              className={filter === 'chats' ? 'selected' : ''}
              onClick={() => setFilter('chats')}
            >
              Conversations
            </button>

          </div>

          <div className="msg-chat-list">

            {loading && (
              <p className="msg-no-results">
                Loading users...
              </p>
            )}

            {error && (
              <p className="msg-no-results">
                {error}
              </p>
            )}

            {!loading &&
              !error &&
              filteredUsers.length === 0 && (
                <p className="msg-no-results">
                  No users found.
                </p>
              )}

            {filteredUsers.map(user => {
              const messages =
                chats[user.userid]?.messages || []

              const lastMessage =
                messages[messages.length - 1]

              return (
                <button
                  key={user.userid}
                  className={`msg-chat-item ${
                    String(activeUser?.userid) ===
                    String(user.userid)
                      ? 'active'
                      : ''
                  }`}
                  onClick={() => selectUser(user)}
                >

                  <div className="msg-avatar purple">
                    {getInitials(user.name)}
                  </div>

                  <div className="msg-chat-preview">
                    <strong>{user.name}</strong>

                    <p>
                      {lastMessage
                        ? `You: ${lastMessage.text}`
                        : 'Start a conversation'}
                    </p>
                  </div>

                  <div className="msg-chat-meta">
                    <small>{lastMessage?.time}</small>
                  </div>

                </button>
              )
            })}

          </div>
        </aside>

        <main className="msg-conversation">

          {!activeUser ? (

            <div className="msg-empty">

              <div className="msg-empty-icon">
                💬
              </div>

              <h2>Your conversations</h2>

              <p>
                Search for a user or select a profile
                to start a conversation.
              </p>

              <button
                className="msg-primary"
                onClick={startNewChat}
              >
                Find a user
              </button>

            </div>

          ) : (

            <>

              <div className="msg-conversation-header">

                <div className="msg-breadcrumb">

                  <button
                    onClick={() => setActiveUser(null)}
                  >
                    Messages
                  </button>

                  <span>›</span>
                  <span>{activeUser.name}</span>

                </div>

                <div className="msg-contact">

                  <div className="msg-avatar purple">
                    {getInitials(activeUser.name)}
                  </div>

                  <div>
                    <h2>{activeUser.name}</h2>

                    <small>
                      {activeUser.username
                        ? `@${activeUser.username}`
                        : 'Conversation'}
                    </small>
                  </div>

                </div>

              </div>

              <div
                className="msg-history"
                role="log"
                aria-label="Message history"
                aria-live="polite"
              >

                {activeMessages.length === 0 && (

                  <div className="msg-empty">

                    <div className="msg-avatar purple">
                      {getInitials(activeUser.name)}
                    </div>

                    <h2>{activeUser.name}</h2>

                    <p>
                      Start a conversation with {activeUser.name}!
                    </p>

                  </div>

                )}

                {activeMessages.map(message => (

                  <div
                    key={message.id}
                    className={`msg-row ${
                      message.sender === 'me'
                        ? 'outgoing'
                        : 'incoming'
                    }`}
                  >

                    <div className="msg-bubble">
                      <p>{message.text}</p>
                      <small>{message.time}</small>
                    </div>

                  </div>

                ))}

                <div ref={bottomRef} />

              </div>

              <form
                className="msg-composer"
                onSubmit={sendMessage}
              >

                <input
                  type="text"
                  placeholder={`Message ${activeUser.name}...`}
                  aria-label="Type a message"
                  value={newMessage}
                  onChange={event =>
                    setNewMessage(event.target.value)
                  }
                />

                <button
                  type="submit"
                  className="msg-primary"
                  disabled={!newMessage.trim()}
                >
                  Send ➤
                </button>

              </form>

            </>

          )}

        </main>

      </div>

    </section>
  )
}

export default Messages


