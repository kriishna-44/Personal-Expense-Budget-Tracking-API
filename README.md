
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
- Git and GitHub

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
- Error-handling middleware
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
  - errorHandler.js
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
4. Install dependencies:

   npm install

5. Start the server:

   npm start

6. API base URL:

   http://localhost:3000

## 6. API Endpoints

### Users

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/users | Register a user |
| GET | /api/users/:id | Retrieve a user |

### Categories

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/categories | Create a category |
| GET | /api/categories | Retrieve categories |

Optional query parameter:
- type=Expense or type=Income

Example:

GET /api/categories?type=Expense

### Transactions

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/transactions | Record a transaction |
| GET | /api/transactions | Retrieve transactions |

Supported query parameters:

- month: Filter by month.
- year: Filter by year.
- categoryId: Filter by category.
- page: Select the result page.
- limit: Set the number of results per page (maximum 100).
- sortBy: Sort using date or amount.
- order: Choose asc or desc.

Examples:

GET /api/transactions?month=12&year=2026

GET /api/transactions?categoryId=C101

GET /api/transactions?page=1&limit=10

GET /api/transactions?sortBy=amount&order=desc

### Budgets

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/budgets | Create a monthly budget |
| GET | /api/budgets/user/:userId | Retrieve user budgets |
| GET | /api/budgets/:id/summary | Retrieve budget summary |

### Reports

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/reports/monthly | Generate a monthly financial report |

Example:

GET /api/reports/monthly?userId=U101&month=12&year=2026

The monthly report includes:

- Total income
- Total expenses
- Net balance
- Transaction count
- Expenses grouped by category
- Monthly budget comparison
- Exceeded budget categories

### Savings Goals

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/savings-goals | Create a savings goal |
| GET | /api/savings-goals/user/:userId | Retrieve savings goals |
| PATCH | /api/savings-goals/:id/progress | Update savings progress |

### Asynchronous Programming Demonstration

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/async-demo/callback | Demonstrate callbacks |
| GET | /api/async-demo/promise | Demonstrate Promises |
| GET | /api/async-demo/async-await | Demonstrate async/await |

### System Information

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/system-info | Retrieve system information |

## 7. API Validation and Error Handling

The API performs input validation before processing requests.

Validation includes:

- Required field checks
- Input type validation
- Email format validation
- Month and year validation
- Positive amount validation
- User and category existence checks
- Duplicate record checks where applicable

A centralized error-handling middleware is implemented in:

modules/errorHandler.js

It handles errors such as:

- Invalid JSON request bodies
- Request bodies exceeding the size limit
- Other request errors
- Unexpected server errors

Common HTTP status codes:

| Status | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Invalid request |
| 404 | Resource not found |
| 413 | Request body too large |
| 500 | Internal server error |

## 8. Asynchronous Programming

The project demonstrates three asynchronous programming techniques:

1. Callback: Uses fs.readFile() to read user data.
2. Promise: Uses fs.promises.readFile() with then() and catch().
3. Async/await: Uses async and await with fs.promises.readFile().

## 9. EventEmitter

The project uses Node.js EventEmitter to generate events:

- transactionRecorded
- budgetExceeded
- savingsGoalUpdated

These events are logged in the terminal when the corresponding operations occur.

## 10. System Information

The system information endpoint demonstrates Node.js core modules:

- HTTP: Creates the server.
- OS: Retrieves operating system, memory and CPU information.
- URL: Parses the request URL and query parameters.

## 11. Postman Testing

Import Postman_Collection.json, start the server and use Run collection.

Requests run in order and save generated IDs as collection variables, so no IDs need to be copied by hand.

Dates are sent as YYYY-MM-DD and months are calculated in UTC.

Use Postman with Body > raw > JSON for POST and PATCH requests.

Test the following:

1. Register a user.
2. Create income and expense categories.
3. Record income and expenses.
4. Retrieve transactions using filters.
5. Test transaction pagination.
6. Test transaction sorting.
7. Create a monthly budget.
8. Generate a monthly report.
9. Verify budget exceedance.
10. Create and update a savings goal.
11. Test callback, Promise and async/await endpoints.
12. Test the system information endpoint.

## 12. Features

- User registration
- Input validation
- Income and expense categorization
- Transaction recording and filtering
- Transaction pagination
- Transaction sorting
- Monthly budget management
- Spending analysis
- Monthly financial reporting
- Budget exceedance detection
- Savings goal tracking
- Persistent JSON file storage
- Centralized API error handling
- Event-driven notifications
- Asynchronous programming demonstrations
- System information retrieval

## 13. Conclusion

The Personal Expense and Budget Tracking API demonstrates the development of a RESTful application using Node.js and Express.js.

It incorporates file handling, modular programming, middleware, input validation, centralized error handling, asynchronous programming, EventEmitter and API testing using Postman.

> **Windows PowerShell:** if you see 'running scripts is disabled', use npm.cmd instead of npm.
