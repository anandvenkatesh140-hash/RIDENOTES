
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


/* ==============================
   VARIABLES
============================== */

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
   CURRENCY
============================== */

function formatAmount(amount) {
    return Number(amount || 0).toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });
}


/* ==============================
   LOGIN
============================== */

if ($("loginForm")) {

    $("loginForm").addEventListener("submit", async event => {

        event.preventDefault();

        if (loginInProgress) return;

        const email = $("loginEmail").value.trim();
        const password = $("loginPassword").value;
        const error = $("loginError");
        const btn = document.querySelector("#loginForm button[type='submit']");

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


/* ==============================
   OPEN CREATE ACCOUNT PAGE
============================== */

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


/* ==============================
   BACK TO LOGIN
============================== */

if ($("backToLogin")) {

    $("backToLogin").addEventListener("click", () => {

        $("createAccountPage").classList.remove("show");

        $("loginPage").style.display = "flex";

        $("registerError").textContent = "";

    });

}


/* ==============================
   CREATE ACCOUNT
   REGISTER -> BACK TO LOGIN
============================== */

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

            // CREATE FIREBASE ACCOUNT
            await createUserWithEmailAndPassword(
                auth,
                email,
                password
            );

            // STOP AUTOMATIC LOGIN
            await signOut(auth);

            // FILL LOGIN DETAILS
            $("loginEmail").value = email;
            $("loginPassword").value = password;

            // CLOSE REGISTER PAGE
            $("createAccountPage").classList.remove("show");

            // SHOW LOGIN PAGE
            $("loginPage").style.display = "flex";

            document.querySelector(".app").style.display = "none";

            $("loginError").textContent = "";
            error.textContent = "";

            alert(
                "Account Created Successfully! Please Login."
            );

        } catch (err) {

            console.error(
                "REGISTER ERROR:",
                err.code,
                err.message
            );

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


/* ==============================
   PASSWORD SHOW / HIDE
============================== */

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


/* ==============================
   AUTHENTICATION
============================== */

onAuthStateChanged(auth, user => {

    // Ignore authentication changes during registration
    if (isRegistering) return;

    if (unsubscribe) {
        unsubscribe();
        unsubscribe = null;
    }

    currentUser = user;

    databaseReady = false;
    rides = [];

    if (user) {

        $("loginPage").style.display = "none";

        $("createAccountPage")?.classList.remove("show");

        document.querySelector(".app").style.display = "block";

        console.log("Login Success:", user.email);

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
                    (a, b) =>
                        (b.createdAt || 0) -
                        (a.createdAt || 0)
                );

                databaseReady = true;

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

        document.querySelector(".app").style.display = "none";

        renderRides();

    }

});


/* ==============================
   LOGOUT
============================== */

window.logout = async () => {

    try {

        await signOut(auth);

        console.log("Logout Successful");

    } catch (error) {

        console.error("Logout Error:", error);

        alert("Logout Failed: " + error.message);

    }

};


/* ==============================
   MENU
============================== */

window.toggleMenu = () => {

    $("menuDropdown")?.classList.toggle("show");

};


/* ==============================
   SETTINGS PANEL
============================== */

window.toggleSettings = () => {

    $("settingsPanel")?.classList.toggle("show");

};


/* ==============================
   LOAD DIESEL SETTINGS
============================== */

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


/* ==============================
   SAVE DIESEL SETTINGS
============================== */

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

    // CLOSE SETTINGS AFTER SAVE
    $("settingsPanel").classList.remove("show");

    alert("Diesel Settings Saved Successfully!");

};


/* ==============================
   OPEN RIDE FORM
============================== */

window.openRideForm = () => {

    if (!currentUser || !databaseReady) {

        alert("Firebase connecting... Please wait!");

        return;

    }

    editingRideId = null;

    $("rideForm").reset();

    setDefaultDateTime();

    $("pickupMeter").value = "";
    $("dropMeter").value = "";

    updateCalculatedKM();

    const nextNumber =
        Math.max(
            0,
            ...rides.map(r => Number(r.rideNo) || 0)
        ) + 1;

    $("rideNumber").value = nextNumber;

    document.querySelector(".modal-header h2").textContent =
        "Add New Ride 🚕";

    $("saveRideBtn").innerHTML =
        '<span class="material-icons-round">cloud_upload</span> Save Ride';

    $("rideModal").classList.add("active");

};


/* ==============================
   CLOSE RIDE FORM
============================== */

window.closeRideForm = () => {

    $("rideModal").classList.remove("active");

    editingRideId = null;

    $("rideForm").reset();

    updateCalculatedKM();

};


/* ==============================
   METER CALCULATION
============================== */

function calculateKM() {

    const pickup = Number($("pickupMeter")?.value);
    const drop = Number($("dropMeter")?.value);

    if (
        $("pickupMeter")?.value === "" ||
        $("dropMeter")?.value === "" ||
        !Number.isFinite(pickup) ||
        !Number.isFinite(drop) ||
        drop < pickup
    ) {
        return 0;
    }

    return (drop - pickup) / 1000;

}


function updateCalculatedKM() {

    const pickupValue = $("pickupMeter")?.value;
    const dropValue = $("dropMeter")?.value;

    if (!pickupValue || !dropValue) {

        if ($("calculatedKM")) {
            $("calculatedKM").textContent = "Distance: 0 KM";
        }

        return;

    }

    const pickup = Number(pickupValue);
    const drop = Number(dropValue);

    if (drop < pickup) {

        $("calculatedKM").textContent =
            "Drop Meter must be greater than Pickup Meter!";

        return;

    }

    const km = (drop - pickup) / 1000;

    $("calculatedKM").textContent =
        `Distance: ${km.toFixed(2)} KM`;

}


if ($("pickupMeter")) {
    $("pickupMeter").addEventListener(
        "input",
        updateCalculatedKM
    );
}

if ($("dropMeter")) {
    $("dropMeter").addEventListener(
        "input",
        updateCalculatedKM
    );
}


/* ==============================
   SAVE / UPDATE RIDE
============================== */

if ($("rideForm")) {

    $("rideForm").addEventListener("submit", async event => {

        event.preventDefault();

        if (!currentUser || !databaseReady) {

            alert("Please wait for Firebase connection!");

            return;

        }

        const pickupMeter = Number($("pickupMeter").value);
        const dropMeter = Number($("dropMeter").value);

        if (
            $("pickupMeter").value === "" ||
            $("dropMeter").value === "" ||
            !Number.isFinite(pickupMeter) ||
            !Number.isFinite(dropMeter) ||
            pickupMeter < 0 ||
            dropMeter < pickupMeter
        ) {

            alert(
                "Please enter valid Pickup Meter and Drop Meter readings!"
            );

            return;

        }

        const calculatedKM =
            (dropMeter - pickupMeter) / 1000;

        if (calculatedKM <= 0) {

            alert("Distance must be greater than zero!");

            return;

        }

        const rideData = {

            pickup: $("pickup").value.trim(),

            drop: $("drop").value.trim(),

            date: $("rideDate").value,

            time: $("rideTime").value,

            pickupMeter: pickupMeter,

            dropMeter: dropMeter,

            km: Number(calculatedKM.toFixed(3)),

            rideNo: Number($("rideNumber").value),

            amount: Number($("rideAmount").value),

            updatedAt: Date.now()

        };

        if (
            !rideData.pickup ||
            !rideData.drop ||
            !rideData.date ||
            !rideData.time ||
            !Number.isFinite(rideData.rideNo) ||
            rideData.rideNo <= 0 ||
            rideData.amount < 0 ||
            !Number.isFinite(rideData.amount)
        ) {

            alert("Please enter valid ride details!");

            return;

        }

        const btn = $("saveRideBtn");

        btn.disabled = true;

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
                    rideData
                );

                alert("Ride Updated Successfully!");

            } else {

                rideData.createdAt = Date.now();

                const newRideRef = push(ridesRef);

                await set(newRideRef, rideData);

                alert("Ride Saved Successfully!");

            }

            closeRideForm();

        } catch (error) {

            console.error("Save Ride Error:", error);

            alert("Unable to save ride: " + error.message);

        } finally {

            btn.disabled = false;

        }

    });

}


/* ==============================
   EDIT RIDE
============================== */

window.editRide = id => {

    if (!databaseReady) return;

    const ride = rides.find(r => r.id === id);

    if (!ride) return;

    editingRideId = id;

    $("pickup").value = ride.pickup || "";

    $("drop").value = ride.drop || "";

    $("rideDate").value = ride.date || "";

    $("rideTime").value = ride.time || "";

    $("pickupMeter").value = ride.pickupMeter ?? "";

    $("dropMeter").value = ride.dropMeter ?? "";

    $("rideNumber").value = ride.rideNo || "";

    $("rideAmount").value = ride.amount ?? "";

    updateCalculatedKM();

    document.querySelector(".modal-header h2").textContent =
        "Edit Ride ✏️";

    $("saveRideBtn").innerHTML =
        '<span class="material-icons-round">save</span> Update Ride';

    $("rideModal").classList.add("active");

    if (
        ride.pickupMeter == null ||
        ride.dropMeter == null
    ) {

        alert(
            "This is an old ride record. Enter both meter readings before updating it."
        );

    }

};


/* ==============================
   DELETE RIDE
============================== */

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


/* ==============================
   RIDE CARD
============================== */

function createRideCard(ride) {

    return `

        <div class="ride-card">

            <div class="ride-card-header">

                <h3>Ride #${escapeHTML(ride.rideNo)}</h3>

                <strong>₹${formatAmount(ride.amount)}</strong>

            </div>

            <div class="ride-details">

                <p>
                    <strong>Pickup:</strong>
                    ${escapeHTML(ride.pickup)}
                </p>

                <p>
                    <strong>Drop:</strong>
                    ${escapeHTML(ride.drop)}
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
                    ${formatAmount(ride.km)} KM
                </p>

                ${ride.pickupMeter != null && ride.dropMeter != null ? `
                <p>
                    <strong>Meter:</strong>
                    ${escapeHTML(ride.pickupMeter)} - ${escapeHTML(ride.dropMeter)}
                </p>
                ` : ""}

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


/* ==============================
   EMPTY STATE
============================== */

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


/* ==============================
   RENDER RIDES + DAILY CALCULATION
============================== */

function renderRides() {

    const today = getToday();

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

    renderHistory();

}


/* ==============================
   RIDE HISTORY
============================== */

function renderHistory() {

    if (!$("dailyHistoryList")) return;

    const search =
        $("historySearch")?.value.trim().toLowerCase() || "";

    const selectedDate =
        $("historyDateFilter")?.value || "";

    const filteredRides = rides.filter(ride => {

        const matchesSearch =
            String(ride.pickup || "").toLowerCase().includes(search) ||
            String(ride.drop || "").toLowerCase().includes(search);

        const matchesDate =
            !selectedDate || ride.date === selectedDate;

        return matchesSearch && matchesDate;

    });

    if (!filteredRides.length) {

        $("dailyHistoryList").innerHTML =
            emptyState(
                "No History Yet",
                "Your daily collection will appear here."
            );

        return;

    }

    $("dailyHistoryList").innerHTML =
        filteredRides.map(createRideCard).join("");

}


/* ==============================
   HISTORY SEARCH
============================== */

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
   PAGE NAVIGATION
============================== */

window.showPage = page => {

    const home = $("homePage");
    const history = $("historyPage");

    if (page === "history") {

        home.style.display = "none";
        history.style.display = "block";

        renderHistory();

    } else {

        home.style.display = "block";
        history.style.display = "none";

    }

    document.querySelectorAll(".nav-item").forEach(item => {
        item.classList.remove("active");
    });

    const navItems =
        document.querySelectorAll(".nav-item");

    if (page === "history") {
        navItems[1]?.classList.add("active");
    } else {
        navItems[0]?.classList.add("active");
    }

};


/* ==============================
   DOWNLOAD RIDES AS CSV
============================== */

window.downloadRides = () => {

    if (!rides.length) {
        alert("No ride records available to download!");
        return;
    }

    const headers = [
        "Ride Number",
        "Pickup",
        "Drop",
        "Date",
        "Time",
        "Pickup Meter",
        "Drop Meter",
        "KM",
        "Amount"
    ];

    const rows = rides.map(ride => [
        ride.rideNo ?? "",
        ride.pickup ?? "",
        ride.drop ?? "",
        ride.date ?? "",
        ride.time ?? "",
        ride.pickupMeter ?? "",
        ride.dropMeter ?? "",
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


/* ==============================
   INITIAL SETTINGS
============================== */

loadDieselSettings();

setDefaultDateTime();

console.log("TSY DIARY Loaded Successfully!");



/* ==============================
   BACK BUTTON FUNCTION
============================== */

window.goBack = function () {

    const historyPage = $("historyPage");
    const settingsPanel = $("settingsPanel");
    const menuDropdown = $("menuDropdown");

    if (
        historyPage &&
        historyPage.style.display !== "none"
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
