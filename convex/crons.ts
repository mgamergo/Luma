import { cronJobs } from "convex/server";

const crons = cronJobs();

// Placeholder for Strava sync — will be implemented with Strava integration
// crons.cron("strava-sync-morning", "30 0 * * *", internal.strava.syncAllUsers);
// crons.cron("strava-sync-evening", "30 14 * * *", internal.strava.syncAllUsers);

export default crons;
