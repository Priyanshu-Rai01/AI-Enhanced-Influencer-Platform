/* =========================================
   BACKEND BASE URL
========================================= */

const BASE_URL =
"http://127.0.0.1:5000";

/* =========================================
   PROTECTED PAGES
========================================= */

const protectedPages = [

    "dashboard.html",
    "campaigns.html",
    "profile.html",
    "ai-tools.html",
    "influencers.html"
];

const currentPage =

window.location.pathname
.split("/")
.pop();

const loggedIn =

localStorage.getItem(
    "loggedIn"
);

if(

    protectedPages.includes(
        currentPage
    )

    && !loggedIn
){

    window.location.href =
    "login.html";
}

/* =========================================
   REGISTER USER
========================================= */

const registerForm =
document.getElementById(
    "registerForm"
);

if(registerForm){

    registerForm.addEventListener(

        "submit",

        async function(e){

            e.preventDefault();

            const userData = {

                full_name:
                document.getElementById(
                    "fullName"
                ).value,

                email:
                document.getElementById(
                    "registerEmail"
                ).value,

                password:
                document.getElementById(
                    "registerPassword"
                ).value,

                role:
                document.getElementById(
                    "registerRole"
                ).value
            };

            try{

                const response = await fetch(

                    `${BASE_URL}/register`,

                    {

                        method:"POST",

                        headers:{
                            "Content-Type":
                            "application/json"
                        },

                        body:JSON.stringify(
                            userData
                        )
                    }
                );

                const data =
                await response.json();

                alert(data.message);

                if(
                    response.status === 201
                ){

                    window.location.href =
                    "login.html";
                }
            }

            catch(error){

                console.log(error);

                alert(
                    "Registration Failed"
                );
            }
        }
    );
}

/* =========================================
   LOGIN USER
========================================= */

const loginForm =
document.getElementById(
    "loginForm"
);

if(loginForm){

    loginForm.addEventListener(

        "submit",

        async function(e){

            e.preventDefault();

            const loginData = {

                email:
                document.getElementById(
                    "loginEmail"
                ).value,

                password:
                document.getElementById(
                    "loginPassword"
                ).value
            };

            try{

                const response = await fetch(

                    `${BASE_URL}/login`,

                    {

                        method:"POST",

                        headers:{
                            "Content-Type":
                            "application/json"
                        },

                        body:JSON.stringify(
                            loginData
                        )
                    }
                );

                const data =
                await response.json();

                if(
                    response.status === 200
                ){

                    alert(
                        "Login Successful!"
                    );

                    localStorage.setItem(

                        "loggedIn",

                        true
                    );

                    localStorage.setItem(

                        "user",

                        JSON.stringify(
                            data.user
                        )
                    );

                    window.location.href =
                    "dashboard.html";
                }

                else{

                    alert(
                        data.message
                    );
                }
            }

            catch(error){

                console.log(error);

                alert(
                    "Login Failed"
                );
            }
        }
    );
}

/* =========================================
   LOGOUT
========================================= */

const logoutBtn =
document.getElementById(
    "logoutBtn"
);

if(logoutBtn){

    logoutBtn.addEventListener(

        "click",

        function(){

            localStorage.removeItem(
                "loggedIn"
            );

            localStorage.removeItem(
                "user"
            );

            alert(
                "Logged Out Successfully"
            );

            window.location.href =
            "login.html";
        }
    );
}

/* =========================================
   DYNAMIC CAMPAIGN CREATION
========================================= */

let campaigns =

JSON.parse(
    localStorage.getItem("campaigns")
) || [];

const campaignForm =
document.getElementById(
    "campaignForm"
);

if(campaignForm){

    campaignForm.addEventListener(

        "submit",

        function(e){

            e.preventDefault();

            const campaign = {

                title:
                document.getElementById(
                    "campaignTitle"
                ).value,

                category:
                document.getElementById(
                    "campaignCategory"
                ).value,

                budget:
                document.getElementById(
                    "campaignBudget"
                ).value,

                description:
                document.getElementById(
                    "campaignDescription"
                ).value
            };

            campaigns.push(campaign);

            localStorage.setItem(

                "campaigns",

                JSON.stringify(campaigns)
            );

            displayCampaigns();

            campaignForm.reset();

            alert(
                "Campaign Created Successfully!"
            );
        }
    );
}

/* =========================================
   DISPLAY CAMPAIGNS
========================================= */

function displayCampaigns(){

    const container =
    document.getElementById(
        "campaignContainer"
    );

    if(!container) return;

    container.innerHTML = "";

    campaigns.forEach(

        (campaign,index)=>{

            container.innerHTML += `

            <div class="dynamic-card">

                <h2>
                    ${campaign.title}
                </h2>

                <p>
                    ${campaign.description}
                </p>

                <h3>
                    Category:
                    ${campaign.category}
                </h3>

                <h3>
                    Budget:
                    ₹${campaign.budget}
                </h3>

                <button
                    onclick="applyCampaign(${index})">

                    Apply Now

                </button>

                <button
                    onclick="deleteCampaign(${index})">

                    Delete

                </button>

            </div>
            `;
        }
    );
}

displayCampaigns();

/* =========================================
   APPLY CAMPAIGN
========================================= */

function applyCampaign(index){

    alert(

        `Applied for:
        ${campaigns[index].title}`

    );
}

/* =========================================
   DELETE CAMPAIGN
========================================= */

function deleteCampaign(index){

    campaigns.splice(index,1);

    localStorage.setItem(

        "campaigns",

        JSON.stringify(campaigns)
    );

    displayCampaigns();
}

/* =========================================
   DYNAMIC INFLUENCERS
========================================= */

const influencers = [

    {
        name:"Sarah Johnson",
        category:"Fitness",
        followers:"1.2M",
        engagement:"8.7%"
    },

    {
        name:"Michael Lee",
        category:"Gaming",
        followers:"980K",
        engagement:"7.9%"
    },

    {
        name:"Emma Watson",
        category:"Fashion",
        followers:"2.4M",
        engagement:"9.3%"
    },

    {
        name:"David Miller",
        category:"Technology",
        followers:"780K",
        engagement:"8.1%"
    }
];

/* =========================================
   DISPLAY INFLUENCERS
========================================= */

function displayInfluencers(){

    const container =
    document.getElementById(
        "influencerContainer"
    );

    if(!container) return;

    container.innerHTML = "";

    influencers.forEach(

        influencer=>{

            container.innerHTML += `

            <div class="dynamic-card">

                <img
                src="https://i.pravatar.cc/200">

                <h2>
                    ${influencer.name}
                </h2>

                <p>
                    ${influencer.category}
                    Influencer
                </p>

                <h3>
                    Followers:
                    ${influencer.followers}
                </h3>

                <h3>
                    Engagement:
                    ${influencer.engagement}
                </h3>

                <button>
                    Connect
                </button>

            </div>
            `;
        }
    );
}

displayInfluencers();

/* =========================================
   AI MATCH PREDICTION
========================================= */

function predictMatch(){

    const followers =
    document.getElementById(
        "followers"
    ).value;

    const engagement =
    document.getElementById(
        "engagement"
    ).value;

    const relevance =
    document.getElementById(
        "relevance"
    ).value;

    let result = "";

    if(
        followers > 500000 &&
        engagement > 7 &&
        relevance > 80
    ){

        result =
        "Strong Match ✅";
    }

    else if(
        followers > 100000 &&
        engagement > 4
    ){

        result =
        "Moderate Match ⚡";
    }

    else{

        result =
        "Low Match ❌";
    }

    document.getElementById(
        "predictionResult"
    ).innerHTML = `

        <h3>
            Prediction Result
        </h3>

        <p>${result}</p>
    `;
}

/* =========================================
   AI CAPTION GENERATOR
========================================= */

function generateCaption(){

    const captions = [

        "Excited to collaborate with this amazing brand and create engaging content for our audience! 🚀",

        "Bringing creativity and storytelling together for this exciting campaign collaboration! ✨",

        "Proud to partner with innovative brands to deliver authentic audience-focused content! 🔥",

        "Creating impactful campaigns with engaging influencer storytelling! 🎯"
    ];

    const randomCaption =

    captions[
        Math.floor(
            Math.random() *
            captions.length
        )
    ];

    document.getElementById(
        "captionResult"
    ).innerHTML = `

        <h3>
            Generated Caption
        </h3>

        <p>${randomCaption}</p>
    `;
}

/* =========================================
   AI PROPOSAL GENERATOR
========================================= */

function generateProposal(){

    const brand =
    document.getElementById(
        "brandName"
    ).value;

    const goal =
    document.getElementById(
        "campaignGoal"
    ).value;

    let proposal = "";

    if(
        brand === "" ||
        goal === ""
    ){

        proposal =
        "Please fill all fields.";
    }

    else{

        proposal = `

        Hello ${brand},

        I am excited about the
        opportunity to collaborate
        on your campaign.

        Based on your campaign goal:

        "${goal}"

        I can create engaging
        promotional content,
        audience-focused marketing,
        and impactful storytelling.

        Looking forward to
        collaborating!

        `;
    }

    document.getElementById(
        "proposalResult"
    ).innerHTML = `

        <h3>
            Generated Proposal
        </h3>

        <p>${proposal}</p>
    `;
}

/* =========================================
   PROFILE ANALYTICS CHART
========================================= */

const chartCanvas =
document.getElementById(
    "growthChart"
);

if(chartCanvas){

    new Chart(chartCanvas,{

        type:"line",

        data:{

            labels:[
                "Jan",
                "Feb",
                "Mar",
                "Apr",
                "May",
                "Jun"
            ],

            datasets:[{

                label:
                "Audience Growth",

                data:[
                    100,
                    250,
                    400,
                    700,
                    1200,
                    1800
                ],

                borderColor:"#ff5a3c",

                backgroundColor:
                "rgba(255,90,60,0.2)",

                tension:0.4,

                fill:true
            }]
        }
    });
}