

import { useState, useEffect, useRef } from 'react'
import './Messages.css'

const initialChats = [
  {
    id: 1,
    name: 'Saina',
    initials: 'S',
    color: 'green',
    unread: true,
    messages: [
      {
        id: 's1',
        text: 'Hey! When should we meet for the project?',
        sender: 'them',
        time: '10:30 AM'
      }
    ]
  },
  {
    id: 2,
    name: 'Azlan',
    initials: 'A',
    color: 'pink',
    unread: true,
    messages: [
      {
        id: 'a1',
        text: 'How is the frontend coming along?',
        sender: 'them',
        time: '11:15 AM'
      }
    ]
  },
  {
    id: 3,
    name: 'Chris',
    initials: 'C',
    color: 'purple',
    unread: false,
    messages: [
      {
        id: 'c1',
        text: 'Let me know when you are ready to meet!',
        sender: 'them',
        time: '12:00 PM'
      }
    ]
  },
  {
    id: 4,
    name: 'Project Group',
    initials: 'PG',
    color: 'green',
    unread: false,
    messages: [
      {
        id: 'p1',
        text: 'Welcome to the project group chat!',
        sender: 'them',
        time: '9:00 AM'
      }
    ]
  }
]

const STORAGE_KEY = 'meeting-app-chats-v1'

function Messages() {
  const [chats, setChats] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(STORAGE_KEY)
      )

      return Array.isArray(saved) && saved.length
        ? saved
        : initialChats
    } catch {
      return initialChats
    }
  })

  const [activeId, setActiveId] = useState(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [drafts, setDrafts] = useState({})
  const [showNewChat, setShowNewChat] = useState(false)
  const [newName, setNewName] = useState('')
  const bottomRef = useRef(null)

  const activeChat = chats.find(
    chat => chat.id === activeId
  )

  const newMessage = drafts[activeId] || ''

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(chats)
      )
    } catch (error) {
      console.warn('Unable to save messages', error)
    }
  }, [chats])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest'
    })
  }, [activeId, chats])

  const unreadCount = chats.filter(
    chat => chat.unread
  ).length

  const filteredChats = chats.filter(chat => {
    const matchesSearch = chat.name
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesFilter =
      filter === 'all' || chat.unread

    return matchesSearch && matchesFilter
  })

  function selectChat(id) {
    setActiveId(id)

    setChats(previous =>
      previous.map(chat =>
        chat.id === id
          ? { ...chat, unread: false }
          : chat
      )
    )
  }

  function sendMessage(event) {
    event.preventDefault()

    const text = newMessage.trim()

    if (!text || !activeChat) return

    const message = {
      id: crypto.randomUUID(),
      text,
      sender: 'me',
      time: new Date().toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit'
      })
    }

    setChats(previous =>
      previous.map(chat =>
        chat.id === activeId
          ? {
              ...chat,
              messages: [...chat.messages, message]
            }
          : chat
      )
    )

    setDrafts(previous => ({
      ...previous,
      [activeId]: ''
    }))
  }

  function createChat(event) {
    event.preventDefault()

    const name = newName.trim()

    if (!name) return

    const existing = chats.find(
      chat => chat.name.toLowerCase() === name.toLowerCase()
    )

    if (existing) {
      selectChat(existing.id)
    } else {
      const id = crypto.randomUUID()

      const chat = {
        id,
        name,
        initials: name
          .split(/\s+/)
          .map(word => word[0])
          .join('')
          .slice(0, 2)
          .toUpperCase(),
        color: 'pink',
        unread: false,
        messages: []
      }

      setChats(previous => [chat, ...previous])
      setActiveId(id)
    }

    setFilter('all')
    setSearch('')
    setNewName('')
    setShowNewChat(false)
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
            Stay connected and plan your next meeting.
          </p>
        </div>

        <button
          className="msg-primary"
          onClick={() => setShowNewChat(true)}
        >
          + New Chat
        </button>
      </header>

      <div className="msg-layout">

        <aside className="msg-sidebar">

          <div className="msg-sidebar-header">
            <h2>Inbox</h2>
            <span className="msg-count">
              {unreadCount} unread
            </span>
          </div>

          <input
            className="msg-search"
            placeholder="Search conversations..."
            aria-label="Search conversations"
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
              All
            </button>

            <button
              className={filter === 'unread' ? 'selected' : ''}
              onClick={() => setFilter('unread')}
            >
              Unread ({unreadCount})
            </button>
          </div>

          <div className="msg-chat-list">

            {filteredChats.length === 0 && (
              <p className="msg-no-results">
                No conversations found.
              </p>
            )}

            {filteredChats.map(chat => {
              const lastMessage =
                chat.messages[chat.messages.length - 1]

              return (
                <button
                  key={chat.id}
                  className={`msg-chat-item ${
                    activeId === chat.id ? 'active' : ''
                  }`}
                  onClick={() => selectChat(chat.id)}
                  aria-pressed={activeId === chat.id}
                >
                  <div className={`msg-avatar ${chat.color}`}>
                    {chat.initials}
                  </div>

                  <div className="msg-chat-preview">
                    <strong>{chat.name}</strong>
                    <p>
                      {lastMessage?.sender === 'me'
                        ? 'You: '
                        : ''}
                      {lastMessage?.text || 'Start a conversation'}
                    </p>
                  </div>

                  <div className="msg-chat-meta">
                    <small>{lastMessage?.time}</small>
                    {chat.unread && (
                      <span
                        className="msg-unread-dot"
                        aria-label="Unread"
                      />
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </aside>

        <main className="msg-conversation">

          {!activeChat ? (
            <div className="msg-empty">
              <div className="msg-empty-icon">💬</div>
              <h2>Your conversations</h2>
              <p>
                Select a conversation to start messaging
                or create a new chat.
              </p>
              <button
                className="msg-primary"
                onClick={() => setShowNewChat(true)}
              >
                Start a conversation
              </button>
            </div>
          ) : (
            <>
              <div className="msg-conversation-header">

                <div className="msg-breadcrumb">
                  <button onClick={() => setActiveId(null)}>
                    Messages
                  </button>
                  <span>›</span>
                  <span>{activeChat.name}</span>
                </div>

                <div className="msg-contact">
                  <div
                    className={`msg-avatar ${activeChat.color}`}
                  >
                    {activeChat.initials}
                  </div>

                  <div>
                    <h2>{activeChat.name}</h2>
                    <small>Conversation</small>
                  </div>
                </div>
              </div>

              <div
                className="msg-history"
                role="log"
                aria-label="Message history"
                aria-live="polite"
              >
                <div className="msg-date">
                  Conversation history
                </div>

                {activeChat.messages.length === 0 && (
                  <p className="msg-no-results">
                    Say hello to {activeChat.name}!
                  </p>
                )}

                {activeChat.messages.map(message => (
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
                  placeholder={`Message ${activeChat.name}...`}
                  aria-label="Type a message"
                  value={newMessage}
                  onChange={event =>
                    setDrafts(previous => ({
                      ...previous,
                      [activeId]: event.target.value
                    }))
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

      {showNewChat && (
        <div
          className="msg-modal-overlay"
          onClick={() => setShowNewChat(false)}
        >
          <form
            className="msg-modal"
            onSubmit={createChat}
            onClick={event => event.stopPropagation()}
            onKeyDown={event => {
              if (event.key === 'Escape') {
                setShowNewChat(false)
              }
            }}
            role="dialog"
            aria-modal="true"
            aria-label="New conversation"
          >
            <h2>New conversation</h2>
            <p>Enter a name to create a local demo chat.</p>

            <input
              autoFocus
              placeholder="Enter a name..."
              aria-label="Contact name"
              value={newName}
              onChange={event =>
                setNewName(event.target.value)
              }
            />

            <div className="msg-modal-actions">
              <button
                type="button"
                className="msg-secondary"
                onClick={() => setShowNewChat(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="msg-primary"
                disabled={!newName.trim()}
              >
                Create Chat
              </button>
            </div>
          </form>
        </div>
      )}

    </section>
  )
}

export default Messages

