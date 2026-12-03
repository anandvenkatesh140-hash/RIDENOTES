
import { db, auth, loginPromise } from "./firebase.js";

import {
    ref,
    push,
    set,
    update,
    remove,
    onValue
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";


/* ==============================
   VARIABLES
============================== */

const $ = id => document.getElementById(id);

let rides = [];
let currentUser = null;
let editingRideId = null;
let unsubscribe = null;
let currentPage = "home";
let databaseReady = false;


/* ==============================
   DATE AND TIME
============================== */

function getToday() {

    const d = new Date();

    return [
        d.getFullYear(),
        String(d.getMonth() + 1).padStart(2, "0"),
        String(d.getDate()).padStart(2, "0")
    ].join("-");

}


function formatDate(date) {

    if (!date) return "";

    const [year, month, day] = date.split("-");

    return `${day}/${month}/${year}`;

}


function setDefaultDateTime() {

    const now = new Date();

    if ($("rideDate")) {
        $("rideDate").value = getToday();
    }

    if ($("rideTime")) {

        $("rideTime").value =
            `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

    }

}


/* ==============================
   HTML ESCAPE
============================== */

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);

}


/* ==============================
   CURRENCY FORMAT
============================== */

function formatAmount(amount) {

    return Number(amount || 0).toLocaleString("en-IN");

}


/* ==============================
   OPEN ADD RIDE MODAL
============================== */

window.openRideForm = () => {

    if (!currentUser || !databaseReady) {

        alert("Firebase connecting... Please wait!");

        return;
    }

    editingRideId = null;

    $("rideForm").reset();

    setDefaultDateTime();

    const nextNumber =
        Math.max(
            0,
            ...rides.map(r => Number(r.rideNo) || 0)
        ) + 1;

    $("rideNumber").value = nextNumber;

    const heading = document.querySelector(".modal-header h2");

    if (heading) {
        heading.textContent = "Add New Ride 🚕";
    }

    $("saveRideBtn").innerHTML =
        '<span class="material-icons-round">cloud_upload</span> Save Ride';

    $("rideModal").classList.add("active");

};


/* ==============================
   CLOSE MODAL
============================== */

window.closeRideForm = () => {

    $("rideModal").classList.remove("active");

    editingRideId = null;

    $("rideForm").reset();

};


/* ==============================
   FIREBASE LOGIN
============================== */

loginPromise.catch(error => {

    console.error("Firebase Login Error:", error);

    alert("Firebase Login Failed: " + error.message);

});


/* ==============================
   REALTIME DATABASE
============================== */

onAuthStateChanged(auth, user => {

    if (unsubscribe) {

        unsubscribe();

        unsubscribe = null;

    }

    currentUser = user;

    databaseReady = false;

    rides = [];

    if (!user) {

        renderRides();

        return;
    }

    const ridesRef = ref(
        db,
        `users/${user.uid}/rides`
    );

    unsubscribe = onValue(
        ridesRef,

        snapshot => {

            const data = snapshot.val() || {};

            rides = Object.entries(data).map(([id, ride]) => ({
                id,
                ...ride
            }));

            rides.sort(
                (a, b) => (b.createdAt || 0) - (a.createdAt || 0)
            );

            databaseReady = true;

            renderRides();

        },

        error => {

            console.error("Database Error:", error);

            alert("Database Error: " + error.message);

        }
    );

});


/* ==============================
   SAVE / UPDATE RIDE
============================== */

if ($("rideForm")) {

    $("rideForm").addEventListener("submit", async event => {

        event.preventDefault();

        if (!currentUser || !databaseReady) {

            alert("Firebase is not ready. Please wait!");

            return;
        }

        const pickup = $("pickup").value.trim();

        const drop = $("drop").value.trim();

        const date = $("rideDate").value;

        const time = $("rideTime").value;

        const kiloMeter = Number($("kiloMeter").value);

        const rideNo = Number($("rideNumber").value);

        const amount = Number($("rideAmount").value);


        /* VALIDATION */

        if (
            !pickup ||
            !drop ||
            !date ||
            !time ||
            $("kiloMeter").value.trim() === "" ||
            !Number.isFinite(kiloMeter) ||
            kiloMeter <= 0 ||
            !Number.isInteger(rideNo) ||
            rideNo < 1 ||
            $("rideAmount").value.trim() === "" ||
            !Number.isFinite(amount) ||
            amount < 0
        ) {

            alert("Please enter all valid ride details including Kilometer!");

            return;
        }


        const saveBtn = $("saveRideBtn");

        saveBtn.disabled = true;

        saveBtn.textContent = "Saving...";


        const rideData = {

            pickup,
            drop,
            date,
            time,
            kiloMeter,
            rideNo,
            amount

        };


        try {

            if (editingRideId) {

                const rideRef = ref(
                    db,
                    `users/${currentUser.uid}/rides/${editingRideId}`
                );

                await update(rideRef, rideData);

                alert("Ride Updated Successfully! ✅");

            } else {

                const ridesRef = ref(
                    db,
                    `users/${currentUser.uid}/rides`
                );

                const newRideRef = push(ridesRef);

                await set(newRideRef, {

                    ...rideData,

                    createdAt: Date.now()

                });

                alert("Ride Saved Successfully! 🎉");

            }

            closeRideForm();

        } catch(error) {

            console.error("Save Error:", error);

            alert("Save Failed: " + error.message);

        } finally {

            saveBtn.disabled = false;

            saveBtn.innerHTML =
                '<span class="material-icons-round">cloud_upload</span> Save Ride';

        }

    });

}


/* ==============================
   PAGE NAVIGATION
============================== */

window.showPage = page => {

    currentPage = page;

    if ($("homePage")) {

        $("homePage").style.display =
            page === "home" ? "block" : "none";

    }

    if ($("historyPage")) {

        $("historyPage").style.display =
            page === "history" ? "block" : "none";

    }

    document.querySelectorAll(".nav-item").forEach((item, index) => {

        item.classList.toggle(
            "active",
            (page === "home" && index === 0) ||
            (page === "history" && index === 1)
        );

    });

    renderRides();

};


/* ==============================
   RIDE CARD
============================== */

function rideCard(ride) {

    return `

        <div class="ride-card">

            <div class="ride-top">

                <span class="ride-tag">
                    RIDE #${Number(ride.rideNo) || 0}
                </span>

                <span class="ride-price">
                    ₹${formatAmount(ride.amount)}
                </span>

            </div>

            <div class="ride-route">

                <div class="route-item">

                    <span class="route-dot"></span>

                    ${escapeHTML(ride.pickup)}

                </div>

                <div class="route-item">

                    <span class="route-dot end"></span>

                    ${escapeHTML(ride.drop)}

                </div>

            </div>

            <div class="ride-meta">

                <span>📅 ${formatDate(ride.date)}</span>

                <span>🕒 ${escapeHTML(ride.time)}</span>

                <span>📏 ${Number(ride.kiloMeter) || 0} KM</span>

            </div>

            <div class="ride-actions">

                <button class="edit-btn"
                    onclick="editRide('${escapeHTML(ride.id)}')">

                    ✏️ Edit

                </button>

                <button class="delete-btn"
                    onclick="deleteRide('${escapeHTML(ride.id)}')">

                    🗑 Delete

                </button>

            </div>

        </div>

    `;

}


/* ==============================
   DAILY HISTORY EXPAND
============================== */

window.toggleDay = date => {

    const element = $("day-" + date);

    if (!element) return;

    element.style.display =
        element.style.display === "none" ? "block" : "none";

};


/* ==============================
   TODAY RIDES + SEARCH
============================== */

function renderToday() {

    const today = getToday();

    const allTodayRides = rides.filter(
        ride => ride.date === today
    );


    const todayAmount = allTodayRides.reduce(
        (sum, ride) => sum + (Number(ride.amount) || 0),
        0
    );


    const search = ($("searchRide")?.value || "")
        .toLowerCase()
        .trim();


    const filteredRides = allTodayRides.filter(ride => {

        return (

            (ride.pickup || "").toLowerCase().includes(search) ||

            (ride.drop || "").toLowerCase().includes(search) ||

            String(ride.rideNo || "").includes(search)

        );

    });


    /* DASHBOARD TOTALS */

    if ($("totalRides")) {

        $("totalRides").textContent = allTodayRides.length;

    }

    if ($("totalAmount")) {

        $("totalAmount").textContent =
            "₹" + formatAmount(todayAmount);

    }


    /* TODAY RIDE LIST */

    if ($("todayRideList")) {

        $("todayRideList").innerHTML = filteredRides.length

            ? filteredRides.map(ride => rideCard(ride)).join("")

            : `

                <div class="empty-state">

                    <span class="material-icons-round">directions_car</span>

                    <h3>${search ? "No Rides Found" : "No Rides Today"}</h3>

                    <p>${search ? "Try another search." : "Add your first auto ride."}</p>

                </div>

            `;

    }

}


/* ==============================
   HISTORY SEARCH + DATE FILTER
============================== */

window.renderHistory = () => {

    const search = ($("historySearch")?.value || "")
        .toLowerCase()
        .trim();

    const selectedDate = $("historyDateFilter")?.value || "";

    const dailyGroups = {};


    rides.forEach(ride => {

        if (!ride.date) return;

        if (selectedDate && ride.date !== selectedDate) {

            return;

        }

        const matchesSearch =

            (ride.pickup || "").toLowerCase().includes(search) ||

            (ride.drop || "").toLowerCase().includes(search) ||

            String(ride.rideNo || "").includes(search);

        if (!matchesSearch) return;

        if (!dailyGroups[ride.date]) {

            dailyGroups[ride.date] = [];

        }

        dailyGroups[ride.date].push(ride);

    });


    const dates = Object.keys(dailyGroups).sort(
        (a, b) => b.localeCompare(a)
    );


    if (!$("dailyHistoryList")) return;


    if (dates.length === 0) {

        $("dailyHistoryList").innerHTML = `

            <div class="empty-state">

                <span class="material-icons-round">history</span>

                <h3>No History Found</h3>

                <p>Try another search or date.</p>

            </div>

        `;

        return;

    }


    /* HISTORY CARDS */

    $("dailyHistoryList").innerHTML = dates.map(date => {

        const dayRides = dailyGroups[date];

        const count = dayRides.length;

        const amount = dayRides.reduce(
            (sum, ride) => sum + (Number(ride.amount) || 0),
            0
        );

        const totalKM = dayRides.reduce(
            (sum, ride) => sum + (Number(ride.kiloMeter) || 0),
            0
        );


        return `

            <div class="ride-card">

                <div class="ride-top">

                    <span class="ride-tag">
                        📅 ${formatDate(date)}
                    </span>

                    <span class="ride-price">
                        ₹${formatAmount(amount)}
                    </span>

                </div>

                <div class="ride-meta">

                    <span>🚕 ${count} Rides</span>

                    <span>📏 ${totalKM.toFixed(1)} KM</span>

                    <span>
                        ${date === getToday() ? "Today" : "Daily Total"}
                    </span>

                </div>

                <button class="edit-btn"
                    style="margin-top:15px;padding:10px;border-radius:10px"
                    onclick="toggleDay('${date}')">

                    View All Rides ↓

                </button>

                <div id="day-${date}"
                    style="display:none;margin-top:15px">

                    ${dayRides.map(ride => rideCard(ride)).join("")}

                </div>

            </div>

        `;

    }).join("");

};


/* ==============================
   CLEAR HISTORY FILTER
============================== */

window.clearHistoryFilter = () => {

    if ($("historySearch")) {

        $("historySearch").value = "";

    }

    if ($("historyDateFilter")) {

        $("historyDateFilter").value = "";

    }

    renderHistory();

};


/* ==============================
   RENDER DASHBOARD + HISTORY
============================== */

function renderRides() {

    renderToday();

    renderHistory();

}


/* ==============================
   EDIT RIDE
============================== */

window.editRide = id => {

    const ride = rides.find(item => item.id === id);

    if (!ride) return;

    editingRideId = id;

    $("pickup").value = ride.pickup || "";

    $("drop").value = ride.drop || "";

    $("rideDate").value = ride.date || "";

    $("rideTime").value = ride.time || "";

    $("kiloMeter").value = ride.kiloMeter ?? "";

    $("rideNumber").value = ride.rideNo || "";

    $("rideAmount").value = ride.amount ?? "";


    const heading = document.querySelector(".modal-header h2");

    if (heading) {

        heading.textContent = "Edit Ride ✏️";

    }

    $("saveRideBtn").innerHTML =
        '<span class="material-icons-round">save</span> Update Ride';

    $("rideModal").classList.add("active");

};


/* ==============================
   DELETE RIDE
============================== */

window.deleteRide = async id => {

    if (!currentUser || !databaseReady) return;

    if (!confirm("Are you sure you want to delete this ride?")) {

        return;

    }

    try {

        const rideRef = ref(
            db,
            `users/${currentUser.uid}/rides/${id}`
        );

        await remove(rideRef);

        alert("Ride Deleted Successfully! 🗑");

    } catch(error) {

        console.error(error);

        alert("Delete Failed: " + error.message);

    }

};


/* ==============================
   SEARCH EVENTS
============================== */

if ($("searchRide")) {

    $("searchRide").addEventListener("input", renderToday);

}

if ($("historySearch")) {

    $("historySearch").addEventListener("input", renderHistory);

}

if ($("historyDateFilter")) {

    $("historyDateFilter").addEventListener("change", renderHistory);

}


/* ==============================
   MODAL BACKGROUND CLOSE
============================== */

if ($("rideModal")) {

    $("rideModal").addEventListener("click", event => {

        if (event.target === $("rideModal")) {

            closeRideForm();

        }

    });

}


/* ==============================
   INITIALIZE
============================== */

setDefaultDateTime();

showPage("home");

console.log("Auto Ride Tracker Initialized 🚕");
