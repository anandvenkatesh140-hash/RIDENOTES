
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>TSY DIARY | Auto Ride Tracker</title>

    <link rel="stylesheet" href="style.css">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link href="https://fonts.googleapis.com/icon?family=Material+Icons+Round" rel="stylesheet">

    <style>
        * { box-sizing: border-box; }

        body {
            margin: 0;
            font-family: 'Inter', sans-serif;
            background: #f5f5f5;
            color: #111;
        }

        button, input { font-family: inherit; }
        button { cursor: pointer; }

        .app { min-height: 100vh; display: none; }

        .login-page {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            background: #111;
        }

        .login-container {
            width: 100%;
            max-width: 420px;
            background: #fff;
            padding: 30px 25px;
            border-radius: 22px;
        }

        .login-logo {
            width: 65px;
            height: 65px;
            background: #FFD700;
            border-radius: 18px;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 20px;
        }

        .login-logo span { font-size: 35px; }
        .login-container h1 { margin: 0; font-size: 28px; font-weight: 800; }
        .login-subtitle { color: #777; margin-bottom: 25px; }

        .login-container label,
        .create-account-box label {
            display: block;
            font-size: 13px;
            font-weight: 700;
            margin: 14px 0 7px;
        }

        .login-input {
            display: flex;
            align-items: center;
            gap: 10px;
            border: 1px solid #ddd;
            border-radius: 12px;
            padding: 0 12px;
            height: 50px;
        }

        .login-input input {
            border: none;
            outline: none;
            flex: 1;
            min-width: 0;
            height: 100%;
            font-size: 14px;
        }

        .login-input span { color: #777; }

        .login-options {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 8px;
            margin: 15px 0;
        }

        .remember-label {
            display: flex !important;
            align-items: center;
            gap: 5px;
            margin: 0 !important;
            font-size: 12px !important;
        }

        .login-options button {
            border: none;
            background: transparent;
            color: #9a7b00;
            font-size: 12px;
            font-weight: 700;
        }

        .login-btn {
            width: 100%;
            padding: 15px;
            border: none;
            border-radius: 12px;
            background: #FFD700;
            color: #111;
            font-weight: 800;
            font-size: 15px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
        }

        .login-error { color: #dc2626; font-size: 13px; margin-top: 12px; }
        .login-footer { text-align: center; color: #888; font-size: 12px; margin-top: 25px; }

        .create-account-page {
            display: none;
            position: fixed;
            inset: 0;
            z-index: 5000;
            background: #111;
            align-items: center;
            justify-content: center;
            padding: 20px;
        }

        .create-account-page.show { display: flex; }

        .create-account-box {
            background: #fff;
            width: 100%;
            max-width: 420px;
            border-radius: 20px;
            padding: 28px;
        }

        .create-account-box h1 { margin-top: 0; }

        .create-account-box input {
            width: 100%;
            padding: 14px;
            border: 1px solid #ddd;
            border-radius: 10px;
            outline: none;
        }

        .back-login-btn {
            width: 100%;
            margin-top: 12px;
            padding: 13px;
            border: 1px solid #111;
            border-radius: 10px;
            background: #fff;
            font-weight: 700;
        }

        .top-header {
            height: 75px;
            background: #111;
            color: #fff;
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 20px;
            border-bottom: 2px solid #FFD700;
            position: sticky;
            top: 0;
            z-index: 100;
        }

        .brand { display: flex; align-items: center; gap: 12px; }

        .brand-icon {
            width: 45px;
            height: 45px;
            border-radius: 12px;
            background: #FFD700;
            color: #111;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .brand-icon span { font-size: 28px; }
        .brand h2 { margin: 0; font-size: 18px; font-weight: 800; }
        .brand p { margin: 4px 0 0; font-size: 9px; color: #FFD700; letter-spacing: 1px; }
        .header-actions { display: flex; gap: 9px; }

        .header-actions button {
            width: 40px;
            height: 40px;
            background: #222;
            color: #FFD700;
            border: 1px solid #444;
            border-radius: 10px;
        }

        .menu-dropdown {
            display: none;
            position: fixed;
            top: 80px;
            right: 15px;
            z-index: 500;
            width: 190px;
            background: #111;
            border: 1px solid #FFD700;
            border-radius: 13px;
            padding: 8px;
        }

        .menu-dropdown.show { display: block; }

        .menu-dropdown button {
            display: flex;
            align-items: center;
            gap: 10px;
            width: 100%;
            padding: 13px;
            margin: 3px 0;
            border: none;
            background: transparent;
            color: #fff;
            text-align: left;
            font-weight: 700;
            border-radius: 8px;
        }

        .menu-dropdown button:hover { background: #292929; color: #FFD700; }
        .menu-dropdown .material-icons-round { color: #FFD700; }

        .main-content {
            max-width: 1150px;
            margin: auto;
            padding: 25px 20px 100px;
        }

        .welcome { margin: 20px 0 25px; }

        .welcome-back-btn {
            width: 40px;
            height: 40px;
            border: 1px solid #111;
            background: #111;
            color: #FFD700;
            border-radius: 10px;
            margin-bottom: 15px;
        }

        .welcome p {
            color: #9a7b00;
            font-size: 11px;
            font-weight: 800;
            letter-spacing: 1px;
        }

        .welcome h1 { margin: 5px 0; font-size: 28px; font-weight: 800; }
        .welcome span { color: #777; font-size: 13px; }

        .stats-grid {
            display: grid;
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: 15px;
            margin-bottom: 25px;
        }

        .stat-card {
            min-width: 0;
            padding: 20px;
            border-radius: 17px;
            background: #FFD700;
            border: 1px solid #111;
            box-shadow: 0 5px 0 #111;
        }

        .stat-icon {
            width: 40px;
            height: 40px;
            border-radius: 12px;
            background: rgba(0,0,0,0.12);
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 13px;
        }

        .stat-card p { margin: 0; font-size: 12px; font-weight: 700; }
        .stat-card h2 { font-size: 24px; font-weight: 800; margin: 8px 0 0; overflow-wrap: anywhere; }

        .add-ride-btn {
            width: 100%;
            padding: 17px;
            background: #111;
            color: #FFD700;
            border: 1px solid #FFD700;
            border-radius: 13px;
            font-weight: 800;
            font-size: 15px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
        }

        .add-ride-btn:hover { background: #FFD700; color: #111; }

        .settings-panel {
            display: none;
            max-width: 1150px;
            margin: 15px auto;
            padding: 20px;
            background: #fff;
            border: 1px solid #ddd;
            border-radius: 15px;
        }

        .settings-panel.show { display: block; }
        .settings-panel h3 { margin-top: 0; }

        .settings-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
        }

        .form-control {
            width: 100%;
            height: 48px;
            padding: 0 13px;
            border: 1px solid #ddd;
            border-radius: 10px;
            outline: none;
            font-size: 14px;
            background: #fff;
        }

        .form-control:focus {
            border-color: #d5a900;
            box-shadow: 0 0 0 3px rgba(255,215,0,0.15);
        }

        .settings-panel label {
            display: block;
            margin: 12px 0 7px;
            font-size: 12px;
            font-weight: 700;
        }

        .settings-save-btn {
            width: 100%;
            margin-top: 18px;
            padding: 13px;
            background: #FFD700;
            border: 1px solid #111;
            border-radius: 10px;
            font-weight: 800;
        }

        #historyPage, #todayRidesPage { display: none; }

        .search-box {
            display: flex;
            align-items: center;
            gap: 10px;
            background: #fff;
            border: 1px solid #ddd;
            border-radius: 12px;
            padding: 0 13px;
            margin-bottom: 12px;
        }

        .search-box span { color: #888; }

        .search-box input {
            width: 100%;
            height: 48px;
            border: none;
            outline: none;
            background: transparent;
            min-width: 0;
        }

        .clear-filter-btn {
            padding: 11px 15px;
            background: #111;
            color: #FFD700;
            border: none;
            border-radius: 9px;
            font-weight: 700;
            margin-bottom: 18px;
        }

        .ride-card {
            background: #fff;
            border: 1px solid #ddd;
            border-radius: 15px;
            padding: 17px;
            margin-bottom: 15px;
            box-shadow: 0 3px 10px rgba(0,0,0,0.04);
        }

        .ride-card-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            padding-bottom: 12px;
            border-bottom: 1px solid #eee;
        }

        .ride-card-header h3 { font-size: 16px; margin: 0; }
        .ride-card-header strong { color: #8a6d00; font-size: 18px; }

        .ride-details {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px 15px;
            padding: 12px 0;
        }

        .ride-details p {
            font-size: 12px;
            color: #555;
            margin: 0;
            overflow-wrap: anywhere;
        }

        .ride-details strong { color: #111; }
        .ride-actions { display: flex; gap: 10px; border-top: 1px solid #eee; padding-top: 12px; }

        .edit-btn, .delete-btn {
            flex: 1;
            padding: 11px;
            border-radius: 9px;
            font-weight: 700;
        }

        .edit-btn { background: #fff4b8; border: 1px solid #d3ae00; color: #111; }
        .delete-btn { background: #fff; border: 1px solid #dc2626; color: #dc2626; }

        .empty-state {
            text-align: center;
            padding: 45px 15px;
            background: #fff;
            border-radius: 15px;
            border: 1px dashed #ccc;
        }

        .empty-state span { font-size: 40px; color: #aaa; }
        .empty-state h3 { margin-bottom: 5px; }
        .empty-state p { color: #888; font-size: 13px; }

        .modal {
            display: none;
            position: fixed;
            inset: 0;
            z-index: 2000;
            background: rgba(0,0,0,0.75);
            align-items: center;
            justify-content: center;
            padding: 15px;
        }

        .modal.active { display: flex; }

        .modal-content {
            width: 100%;
            max-width: 500px;
            max-height: 92vh;
            overflow-y: auto;
            background: #fff;
            border-radius: 18px;
            padding: 22px;
        }

        .modal-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 20px;
        }

        .modal-header h2 { font-size: 21px; margin: 0; }
        .modal-header p { color: #888; font-size: 12px; margin: 5px 0 0; }

        .close-btn {
            width: 35px;
            height: 35px;
            border: none;
            background: #eee;
            border-radius: 9px;
            font-size: 18px;
        }

        #rideForm label {
            display: block;
            font-size: 12px;
            font-weight: 800;
            margin: 13px 0 7px;
        }

        #rideForm input {
            width: 100%;
            height: 47px;
            padding: 0 12px;
            border: 1px solid #ddd;
            border-radius: 10px;
            outline: none;
            font-size: 14px;
        }

        #rideForm input:focus { border-color: #d3aa00; }

        .form-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
        }

        .distance-result {
            margin: 17px 0;
            padding: 16px;
            background: #fff8d6;
            border: 1px solid #e0bd19;
            border-radius: 12px;
            text-align: center;
        }

        .distance-result span { font-size: 18px; font-weight: 800; color: #111; }

        .save-btn {
            width: 100%;
            margin-top: 20px;
            padding: 15px;
            border: 1px solid #111;
            border-radius: 11px;
            background: #FFD700;
            color: #111;
            font-size: 15px;
            font-weight: 800;
        }

        .save-btn:disabled { opacity: 0.6; cursor: not-allowed; }

        .bottom-nav {
            position: fixed;
            bottom: 0;
            left: 0;
            width: 100%;
            height: 65px;
            background: #111;
            border-top: 2px solid #FFD700;
            display: flex;
            z-index: 1000;
        }

        .nav-item {
            flex: 1;
            border: none;
            background: transparent;
            color: #FFD700;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            font-weight: 800;
        }

        .nav-item.active { background: #292400; }

        @media (max-width: 700px) {
            .stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
            .stat-card { padding: 15px; }
            .stat-card h2 { font-size: 20px; }
            .main-content { padding: 15px 14px 100px; }
        }

        @media (max-width: 380px) {
            .ride-details, .settings-row { grid-template-columns: 1fr; }
            .brand h2 { font-size: 15px; }
            .welcome h1 { font-size: 23px; }
        }
    </style>
</head>

<body>

    <!-- LOGIN PAGE -->
    <section id="loginPage" class="login-page">
        <div class="login-container">

            <div class="login-logo">
                <span class="material-icons-round">local_taxi</span>
            </div>

            <h1>Welcome Back!</h1>
            <p class="login-subtitle">Login to your TSY DIARY account</p>

            <form id="loginForm">
                <label>Email Address</label>
                <div class="login-input">
                    <span class="material-icons-round">email</span>
                    <input type="email" id="loginEmail" placeholder="Enter your email" required>
                </div>

                <label>Password</label>
                <div class="login-input">
                    <span class="material-icons-round">lock</span>
                    <input type="password" id="loginPassword" placeholder="Enter your password" required>
                    <span class="material-icons-round password-toggle" id="togglePassword">visibility</span>
                </div>

                <div class="login-options">
                    <label class="remember-label">
                        <input type="checkbox" id="rememberMe">
                        Remember Me
                    </label>
                    <button type="button" id="registerBtn">Create Account</button>
                </div>

                <button type="submit" class="login-btn">
                    <span class="material-icons-round">login</span>
                    Login
                </button>

                <p id="loginError" class="login-error"></p>
            </form>

            <p class="login-footer">Personal Ride Manager 🚕</p>
        </div>
    </section>

    <!-- CREATE ACCOUNT -->
    <section id="createAccountPage" class="create-account-page">
        <div class="create-account-box">
            <h1>Create Account</h1>
            <p>Create your TSY DIARY account.</p>

            <form id="registerForm">
                <label>Email Address</label>
                <input type="email" id="registerEmail" placeholder="Enter Email" required>

                <label>Password</label>
                <input type="password" id="registerPassword" placeholder="Create Password" minlength="6" required>

                <button type="submit" class="login-btn">Create Account</button>
                <p id="registerError" class="login-error"></p>
            </form>

            <button type="button" id="backToLogin" class="back-login-btn">Back to Login</button>
        </div>
    </section>

    <!-- MAIN APP -->
    <div class="app">

        <header class="top-header">
            <div class="brand">
                <div class="brand-icon">
                    <span class="material-icons-round">local_taxi</span>
                </div>
                <div>
                    <h2>TSY DIARY</h2>
                    <p>YOUR DAILY RIDE REGISTER</p>
                </div>
            </div>

            <div class="header-actions">
                <button onclick="downloadRides()" title="Download">
                    <span class="material-icons-round">download</span>
                </button>
                <button onclick="toggleMenu()" title="Menu">
                    <span class="material-icons-round">menu</span>
                </button>
            </div>
        </header>

        <!-- MENU -->
        <div id="menuDropdown" class="menu-dropdown">
            <button onclick="showPage('home'); toggleMenu();">
                <span class="material-icons-round">home</span> Home
            </button>
            <button onclick="showPage('today'); toggleMenu();">
                <span class="material-icons-round">today</span> Today's Rides
            </button>
            <button onclick="showPage('history'); toggleMenu();">
                <span class="material-icons-round">history</span> History
            </button>
            <button onclick="toggleSettings(); toggleMenu();">
                <span class="material-icons-round">settings</span> Settings
            </button>
            <button onclick="logout()">
                <span class="material-icons-round">logout</span> Logout
            </button>
        </div>

        <!-- SETTINGS -->
        <section id="settingsPanel" class="settings-panel">
            <h3>⚙️ Diesel Settings</h3>

            <div class="settings-row">
                <div>
                    <label>Diesel Mileage (KM)</label>
                    <input class="form-control" type="number" id="dieselMileage" min="0.1" step="0.1">
                </div>
                <div>
                    <label>Diesel Amount (₹)</label>
                    <input class="form-control" type="number" id="dieselAmount" min="0" step="0.01">
                </div>
            </div>

            <button class="settings-save-btn" onclick="saveDieselSettings()">Save Settings</button>
        </section>

        <main class="main-content">

            <!-- HOME PAGE -->
            <section id="homePage">
                <section class="welcome">
                    <button class="welcome-back-btn" onclick="goBack()">
                        <span class="material-icons-round">arrow_back</span>
                    </button>
                    <p>WELCOME BACK 👋</p>
                    <h1>Your Ride Dashboard</h1>
                    <span>Manage your daily auto rides easily.</span>
                </section>

                <section class="stats-grid">

                    <div class="stat-card" onclick="showPage('today')" role="button">
                        <div class="stat-icon">
                            <span class="material-icons-round">directions_car</span>
                        </div>
                        <p>Today's Rides</p>
                        <h2 id="totalRides">0</h2>
                    </div>

                    <div class="stat-card">
                        <div class="stat-icon">
                            <span class="material-icons-round">payments</span>
                        </div>
                        <p>Today's Amount</p>
                        <h2 id="totalAmount">₹0</h2>
                    </div>

                    <div class="stat-card">
                        <div class="stat-icon">
                            <span class="material-icons-round">local_gas_station</span>
                        </div>
                        <p>Today's Expense</p>
                        <h2 id="totalExpense">₹0</h2>
                    </div>

                    <div class="stat-card">
                        <div class="stat-icon">
                            <span class="material-icons-round">trending_up</span>
                        </div>
                        <p>Today's Profit</p>
                        <h2 id="totalProfit">₹0</h2>
                    </div>

                </section>

                <section class="quick-actions">
                    <button class="add-ride-btn" onclick="openRideForm()">
                        <span class="material-icons-round">add_circle</span>
                        Add New Ride
                    </button>
                </section>
            </section>

            <!-- TODAY RIDES PAGE -->
            <section id="todayRidesPage">
                <section class="welcome">
                    <button class="welcome-back-btn" onclick="goBack()">
                        <span class="material-icons-round">arrow_back</span>
                    </button>
                    <p>TODAY'S JOURNEY 🚕</p>
                    <h1>Today's Rides</h1>
                    <span>Only today's rides will appear here.</span>
                </section>

                <div id="todayRidesList"></div>
            </section>

            <!-- HISTORY PAGE -->
            <section id="historyPage">
                <section class="welcome">
                    <button class="welcome-back-btn" onclick="goBack()">
                        <span class="material-icons-round">arrow_back</span>
                    </button>
                    <p>YOUR JOURNEY RECORDS 📅</p>
                    <h1>Ride History</h1>
                    <span>Yesterday and older rides only.</span>
                </section>

                <div class="search-box">
                    <span class="material-icons-round">search</span>
                    <input type="text" id="historySearch" placeholder="Search pickup or drop location...">
                </div>

                <div class="search-box">
                    <span class="material-icons-round">calendar_month</span>
                    <input type="date" id="historyDateFilter">
                </div>

                <button class="clear-filter-btn" onclick="clearHistoryFilter()">Show All Days</button>

                <div id="dailyHistoryList">
                    <div class="empty-state">
                        <span class="material-icons-round">history</span>
                        <h3>No History Yet</h3>
                        <p>Your old rides will appear here.</p>
                    </div>
                </div>
            </section>

        </main>

        <!-- ADD / EDIT RIDE MODAL -->
        <div class="modal" id="rideModal">
            <div class="modal-content">

                <div class="modal-header">
                    <div>
                        <h2>Add New Ride 🚕</h2>
                        <p>Enter your journey details</p>
                    </div>
                    <button type="button" class="close-btn" onclick="closeRideForm()">✕</button>
                </div>

                <form id="rideForm">

                    <label>Pickup Location</label>
                    <input type="text" id="pickupLocation" placeholder="Enter pickup location" autocomplete="off" required>

                    <label>Drop Location</label>
                    <input type="text" id="dropLocation" placeholder="Enter drop location" autocomplete="off" required>

                    <label>Pickup KM</label>
                    <input type="number" id="pickup" placeholder="Enter starting KM" min="0" step="0.01" required>

                    <label>Drop KM</label>
                    <input type="number" id="drop" placeholder="Enter ending KM" min="0" step="0.01" required>

                    <div class="distance-result">
                        <span id="calculatedKM" aria-live="polite">Distance: 0 KM</span>
                    </div>

                    <div class="form-row">
                        <div>
                            <label>Date</label>
                            <input type="date" id="rideDate" required>
                        </div>
                        <div>
                            <label>Time</label>
                            <input type="time" id="rideTime" required>
                        </div>
                    </div>

                    <label>Ride Number</label>
                    <input type="number" id="rideNumber" placeholder="Enter ride number" min="1" required>

                    <label>Amount (₹)</label>
                    <input type="number" id="rideAmount" placeholder="Enter ride amount" min="0" step="0.01" required>

                    <button type="submit" class="save-btn" id="saveRideBtn">
                        <span class="material-icons-round">cloud_upload</span>
                        Save Ride
                    </button>

                </form>
            </div>
        </div>

    </div>

    <!-- LIVE DISTANCE PREVIEW -->
    <script>
        document.addEventListener("DOMContentLoaded", function () {

            const pickupInput = document.getElementById("pickup");
            const dropInput = document.getElementById("drop");
            const output = document.getElementById("calculatedKM");

            function calculatePreview() {

                const pickupText = pickupInput.value.trim();
                const dropText = dropInput.value.trim();

                if (pickupText === "" || dropText === "") {
                    output.textContent = "Distance: 0 KM";
                    return;
                }

                const pickupKM = Number(pickupText);
                const dropKM = Number(dropText);

                if (!Number.isFinite(pickupKM) || !Number.isFinite(dropKM)) {
                    output.textContent = "Enter valid KM values";
                    return;
                }

                if (dropKM < pickupKM) {
                    output.textContent = "Drop KM must be greater than Pickup KM";
                    return;
                }

                output.textContent = "Distance: " + (dropKM - pickupKM).toFixed(2) + " KM";
            }

            pickupInput.addEventListener("input", calculatePreview);
            dropInput.addEventListener("input", calculatePreview);
        });
    </script>

    <script type="module" src="script.js"></script>

</body>
</html>
