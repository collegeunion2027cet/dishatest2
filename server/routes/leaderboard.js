import { DEPARTMENTS, db } from '../db.js'
import { sendJson } from '../httpUtils.js'

export async function handleLeaderboardRoutes(req, res, pathname) {
  if (pathname === '/api/leaderboard' && req.method === 'GET') {
    const deptRows = db
      .prepare(
        `
        SELECT
          u.department,
          COALESCE(SUM(r.points), 0) AS total_points,
          SUM(CASE WHEN r.position = 1 THEN 1 ELSE 0 END) AS first_places,
          SUM(CASE WHEN r.position = 2 THEN 1 ELSE 0 END) AS second_places,
          SUM(CASE WHEN r.position = 3 THEN 1 ELSE 0 END) AS third_places,
          COUNT(r.id) AS total_podiums
        FROM results r
        JOIN users u ON u.id = r.user_id
        GROUP BY u.department
      `,
      )
      .all()

    const deptMap = new Map()
    for (const dept of DEPARTMENTS) {
      deptMap.set(dept, {
        department: dept,
        total_points: 0,
        first_places: 0,
        second_places: 0,
        third_places: 0,
        total_podiums: 0,
      })
    }
    for (const row of deptRows) {
      deptMap.set(row.department, {
        department: row.department,
        total_points: Number(row.total_points || 0),
        first_places: Number(row.first_places || 0),
        second_places: Number(row.second_places || 0),
        third_places: Number(row.third_places || 0),
        total_podiums: Number(row.total_podiums || 0),
      })
    }

    const departments = Array.from(deptMap.values()).sort((a, b) => {
      if (b.total_points !== a.total_points) return b.total_points - a.total_points
      if (b.first_places !== a.first_places) return b.first_places - a.first_places
      if (b.second_places !== a.second_places) return b.second_places - a.second_places
      return a.department.localeCompare(b.department)
    })

    const individuals = db
      .prepare(
        `
        SELECT
          u.id AS user_id,
          u.name,
          u.department,
          COALESCE(SUM(r.points), 0) AS total_points,
          SUM(CASE WHEN r.position = 1 THEN 1 ELSE 0 END) AS first_places,
          SUM(CASE WHEN r.position = 2 THEN 1 ELSE 0 END) AS second_places,
          SUM(CASE WHEN r.position = 3 THEN 1 ELSE 0 END) AS third_places,
          COUNT(r.id) AS total_podiums
        FROM results r
        JOIN users u ON u.id = r.user_id
        GROUP BY u.id
        ORDER BY
          total_points DESC,
          first_places DESC,
          second_places DESC,
          third_places DESC,
          u.name ASC
      `,
      )
      .all()

    return sendJson(res, 200, {
      departments,
      individuals,
      points_rule: { first: 10, second: 6, third: 4 },
    })
  }

  return false
}
