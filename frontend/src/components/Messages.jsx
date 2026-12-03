import { useState, useEffect, useRef } from 'react'
import './Messages.css'

function Messages({ userid, recipient }) {
    const [contacts, setContacts] = useState([])
    const [search, setSearch] = useState('')
    const [filter, setFilter] = useState('all')
    const [activeUser, setActiveUser] = useState(null)
    const [messages, setMessages] = useState([])
    const [newMessage, setNewMessage] = useState('')
    const [loading, setLoading] = useState(true)

    const bottomRef = useRef(null)
    const searchRef = useRef(null)

    async function loadContacts() {
        try {
            const response = await fetch(`http://localhost:8000/users/${userid}/message-contacts`)
            if (!response.ok) throw new Error('Unable to load contacts')
            const data = await response.json()
            setContacts(data.contacts)
        } catch (error) {
            console.error('Failed to load contacts', error)
        } finally {
            setLoading(false)
        }
    }

    async function loadConversation(otherid) {
        try {
            const response = await fetch(`http://localhost:8000/users/${userid}/messages/${otherid}`)
            if (!response.ok) throw new Error('Unable to load conversation')
            const data = await response.json()
            setMessages(data.messages)
        } catch (error) {
            console.error('Failed to load conversation', error)
        }
    }

    // Load the contact list once on open.
    useEffect(() => {
        loadContacts()
    }, [userid])

    // Open a conversation handed in from Explore ("Send a message!").
    useEffect(() => {
        if (recipient && String(recipient.userid) !== String(userid)) {
            setActiveUser(recipient)
        }
    }, [recipient, userid])

    // Load the active conversation and poll it every 3s for new messages.
    useEffect(() => {
        if (!activeUser) return
        loadConversation(activeUser.userid)
        const timer = setInterval(() => loadConversation(activeUser.userid), 3000)
        return () => clearInterval(timer)
    }, [activeUser, userid])

    // Keep the view scrolled to the newest message.
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }, [messages, activeUser])

    function getInitials(name) {
        return (name || 'User')
            .trim()
            .split(/\s+/)
            .map(word => word[0])
            .join('')
            .slice(0, 2)
            .toUpperCase()
    }

    const filteredContacts = contacts.filter((contact) => {
        const query = search.trim().toLowerCase()
        const matchesSearch =
            (contact.name || '').toLowerCase().includes(query) ||
            (contact.username || '').toLowerCase().includes(query)
        const matchesFilter = filter === 'all' || contact.hasConversation
        return matchesSearch && matchesFilter
    })
    
    function startNewChat() {
        setFilter('all')
        setSearch('')
        searchRef.current?.focus()
    }

    async function sendMessage(event) {
        event.preventDefault()
        const text = newMessage.trim()
        if (!text || !activeUser) return

        try {
            const response = await fetch(
                `http://localhost:8000/users/${userid}/messages/${activeUser.userid}`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ body: text })
                }
            )
            if (!response.ok) throw new Error('Failed to send message')
            setNewMessage('')
            await loadConversation(activeUser.userid)
            loadContacts()
        } catch (error) {
            console.error('Failed to send message', error)
            alert(error.message)
        }
    }

    return (
        <section className="msgPage">
            <header className="msgHeader">
                <div>
                    <h1 className="pageTitle">Messages</h1>
                    <p className="pageSubtitle">Connect with other users and plan your next meeting.</p>
                </div>
                <button className="appButton btnPrimary" onClick={startNewChat}>+ New Chat</button>
            </header>

            <div className="msgLayout">
                <aside className="msgSidebar">
                    <input
                        ref={searchRef}
                        className="textInput"
                        placeholder="Search users... 🔍"
                        aria-label="Search users"
                        value={search}
                        onChange={event => setSearch(event.target.value)}
                    />

                    <div className="msgFilters">
                        <button
                            className={filter === 'all' ? 'appTag selected' : 'appTag'}
                            onClick={() => setFilter('all')}
                        >
                            All Users
                        </button>
                        <button
                            className={filter === 'chats' ? 'appTag selected' : 'appTag'}
                            onClick={() => setFilter('chats')}
                        >
                            Conversations
                        </button>
                    </div>

                    <div className="msgContactList">
                        {loading && <p className="msgHint">Loading users...</p>}
                        {!loading && filteredContacts.length === 0 && (
                            <p className="msgHint">No users found.</p>
                        )}
                        {filteredContacts.map((contact) => (
                            <button
                                key={contact.userid}
                                className={
                                    String(activeUser?.userid) === String(contact.userid)
                                        ? 'msgContact active'
                                        : 'msgContact'
                                }
                                onClick={() => setActiveUser(contact)}
                            >
                                <div className="msgAvatar">{getInitials(contact.name)}</div>
                                <div className="msgContactText">
                                    <strong>{contact.name}</strong>
                                    <p>{contact.lastMessage || 'Start a conversation'}</p>
                                </div>
                            </button>
                        ))}
                    </div>
                </aside>

                <main className="msgConversation">
                    {!activeUser ? (
                        <div className="msgEmpty">
                            <div className="msgEmptyIcon">💬</div>
                            <h2 className="sectionTitle">Your conversations</h2>
                            <p className="pageSubtitle">Select a user to start a conversation.</p>
                        </div>
                    ) : (
                        <>
                            <div className="msgConversationHeader">
                                <div className="msgAvatar">{getInitials(activeUser.name)}</div>
                                <div>
                                    <h2 className="sectionTitle">{activeUser.name}</h2>
                                    {activeUser.username && <small className="username">@{activeUser.username}</small>}
                                </div>
                            </div>

                            <div className="msgHistory" role="log" aria-live="polite">
                                {messages.length === 0 && (
                                    <p className="msgHint">Start a conversation with {activeUser.name}!</p>
                                )}
                                {messages.map((message) => (
                                    <div
                                        key={message.messageid}
                                        className={
                                            String(message.senderid) === String(userid)
                                                ? 'msgRow outgoing'
                                                : 'msgRow incoming'
                                        }
                                    >
                                        <div className="msgBubble">
                                            <p>{message.body}</p>
                                        </div>
                                    </div>
                                ))}
                                <div ref={bottomRef} />
                            </div>

                            <form className="msgComposer" onSubmit={sendMessage}>
                                <input
                                    className="textInput"
                                    type="text"
                                    placeholder={`Message ${activeUser.name}...`}
                                    aria-label="Type a message"
                                    value={newMessage}
                                    onChange={event => setNewMessage(event.target.value)}
                                />
                                <button
                                    type="submit"
                                    className="appButton btnPrimary"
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
