// Limits that can be changed in .env or on Render, without changing the code.
// Environment variables are text, so Number() converts them.
// If a value is missing or not a number, the default after || is used.
export const VISITOR_LIMIT = Number(process.env.VISITOR_LIMIT) || 10;
export const VISITOR_WINDOW_MINUTES = Number(process.env.VISITOR_WINDOW_MINUTES) || 15;
export const DAILY_LIMIT = Number(process.env.DAILY_LIMIT) || 20;
