import { useState, Fragment } from "react";
function EditProfile({ userid, currentBio, currentInterests, currentRelationships, 
                    currentLanguages, currentAvailability, onSave, onCancel }){

    const [bio, setBio] = useState(currentBio ?? "");

    const days = [
        "Monday", "Tuesday", "Wednesday","Thursday",
        "Friday", "Saturday", "Sunday"
    ];

    const periods = [
        "Morning", "Afternoon", "Evening", "Night"
    ];

    const interests = [
        "Tennis", "Basketball", "Film", "Music",
        "Soccer", "Dance", "Fitness", "Travel", 
        "Cooking", "Books", "Anime", "Art",
        "Technology", "Hiking", "Traveling",
        "Cycling", "Yoga", "Running", "Fishing",
        "Photography", "Fashion", "Chess", "Gardening",
        "Bowling"
    ];

    const languages = [
        "English", "Chinese", "Hindi",
        "Spanish", "Arabic", "Persian", "French",
        "Bengali", "Portuguese", "Urdu", "Vietnamese", 
        "Japanese", "Russian", "German", "Italian"
    ];
    
    const relationships = [
        "Friend", "Sports Partner", "Music Partner",
        "Activity Partner", "Study Partner", "Gaming Partner",
        "Networking", "Language Exchange Partner"
    ];

    const [selectedSlots, setSelectedSlots] = useState(
        currentAvailability.map((slot) => `${slot.day} ${slot.period}`)
    );
    const [selectedInterests, setSelectedInterests] = useState(currentInterests);
    const [selectedRelationships, setSelectedRelationships] = useState(currentRelationships);
    const [selectedLanguages, setSelectedLanguages] = useState(currentLanguages);

    function toggle(list, setList, item){
        if(list.includes(item)){
            setList(list.filter(i => i !== item));
        }
        else{
           setList([...list, item]); 
        }
    }

    async function post(path, body){
        const response = await fetch(`http://localhost:8000/users/${userid}/${path}`,
        {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(body)
        });
        if(!response.ok){
            throw new Error(`Failed to save changes to ${path}`);
        }
    }

    async function save(){
        try{
            await post("bio", {bio: bio });
            await post("interests", { interests: selectedInterests });
            await post("relationships", { preferences: selectedRelationships });
            await post("languages", { preferences: selectedLanguages });
            await post("availability",
            {
                availability: selectedSlots.map((slot) => {
                    const [day, period] = slot.split(" ");
                    return { day: day, period: period };
                })
            });
            await onSave();
        } catch (error){
            console.error("Failed to save changes", error);
            alert(error.message);
        }
    }
    
    return(
    <div className="profileLayout">
        <div className='sectionCard profileHeader'>
            <div className='profileHeaderText'>
                <h2 className='pageTitle'>Edit Profile</h2>
                <p className='username'>Make changes to your profile</p>
            </div>
            <div className='headerButtons'>
                <button className="appButton btnSecondary" onClick={onCancel}>Cancel</button>
                <button className="appButton btnPrimary" onClick={save}
                    disabled={selectedInterests.length === 0}
                >Save</button>
            </div>
        </div>
        <div className="sectionCard">
            <h3 className='sectionTitle'>My Bio</h3>
            <textarea className="bioInput"
                placeholder="Tell us about yourself..."
                value={bio}
                maxLength={300}
                onChange={(e) => setBio(e.target.value)}
            />
            <span className="bioLength">{bio.length}/300</span>
        </div>
        <div className="sectionCard">
            <h3 className='sectionTitle'>My Availability</h3>
            <div className="availabilityGrid">
                {days.map((day) => (
                    <Fragment key={day}>
                    <div className="gridLabel">{day}</div>
                    {periods.map((period) => (
                        <button type="button"
                            key={period}
                            className={
                                selectedSlots.includes(`${day} ${period}`) ? "appTag selected" : "appTag"
                            }
                            onClick={() => toggle(selectedSlots, setSelectedSlots, `${day} ${period}`)}
                            >{period}
                        </button>
                    ))}
                    </Fragment>
                ))}
            </div>
        </div>
        <div className="sectionCard">
            <h3 className='sectionTitle'>My Interests</h3>
            {selectedInterests.length === 0 && <p>Select at least one interest</p>}
            <div className="interestsGrid">
                {interests.map((interest) => (
                    <button type="button"
                        key={interest}
                        className={
                            selectedInterests.includes(interest) ? "appTag selected" : "appTag"
                        }
                        onClick={() => toggle(selectedInterests, setSelectedInterests, interest)}
                        >{interest}
                    </button>
                ))}
            </div>
        </div>

        <div className="sectionCard">
            <h3 className='sectionTitle'>My Preferences</h3>
            <div className='twoCols'>
                <div>
                <h4 className="sectionSubtitle">Relationship Types</h4>
                <div className="tagList">
                    {relationships.map((relationship) => (
                        <button type="button"
                            key={relationship}
                            className={
                                selectedRelationships.includes(relationship) ? "appTag selected" : "appTag"
                            }
                            onClick={() => toggle(selectedRelationships, setSelectedRelationships, relationship)}
                        >{relationship}
                        </button>
                    ))}
                </div>
                </div>
                <div>
                    <h4 className="sectionSubtitle">Languages</h4>
                    <div className="tagList">
                        {languages.map((language) => (
                        <button type="button"
                            key={language}
                            className={
                                selectedLanguages.includes(language) ? "appTag selected" : "appTag"
                            }
                            onClick={() => toggle(selectedLanguages, setSelectedLanguages, language)}
                        >{language}
                        </button>
                    ))}
                    </div>
                </div>
            </div>
        </div>
    </div>);
}
export default EditProfile;