DROP TABLE IF EXISTS profile CASCADE;
DROP TABLE IF EXISTS message CASCADE;
DROP TABLE IF EXISTS matchrequest CASCADE;
DROP TABLE IF EXISTS chatroom CASCADE;
DROP TABLE IF EXISTS quiz CASCADE;
DROP TABLE IF EXISTS question CASCADE;
DROP TABLE IF EXISTS option CASCADE;
DROP TABLE IF EXISTS per_tag CASCADE;
DROP TABLE IF EXISTS gets CASCADE;
DROP TABLE IF EXISTS quiz_fills CASCADE;
DROP TABLE IF EXISTS calculate CASCADE;


CREATE TABLE profile (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  user_name VARCHAR(15) NOT NULL UNIQUE,
  gender TEXT NOT NULL CHECK (gender IN ('unspecified', 'female', 'male', 'non-binary', 'other')),
  birthdate  DATE NOT NULL,
  photo TEXT, 
  location VARCHAR(10) NOT NULL,
  bio TEXT 
);

CREATE TABLE quiz (
  quiz_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,             -- 前端用的文字代碼，例如 'intimacy'
  name VARCHAR(20) NOT NULL,
  category VARCHAR(10) NOT NULL,
  description VARCHAR(100) NOT NULL
);

CREATE TABLE per_tag (
  ptag_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,             -- 前端用的文字代碼，例如 'tag-commitment'
  ptag_name VARCHAR(10) NOT NULL,
  description VARCHAR(100) NOT NULL,
  quiz_id INT REFERENCES quiz(quiz_id),
  UNIQUE (quiz_id, ptag_name),
  UNIQUE (ptag_id, quiz_id)
);

 CREATE TABLE question (
  ques_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  quiz_id INT NOT NULL REFERENCES quiz(quiz_id),
  seq INT NOT NULL,                      -- 題目在測驗中的順序（1、2、3…）
  ques_text TEXT NOT NULL,
  UNIQUE (quiz_id, seq)
);

CREATE TABLE option (
  option_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ques_id INT NOT NULL REFERENCES question(ques_id),
  seq INT NOT NULL,                      -- 選項在題目中的順序（1、2、3、4）
  option_text TEXT NOT NULL,
  ptag_id INT NOT NULL REFERENCES per_tag(ptag_id),
  UNIQUE (ques_id, seq)
);

CREATE TABLE matchrequest (
  match_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  request_time timestamptz DEFAULT now() NOT NULL,
  end_time timestamptz  DEFAULT now(),
  receiver_id uuid REFERENCES profile(user_id) NOT NULL,
  sender_id uuid REFERENCES profile(user_id) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  icebreaker_message VARCHAR(100)
);

CREATE TABLE chatroom (
  room_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  created_time timestamp NOT NULL DEFAULT now(),
  match_id INT UNIQUE REFERENCES matchrequest(match_id) NOT NULL
);

CREATE TABLE message (
  message_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  message_text TEXT NOT NULL,
  send_time timestamp NOT NULL DEFAULT now(),
  user_id  uuid REFERENCES profile(user_id) NOT NULL,
  room_id INT REFERENCES chatroom(room_id) NOT NULL
);

CREATE TABLE gets (
  user_id  uuid NOT NULL REFERENCES profile(user_id),
  ptag_id  INT  NOT NULL REFERENCES per_tag(ptag_id),
  get_time timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, ptag_id)
);

CREATE TABLE quiz_fills (
  user_id uuid NOT null REFERENCES profile(user_id),
  quiz_id INT NOT null REFERENCES quiz(quiz_id),
  ptag_id INT NOT null REFERENCES per_tag(ptag_id),
  PRIMARY KEY (user_id, quiz_id),
  FOREIGN KEY (ptag_id, quiz_id) REFERENCES per_tag(ptag_id, quiz_id)
);

CREATE TABLE calculate (
  ptag_id INT NOT null REFERENCES per_tag(ptag_id),
  target_tag_id INT NOT null REFERENCES per_tag(ptag_id),
  score INT NOT NULL CHECK (score BETWEEN 0 AND 100),
  PRIMARY KEY (ptag_id, target_tag_id),
  CHECK (ptag_id <= target_tag_id)       -- 分數沒有方向性：每組只存一列，小的 id 在前
);

-- 兩個方向都查得到的契合度（查詢配對分數時用這個，不直接查 calculate）
CREATE VIEW compatibility AS
SELECT ptag_id, target_tag_id, score FROM calculate
UNION ALL
SELECT target_tag_id, ptag_id, score FROM calculate
WHERE ptag_id <> target_tag_id;

CREATE TABLE item(
    item_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    code TEXT NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    slot VARCHAR(20) NOT NULL CHECK (slot IN ('hat', 'flower', 'eyes', 'neck', 'socks', 'shoes', 'hand', 'feetItem')),
    price INT NOT NULL DEFAULT 0 CHECK (price >= 0),
    is_starter BOOLEAN NOT NULL DEFAULT FALSE,  --預設沒有配件
);

CREATE TABLE achievement(
    achievement_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    code TEXT NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    reward_coins INT NOT NULL DEFAULT 0 CHECK (reward_coins >= 0),
);

