
import { useState, useEffect } from 'react'

function Explore({ userid, onMessage }) {
    const [candidates, setCandidates] = useState([]);
    const [index, setIndex] = useState(0);
    const [matchedUser, setMatchedUser] = useState(null);
    const [loading, setLoading] = useState(true);

    async function loadCandidates() {
        setLoading(true);
        try {
            const response = await fetch(
                `http://localhost:8000/users/${userid}/candidates`
            );

            if (!response.ok) {
                throw new Error("Failed to load candidates");
            }

            const data = await response.json();
            setCandidates(data.candidates);
            setIndex(0);
        } catch (error) {
            console.error("Failed to load candidates", error);
            alert(error.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadCandidates();
    }, [userid]);

    async function swipe(liked) {
        const candidate = candidates[index];

        try {
            const response = await fetch(
                `http://localhost:8000/users/${userid}/swipes`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        swipeeid: candidate.userid,
                        liked: liked
                    })
                }
            );

            if (!response.ok) {
                throw new Error("Failed to record swipe");
            }

            const data = await response.json();

            if (data.matched) {
                setMatchedUser(candidate);
            }

            setIndex(index + 1);
        } catch (error) {
            console.error("Failed to record swipe", error);
            alert(error.message);
        }
    }

    function messageScreen(title, message, buttonLabel, onClick) {
        return (
            <div className="profileLayout">
                <div className="sectionCard emptyState">
                    <h2 className="pageTitle">{title}</h2>
                    <p className="modalText">{message}</p>

                    <button
                        className="appButton btnPrimary"
                        onClick={onClick}
                    >
                        {buttonLabel}
                    </button>
                </div>
            </div>
        );
    }

    function matchModal() {
        return (
            <div
                className="modalOverlay"
                onClick={() => setMatchedUser(null)}
            >
                <div
                    className="modal"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="matchAvatars">
                        <div className="avatar">👤</div>
                        <div className="matchIcon">🎉</div>
                        <div className="avatar">👤</div>
                    </div>

                    <h2 className="pageTitle">It's a match!</h2>

                    <p className="modalText">
                        You and {matchedUser.name} matched with each other
                    </p>

                    <button
                        className="appButton btnPrimary btnFull"
                        onClick={() => {
                            onMessage(matchedUser);
                            setMatchedUser(null);
                        }}
                    >
                        💬 Send a Message
                    </button>

                    <button
                        className="appButton btnPrimary btnFull"
                        onClick={() => setMatchedUser(null)}
                    >
                        Keep Swiping
                    </button>
                </div>
            </div>
        );
    }

    function content() {
        if (loading) {
            return <p>Loading candidates...</p>;
        }

        if (index >= candidates.length) {
            return messageScreen(
                "No more users",
                "Check back later for more people to explore.",
                "Refresh",
                loadCandidates
            );
        }

        const candidate = candidates[index];

        return (
            <div className="profileLayout exploreLayout">
                <div className="sectionCard profileHeader">
                    <div className="avatar">👤</div>

                    <div className="profileHeaderText">
                        <h2 className="pageTitle">
                            {candidate.name}, {candidate.age}
                        </h2>
                    </div>
                </div>

                <div className="sectionCard">
                    <h3 className="sectionTitle">Bio</h3>

                    <p className="bioText">
                        {candidate.bio ? candidate.bio : "No bio set"}
                    </p>
                </div>

                <div className="sectionCard">
                    <h3 className="sectionTitle">Interests</h3>

                    <div className="tagList">
                        {(candidate.interests || []).map((interest) => (
                            <span className="appTag" key={interest}>
                                {interest}
                            </span>
                        ))}
                    </div>
                </div>

                <div className="sectionCard">
                    <div className="matchButtons">

                        <button
                            className="appButton btnPass"
                            onClick={() => swipe(false)}
                        >
                            ✕ Pass
                        </button>

                        <button
                            className="appButton btnMatch"
                            onClick={() => swipe(true)}
                        >
                            ♥ Match
                        </button>

                        <button
                            className="appButton btnPrimary"
                            onClick={() => onMessage(candidate)}
                        >
                            💬 Message
                        </button>

                    </div>
                </div>

            </div>
        );
    }

    return (
        <>
            {content()}
            {matchedUser && matchModal()}
        </>
    );
}

export default Explore;

