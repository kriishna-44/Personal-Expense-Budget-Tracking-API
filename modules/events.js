const EventEmitter = require("events");
const bus = new EventEmitter();
bus.on("transactionRecorded", x => console.log("Event: transactionRecorded", x.transactionId));
bus.on("budgetExceeded", x => console.log("Event: budgetExceeded", x.budgetId));
bus.on("savingsGoalUpdated", x => console.log("Event: savingsGoalUpdated", x.goalId));
module.exports = bus;
