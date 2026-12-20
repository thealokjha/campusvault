
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS subjects (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    semester INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS resources (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    subject_id TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    file_name TEXT NOT NULL,
    file_url TEXT NOT NULL,
    file_type TEXT,
    uploaded_by TEXT DEFAULT 'CR',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (subject_id) REFERENCES subjects(id)
);

CREATE TABLE IF NOT EXISTS announcements (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT DEFAULT 'general',
    priority TEXT DEFAULT 'normal',
    created_by TEXT DEFAULT 'CR',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO subjects (id, name, semester) VALUES
('sub_cprog', 'C Programming', 1),
('sub_de', 'Digital Electronics', 1),
('sub_math1', 'Mathematics I', 1),
('sub_ecom', 'E-Commerce', 1),
('sub_soft', 'Soft Skills', 1),
('sub_english', 'Communicative English', 1),
('sub_evs', 'Environmental Science', 1),
('sub_clab', 'C Programming Lab', 1);
