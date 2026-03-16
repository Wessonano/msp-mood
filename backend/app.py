import json
import os
from datetime import date, timedelta
from pathlib import Path

from aiohttp import web
import aiosqlite

DB_PATH = Path(__file__).parent / "msp_mood.db"
FRONTEND_PATH = (Path(__file__).parent.parent / "frontend" / "dist").resolve()

DEFAULT_TASKS = [
    {"title": "Licence Pro MSP Bordeaux — se renseigner", "deadline": None, "category": "formation"},
    {"title": "Licence SSS-MSP Bobigny — se renseigner", "deadline": None, "category": "formation"},
    {"title": "DU Lyon 1 (Le Vinatier) — candidature", "deadline": "2026-04-30", "category": "formation"},
    {"title": "Contacter des MSP en poste", "deadline": None, "category": "réseau"},
    {"title": "Stage / immersion en équipe psychiatrique", "deadline": None, "category": "expérience"},
    {"title": "Rédiger lettre de motivation MSP", "deadline": None, "category": "candidature"},
    {"title": "Préparer entretien (vécu + compétences tech)", "deadline": None, "category": "candidature"},
]


async def init_db(app):
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute("""
            CREATE TABLE IF NOT EXISTS moods (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                date TEXT UNIQUE NOT NULL,
                score INTEGER NOT NULL CHECK(score >= 1 AND score <= 5),
                journal TEXT DEFAULT '',
                created_at TEXT DEFAULT (datetime('now')),
                updated_at TEXT DEFAULT (datetime('now'))
            )
        """)
        await db.execute("""
            CREATE TABLE IF NOT EXISTS tasks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                status TEXT DEFAULT 'todo' CHECK(status IN ('todo', 'in_progress', 'done')),
                deadline TEXT,
                category TEXT DEFAULT '',
                is_default INTEGER DEFAULT 0,
                sort_order INTEGER DEFAULT 0,
                created_at TEXT DEFAULT (datetime('now'))
            )
        """)
        await db.execute("""
            CREATE TABLE IF NOT EXISTS profile (
                id INTEGER PRIMARY KEY CHECK(id = 1),
                strengths TEXT DEFAULT '',
                experience TEXT DEFAULT '',
                skills TEXT DEFAULT '',
                motivation TEXT DEFAULT '',
                updated_at TEXT DEFAULT (datetime('now'))
            )
        """)

        cursor = await db.execute("SELECT COUNT(*) FROM tasks")
        count = (await cursor.fetchone())[0]
        if count == 0:
            for i, task in enumerate(DEFAULT_TASKS):
                await db.execute(
                    "INSERT INTO tasks (title, deadline, category, is_default, sort_order) VALUES (?, ?, ?, 1, ?)",
                    (task["title"], task["deadline"], task["category"], i),
                )

        await db.execute(
            "INSERT OR IGNORE INTO profile (id, strengths, experience, skills, motivation) VALUES (1, '', '', '', '')"
        )
        await db.commit()


# --- Mood endpoints ---

async def get_moods(request):
    days = request.query.get("days", "30")
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        if days == "all":
            cursor = await db.execute("SELECT * FROM moods ORDER BY date DESC")
        else:
            since = (date.today() - timedelta(days=int(days))).isoformat()
            cursor = await db.execute(
                "SELECT * FROM moods WHERE date >= ? ORDER BY date DESC", (since,)
            )
        rows = await cursor.fetchall()
        moods = [dict(row) for row in rows]
    return web.json_response(moods)


async def post_mood(request):
    data = await request.json()
    score = data.get("score")
    journal = data.get("journal", "")
    mood_date = data.get("date", date.today().isoformat())

    if not score or score < 1 or score > 5:
        return web.json_response({"error": "Score must be between 1 and 5"}, status=400)

    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        await db.execute(
            """
            INSERT INTO moods (date, score, journal, updated_at)
            VALUES (?, ?, ?, datetime('now'))
            ON CONFLICT(date) DO UPDATE SET
                score = excluded.score,
                journal = excluded.journal,
                updated_at = datetime('now')
            """,
            (mood_date, score, journal),
        )
        await db.commit()
        cursor = await db.execute("SELECT * FROM moods WHERE date = ?", (mood_date,))
        row = await cursor.fetchone()
    return web.json_response(dict(row), status=201)


# --- Tasks endpoints ---

async def get_tasks(request):
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        cursor = await db.execute("SELECT * FROM tasks ORDER BY sort_order, id")
        rows = await cursor.fetchall()
        tasks = [dict(row) for row in rows]
    return web.json_response(tasks)


async def create_task(request):
    data = await request.json()
    title = data.get("title", "").strip()
    if not title:
        return web.json_response({"error": "Title is required"}, status=400)

    deadline = data.get("deadline")
    category = data.get("category", "")

    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        cursor = await db.execute(
            "INSERT INTO tasks (title, deadline, category) VALUES (?, ?, ?)",
            (title, deadline, category),
        )
        task_id = cursor.lastrowid
        await db.commit()
        cursor = await db.execute("SELECT * FROM tasks WHERE id = ?", (task_id,))
        row = await cursor.fetchone()
    return web.json_response(dict(row), status=201)


async def update_task(request):
    task_id = int(request.match_info["id"])
    data = await request.json()

    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        cursor = await db.execute("SELECT * FROM tasks WHERE id = ?", (task_id,))
        if not await cursor.fetchone():
            return web.json_response({"error": "Task not found"}, status=404)

        fields = []
        values = []
        for field in ["title", "status", "deadline", "category", "sort_order"]:
            if field in data:
                fields.append(f"{field} = ?")
                values.append(data[field])

        if fields:
            values.append(task_id)
            await db.execute(
                f"UPDATE tasks SET {', '.join(fields)} WHERE id = ?", values
            )
            await db.commit()

        cursor = await db.execute("SELECT * FROM tasks WHERE id = ?", (task_id,))
        row = await cursor.fetchone()
    return web.json_response(dict(row))


async def delete_task(request):
    task_id = int(request.match_info["id"])
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
        await db.commit()
    return web.json_response({"deleted": True})


# --- Profile endpoints ---

async def get_profile(request):
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        cursor = await db.execute("SELECT * FROM profile WHERE id = 1")
        row = await cursor.fetchone()
    return web.json_response(dict(row))


async def update_profile(request):
    data = await request.json()
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        fields = []
        values = []
        for field in ["strengths", "experience", "skills", "motivation"]:
            if field in data:
                fields.append(f"{field} = ?")
                values.append(data[field])

        if fields:
            fields.append("updated_at = datetime('now')")
            values.append(1)
            await db.execute(
                f"UPDATE profile SET {', '.join(fields)} WHERE id = ?", values
            )
            await db.commit()

        cursor = await db.execute("SELECT * FROM profile WHERE id = 1")
        row = await cursor.fetchone()
    return web.json_response(dict(row))


# --- Dashboard endpoint ---

async def get_dashboard(request):
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row

        today = date.today().isoformat()
        cursor = await db.execute("SELECT * FROM moods WHERE date = ?", (today,))
        today_mood = await cursor.fetchone()

        since_7 = (date.today() - timedelta(days=7)).isoformat()
        cursor = await db.execute(
            "SELECT * FROM moods WHERE date >= ? ORDER BY date", (since_7,)
        )
        moods_7d = [dict(r) for r in await cursor.fetchall()]

        cursor = await db.execute(
            "SELECT status, COUNT(*) as count FROM tasks GROUP BY status"
        )
        task_stats = {row["status"]: row["count"] for row in await cursor.fetchall()}

        cursor = await db.execute(
            "SELECT * FROM tasks WHERE deadline IS NOT NULL AND status != 'done' ORDER BY deadline LIMIT 5"
        )
        upcoming = [dict(r) for r in await cursor.fetchall()]

    total_tasks = sum(task_stats.values())
    done_tasks = task_stats.get("done", 0)

    return web.json_response(
        {
            "today_mood": dict(today_mood) if today_mood else None,
            "moods_7d": moods_7d,
            "tasks_total": total_tasks,
            "tasks_done": done_tasks,
            "tasks_stats": task_stats,
            "upcoming_deadlines": upcoming,
        }
    )


# --- CORS middleware ---

@web.middleware
async def cors_middleware(request, handler):
    if request.method == "OPTIONS":
        response = web.Response()
    else:
        try:
            response = await handler(request)
        except web.HTTPException as ex:
            response = ex
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    return response


def create_app():
    app = web.Application(middlewares=[cors_middleware])

    # API routes
    app.router.add_get("/api/mood", get_moods)
    app.router.add_post("/api/mood", post_mood)
    app.router.add_get("/api/msp/tasks", get_tasks)
    app.router.add_post("/api/msp/tasks", create_task)
    app.router.add_put("/api/msp/tasks/{id}", update_task)
    app.router.add_delete("/api/msp/tasks/{id}", delete_task)
    app.router.add_get("/api/msp/profile", get_profile)
    app.router.add_put("/api/msp/profile", update_profile)
    app.router.add_get("/api/dashboard", get_dashboard)

    # Serve frontend
    if FRONTEND_PATH.exists():
        async def index_handler(request):
            return web.FileResponse(FRONTEND_PATH / "index.html")

        async def spa_handler(request):
            path = request.match_info["path"]
            file_path = (FRONTEND_PATH / path).resolve()
            if file_path.is_relative_to(FRONTEND_PATH) and file_path.is_file():
                return web.FileResponse(file_path)
            return web.FileResponse(FRONTEND_PATH / "index.html")

        app.router.add_get("/", index_handler)
        app.router.add_get("/{path:.*}", spa_handler)

    app.on_startup.append(init_db)

    return app


if __name__ == "__main__":
    app = create_app()
    port = int(os.environ.get("PORT", 8080))
    print(f"🚀 MSP Mood+ running on http://0.0.0.0:{port}")
    web.run_app(app, host="0.0.0.0", port=port)
