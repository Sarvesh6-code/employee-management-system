# Employee Management System (FS-01)

A local web application for managing employee records. React and Vite provide the interface, plain CSS handles layout, and the Fetch API connects to a Node.js and Express API backed by MySQL.

## Features

- Register employees, view details, edit records and confirm deletions.
- Search by ID or name and filter by department.
- Validate required fields, unique IDs, email, phone, date and salary.
- Display the employee table as stacked records on small screens.

## Structure

```text
employee-management-system/
├── frontend/       React application and Vite configuration
├── backend/        Express API and .env.example
├── screenshots/    Application screenshots
├── database.sql    Database and table definition
├── README.md
└── .gitignore
```

## Setup

Install Node.js 22.12+ or 24 LTS with npm, and MySQL 8.4 with its command-line client. Start MySQL. Run the following commands in PowerShell from the project root.

### 1. Create the database

```powershell
mysql -u root -p
```

At the MySQL prompt, run

```sql
SOURCE database.sql
USE employee_management;
SHOW TABLES;
SELECT @@datadir;
EXIT;
```

Alternatively, open and execute `database.sql` in MySQL Workbench. The schema creates an empty `employees` table. The application account needs SELECT, INSERT, UPDATE and DELETE privileges on this table.

### 2. Start the backend

```powershell
cd backend
npm.cmd ci
Copy-Item .env.example .env
notepad .env
```

Set `DB_USER` and `DB_PASSWORD` to your local MySQL credentials. Quote passwords containing #. Check `DB_HOST`, `DB_PORT` and `DB_NAME`. For MySQL 8.4, set `DB_PUBLIC_KEY` to the full path of the server's readable `public_key.pem` in the data directory returned above, for example `C:/ProgramData/MySQL/MySQL Server 8.4/Data/public_key.pem`. This resolves `PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED`. Keep credentials in the ignored `.env` file.

```powershell
npm.cmd start
```

Check [the employee API](http://127.0.0.1:3000/api/employees). A new database returns `[]`.

### 3. Start the frontend

Open a second terminal in the project root.

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

Open [the dashboard](http://127.0.0.1:5173). Vite forwards `/api` requests to port 3000. If you change the API port, update `frontend/vite.config.js` too. To check the production build, run `npm.cmd run build` in `frontend`.

## Demonstration

1. Select **Add Employee** and fill in all eight fields. Use a unique ID such as EMP-101 and a phone number with 10–15 digits and an optional leading +.
2. Save, reload and select **View** to check the stored record. Use **Edit** to update it.
3. Add another employee in a different department. Enter part of a name or ID and select a department to narrow the results. Clear the search and choose **All Departments** to reset.
4. Select **Delete**, then cancel or confirm removal.

## Screenshots

These screenshots show temporary records entered during testing. The schema contains no sample data.

![Employee dashboard](screenshots/dashboard.png)

[Add employee](screenshots/add.png) · [Edit employee](screenshots/edit.png) · [Employee details](screenshots/view.png) · [Search and department filter](screenshots/filter.png)

## GitHub submission

Create an empty GitHub repository and replace YOUR_USERNAME in the remote URL. From the project root, run

```powershell
git init
git add .
git status --short
git commit -m "Implement employee management system for FS-01"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/employee-management-system.git
git push -u origin main
```
