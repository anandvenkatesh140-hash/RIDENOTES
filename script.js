
import { db, auth } from "./firebase.js";

import {
    ref,
    push,
    set,
    update,
    remove,
    onValue
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js";

import {
    onAuthStateChanged,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    setPersistence,
    browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";


/* VARIABLES */

const $ = id => document.getElementById(id);

let currentUser = null;
let rides = [];
let loginInProgress = false;
let isRegistering = false;
let databaseReady = false;
let editingRideId = null;
let unsubscribe = null;

let dieselMileage = 30;
let dieselAmount = 100;
let midnightTimer = null;


/* DATE AND TIME */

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


/* AUTOMATIC MIDNIGHT REFRESH */

function scheduleMidnightRefresh() {

    if (midnightTimer) {
        clearTimeout(midnightTimer);
    }

    const now = new Date();

    const tomorrow = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1,
        0, 0, 2
    );

    midnightTimer = setTimeout(() => {

        // Date changed: refresh Today and History
        renderRides();

        // Set new ride form date to today
        setDefaultDateTime();

        // Schedule next midnight
        scheduleMidnightRefresh();

    }, tomorrow.getTime() - now.getTime());

}


/* HTML ESCAPE */

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);

}


/* CURRENCY */

function formatAmount(amount) {

    return Number(amount || 0).toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });

}


/* LOGIN */

if ($("loginForm")) {

    $("loginForm").addEventListener("submit", async event => {

        event.preventDefault();

        if (loginInProgress) return;

        const email = $("loginEmail").value.trim();
        const password = $("loginPassword").value;
        const error = $("loginError");

        const btn = document.querySelector(
            "#loginForm button[type='submit']"
        );

        error.textContent = "";

        if (!email || !password) {

            error.textContent = "Enter Email and Password!";
            return;

        }

        loginInProgress = true;

        if (btn) {

            btn.disabled = true;
            btn.textContent = "Logging in...";

        }

        try {

            await setPersistence(auth, browserLocalPersistence);

            await signInWithEmailAndPassword(
                auth,
                email,
                password
            );

            $("loginPassword").value = "";

        } catch (err) {

            console.error("Login Error:", err);

            const errorMessages = {

                "auth/invalid-credential": "Wrong Email or Password!",
                "auth/user-not-found": "Account not found!",
                "auth/wrong-password": "Incorrect Password!",
                "auth/invalid-email": "Invalid Email Address!",
                "auth/too-many-requests": "Too many attempts. Try again later!",
                "auth/network-request-failed": "Check your internet connection!",
                "auth/user-disabled": "This account has been disabled!"

            };

            error.textContent =
                errorMessages[err.code] ||
                "Login failed. Please try again.";

        } finally {

            loginInProgress = false;

            if (btn) {

                btn.disabled = false;

                btn.innerHTML =
                    '<span class="material-icons-round">login</span> Login';

            }

        }

    });

}


/* OPEN CREATE ACCOUNT */

if ($("registerBtn")) {

    $("registerBtn").addEventListener("click", () => {

        $("loginError").textContent = "";
        $("registerError").textContent = "";

        $("loginPage").style.display = "none";

        $("createAccountPage").classList.add("show");

        $("registerEmail").value =
            $("loginEmail").value.trim();

        $("registerPassword").value = "";

    });

}


/* BACK TO LOGIN */

if ($("backToLogin")) {

    $("backToLogin").addEventListener("click", () => {

        $("createAccountPage").classList.remove("show");

        $("loginPage").style.display = "flex";

        $("registerError").textContent = "";

    });

}


/* CREATE ACCOUNT */

if ($("registerForm")) {

    $("registerForm").addEventListener("submit", async event => {

        event.preventDefault();

        if (loginInProgress) return;

        const email = $("registerEmail").value.trim();
        const password = $("registerPassword").value;
        const error = $("registerError");

        const btn = $("registerForm").querySelector(
            "button[type='submit']"
        );

        error.textContent = "";

        if (!email || !password) {

            error.textContent = "Enter Email and Password!";
            return;

        }

        if (password.length < 6) {

            error.textContent =
                "Password must be at least 6 characters!";

            return;

        }

        loginInProgress = true;
        isRegistering = true;

        if (btn) {

            btn.disabled = true;
            btn.textContent = "Creating Account...";

        }

        try {

            await setPersistence(auth, browserLocalPersistence);

            await createUserWithEmailAndPassword(
                auth,
                email,
                password
            );

            await signOut(auth);

            $("loginEmail").value = email;
            $("loginPassword").value = password;

            $("createAccountPage").classList.remove("show");

            $("loginPage").style.display = "flex";

            const appElement = document.querySelector(".app");

            if (appElement) {
                appElement.style.display = "none";
            }

            $("loginError").textContent = "";
            error.textContent = "";

            alert("Account Created Successfully! Please Login.");

        } catch (err) {

            console.error("REGISTER ERROR:", err.code, err.message);

            const messages = {

                "auth/email-already-in-use":
                    "This Email is already registered. Please Login!",

                "auth/invalid-email":
                    "Invalid Email Address!",

                "auth/weak-password":
                    "Password must be at least 6 characters!",

                "auth/network-request-failed":
                    "Check your internet connection!",

                "auth/operation-not-allowed":
                    "Email/Password login is not enabled in Firebase!"

            };

            error.textContent =
                messages[err.code] ||
                "Account creation failed. Please try again.";

        } finally {

            isRegistering = false;
            loginInProgress = false;

            if (btn) {

                btn.disabled = false;
                btn.textContent = "Create Account";

            }

        }

    });

}


/* PASSWORD SHOW / HIDE */

if ($("togglePassword")) {

    $("togglePassword").addEventListener("click", () => {

        const password = $("loginPassword");

        password.type =
            password.type === "password" ? "text" : "password";

        $("togglePassword").textContent =
            password.type === "password"
                ? "visibility"
                : "visibility_off";

    });

}


/* AUTHENTICATION + MULTI DEVICE SYNC */

onAuthStateChanged(auth, user => {

    if (isRegistering) return;

    if (unsubscribe) {

        unsubscribe();
        unsubscribe = null;

    }

    currentUser = user;

    databaseReady = false;
    rides = [];

    if (user) {

        console.log("LOGIN SUCCESS");
        console.log("EMAIL:", user.email);
        console.log("FIREBASE UID:", user.uid);
        console.log("DATABASE URL:", db.app.options.databaseURL);

        $("loginPage").style.display = "none";

        $("createAccountPage")?.classList.remove("show");

        const appElement = document.querySelector(".app");

        if (appElement) {
            appElement.style.display = "block";
        }

        const ridesRef = ref(
            db,
            `users/${user.uid}/rides`
        );

        console.log("RIDE DATABASE PATH:", ridesRef.toString());

        unsubscribe = onValue(
            ridesRef,

            snapshot => {

                const data = snapshot.val() || {};

                rides = Object.entries(data).map(([id, ride]) => ({
                    id,
                    ...ride
                }));

                rides.sort((a, b) =>
                    (b.createdAt || b.updatedAt || 0) -
                    (a.createdAt || a.updatedAt || 0)
                );

                databaseReady = true;

                console.log("RIDES LOADED:", rides.length);

                setupLastUsedLocations();

                renderRides();

            },

            error => {

                databaseReady = false;

                console.error("Database Error:", error);

                alert("Database Error: " + error.message);

            }

        );

    } else {

        $("loginPage").style.display = "flex";

        $("createAccountPage")?.classList.remove("show");

        const appElement = document.querySelector(".app");

        if (appElement) {
            appElement.style.display = "none";
        }

        rides = [];

        renderRides();

    }

});


/* LOGOUT */

window.logout = async () => {

    try {

        await signOut(auth);

        console.log("Logout Successful");

    } catch (error) {

        console.error("Logout Error:", error);

        alert("Logout Failed: " + error.message);

    }

};


/* MENU */

window.toggleMenu = () => {

    $("menuDropdown")?.classList.toggle("show");

};


/* SETTINGS PANEL */

window.toggleSettings = () => {

    $("settingsPanel")?.classList.toggle("show");

};


/* LOAD DIESEL SETTINGS */

function loadDieselSettings() {

    const savedMileage = localStorage.getItem("dieselMileage");
    const savedAmount = localStorage.getItem("dieselAmount");

    dieselMileage = Number(savedMileage) || 30;

    dieselAmount =
        savedAmount !== null && savedAmount !== ""
            ? Number(savedAmount)
            : 100;

    if ($("dieselMileage")) {
        $("dieselMileage").value = dieselMileage;
    }

    if ($("dieselAmount")) {
        $("dieselAmount").value = dieselAmount;
    }

}


/* SAVE DIESEL SETTINGS */

window.saveDieselSettings = () => {

    const mileage = Number($("dieselMileage").value);
    const amount = Number($("dieselAmount").value);

    if (
        $("dieselMileage").value === "" ||
        $("dieselAmount").value === "" ||
        !Number.isFinite(mileage) ||
        !Number.isFinite(amount) ||
        mileage <= 0 ||
        amount < 0
    ) {

        alert("Enter valid Diesel Mileage and Amount!");
        return;

    }

    dieselMileage = mileage;
    dieselAmount = amount;

    localStorage.setItem("dieselMileage", mileage);
    localStorage.setItem("dieselAmount", amount);

    renderRides();

    $("settingsPanel").classList.remove("show");

    alert("Diesel Settings Saved Successfully!");

};


/* LAST USED LOCATION SUGGESTIONS */

function setupLastUsedLocations() {

    const pickupInput = $("pickupLocation");
    const dropInput = $("dropLocation");

    if (!pickupInput || !dropInput) return;

    let pickupList = $("pickupLocationList");
    let dropList = $("dropLocationList");

    if (!pickupList) {

        pickupList = document.createElement("datalist");
        pickupList.id = "pickupLocationList";

        document.body.appendChild(pickupList);

    }

    if (!dropList) {

        dropList = document.createElement("datalist");
        dropList.id = "dropLocationList";

        document.body.appendChild(dropList);

    }

    pickupInput.setAttribute("list", "pickupLocationList");
    dropInput.setAttribute("list", "dropLocationList");

    const pickupLocations = [
        ...new Set(
            rides
                .map(ride => ride.pickupLocation)
                .filter(Boolean)
        )
    ];

    const dropLocations = [
        ...new Set(
            rides
                .map(ride => ride.dropLocation)
                .filter(Boolean)
        )
    ];

    pickupList.innerHTML = pickupLocations
        .map(location =>
            `<option value="${escapeHTML(location)}"></option>`
        ).join("");

    dropList.innerHTML = dropLocations
        .map(location =>
            `<option value="${escapeHTML(location)}"></option>`
        ).join("");

}


/* OPEN RIDE FORM */

window.openRideForm = () => {

    if (!currentUser || !databaseReady) {

        alert("Firebase connecting... Please wait!");
        return;

    }

    editingRideId = null;

    $("rideForm").reset();

    setDefaultDateTime();

    setupLastUsedLocations();

    const nextNumber =
        Math.max(
            0,
            ...rides.map(r => Number(r.rideNo) || 0)
        ) + 1;

    $("rideNumber").value = nextNumber;

    const modalHeading = document.querySelector(".modal-header h2");

    if (modalHeading) {
        modalHeading.textContent = "Add New Ride 🚕";
    }

    if ($("saveRideBtn")) {

        $("saveRideBtn").innerHTML =
            '<span class="material-icons-round">cloud_upload</span> Save Ride';

    }

    $("rideModal")?.classList.add("active");

};


/* CLOSE RIDE FORM */

window.closeRideForm = () => {

    $("rideModal")?.classList.remove("active");

    editingRideId = null;

    $("rideForm").reset();

};


/* SAVE / UPDATE RIDE */

if ($("rideForm")) {

    $("rideForm").addEventListener("submit", async event => {

        event.preventDefault();

        if (!currentUser || !databaseReady) {

            alert("Please wait for Firebase connection!");
            return;

        }

        const pickupLocation = $("pickupLocation").value.trim();
        const dropLocation = $("dropLocation").value.trim();

        const pickupValue = $("pickup").value.trim();
        const dropValue = $("drop").value.trim();

        const pickup = Number(pickupValue);
        const drop = Number(dropValue);

        if (!pickupLocation || !dropLocation) {

            alert("Enter Pickup and Drop Location!");
            return;

        }

        if (
            pickupValue === "" ||
            dropValue === "" ||
            !Number.isFinite(pickup) ||
            !Number.isFinite(drop) ||
            pickup < 0 ||
            drop <= pickup
        ) {

            alert("Please enter valid Pickup and Drop KM values!");
            return;

        }

        const calculatedKM = drop - pickup;

        const rideData = {

            pickupLocation,
            dropLocation,

            pickup,
            drop,

            date: $("rideDate").value,
            time: $("rideTime").value,

            km: Number(calculatedKM.toFixed(2)),

            rideNo: Number($("rideNumber").value),

            amount: Number($("rideAmount").value),

            updatedAt: Date.now()

        };

        if (
            !rideData.date ||
            !rideData.time ||
            !Number.isFinite(rideData.rideNo) ||
            rideData.rideNo <= 0 ||
            !Number.isFinite(rideData.amount) ||
            rideData.amount < 0
        ) {

            alert("Please enter valid ride details!");
            return;

        }

        const btn = $("saveRideBtn");

        if (btn) btn.disabled = true;

        try {

            const ridesRef = ref(
                db,
                `users/${currentUser.uid}/rides`
            );

            if (editingRideId) {

                await update(
                    ref(
                        db,
                        `users/${currentUser.uid}/rides/${editingRideId}`
                    ),
                    {
                        ...rideData,
                        updatedAt: Date.now()
                    }
                );

                alert("Ride Updated Successfully!");

            } else {

                rideData.createdAt = Date.now();

                const newRideRef = push(ridesRef);

                await set(newRideRef, rideData);

                alert("Ride Saved Successfully!");

            }

            closeRideForm();

            setupLastUsedLocations();

        } catch (error) {

            console.error("Save Ride Error:", error);

            alert("Unable to save ride: " + error.message);

        } finally {

            if (btn) btn.disabled = false;

        }

    });

}


/* EDIT RIDE */

window.editRide = id => {

    if (!databaseReady) return;

    const ride = rides.find(r => r.id === id);

    if (!ride) return;

    editingRideId = id;

    $("pickupLocation").value = ride.pickupLocation || "";
    $("dropLocation").value = ride.dropLocation || "";

    $("pickup").value = ride.pickup ?? "";
    $("drop").value = ride.drop ?? "";

    $("rideDate").value = ride.date || "";
    $("rideTime").value = ride.time || "";

    $("rideNumber").value = ride.rideNo || "";
    $("rideAmount").value = ride.amount ?? "";

    const modalHeading = document.querySelector(".modal-header h2");

    if (modalHeading) {
        modalHeading.textContent = "Edit Ride ✏️";
    }

    if ($("saveRideBtn")) {

        $("saveRideBtn").innerHTML =
            '<span class="material-icons-round">save</span> Update Ride';

    }

    $("rideModal")?.classList.add("active");

};


/* DELETE RIDE */

window.deleteRide = async id => {

    if (!currentUser || !databaseReady) return;

    const confirmDelete = confirm(
        "Are you sure you want to delete this ride?"
    );

    if (!confirmDelete) return;

    try {

        await remove(
            ref(
                db,
                `users/${currentUser.uid}/rides/${id}`
            )
        );

        alert("Ride Deleted Successfully!");

    } catch (error) {

        console.error("Delete Error:", error);

        alert("Delete Failed: " + error.message);

    }

};


/* RIDE CARD */

function createRideCard(ride) {

    const distance = ride.km == null
        ? "Not available"
        : `${formatAmount(ride.km)} KM`;

    return `

        <div class="ride-card">

            <div class="ride-card-header">

                <h3>Ride #${escapeHTML(ride.rideNo)}</h3>

                <strong>₹${formatAmount(ride.amount)}</strong>

            </div>

            <div class="ride-details">

                <p>
                    <strong>Pickup Location:</strong>
                    ${escapeHTML(ride.pickupLocation || "Not available")}
                </p>

                <p>
                    <strong>Drop Location:</strong>
                    ${escapeHTML(ride.dropLocation || "Not available")}
                </p>

                <p>
                    <strong>Pickup KM:</strong>
                    ${escapeHTML(ride.pickup ?? "")}
                </p>

                <p>
                    <strong>Drop KM:</strong>
                    ${escapeHTML(ride.drop ?? "")}
                </p>

                <p>
                    <strong>Date:</strong>
                    ${formatDate(ride.date)}
                </p>

                <p>
                    <strong>Time:</strong>
                    ${escapeHTML(ride.time)}
                </p>

                <p>
                    <strong>Distance:</strong>
                    ${distance}
                </p>

            </div>

            <div class="ride-actions">

                <button
                    class="edit-btn"
                    onclick="editRide('${ride.id}')">
                    Edit
                </button>

                <button
                    class="delete-btn"
                    onclick="deleteRide('${ride.id}')">
                    Delete
                </button>

            </div>

        </div>

    `;

}


/* EMPTY STATE */

function emptyState(title, description) {

    return `

        <div class="empty-state">

            <span class="material-icons-round">
                directions_car
            </span>

            <h3>${title}</h3>

            <p>${description}</p>

        </div>

    `;

}


/* DASHBOARD - TODAY TOTALS */

function renderRides() {

    const today = getToday();

    // Only today's rides for dashboard calculation
    const todayRides = rides.filter(
        ride => ride.date === today
    );

    const totalAmount = todayRides.reduce(
        (sum, ride) =>
            sum + Number(ride.amount || 0),
        0
    );

    const totalKM = todayRides.reduce(
        (sum, ride) =>
            sum + Number(ride.km || 0),
        0
    );

    const totalExpense =
        dieselMileage > 0
            ? (totalKM / dieselMileage) * dieselAmount
            : 0;

    const totalProfit = totalAmount - totalExpense;

    if ($("totalRides")) {
        $("totalRides").textContent = todayRides.length;
    }

    if ($("totalAmount")) {
        $("totalAmount").textContent =
            "₹" + formatAmount(totalAmount);
    }

    if ($("totalExpense")) {
        $("totalExpense").textContent =
            "₹" + formatAmount(totalExpense);
    }

    if ($("totalProfit")) {
        $("totalProfit").textContent =
            "₹" + formatAmount(totalProfit);
    }

    // Refresh both separate pages
    renderTodayRides();
    renderHistory();

}


/* TODAY RIDES - TODAY DATE ONLY */

function renderTodayRides() {

    if (!$("todayRidesList")) return;

    const today = getToday();

    const todayRides = rides
        .filter(ride => ride.date === today)
        .sort((a, b) => {

            return String(b.time || "").localeCompare(
                String(a.time || "")
            );

        });

    if (!todayRides.length) {

        $("todayRidesList").innerHTML =
            emptyState(
                "No Rides Today",
                "Today's saved rides will appear here."
            );

        return;

    }

    $("todayRidesList").innerHTML =
        todayRides.map(createRideCard).join("");

}


/* RIDE HISTORY - YESTERDAY AND OLDER ONLY */

function renderHistory() {

    if (!$("dailyHistoryList")) return;

    const today = getToday();

    const search =
        $("historySearch")?.value.trim().toLowerCase() || "";

    const selectedDate =
        $("historyDateFilter")?.value || "";

    const filteredRides = rides.filter(ride => {

        // Today rides are excluded from History
        const isOldRide =
            ride.date && ride.date < today;

        const matchesSearch =
            String(ride.pickupLocation || "").toLowerCase().includes(search) ||
            String(ride.dropLocation || "").toLowerCase().includes(search) ||
            String(ride.pickup ?? "").includes(search) ||
            String(ride.drop ?? "").includes(search);

        const matchesDate =
            !selectedDate || ride.date === selectedDate;

        return isOldRide && matchesSearch && matchesDate;

    });

    if (!filteredRides.length) {

        $("dailyHistoryList").innerHTML =
            emptyState(
                "No History Yet",
                "Yesterday and older rides will appear here."
            );

        return;

    }

    filteredRides.sort((a, b) => {

        const dateA = `${a.date || ""} ${a.time || ""}`;
        const dateB = `${b.date || ""} ${b.time || ""}`;

        return dateB.localeCompare(dateA);

    });

    $("dailyHistoryList").innerHTML =
        filteredRides.map(createRideCard).join("");

}


/* HISTORY SEARCH */

if ($("historySearch")) {

    $("historySearch").addEventListener(
        "input",
        renderHistory
    );

}


if ($("historyDateFilter")) {

    $("historyDateFilter").addEventListener(
        "change",
        renderHistory
    );

}


/* CLEAR HISTORY FILTER */

window.clearHistoryFilter = () => {

    if ($("historySearch")) {
        $("historySearch").value = "";
    }

    if ($("historyDateFilter")) {
        $("historyDateFilter").value = "";
    }

    renderHistory();

};


/* PAGE NAVIGATION */

window.showPage = page => {

    const home = $("homePage");
    const history = $("historyPage");
    const todayPage = $("todayRidesPage");

    if (!home || !history || !todayPage) return;

    // Hide all pages first
    home.style.display = "none";
    history.style.display = "none";
    todayPage.style.display = "none";

    if (page === "history") {

        history.style.display = "block";

        renderHistory();

    } else if (page === "today") {

        todayPage.style.display = "block";

        renderTodayRides();

    } else {

        home.style.display = "block";

    }

    document.querySelectorAll(".nav-item").forEach(item => {
        item.classList.remove("active");
    });

    const navItems = document.querySelectorAll(".nav-item");

    if (page === "history") {

        navItems[1]?.classList.add("active");

    } else {

        navItems[0]?.classList.add("active");

    }

};


/* DOWNLOAD RIDES AS CSV */

window.downloadRides = () => {

    if (!rides.length) {

        alert("No ride records available to download!");
        return;

    }

    const headers = [
        "Ride Number",
        "Pickup Location",
        "Drop Location",
        "Pickup KM",
        "Drop KM",
        "Date",
        "Time",
        "Distance KM",
        "Amount"
    ];

    const rows = rides.map(ride => [

        ride.rideNo ?? "",
        ride.pickupLocation ?? "",
        ride.dropLocation ?? "",
        ride.pickup ?? "",
        ride.drop ?? "",
        ride.date ?? "",
        ride.time ?? "",
        ride.km ?? "",
        ride.amount ?? ""

    ]);

    const csvContent = [
        headers,
        ...rows
    ].map(row =>
        row.map(value =>
            `"${String(value).replace(/"/g, '""')}"`
        ).join(",")
    ).join("\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "TSY_Diary_Ride_History.csv";

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);

};


/* INITIAL SETTINGS */

loadDieselSettings();

setDefaultDateTime();

scheduleMidnightRefresh();

console.log("TSY DIARY Loaded Successfully!");



/* BACK BUTTON */

window.goBack = function () {

    const historyPage = $("historyPage");
    const todayPage = $("todayRidesPage");
    const settingsPanel = $("settingsPanel");
    const menuDropdown = $("menuDropdown");

    if (
        historyPage &&
        historyPage.style.display !== "none"
    ) {

        showPage("home");

    } else if (
        todayPage &&
        todayPage.style.display !== "none"
    ) {

        showPage("home");

    } else if (
        settingsPanel &&
        settingsPanel.classList.contains("show")
    ) {

        settingsPanel.classList.remove("show");

    } else if (
        menuDropdown &&
        menuDropdown.classList.contains("show")
    ) {

        menuDropdown.classList.remove("show");

    } else {

        window.history.back();

    }

};

