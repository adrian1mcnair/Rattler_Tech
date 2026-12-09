-- Synthetic help-desk records only; every seeded password is password123.
USE rattlertech_demo;

INSERT INTO users (first_name, last_name, email, password_hash, role) VALUES
  ('Avery',  'Jordan',  'avery.jordan@example.test',  '$2b$10$f1Y7uCxByRGknsZGIPAcZeDjme4tnGYCV23GDYU60xAp7tfLdkdKO', 'student'),
  ('Riley',  'Mercer',  'riley.mercer@example.test',  '$2b$10$f1Y7uCxByRGknsZGIPAcZeDjme4tnGYCV23GDYU60xAp7tfLdkdKO', 'student'),
  ('Quinn',  'Palmer',  'quinn.palmer@example.test',  '$2b$10$f1Y7uCxByRGknsZGIPAcZeDjme4tnGYCV23GDYU60xAp7tfLdkdKO', 'faculty'),
  ('Morgan', 'Chen',    'morgan.chen@example.test',    '$2b$10$f1Y7uCxByRGknsZGIPAcZeDjme4tnGYCV23GDYU60xAp7tfLdkdKO', 'technician'),
  ('Taylor', 'Reed',    'taylor.reed@example.test',    '$2b$10$f1Y7uCxByRGknsZGIPAcZeDjme4tnGYCV23GDYU60xAp7tfLdkdKO', 'technician'),
  ('Sam',    'Rowan',   'sam.rowan@example.test',      '$2b$10$f1Y7uCxByRGknsZGIPAcZeDjme4tnGYCV23GDYU60xAp7tfLdkdKO', 'admin');

INSERT INTO categories (name, description) VALUES
  ('Network',       'Synthetic network and connectivity examples'),
  ('Software',      'Synthetic application and software examples'),
  ('Account Access', 'Synthetic account access examples'),
  ('Hardware',      'Synthetic device and equipment examples'),
  ('Other',         'Other synthetic demo requests');

INSERT INTO tickets (title, description, priority, status, category_id, created_by) VALUES
  ('Wi-Fi disconnects between buildings',
   'Synthetic example: a demo device disconnects while moving between campus buildings.',
   'High', 'Open', 1, 1),
  ('Course software freezes at launch',
   'Synthetic example: a demo application stops responding during startup.',
   'Medium', 'In Progress', 2, 2),
  ('Account verification link expires',
   'Synthetic example: a demo account verification link expires before it is opened.',
   'Critical', 'Open', 3, 1),
  ('Projector input stays blank',
   'Synthetic example: a demo classroom projector does not display its selected input.',
   'High', 'In Progress', 4, 3),
  ('Printer queue duplicates jobs',
   'Synthetic example: a demo printer queue shows duplicate jobs.',
   'Low', 'Resolved', 5, 2);

INSERT INTO assignments (ticket_id, technician_id, assigned_by) VALUES
  (2, 4, 6),
  (4, 5, 6),
  (5, 4, 6);

INSERT INTO ticket_comments (ticket_id, user_id, message) VALUES
  (2, 4, 'Synthetic update: checking the demo application configuration.'),
  (4, 5, 'Synthetic update: testing the example display connection.'),
  (4, 3, 'Synthetic reply: thanks for the demo update.'),
  (5, 4, 'Synthetic update: the example queue has been cleared.'),
  (5, 2, 'Synthetic reply: the demo printer is working now.');
