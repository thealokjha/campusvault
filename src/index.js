
const CATEGORIES = [
  "notes",
  "assignments",
  "pyq",
  "study_material",
  "practical",
  "other"
];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    try {
      // Health check
      if (path === "/api/health" && method === "GET") {
        return json({
          success: true,
          message: "CampusVault API is running",
          database: "connected"
        });
      }

      // Get all subjects
      if (path === "/api/subjects" && method === "GET") {
        const result = await env.DB.prepare(
          "SELECT id, name, semester FROM subjects ORDER BY name"
        ).all();

        return json({
          success: true,
          subjects: result.results
        });
      }

      // Get resources with optional search and filters
      if (path === "/api/resources" && method === "GET") {
        const search = url.searchParams.get("search") || "";
        const subject = url.searchParams.get("subject") || "";
        const category = url.searchParams.get("category") || "";

        let sql = `
          SELECT
            r.*,
            s.name AS subject_name
          FROM resources r
          JOIN subjects s ON r.subject_id = s.id
          WHERE 1 = 1
        `;

        const params = [];

        if (search) {
          sql += " AND (r.title LIKE ? OR r.description LIKE ?)";
          params.push(`%${search}%`, `%${search}%`);
        }

        if (subject) {
          sql += " AND r.subject_id = ?";
          params.push(subject);
        }

        if (category) {
          sql += " AND r.category = ?";
          params.push(category);
        }

        sql += " ORDER BY r.created_at DESC";

        const result = await env.DB.prepare(sql)
          .bind(...params)
          .all();

        return json({
          success: true,
          resources: result.results
        });
      }

      // Add a resource
      if (path === "/api/resources" && method === "POST") {
        const data = await request.json();

        const {
          title,
          subject_id,
          category,
          description,
          file_name,
          file_url,
          file_type
        } = data;

        if (
          !title?.trim() ||
          !subject_id ||
          !CATEGORIES.includes(category) ||
          !file_name?.trim() ||
          !file_url?.trim()
        ) {
          return json({
            success: false,
            error: "Please provide all required resource details."
          }, 400);
        }

        const subjectExists = await env.DB.prepare(
          "SELECT id FROM subjects WHERE id = ?"
        ).bind(subject_id).first();

        if (!subjectExists) {
          return json({
            success: false,
            error: "Invalid subject selected."
          }, 400);
        }

        const id = crypto.randomUUID();

        await env.DB.prepare(`
          INSERT INTO resources (
            id, title, subject_id, category,
            description, file_name, file_url, file_type
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).bind(
          id,
          title.trim(),
          subject_id,
          category,
          description || "",
          file_name.trim(),
          file_url.trim(),
          file_type || ""
        ).run();

        return json({
          success: true,
          message: "Resource added successfully.",
          id
        }, 201);
      }

      // Get announcements
      if (path === "/api/announcements" && method === "GET") {
        const result = await env.DB.prepare(`
          SELECT *
          FROM announcements
          ORDER BY
            CASE priority
              WHEN 'high' THEN 1
              WHEN 'normal' THEN 2
              ELSE 3
            END,
            created_at DESC
        `).all();

        return json({
          success: true,
          announcements: result.results
        });
      }

      // Add announcement
      if (path === "/api/announcements" && method === "POST") {
        const data = await request.json();

        const {
          title,
          message,
          type = "general",
          priority = "normal"
        } = data;

        if (!title?.trim() || !message?.trim()) {
          return json({
            success: false,
            error: "Title and message are required."
          }, 400);
        }

        if (!["general", "exam", "assignment", "event"].includes(type)) {
          return json({
            success: false,
            error: "Invalid announcement type."
          }, 400);
        }

        if (!["high", "normal", "low"].includes(priority)) {
          return json({
            success: false,
            error: "Invalid announcement priority."
          }, 400);
        }

        const id = crypto.randomUUID();

        await env.DB.prepare(`
          INSERT INTO announcements (
            id, title, message, type, priority
          )
          VALUES (?, ?, ?, ?, ?)
        `).bind(
          id,
          title.trim(),
          message.trim(),
          type,
          priority
        ).run();

        return json({
          success: true,
          message: "Announcement published successfully.",
          id
        }, 201);
      }

      return json({
        success: false,
        error: "API endpoint not found."
      }, 404);

    } catch (error) {
      console.error("CampusVault API error:", error);

      return json({
        success: false,
        error: "Something went wrong on the server."
      }, 500);
    }
  }
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}
