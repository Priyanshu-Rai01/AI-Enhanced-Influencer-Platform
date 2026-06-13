/* =========================================
   BACKEND BASE URL
========================================= */

const BASE_URL = "http://127.0.0.1:5000";

const currentUser = JSON.parse(localStorage.getItem("user")) || null;

/* =========================================
   PROTECTED PAGES
========================================= */

const protectedPages = [
    "dashboard.html", "campaigns.html", "profile.html",
    "ai-tools.html", "influencers.html"
];

const currentPage = window.location.pathname.split("/").pop();
const loggedIn = localStorage.getItem("loggedIn");

if (protectedPages.includes(currentPage) && !loggedIn) {
    window.location.href = "login.html";
}

/* =========================================
   REGISTER USER
========================================= */

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const userData = {
            full_name: document.getElementById("fullName").value,
            email: document.getElementById("registerEmail").value,
            password: document.getElementById("registerPassword").value,
            role: document.getElementById("registerRole").value.includes("Influencer") ? "Influencer" : "Brand"
        };

        try {
            const response = await fetch(`${BASE_URL}/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(userData)
            });

            const data = await response.json();
            alert(data.message);

            if (response.status === 201) window.location.href = "login.html";
        } catch (error) {
            console.log(error);
            alert("Registration Failed");
        }
    });
}

/* =========================================
   LOGIN USER
========================================= */

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const loginData = {
            email: document.getElementById("loginEmail").value,
            password: document.getElementById("loginPassword").value
        };

        try {
            const response = await fetch(`${BASE_URL}/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(loginData)
            });

            const data = await response.json();

            if (response.status === 200) {
                alert("Login Successful!");
                localStorage.setItem("loggedIn", true);
                localStorage.setItem("user", JSON.stringify(data.user));
                window.location.href = "dashboard.html";
            } else {
                alert(data.message);
            }
        } catch (error) {
            console.log(error);
            alert("Login Failed");
        }
    });
}

/* =========================================
   LOGOUT
========================================= */

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {
        localStorage.removeItem("loggedIn");
        localStorage.removeItem("user");
        alert("Logged Out Successfully");
        window.location.href = "login.html";
    });
}

/* =========================================
   HELPER: REQUIRE LOGIN
========================================= */

function requireUser() {
    if (!currentUser) {
        alert("Please log in first.");
        window.location.href = "login.html";
        return null;
    }
    return currentUser;
}

/* =========================================
   CAMPAIGNS - CREATE
========================================= */

const campaignForm = document.getElementById("campaignForm");

if (campaignForm) {
    campaignForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const user = requireUser();
        if (!user) return;

        const campaign = {
            brand_name: user.full_name,
            title: document.getElementById("campaignTitle").value,
            category: document.getElementById("campaignCategory").value,
            budget: document.getElementById("campaignBudget").value,
            description: document.getElementById("campaignDescription").value
        };

        try {
            const response = await fetch(`${BASE_URL}/create_campaign`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(campaign)
            });

            const data = await response.json();
            alert(data.message);

            campaignForm.reset();
            loadCampaigns();
        } catch (error) {
            console.log(error);
            alert("Failed to create campaign");
        }
    });
}

/* =========================================
   CAMPAIGNS - LOAD & DISPLAY
========================================= */

async function loadCampaigns() {
    const container = document.getElementById("campaignContainer");
    if (!container) return;

    try {
        const response = await fetch(`${BASE_URL}/campaigns`);
        const campaigns = await response.json();

        container.innerHTML = "";

        campaigns.forEach(campaign => {
            const isOwner = currentUser && currentUser.role === "Brand" &&
                            currentUser.full_name === campaign.brand_name;

            container.innerHTML += `
            <div class="dynamic-card">
                <h2>${campaign.title}</h2>
                <p>${campaign.description}</p>
                <h3>Brand: ${campaign.brand_name}</h3>
                <h3>Category: ${campaign.category}</h3>
                <h3>Budget: ₹${campaign.budget}</h3>
                <h3>Status: ${campaign.status}</h3>

                <div class="card-actions">
                    ${
                        currentUser && currentUser.role === "Influencer"
                        ? `<button onclick="openApplyModal(${campaign.id}, '${escapeQuotes(campaign.title)}')">Apply Now</button>`
                        : ""
                    }

                    ${
                        isOwner
                        ? `
                        <button onclick="viewApplicants(${campaign.id})">View Applicants</button>
                        <button onclick="openInviteModal(${campaign.id})">Invite Influencer</button>
                        <button onclick="deleteCampaign(${campaign.id})">Delete</button>
                        `
                        : ""
                    }
                </div>

                <div id="applicants-${campaign.id}" class="applicants-box"></div>
            </div>
            `;
        });
    } catch (error) {
        console.log(error);
    }
}

function escapeQuotes(str) {
    return (str || "").replace(/'/g, "\\'");
}

/* =========================================
   DELETE CAMPAIGN
========================================= */

async function deleteCampaign(id) {
    if (!confirm("Delete this campaign?")) return;

    try {
        const response = await fetch(`${BASE_URL}/delete_campaign/${id}`, { method: "DELETE" });
        const data = await response.json();
        alert(data.message);
        loadCampaigns();
    } catch (error) {
        console.log(error);
    }
}

/* =========================================
   APPLY NOW - MULTI-STEP MODAL
========================================= */

function openApplyModal(campaignId, campaignTitle) {
    const user = requireUser();
    if (!user) return;

    const modalHtml = `
    <div class="modal-overlay" id="applyModalOverlay">
        <div class="modal-box">
            <h2>Apply: ${campaignTitle}</h2>

            <form id="applyForm">
                <div class="form-group">
                    <label>Your Niche</label>
                    <input type="text" id="applyNiche" placeholder="e.g. Fashion, Tech, Fitness" required>
                </div>

                <div class="form-group">
                    <label>Total Followers</label>
                    <input type="number" id="applyFollowers" placeholder="e.g. 50000" required>
                </div>

                <div class="form-group">
                    <label>Platforms</label>
                    <input type="text" id="applyPlatforms" placeholder="e.g. Instagram, YouTube" required>
                </div>

                <div class="form-group">
                    <label>Rate Card</label>
                    <input type="text" id="applyRateCard" placeholder="e.g. ₹5000 per post">
                </div>

                <div class="form-group">
                    <label>Portfolio Link</label>
                    <input type="text" id="applyPortfolio" placeholder="https://...">
                </div>

                <div class="modal-actions">
                    <button type="submit">Submit Application</button>
                    <button type="button" onclick="closeModal()">Cancel</button>
                </div>
            </form>
        </div>
    </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHtml);

    document.getElementById("applyForm").addEventListener("submit", async function (e) {
        e.preventDefault();

        const payload = {
            campaign_id: campaignId,
            user_id: currentUser.id,
            niche: document.getElementById("applyNiche").value,
            followers: document.getElementById("applyFollowers").value,
            platforms: document.getElementById("applyPlatforms").value,
            rate_card: document.getElementById("applyRateCard").value,
            portfolio_link: document.getElementById("applyPortfolio").value
        };

        try {
            const response = await fetch(`${BASE_URL}/apply_campaign`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            const data = await response.json();
            alert(data.message);
            closeModal();
        } catch (error) {
            console.log(error);
            alert("Failed to submit application");
        }
    });
}

function closeModal() {
    const overlay = document.querySelector(".modal-overlay");
    if (overlay) overlay.remove();
}

/* =========================================
   VIEW APPLICANTS (BRAND)
========================================= */

async function viewApplicants(campaignId) {
    const box = document.getElementById(`applicants-${campaignId}`);
    if (!box) return;

    if (box.innerHTML !== "") {
        box.innerHTML = "";
        return;
    }

    try {
        const response = await fetch(`${BASE_URL}/campaign_applications/${campaignId}`);
        const apps = await response.json();

        if (apps.length === 0) {
            box.innerHTML = `<p class="placeholder-text">No applications yet.</p>`;
            return;
        }

        box.innerHTML = `<h3>Applicants</h3>` + apps.map(app => `
            <div class="applicant-card">
                <p><strong>${app.applicant_name}</strong> — ${app.niche}</p>
                <p>Followers: ${app.followers} | Platforms: ${app.platforms}</p>
                <p>Rate Card: ${app.rate_card || "N/A"}</p>
                ${app.portfolio_link ? `<p>Portfolio: <a href="${app.portfolio_link}" target="_blank">${app.portfolio_link}</a></p>` : ""}
                <p>Status: <span class="status-${app.status.toLowerCase()}">${app.status}</span></p>

                ${
                    app.status === "Pending"
                    ? `
                    <button onclick="updateApplicationStatus(${app.id}, 'Accepted', ${campaignId})">Accept</button>
                    <button onclick="updateApplicationStatus(${app.id}, 'Rejected', ${campaignId})">Reject</button>
                    `
                    : ""
                }
            </div>
        `).join("");
    } catch (error) {
        console.log(error);
    }
}

async function updateApplicationStatus(appId, status, campaignId) {
    try {
        const response = await fetch(`${BASE_URL}/update_application/${appId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status })
        });

        const data = await response.json();
        alert(data.message);

        document.getElementById(`applicants-${campaignId}`).innerHTML = "";
        viewApplicants(campaignId);
    } catch (error) {
        console.log(error);
    }
}

/* =========================================
   MY APPLICATIONS (INFLUENCER)
========================================= */

async function loadMyApplications() {
    const container = document.getElementById("myApplicationsContainer");
    if (!container || !currentUser) return;

    try {
        const response = await fetch(`${BASE_URL}/my_applications/${currentUser.id}`);
        const apps = await response.json();

        if (apps.length === 0) {
            container.innerHTML = `<p class="placeholder-text">You haven't applied to any campaigns yet.</p>`;
            return;
        }

        container.innerHTML = apps.map(app => `
            <div class="dynamic-card">
                <h2>${app.campaign_title}</h2>
                <p>Niche: ${app.niche}</p>
                <p>Status: <span class="status-${app.status.toLowerCase()}">${app.status}</span></p>
            </div>
        `).join("");
    } catch (error) {
        console.log(error);
    }
}

/* =========================================
   INVITE INFLUENCER (BRAND)
========================================= */

async function openInviteModal(campaignId) {
    try {
        const response = await fetch(`${BASE_URL}/influencers`);
        const influencers = await response.json();

        const options = influencers.map(inf =>
            `<option value="${inf.id}">${inf.full_name || "Influencer #" + inf.id} (${inf.category}, ${inf.followers} followers)</option>`
        ).join("");

        const modalHtml = `
        <div class="modal-overlay" id="inviteModalOverlay">
            <div class="modal-box">
                <h2>Invite Influencer</h2>

                <form id="inviteForm">
                    <div class="form-group">
                        <label>Select Influencer</label>
                        <select id="inviteInfluencer" required>
                            <option value="">-- Select --</option>
                            ${options}
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Message</label>
                        <textarea id="inviteMessage" placeholder="Write a short invite message..."></textarea>
                    </div>

                    <div class="modal-actions">
                        <button type="submit">Send Invite</button>
                        <button type="button" onclick="closeModal()">Cancel</button>
                    </div>
                </form>
            </div>
        </div>
        `;

        document.body.insertAdjacentHTML("beforeend", modalHtml);

        document.getElementById("inviteForm").addEventListener("submit", async function (e) {
            e.preventDefault();

            const payload = {
                influencer_id: document.getElementById("inviteInfluencer").value,
                campaign_id: campaignId,
                invited_by: currentUser.id,
                message: document.getElementById("inviteMessage").value
            };

            try {
                const res = await fetch(`${BASE_URL}/invite_influencer`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload)
                });

                const data = await res.json();
                alert(data.message);
                closeModal();
            } catch (error) {
                console.log(error);
                alert("Failed to send invite");
            }
        });
    } catch (error) {
        console.log(error);
    }
}

/* =========================================
   MY INVITES (INFLUENCER) - ACCEPT/DECLINE
========================================= */

async function loadMyInvites() {
    const container = document.getElementById("myInvitesContainer");
    if (!container || !currentUser) return;

    try {
        const response = await fetch(`${BASE_URL}/my_invites/${currentUser.id}`);
        const invites = await response.json();

        if (invites.length === 0) {
            container.innerHTML = `<p class="placeholder-text">No invites yet.</p>`;
            return;
        }

        container.innerHTML = invites.map(inv => `
            <div class="dynamic-card">
                <h2>${inv.campaign_title}</h2>
                ${inv.invite_message ? `<p>"${inv.invite_message}"</p>` : ""}
                <p>Status: <span class="status-${inv.collaboration_status.toLowerCase()}">${inv.collaboration_status}</span></p>

                ${
                    inv.collaboration_status === "Pending"
                    ? `
                    <button onclick="respondInvite(${inv.id}, 'Accepted')">Accept</button>
                    <button onclick="respondInvite(${inv.id}, 'Declined')">Decline</button>
                    `
                    : ""
                }
            </div>
        `).join("");
    } catch (error) {
        console.log(error);
    }
}

async function respondInvite(inviteId, status) {
    try {
        const response = await fetch(`${BASE_URL}/respond_invite/${inviteId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status })
        });

        const data = await response.json();
        alert(data.message);
        loadMyInvites();
    } catch (error) {
        console.log(error);
    }
}

/* =========================================
   INFLUENCER DISCOVERY - LOAD & FILTER
========================================= */

async function loadInfluencers(filters = {}) {
    const container = document.getElementById("influencerContainer");
    if (!container) return;

    const params = new URLSearchParams();
    if (filters.category) params.append("category", filters.category);
    if (filters.location) params.append("location", filters.location);
    if (filters.min_followers) params.append("min_followers", filters.min_followers);
    if (filters.min_engagement) params.append("min_engagement", filters.min_engagement);

    try {
        const response = await fetch(`${BASE_URL}/influencers?${params.toString()}`);
        const influencers = await response.json();

        container.innerHTML = "";

        if (influencers.length === 0) {
            container.innerHTML = `<p class="placeholder-text">No influencers found.</p>`;
            return;
        }

        influencers.forEach(inf => {
            container.innerHTML += `
            <div class="dynamic-card">
                <img src="${inf.profile_pic || 'https://i.pravatar.cc/200?u=' + inf.id}">
                <h2>${inf.full_name || "Influencer #" + inf.id}</h2>
                <p>${inf.category} Influencer ${inf.location ? "• " + inf.location : ""}</p>
                <h3>Followers: ${inf.followers}</h3>
                <h3>Engagement: ${inf.engagement_rate}%</h3>

                ${
                    currentUser && currentUser.role === "Brand"
                    ? `<button onclick="quickInvite(${inf.id})">Invite</button>`
                    : `<button disabled>Connect</button>`
                }
            </div>
            `;
        });
    } catch (error) {
        console.log(error);
    }
}

async function quickInvite(influencerId) {
    try {
        const response = await fetch(`${BASE_URL}/campaigns`);
        const campaigns = await response.json();

        const myCampaigns = campaigns.filter(c => c.brand_name === currentUser.full_name);

        if (myCampaigns.length === 0) {
            alert("Create a campaign first before inviting influencers.");
            return;
        }

        const options = myCampaigns.map(c => `<option value="${c.id}">${c.title}</option>`).join("");

        const modalHtml = `
        <div class="modal-overlay" id="quickInviteOverlay">
            <div class="modal-box">
                <h2>Invite to Campaign</h2>

                <form id="quickInviteForm">
                    <div class="form-group">
                        <label>Select Campaign</label>
                        <select id="quickInviteCampaign" required>${options}</select>
                    </div>

                    <div class="form-group">
                        <label>Message</label>
                        <textarea id="quickInviteMessage" placeholder="Write a short invite message..."></textarea>
                    </div>

                    <div class="modal-actions">
                        <button type="submit">Send Invite</button>
                        <button type="button" onclick="closeModal()">Cancel</button>
                    </div>
                </form>
            </div>
        </div>
        `;

        document.body.insertAdjacentHTML("beforeend", modalHtml);

        document.getElementById("quickInviteForm").addEventListener("submit", async function (e) {
            e.preventDefault();

            const payload = {
                influencer_id: influencerId,
                campaign_id: document.getElementById("quickInviteCampaign").value,
                invited_by: currentUser.id,
                message: document.getElementById("quickInviteMessage").value
            };

            const res = await fetch(`${BASE_URL}/invite_influencer`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            const data = await res.json();
            alert(data.message);
            closeModal();
        });
    } catch (error) {
        console.log(error);
    }
}

/* =========================================
   INFLUENCER FILTER FORM
========================================= */

const influencerFilterForm = document.getElementById("influencerFilterForm");

if (influencerFilterForm) {
    influencerFilterForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const filters = {
            category: document.getElementById("filterCategory").value,
            location: document.getElementById("filterLocation").value,
            min_followers: document.getElementById("filterFollowers").value,
            min_engagement: document.getElementById("filterEngagement").value
        };

        loadInfluencers(filters);
    });
}

/* =========================================
   PROFILE - LOAD
========================================= */

async function loadProfile() {
    const container = document.getElementById("profileContainer");
    if (!container || !currentUser) return;

    try {
        const response = await fetch(`${BASE_URL}/profile/${currentUser.id}`);
        const profile = await response.json();

        document.getElementById("profileName").textContent = profile.full_name;
        document.getElementById("profileRole").textContent = `${profile.category || "General"} ${profile.role}`;
        document.getElementById("profilePic").src = profile.profile_pic || "https://i.pravatar.cc/250";

        document.getElementById("profileAbout").textContent = profile.bio || "No bio added yet.";

        document.getElementById("profilePersonal").innerHTML = `
            <p><strong>Name:</strong> ${profile.full_name}</p>
            <p><strong>Email:</strong> ${profile.email}</p>
            <p><strong>Location:</strong> ${profile.location || "Not set"}</p>
            <p><strong>Category:</strong> ${profile.category || "Not set"}</p>
            <p><strong>Experience:</strong> ${profile.experience || "Not set"}</p>
        `;

        document.getElementById("profileSocial").innerHTML = `
            <p><strong>Instagram:</strong> ${profile.instagram_followers || 0} Followers</p>
            <p><strong>YouTube:</strong> ${profile.youtube_followers || 0} Subscribers</p>
            <p><strong>TikTok:</strong> ${profile.tiktok_followers || 0} Followers</p>
            <p><strong>Average Engagement:</strong> ${profile.engagement_rate || 0}%</p>
        `;

        const skills = profile.skills || [];
        document.getElementById("profileSkills").innerHTML = skills.length
            ? skills.map(s => `<span>${s}</span>`).join("")
            : `<p class="placeholder-text">No skills added.</p>`;

        const collabs = profile.recent_collaborations || [];
        document.getElementById("profileCollabs").innerHTML = collabs.length
            ? collabs.map(c => `<li>${c.brand} — ${c.type} (${c.result})</li>`).join("")
            : `<li class="placeholder-text">No collaborations added yet.</li>`;

        window.currentProfile = profile;
    } catch (error) {
        console.log(error);
    }
}

/* =========================================
   PROFILE - EDIT MODAL
========================================= */

function openEditProfile() {
    const profile = window.currentProfile;
    if (!profile) return;

    const skillsStr = (profile.skills || []).join(", ");
    const collabs = profile.recent_collaborations || [];

    const collabRows = collabs.map((c, i) => `
        <div class="collab-row" data-index="${i}">
            <input type="text" class="collabBrand" placeholder="Brand Name" value="${c.brand || ''}">
            <input type="text" class="collabType" placeholder="Campaign Type" value="${c.type || ''}">
            <input type="text" class="collabResult" placeholder="Result" value="${c.result || ''}">
            <button type="button" onclick="this.parentElement.remove()">✕</button>
        </div>
    `).join("");

    const modalHtml = `
    <div class="modal-overlay" id="editProfileOverlay">
        <div class="modal-box modal-large">
            <h2>Edit Profile</h2>

            <form id="editProfileForm">

                <div class="form-group">
                    <label>Full Name</label>
                    <input type="text" id="editFullName" value="${profile.full_name || ''}">
                </div>

                <div class="form-group">
                    <label>Profile Picture URL</label>
                    <input type="text" id="editProfilePic" placeholder="https://..." value="${profile.profile_pic || ''}">
                </div>

                <div class="form-group">
                    <label>Bio</label>
                    <textarea id="editBio">${profile.bio || ''}</textarea>
                </div>

                <div class="form-group">
                    <label>Location</label>
                    <input type="text" id="editLocation" value="${profile.location || ''}">
                </div>

                <div class="form-group">
                    <label>Category</label>
                    <input type="text" id="editCategory" value="${profile.category || ''}">
                </div>

                <div class="form-group">
                    <label>Experience</label>
                    <input type="text" id="editExperience" placeholder="e.g. 5+ Years" value="${profile.experience || ''}">
                </div>

                <h3>Social Media Statistics</h3>

                <div class="form-group">
                    <label>Instagram Followers</label>
                    <input type="number" id="editInstagram" value="${profile.instagram_followers || 0}">
                </div>

                <div class="form-group">
                    <label>YouTube Subscribers</label>
                    <input type="number" id="editYoutube" value="${profile.youtube_followers || 0}">
                </div>

                <div class="form-group">
                    <label>TikTok Followers</label>
                    <input type="number" id="editTiktok" value="${profile.tiktok_followers || 0}">
                </div>

                <div class="form-group">
                    <label>Average Engagement Rate (%)</label>
                    <input type="number" step="0.1" id="editEngagement" value="${profile.engagement_rate || 0}">
                </div>

                <h3>Skills & Expertise</h3>

                <div class="form-group">
                    <label>Skills (comma separated)</label>
                    <input type="text" id="editSkills" placeholder="e.g. Photography, Editing" value="${skillsStr}">
                </div>

                <h3>Recent Collaborations</h3>

                <div id="collabRows">
                    ${collabRows}
                </div>

                <button type="button" onclick="addCollabRow()">+ Add Collaboration</button>

                <div class="modal-actions">
                    <button type="submit">Save Changes</button>
                    <button type="button" onclick="closeModal()">Cancel</button>
                </div>
            </form>
        </div>
    </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHtml);

    document.getElementById("editProfileForm").addEventListener("submit", saveProfile);
}

function addCollabRow() {
    const row = document.createElement("div");
    row.className = "collab-row";
    row.innerHTML = `
        <input type="text" class="collabBrand" placeholder="Brand Name">
        <input type="text" class="collabType" placeholder="Campaign Type">
        <input type="text" class="collabResult" placeholder="Result">
        <button type="button" onclick="this.parentElement.remove()">✕</button>
    `;
    document.getElementById("collabRows").appendChild(row);
}

async function saveProfile(e) {
    e.preventDefault();

    const collabRows = document.querySelectorAll("#collabRows .collab-row");
    const recent_collaborations = Array.from(collabRows).map(row => ({
        brand: row.querySelector(".collabBrand").value,
        type: row.querySelector(".collabType").value,
        result: row.querySelector(".collabResult").value
    })).filter(c => c.brand || c.type || c.result);

    const payload = {
        full_name: document.getElementById("editFullName").value,
        profile_pic: document.getElementById("editProfilePic").value,
        bio: document.getElementById("editBio").value,
        location: document.getElementById("editLocation").value,
        category: document.getElementById("editCategory").value,
        experience: document.getElementById("editExperience").value,
        instagram_followers: parseInt(document.getElementById("editInstagram").value) || 0,
        youtube_followers: parseInt(document.getElementById("editYoutube").value) || 0,
        tiktok_followers: parseInt(document.getElementById("editTiktok").value) || 0,
        engagement_rate: parseFloat(document.getElementById("editEngagement").value) || 0,
        skills: document.getElementById("editSkills").value.split(",").map(s => s.trim()).filter(Boolean),
        recent_collaborations
    };

    try {
        const response = await fetch(`${BASE_URL}/update_profile/${currentUser.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const data = await response.json();
        alert(data.message);

        // update local storage name/profile pic
        currentUser.full_name = payload.full_name;
        currentUser.profile_pic = payload.profile_pic;
        localStorage.setItem("user", JSON.stringify(currentUser));

        closeModal();
        loadProfile();
    } catch (error) {
        console.log(error);
        alert("Failed to update profile");
    }
}

/* =========================================
   NOTIFICATIONS
========================================= */

async function loadNotifications() {
    const bell = document.getElementById("notificationBell");
    const list = document.getElementById("notificationList");
    if (!bell || !currentUser) return;

    try {
        const response = await fetch(`${BASE_URL}/notifications/${currentUser.id}`);
        const notifs = await response.json();

        const unread = notifs.filter(n => !n.is_read).length;
        bell.querySelector(".badge").textContent = unread > 0 ? unread : "";

        list.innerHTML = notifs.length
            ? notifs.map(n => `
                <div class="notification-item ${n.is_read ? '' : 'unread'}" onclick="markNotifRead(${n.id})">
                    <p>${n.message}</p>
                    <small>${new Date(n.created_at).toLocaleString()}</small>
                </div>
            `).join("")
            : `<p class="placeholder-text">No notifications.</p>`;
    } catch (error) {
        console.log(error);
    }
}

async function markNotifRead(id) {
    try {
        await fetch(`${BASE_URL}/mark_read/${id}`, { method: "PUT" });
        loadNotifications();
    } catch (error) {
        console.log(error);
    }
}

function toggleNotifications() {
    const list = document.getElementById("notificationList");
    if (list) list.classList.toggle("show");
}

/* =========================================
   AI MATCH PREDICTION (UI estimate)
========================================= */

function predictMatch() {
    const followers = parseFloat(document.getElementById("followers").value);
    const engagement = parseFloat(document.getElementById("engagement").value);
    const relevance = parseFloat(document.getElementById("relevance").value);

    const resultBox = document.getElementById("predictionResult");

    if (isNaN(followers) || isNaN(engagement) || isNaN(relevance)) {
        resultBox.innerHTML = `<p class="placeholder-text">Please fill in all fields with valid numbers.</p>`;
        return;
    }

    let followerScore = Math.min(followers / 1000, 100);
    let score = (followerScore * 0.3) + (engagement * 0.4) + (relevance * 0.3);
    score = Math.min(Math.max(score, 0), 100).toFixed(1);

    let verdict, verdictClass;

    if (score >= 75) { verdict = "Excellent Match"; verdictClass = "score-high"; }
    else if (score >= 50) { verdict = "Good Match"; verdictClass = "score-medium"; }
    else { verdict = "Low Compatibility"; verdictClass = "score-low"; }

    resultBox.innerHTML = `
        <h3>Match Score: ${score}%</h3>
        <p class="${verdictClass}">${verdict}</p>
        <div class="score-bar">
            <div class="score-fill ${verdictClass}" style="width:${score}%"></div>
        </div>
    `;
}

/* =========================================
   AI CAPTION GENERATOR
========================================= */

function generateCaption() {
    const topic = document.getElementById("captionType").value.trim();
    const tone = document.getElementById("captionTone").value;
    const resultBox = document.getElementById("captionResult");

    if (!topic) {
        resultBox.innerHTML = `<p class="placeholder-text">Please enter a caption topic first.</p>`;
        return;
    }

    const templates = {
        fun: [
            `Living for ${topic} moments like these! Who else is obsessed? 😄`,
            `${topic} just got a whole lot more fun. Tag someone who needs this! 🎉`,
            `Can't stop, won't stop talking about ${topic}! 🙌`
        ],
        professional: [
            `Excited to share our latest insights on ${topic}. Stay tuned for more updates.`,
            `Bringing expertise and innovation to ${topic} — here's what's next.`,
            `Proud to highlight our work in ${topic}. Quality and consistency, always.`
        ],
        inspirational: [
            `Every journey in ${topic} starts with a single step. Keep going! ✨`,
            `Believe in your ${topic} story — the best chapters are still unwritten. 🌟`,
            `Let ${topic} remind you that growth happens one day at a time. 💫`
        ],
        bold: [
            `${topic}? We're not just part of it — we're leading it. 🔥`,
            `No shortcuts, no excuses. Just ${topic}, done right. 💪`,
            `Setting the standard for ${topic}. Are you keeping up? 🚀`
        ]
    };

    const options = templates[tone] || templates.fun;
    const caption = options[Math.floor(Math.random() * options.length)];

    resultBox.innerHTML = `<h3>Generated Caption</h3><p>${caption}</p>`;
}

/* =========================================
   AI PROPOSAL GENERATOR
========================================= */

function generateProposal() {
    const brand = document.getElementById("brandName").value.trim();
    const goal = document.getElementById("campaignGoal").value.trim();
    const resultBox = document.getElementById("proposalResult");

    if (!brand || !goal) {
        resultBox.innerHTML = `<h3>Generated Proposal</h3><p>Please fill all fields.</p>`;
        return;
    }

    const proposal = `
        Dear ${brand} Team,<br><br>
        We are excited about the opportunity to collaborate with ${brand}.
        Our content strategy aligns closely with your goal: "${goal}".<br><br>
        We propose a tailored campaign combining authentic storytelling,
        consistent posting schedules, and audience-focused content to help
        ${brand} achieve measurable results and stronger brand engagement.<br><br>
        Looking forward to building something impactful together.<br><br>
        Best regards,<br>
        Your Influencer Partner
    `;

    resultBox.innerHTML = `<h3>Generated Proposal</h3><p>${proposal}</p>`;
}

/* =========================================
   AI CAMPAIGN BRIEF GENERATOR
========================================= */

async function generateBrief() {
    const title = document.getElementById("briefTitle").value.trim();
    const category = document.getElementById("briefCategory").value.trim();
    const budget = document.getElementById("briefBudget").value.trim();
    const resultBox = document.getElementById("briefResult");

    if (!title || !category) {
        resultBox.innerHTML = `<p class="placeholder-text">Please enter campaign title and category.</p>`;
        return;
    }

    try {
        const response = await fetch(`${BASE_URL}/generate_brief`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, category, budget })
        });

        const data = await response.json();
        resultBox.innerHTML = `<h3>Campaign Brief</h3><pre>${data.brief}</pre>`;
    } catch (error) {
        console.log(error);
        resultBox.innerHTML = `<p class="placeholder-text">Failed to generate brief.</p>`;
    }
}

/* =========================================
   AI CONTENT IDEA GENERATOR
========================================= */

async function generateContentIdeas() {
    const niche = document.getElementById("ideaNiche").value.trim();
    const resultBox = document.getElementById("ideaResult");

    if (!niche) {
        resultBox.innerHTML = `<p class="placeholder-text">Please enter a niche first.</p>`;
        return;
    }

    try {
        const response = await fetch(`${BASE_URL}/generate_content_ideas`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ niche })
        });

        const data = await response.json();
        resultBox.innerHTML = `<h3>Content Ideas</h3><ul>${data.ideas.map(i => `<li>${i}</li>`).join("")}</ul>`;
    } catch (error) {
        console.log(error);
        resultBox.innerHTML = `<p class="placeholder-text">Failed to generate ideas.</p>`;
    }
}

/* =========================================
   PROFILE ANALYTICS CHART
========================================= */

const chartCanvas = document.getElementById("growthChart");

if (chartCanvas) {
    new Chart(chartCanvas, {
        type: "line",
        data: {
            labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
            datasets: [{
                label: "Audience Growth",
                data: [100, 250, 400, 700, 1200, 1800],
                borderColor: "#ff5a3c",
                backgroundColor: "rgba(255,90,60,0.2)",
                tension: 0.4,
                fill: true
            }]
        }
    });
}

/* =========================================
   PAGE INIT
========================================= */

document.addEventListener("DOMContentLoaded", function () {
    if (document.getElementById("campaignContainer")) loadCampaigns();
    if (document.getElementById("influencerContainer")) loadInfluencers();
    if (document.getElementById("profileContainer")) loadProfile();
    if (document.getElementById("myApplicationsContainer")) loadMyApplications();
    if (document.getElementById("myInvitesContainer")) loadMyInvites();
    if (document.getElementById("notificationBell")) loadNotifications();
});