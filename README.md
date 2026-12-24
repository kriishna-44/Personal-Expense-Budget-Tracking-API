
# Personal Expense and Budget Tracking API

## 1. Project Description

A REST API developed using Node.js and Express.js to record income and expenses, manage monthly budgets, analyze spending and track savings goals.

This application uses JSON files for persistent storage. It does not connect to bank accounts or process real payments.

## 2. Technologies Used

- Node.js
- Express.js
- JavaScript
- NPM
- JSON file storage
- Postman

## 3. Node.js Concepts Demonstrated

- Arrays, objects and JSON
- File System (fs) operations
- Path module
- Events module and EventEmitter
- HTTP module
- OS module
- URL module
- Local modules and CommonJS
- Express Router
- Custom middleware
- Callbacks
- Promises
- Async/await

## 4. Project Structure

ExpenseTrackerAPI/
- data/
  - users.json
  - categories.json
  - transactions.json
  - budgets.json
  - savingsGoals.json
- modules/
  - storage.js
  - events.js
  - budget.js
  - report.js
  - validate.js
- routes/
  - users.js
  - categories.js
  - transactions.js
  - budgets.js
  - reports.js
  - goals.js
  - async-demo.js
- server.js
- package.json
- README.md

## 5. Installation and Execution

1. Install Node.js LTS.
2. Open the project folder in VS Code.
3. Open the terminal.
4. Run:

   npm install

5. Start the server:

   npm start

6. API base URL:

   http://localhost:3000

## 6. API Endpoints

### Users
- POST /api/users
- GET /api/users/:id

### Categories
- POST /api/categories
- GET /api/categories?type=Expense

### Transactions
- POST /api/transactions
- GET /api/transactions
- GET /api/transactions?month=12&year=2026
- GET /api/transactions?categoryId=C101

### Budgets
- POST /api/budgets
- GET /api/budgets/user/:userId
- GET /api/budgets/:id/summary

### Reports
- GET /api/reports/monthly?userId=U101&month=12&year=2026

### Savings Goals
- POST /api/savings-goals
- GET /api/savings-goals/user/:userId
- PATCH /api/savings-goals/:id/progress

### Asynchronous Programming Demonstration
- GET /api/async-demo/callback
- GET /api/async-demo/promise
- GET /api/async-demo/async-await

### System Information
- GET /api/system-info

## 7. Asynchronous Programming

The project demonstrates three asynchronous programming techniques:

1. Callback: Uses fs.readFile() to read user data.
2. Promise: Uses fs.promises.readFile() with then() and catch().
3. Async/await: Uses async and await with fs.promises.readFile().

## 8. EventEmitter

The project uses Node.js EventEmitter to generate events:

- transactionRecorded
- budgetExceeded
- savingsGoalUpdated

These events are logged in the terminal when the corresponding operations occur.

## 9. System Information

The system information endpoint demonstrates Node.js core modules:

- HTTP: Creates the server.
- OS: Retrieves operating system, memory and CPU information.
- URL: Parses the request URL and query parameters.

## 10. Postman Testing

Import Postman_Collection.json, start the server and use Run collection. Requests run in order and save the generated IDs as collection variables, so no IDs need to be copied by hand.

Dates are sent as YYYY-MM-DD and months are calculated in UTC.

Use Postman with Body > raw > JSON for POST and PATCH requests.

Test the following:

1. Register a user.
2. Create income and expense categories.
3. Record income and expenses.
4. Retrieve transactions using filters.
5. Create a monthly budget.
6. Generate a monthly report.
7. Verify budget exceedance.
8. Create and update a savings goal.
9. Test callback, Promise and async/await endpoints.
10. Test the system information endpoint.

## 11. Features

- User registration
- Income and expense categorization
- Transaction recording and filtering
- Monthly budget management
- Spending analysis
- Budget exceedance detection
- Savings goal tracking
- Persistent JSON file storage
- Event-driven notifications
- Asynchronous programming demonstrations
- System information retrieval

## 12. Conclusion

The Personal Expense and Budget Tracking API demonstrates the development of a RESTful application using Node.js and Express.js. It incorporates file handling, modular programming, middleware, asynchronous programming, EventEmitter and API testing using Postman.
