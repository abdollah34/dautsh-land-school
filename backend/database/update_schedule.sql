-- Update Schedule Only - This will NOT delete users or courses
-- Just updates the live class schedule for this week

USE dautsh_land_school;

-- Delete existing lessons and recorded sessions
DELETE FROM recorded_sessions;
DELETE FROM lessons;

-- Reset auto-increment counters
ALTER TABLE lessons AUTO_INCREMENT = 1;
ALTER TABLE recorded_sessions AUTO_INCREMENT = 1;

-- Insert live classes for Course 1 (A1)
-- This week: Monday Feb 2, Tuesday Feb 3, Wednesday Feb 4, Thursday Feb 5 (4 consecutive days)
-- Added Jan 29 session for testing (already passed)
-- Class time: 9:00 PM - 11:00 PM (21:00 - 23:00)
INSERT INTO lessons (course_id, title, description, instructor_name, scheduled_date, duration_minutes, meeting_link, status, order_number) VALUES
(1, 'Welcome Session - Introduction', 'Welcome to our German course! Overview and introduction to the platform', 'Prof. Schmidt', '2026-01-29 21:00:00', 120, 'https://meet.google.com/abc-defg-hij', 'completed', 0),
(1, 'Introduction to German Language', 'Welcome to German! Learn the basics and meet your classmates', 'Prof. Schmidt', '2026-02-02 21:00:00', 120, 'https://meet.example.com/intro-german', 'scheduled', 1),
(1, 'German Alphabet and Sounds', 'Master the German alphabet and proper pronunciation', 'Prof. Schmidt', '2026-02-03 21:00:00', 120, 'https://meet.example.com/german-alphabet', 'scheduled', 2),
(1, 'Basic Greetings and Introductions', 'Learn how to greet people and introduce yourself', 'Prof. Schmidt', '2026-02-04 21:00:00', 120, 'https://meet.example.com/greetings', 'scheduled', 3),
(1, 'Numbers and Counting', 'Count in German from 1 to 100', 'Prof. Müller', '2026-02-05 21:00:00', 120, 'https://meet.example.com/numbers', 'scheduled', 4),
(1, 'Days, Dates, and Time', 'Learn days of the week, months, and telling time', 'Prof. Müller', '2026-02-09 21:00:00', 120, 'https://meet.example.com/time', 'scheduled', 5),
(1, 'Family and Relationships', 'Talk about your family in German', 'Prof. Schmidt', '2026-02-10 21:00:00', 120, 'https://meet.example.com/family', 'scheduled', 6),
(1, 'Food and Dining', 'Order food and drinks in German restaurants', 'Prof. Wagner', '2026-02-11 21:00:00', 120, 'https://meet.example.com/food', 'scheduled', 7),
(1, 'Shopping and Prices', 'Shop in German stores and markets', 'Prof. Wagner', '2026-02-12 21:00:00', 120, 'https://meet.example.com/shopping', 'scheduled', 8);

-- Insert live classes for Course 2 (A2)
-- Class time: 9:00 PM - 11:00 PM (21:00 - 23:00)
INSERT INTO lessons (course_id, title, description, instructor_name, scheduled_date, duration_minutes, meeting_link, status, order_number) VALUES
(2, 'Present Tense Verbs', 'Master present tense conjugation', 'Prof. Becker', '2026-02-02 21:00:00', 120, 'https://meet.example.com/present-tense', 'scheduled', 1),
(2, 'Past Tense Introduction', 'Learn how to talk about the past', 'Prof. Becker', '2026-02-03 21:00:00', 120, 'https://meet.example.com/past-tense', 'scheduled', 2),
(2, 'Modal Verbs Practice', 'Learn German modal verbs', 'Prof. Hoffmann', '2026-02-04 21:00:00', 120, 'https://meet.example.com/modals', 'scheduled', 3),
(2, 'German Cases Explained', 'Understand the four German cases', 'Prof. Hoffmann', '2026-02-05 21:00:00', 120, 'https://meet.example.com/cases', 'scheduled', 4);

-- Insert recorded sessions
-- Every live session is recorded and available after completion
INSERT INTO recorded_sessions (lesson_id, title, video_url, duration_minutes, recorded_date, is_available) VALUES
(1, 'Welcome Session - Introduction - Recording', 'https://drive.google.com/file/d/12-v8ABptVs_MVwAfjjlGatH78g2KT-Li/view?usp=sharing', 120, '2026-01-29 23:05:00', 1);

-- Insert DaF Compact inspired exercises
-- Each exercise includes different question types: multiple choice, fill-in-blanks, matching, true/false
INSERT INTO exercises (lesson_id, title, description, questions, total_points, passing_score, time_limit_minutes, is_active) VALUES
(1, 'Welcome & Basics Quiz', 'Test your understanding of the introduction session', 
'[{"id":1,"type":"multiple_choice","question":"What does Guten Tag mean?","options":["Good morning","Good day/Hello","Good evening","Good night"],"correct_answer":1,"points":10},{"id":2,"type":"multiple_choice","question":"Which greeting is used in the evening?","options":["Guten Morgen","Guten Tag","Guten Abend","Gute Nacht"],"correct_answer":2,"points":10},{"id":3,"type":"fill_blank","question":"Complete: Ich _____ Max. (I am Max)","correct_answer":"heiße","points":15},{"id":4,"type":"fill_blank","question":"Complete: Wie _____ du? (What is your name?)","correct_answer":"heißt","points":15},{"id":5,"type":"true_false","question":"Auf Wiedersehen means See you later","correct_answer":true,"points":10}]',
60, 70, 20, 1),

(2, 'German Alphabet & Pronunciation', 'Practice German letters and sounds from the lesson',
'[
  {
    "id": 1,
    "type": "multiple_choice",
    "question": "How many letters are in the German alphabet?",
    "options": ["24", "26", "28", "30"],
    "correct_answer": 3,
    "points": 10
  },
  {
    "id": 2,
    "type": "multiple_choice",
    "question": "Which is an Umlaut in German?",
    "options": ["ß", "ä", "ch", "z"],
    "correct_answer": 1,
    "points": 10
  },
  {
    "id": 3,
    "type": "fill_blank",
    "question": "The letter ß is called _____",
    "correct_answer": "Eszett",
    "points": 15
  },
  {
    "id": 4,
    "type": "matching",
    "question": "Match the German letter sound:",
    "pairs": [
      {"left": "ch", "right": "like in Bach"},
      {"left": "sch", "right": "like sh in shoe"},
      {"left": "w", "right": "like v in very"},
      {"left": "v", "right": "like f in flower"}
    ],
    "points": 20
  },
  {
    "id": 5,
    "type": "true_false",
    "question": "The letter W in German sounds like the English V",
    "correct_answer": true,
    "points": 10
  }
]',
65, 70, 25, 1),

(3, 'Greetings & Introductions Practice', 'Master basic German greetings and self-introduction',
'[
  {
    "id": 1,
    "type": "multiple_choice",
    "question": "How do you ask \"How are you?\" (formal)?",
    "options": ["Wie gehts?", "Wie geht es Ihnen?", "Was machst du?", "Wo wohnst du?"],
    "correct_answer": 1,
    "points": 10
  },
  {
    "id": 2,
    "type": "fill_blank",
    "question": "Complete: Ich komme _____ Deutschland. (I come from Germany)",
    "correct_answer": "aus",
    "points": 15
  },
  {
    "id": 3,
    "type": "fill_blank",
    "question": "Complete: Ich _____ in Berlin. (I live in Berlin)",
    "correct_answer": "wohne",
    "points": 15
  },
  {
    "id": 4,
    "type": "matching",
    "question": "Match the question with the answer:",
    "pairs": [
      {"left": "Wie heißt du?", "right": "Ich heiße Anna"},
      {"left": "Woher kommst du?", "right": "Ich komme aus Spanien"},
      {"left": "Wo wohnst du?", "right": "Ich wohne in Madrid"},
      {"left": "Wie geht es dir?", "right": "Gut, danke!"}
    ],
    "points": 20
  },
  {
    "id": 5,
    "type": "true_false",
    "question": "\"Tschüss\" is an informal way to say goodbye",
    "correct_answer": true,
    "points": 10
  }
]',
70, 70, 30, 1),

(4, 'Numbers & Counting Exercise', 'Practice German numbers from 0 to 100',
'[
  {
    "id": 1,
    "type": "multiple_choice",
    "question": "What is \"15\" in German?",
    "options": ["fünfzehn", "fünfzig", "vierzehn", "sechzehn"],
    "correct_answer": 0,
    "points": 10
  },
  {
    "id": 2,
    "type": "multiple_choice",
    "question": "What is \"30\" in German?",
    "options": ["dreißig", "dreizehn", "dritte", "drei"],
    "correct_answer": 0,
    "points": 10
  },
  {
    "id": 3,
    "type": "fill_blank",
    "question": "Write in words: 7 = _____",
    "correct_answer": "sieben",
    "points": 15
  },
  {
    "id": 4,
    "type": "fill_blank",
    "question": "Write in words: 50 = _____",
    "correct_answer": "fünfzig",
    "points": 15
  },
  {
    "id": 5,
    "type": "matching",
    "question": "Match the number with the German word:",
    "pairs": [
      {"left": "11", "right": "elf"},
      {"left": "21", "right": "einundzwanzig"},
      {"left": "100", "right": "hundert"},
      {"left": "99", "right": "neunundneunzig"}
    ],
    "points": 20
  }
]',
70, 70, 25, 1),

(5, 'Numbers Practice - Advanced', 'Master German counting and calculations',
'[
  {
    "id": 1,
    "type": "multiple_choice",
    "question": "What is \"77\" in German?",
    "options": ["siebenzehn", "siebzig", "siebenundsiebzig", "siebenhundert"],
    "correct_answer": 2,
    "points": 15
  },
  {
    "id": 2,
    "type": "fill_blank",
    "question": "Write in words: 12 = _____",
    "correct_answer": "zwölf",
    "points": 15
  },
  {
    "id": 3,
    "type": "multiple_choice",
    "question": "How do you say \"first\" in German?",
    "options": ["eins", "erste", "erst", "einmal"],
    "correct_answer": 1,
    "points": 10
  },
  {
    "id": 4,
    "type": "fill_blank",
    "question": "Write: 43 = _____",
    "correct_answer": "dreiundvierzig",
    "points": 15
  },
  {
    "id": 5,
    "type": "true_false",
    "question": "In German numbers, you say the ones digit before the tens digit (e.g., \"three and twenty\" for 23)",
    "correct_answer": true,
    "points": 10
  }
]',
65, 70, 25, 1),

(6, 'Time, Days & Dates', 'Practice German days of the week, months, and time',
'[
  {
    "id": 1,
    "type": "multiple_choice",
    "question": "What is Monday in German?",
    "options": ["Montag", "Mittwoch", "Dienstag", "Donnerstag"],
    "correct_answer": 0,
    "points": 10
  },
  {
    "id": 2,
    "type": "fill_blank",
    "question": "Complete: Heute ist _____ (Today is Wednesday)",
    "correct_answer": "Mittwoch",
    "points": 15
  },
  {
    "id": 3,
    "type": "matching",
    "question": "Match the German day with English:",
    "pairs": [
      {"left": "Montag", "right": "Monday"},
      {"left": "Freitag", "right": "Friday"},
      {"left": "Samstag", "right": "Saturday"},
      {"left": "Sonntag", "right": "Sunday"}
    ],
    "points": 20
  },
  {
    "id": 4,
    "type": "fill_blank",
    "question": "What time is it? Es ist _____ Uhr. (It is 9 oclock)",
    "correct_answer": "neun",
    "points": 15
  },
  {
    "id": 5,
    "type": "true_false",
    "question": "\"Wochenende\" means weekend",
    "correct_answer": true,
    "points": 10
  }
]',
70, 70, 30, 1),

(7, 'Family & Relationships', 'Learn German family vocabulary',
'[
  {
    "id": 1,
    "type": "multiple_choice",
    "question": "What is \"mother\" in German?",
    "options": ["Vater", "Mutter", "Schwester", "Bruder"],
    "correct_answer": 1,
    "points": 10
  },
  {
    "id": 2,
    "type": "fill_blank",
    "question": "Complete: Mein _____ heißt Thomas. (My father)",
    "correct_answer": "Vater",
    "points": 15
  },
  {
    "id": 3,
    "type": "matching",
    "question": "Match the German family member with English:",
    "pairs": [
      {"left": "Großmutter", "right": "Grandmother"},
      {"left": "Großvater", "right": "Grandfather"},
      {"left": "Tante", "right": "Aunt"},
      {"left": "Onkel", "right": "Uncle"}
    ],
    "points": 20
  },
  {
    "id": 4,
    "type": "multiple_choice",
    "question": "What is \"brother\" in German?",
    "options": ["Schwester", "Sohn", "Bruder", "Cousin"],
    "correct_answer": 2,
    "points": 10
  },
  {
    "id": 5,
    "type": "true_false",
    "question": "\"Eltern\" means parents",
    "correct_answer": true,
    "points": 10
  }
]',
65, 70, 25, 1),

(8, 'Food & Dining', 'Order food and drinks in German',
'[
  {
    "id": 1,
    "type": "multiple_choice",
    "question": "What is \"bread\" in German?",
    "options": ["Käse", "Brot", "Milch", "Wasser"],
    "correct_answer": 1,
    "points": 10
  },
  {
    "id": 2,
    "type": "fill_blank",
    "question": "Complete: Ich hätte gern ein _____ Bier. (I would like a beer)",
    "correct_answer": "Glas",
    "points": 15
  },
  {
    "id": 3,
    "type": "matching",
    "question": "Match the German food with English:",
    "pairs": [
      {"left": "Apfel", "right": "Apple"},
      {"left": "Wasser", "right": "Water"},
      {"left": "Fleisch", "right": "Meat"},
      {"left": "Gemüse", "right": "Vegetables"}
    ],
    "points": 20
  },
  {
    "id": 4,
    "type": "multiple_choice",
    "question": "How do you say \"The bill, please\" in German?",
    "options": ["Guten Appetit", "Die Rechnung, bitte", "Prost", "Danke schön"],
    "correct_answer": 1,
    "points": 15
  },
  {
    "id": 5,
    "type": "true_false",
    "question": "\"Frühstück\" means breakfast",
    "correct_answer": true,
    "points": 10
  }
]',
70, 70, 30, 1),

(9, 'Shopping & Prices', 'Shop in German stores and markets',
'[
  {
    "id": 1,
    "type": "multiple_choice",
    "question": "How do you ask \"How much does it cost?\" in German?",
    "options": ["Wo ist das?", "Was ist das?", "Wie viel kostet das?", "Wann kommt das?"],
    "correct_answer": 2,
    "points": 15
  },
  {
    "id": 2,
    "type": "fill_blank",
    "question": "Complete: Das kostet zehn _____ (That costs ten euros)",
    "correct_answer": "Euro",
    "points": 15
  },
  {
    "id": 3,
    "type": "multiple_choice",
    "question": "What does \"teuer\" mean?",
    "options": ["Cheap", "Expensive", "Free", "On sale"],
    "correct_answer": 1,
    "points": 10
  },
  {
    "id": 4,
    "type": "matching",
    "question": "Match the shopping phrase:",
    "pairs": [
      {"left": "Ich suche", "right": "I am looking for"},
      {"left": "Wo finde ich", "right": "Where can I find"},
      {"left": "Haben Sie", "right": "Do you have"},
      {"left": "Ich nehme", "right": "I will take"}
    ],
    "points": 20
  },
  {
    "id": 5,
    "type": "true_false",
    "question": "\"billig\" means expensive",
    "correct_answer": false,
    "points": 10
  }
]',
70, 70, 30, 1);
