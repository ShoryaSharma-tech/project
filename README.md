# TaskLister

A beginner-friendly To-Do List project built with HTML, CSS, JavaScript, Node.js, Express and MongoDB.

## Features
- Original TaskLister interface and task filters
- Profile menu with Sign Up, Sign In and Sign Out
- Passwords stored as bcrypt hashes
- Separate private task lists for each account
- High, Medium and Low task priorities (editable after adding)
- Add, edit, complete and delete tasks

## Run locally
1. Make sure MongoDB is running.
2. Open this folder in VS Code / terminal.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open `http://localhost:7970`.

The `.env` file is included for local use. For deployment, set a long random `SESSION_SECRET` and your MongoDB connection string in environment variables. Do not publish your `.env` file.

## Note about older tasks
Tasks created before account login was added do not have a user account attached, so they will not appear in a newly created account's list. The old records are not automatically deleted from MongoDB.
