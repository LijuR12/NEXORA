import api from './api'

/**
 * Dashboard API service functions (ready for Spring Boot REST integration).
 *
 * In Stage 1, DashboardPage renders clearly labeled preview sample data from
 * `src/data/mockDashboardData.js`. Once the Spring Boot backend is running,
 * swap the page data loader to call these functions directly.
 */
export const dashboardService = {
  /** GET /api/v1/dashboard/summary */
  getSummary: () => api.get('/dashboard/summary'),

  /** GET /api/v1/dashboard/revenue?range=6m|12m|quarterly */
  getRevenueAnalytics: (range = '12m') =>
    api.get('/dashboard/revenue', { params: { range } }),

  /** GET /api/v1/dashboard/projects/recent */
  getRecentProjects: (limit = 6) =>
    api.get('/dashboard/projects/recent', { params: { limit } }),

  /** GET /api/v1/dashboard/activities */
  getRecentActivities: (limit = 8) =>
    api.get('/dashboard/activities', { params: { limit } }),

  /** GET /api/v1/dashboard/deadlines */
  getUpcomingDeadlines: (limit = 6) =>
    api.get('/dashboard/deadlines', { params: { limit } }),
}
