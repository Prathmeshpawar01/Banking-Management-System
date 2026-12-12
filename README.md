# Northstar Bank — Banking Management System

A responsive, interactive academic banking dashboard made with **HTML5, CSS3 and vanilla JavaScript**. Demo data is stored in browser LocalStorage. A separate MySQL schema is included for database design and SQL practice.

## Important architecture note
This version intentionally uses **only HTML, CSS and browser JavaScript for the running website**. It has no PHP, Node.js, React, Java, Tomcat or backend. Therefore it cannot connect to MySQL. The `database/banking_management.sql` file is a separate MySQL schema for learning, documentation and future integration. A backend/API is required if you later want the website to read/write MySQL.

## Features
- Responsive dashboard for desktop, tablet and mobile
- Demo sign-in, registration and sample account
- Balance visibility toggle
- Deposit and withdrawal simulation
- Transfer between demo accounts created in the same browser
- Transaction history with search and filters
- Customer profile page
- LocalStorage persistence (same browser/device)
- Separate MySQL schema with customers, accounts and transactions tables

## Run the project
1. Extract the ZIP file.
2. Open the extracted folder.
3. Double-click `index.html`, or open it using VS Code Live Server.
4. Click **Continue with sample demo account**, or create your own demo account.

No npm install, server, XAMPP, Tomcat or database server is needed to run the frontend demo.

## Import the MySQL schema (optional)
1. Start MySQL and open MySQL Workbench.
2. Open `database/banking_management.sql`.
3. Execute the script.
4. The database tables are created for SQL practice. They are not connected to the frontend in this version.

## Demo account
Use the **Continue with sample demo account** button on the sign-in screen. It creates a sample account in LocalStorage.

## Project structure
```text
Banking-Management-HTML-CSS-JS-MySQL/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
├── database/
│   └── banking_management.sql
└── README.md
```

## Academic project note
This is a simulation for learning and portfolio demonstration only. It does not process real payments, provide real banking services, or provide production-grade authentication. LocalStorage data can be inspected or edited by the browser user. Do not enter real personal information or passwords.
