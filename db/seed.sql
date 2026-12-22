-- =========================================
-- 範例資料（固定資料）
-- 執行前請先跑 db/schema.sql
-- 插入順序：quiz → per_tag → question → option → calculate → item → achievement
-- =========================================

-- 測驗（5 份）
INSERT INTO quiz (code, name, category, description) VALUES
  ('intimacy', '親密關係與承諾價值',       'intimacy', '你理想中的親密，會是什麼模樣？'),
  ('equality', '平等與性別角色價值',       'conflict', '在關係裡，找到彼此舒服的位置。'),
  ('finance',  '金錢與經濟價值',           'money',    '從金錢選擇，看見你的安心感。'),
  ('family',   '家庭與未來生涯價值',       'family',   '關於家、未來與想一起走的路。'),
  ('autonomy', '自主、個人自由與成長價值', 'growth',   '靠近彼此，也保留自己的光。');

-- 人格標籤（20 個，每份測驗 4 個）
-- quiz_id 用子查詢依 quiz.code 查出，不寫死流水號
INSERT INTO per_tag (code, ptag_name, description, quiz_id) VALUES
  -- 親密關係與承諾價值
  ('tag-commitment',        '長期承諾型', '重視長遠穩定的關係承諾，願意一起規劃未來。',                   (SELECT quiz_id FROM quiz WHERE code = 'intimacy')),
  ('tag-loyalty',           '忠誠共識型', '對信任與界線有清楚共識，真誠溝通勝過猜心。',                   (SELECT quiz_id FROM quiz WHERE code = 'intimacy')),
  ('tag-rel-autonomy',      '關係自主型', '不急著被標籤框住，順著彼此的步調自然靠近。',                   (SELECT quiz_id FROM quiz WHERE code = 'intimacy')),
  ('tag-growth',            '共同成長型', '相信好的關係不是找到完美的人，而是陪彼此慢慢成為更喜歡的自己。', (SELECT quiz_id FROM quiz WHERE code = 'intimacy')),
  -- 平等與性別角色價值
  ('tag-equality',          '平等共決型', '大事小事都一起討論，重視彼此對等的參與感。',                   (SELECT quiz_id FROM quiz WHERE code = 'equality')),
  ('tag-division',          '能力分工型', '依各自擅長自然分工，讓兩人合作更有默契。',                     (SELECT quiz_id FROM quiz WHERE code = 'equality')),
  ('tag-traditional',       '傳統角色型', '喜歡清晰溫馨的照顧分工，彼此都知道怎麼付出。',                 (SELECT quiz_id FROM quiz WHERE code = 'equality')),
  ('tag-individual-dev',    '個別發展型', '鼓勵彼此追逐目標，在各自領域閃閃發亮。',                       (SELECT quiz_id FROM quiz WHERE code = 'equality')),
  -- 金錢與經濟價值
  ('tag-security',          '安全保障型', '重視儲蓄與風險規劃，踏實感是關係的底氣。',                     (SELECT quiz_id FROM quiz WHERE code = 'finance')),
  ('tag-sharing',           '共享互助型', '願意互相體諒與分擔，把彼此放在心上。',                         (SELECT quiz_id FROM quiz WHERE code = 'finance')),
  ('tag-fin-autonomy',      '財務自主型', '保持清楚的財務邊界，讓關係更單純輕鬆。',                       (SELECT quiz_id FROM quiz WHERE code = 'finance')),
  ('tag-quality',           '品質體驗型', '願意為喜歡的生活質感與回憶投資。',                             (SELECT quiz_id FROM quiz WHERE code = 'finance')),
  -- 家庭與未來生涯價值
  ('tag-family',            '家庭連結型', '珍惜與家人和重要的人之間的緊密情感。',                         (SELECT quiz_id FROM quiz WHERE code = 'family')),
  ('tag-career',            '生涯發展型', '對職涯與人生藍圖充滿熱情，期待並肩打拚。',                     (SELECT quiz_id FROM quiz WHERE code = 'family')),
  ('tag-ind-life',          '自主生活型', '喜歡把自己的小日子過好，享受有序的日常節奏。',                 (SELECT quiz_id FROM quiz WHERE code = 'family')),
  ('tag-flexible',          '彈性協調型', '面對變化不僵硬，總能一起找到折衷與新可能。',                   (SELECT quiz_id FROM quiz WHERE code = 'family')),
  -- 自主、個人自由與成長價值
  ('tag-personal-autonomy', '個人自主型', '忠於自己的步調與想法，也尊重對方的獨立性。',                   (SELECT quiz_id FROM quiz WHERE code = 'autonomy')),
  ('tag-companion',         '親密陪伴型', '喜歡膩在一起分享大小事，陪伴是最好的愛。',                     (SELECT quiz_id FROM quiz WHERE code = 'autonomy')),
  ('tag-privacy',           '隱私界線型', '珍惜獨處與心靈空間，充電完再更溫柔地靠近。',                   (SELECT quiz_id FROM quiz WHERE code = 'autonomy')),
  ('tag-explore',           '共同探索型', '對世界充滿好奇，期待和同頻的人一起解鎖新體驗。',               (SELECT quiz_id FROM quiz WHERE code = 'autonomy'));

-- 人格契合度分數（50 組，每份測驗 10 組；見文件《人格配對分數表》）
-- 分數沒有方向性，每組只存一列：用 LEAST / GREATEST 讓較小的 id 放在 ptag_id
INSERT INTO calculate (ptag_id, target_tag_id, score)
SELECT LEAST(a.ptag_id, b.ptag_id), GREATEST(a.ptag_id, b.ptag_id), v.score
FROM (VALUES
  -- 親密關係與承諾價值
  ('tag-loyalty', 'tag-loyalty', 95),
  ('tag-commitment', 'tag-commitment', 94),
  ('tag-loyalty', 'tag-growth', 94),
  ('tag-commitment', 'tag-loyalty', 93),
  ('tag-growth', 'tag-growth', 91),
  ('tag-rel-autonomy', 'tag-rel-autonomy', 88),
  ('tag-commitment', 'tag-growth', 88),
  ('tag-rel-autonomy', 'tag-growth', 86),
  ('tag-loyalty', 'tag-rel-autonomy', 70),
  ('tag-commitment', 'tag-rel-autonomy', 58),
  -- 平等與性別角色價值
  ('tag-equality', 'tag-equality', 92),
  ('tag-division', 'tag-division', 90),
  ('tag-traditional', 'tag-traditional', 90),
  ('tag-individual-dev', 'tag-individual-dev', 88),
  ('tag-equality', 'tag-division', 80),
  ('tag-equality', 'tag-individual-dev', 78),
  ('tag-division', 'tag-traditional', 76),
  ('tag-division', 'tag-individual-dev', 74),
  ('tag-traditional', 'tag-individual-dev', 55),
  ('tag-equality', 'tag-traditional', 52),
  -- 金錢與經濟價值
  ('tag-security', 'tag-security', 93),
  ('tag-sharing', 'tag-sharing', 92),
  ('tag-fin-autonomy', 'tag-fin-autonomy', 90),
  ('tag-quality', 'tag-quality', 89),
  ('tag-sharing', 'tag-quality', 89),
  ('tag-security', 'tag-sharing', 84),
  ('tag-security', 'tag-fin-autonomy', 76),
  ('tag-fin-autonomy', 'tag-quality', 72),
  ('tag-sharing', 'tag-fin-autonomy', 60),
  ('tag-security', 'tag-quality', 58),
  -- 家庭與未來生涯價值
  ('tag-family', 'tag-family', 93),
  ('tag-flexible', 'tag-flexible', 91),
  ('tag-career', 'tag-career', 90),
  ('tag-ind-life', 'tag-ind-life', 89),
  ('tag-family', 'tag-flexible', 84),
  ('tag-career', 'tag-flexible', 82),
  ('tag-ind-life', 'tag-flexible', 80),
  ('tag-career', 'tag-ind-life', 72),
  ('tag-family', 'tag-career', 66),
  ('tag-family', 'tag-ind-life', 62),
  -- 自主、個人自由與成長價值
  ('tag-privacy', 'tag-privacy', 94),
  ('tag-companion', 'tag-companion', 93),
  ('tag-explore', 'tag-explore', 91),
  ('tag-privacy', 'tag-personal-autonomy', 91),
  ('tag-personal-autonomy', 'tag-personal-autonomy', 90),
  ('tag-privacy', 'tag-explore', 90),
  ('tag-companion', 'tag-explore', 85),
  ('tag-personal-autonomy', 'tag-explore', 80),
  ('tag-personal-autonomy', 'tag-companion', 55),
  ('tag-companion', 'tag-privacy', 48)
) AS v(code_a, code_b, score)
JOIN per_tag a ON a.code = v.code_a
JOIN per_tag b ON b.code = v.code_b;


-- 題目（25 題，每份測驗 5 題；seq = 題目在測驗中的順序）
INSERT INTO question (quiz_id, seq, ques_text)
SELECT q.quiz_id, v.seq, v.ques_text
FROM (VALUES
  -- 親密關係與承諾價值
  ('intimacy', 1, '如果要開始一段認真的戀愛關係，你最希望兩個人先做到什麼？'),
  ('intimacy', 2, '當兩個人對週末的安排有不同想法時，你通常會怎麼做？'),
  ('intimacy', 3, '面對關係中的意見不合，你最重視哪一種溝通方式？'),
  ('intimacy', 4, '當對方因為工作或學業忙碌而較少回覆時，你心裡的第一反應是？'),
  ('intimacy', 5, '對你來說，一段健康長久的親密關係最像哪一種狀態？'),
  -- 平等與性別角色價值
  ('equality', 1, '兩個人決定要一起出遊時，你最習慣怎麼分配行前準備？'),
  ('equality', 2, '當彼此對生活習慣有不同期待時，你會傾向怎麼處理？'),
  ('equality', 3, '同居或一起整理空間時，家務分工你最認同哪一種？'),
  ('equality', 4, '遇到重大決定（例如搬家或轉職）時，你希望伴侶扮演什麼角色？'),
  ('equality', 5, '對於「男女在關係中應該扮演的角色」，你的看法比較接近？'),
  -- 金錢與經濟價值
  ('finance', 1, '約會或旅行的開銷，你覺得哪種方式最自在？'),
  ('finance', 2, '拿到一筆意外獎金時，你第一個想到的用途是？'),
  ('finance', 3, '如果兩個人計畫一起存一筆旅行基金，你偏好怎麼執行？'),
  ('finance', 4, '當發現彼此的消費習慣不太一樣時，你會怎麼面對？'),
  ('finance', 5, '對你而言，金錢在親密關係中最重要的意義是？'),
  -- 家庭與未來生涯價值
  ('family', 1, '想像五年後的生活畫面，哪個元素對你最重要？'),
  ('family', 2, '如果工作或學習需要換城市，你會怎麼和另一半討論？'),
  ('family', 3, '連假或過節時，你理想中的安排比較偏向哪一種？'),
  ('family', 4, '談到「未來的家」時，你最先在意的條件是什麼？'),
  ('family', 5, '當職涯節奏與家庭時間發生衝突，你會傾向如何取捨？'),
  -- 自主、個人自由與成長價值
  ('autonomy', 1, '忙碌了一整週，最讓你感到被愛的是哪一種週末？'),
  ('autonomy', 2, '關於彼此的手機與私人空間，你的想法比較接近？'),
  ('autonomy', 3, '當你想要自己一個人安靜待著時，你希望對方怎麼回應？'),
  ('autonomy', 4, '各自和朋友聚會時，你最舒服的報備頻率是？'),
  ('autonomy', 5, '進入一段關係後，你最希望能保留哪一部分的自己？')
) AS v(quiz_code, seq, ques_text)
JOIN quiz q ON q.code = v.quiz_code;

-- 選項（100 個，每題 4 個；每個選項對應一個人格）
-- 用「測驗代碼 + 題目順序」找到題目，用人格代碼找到 ptag_id
INSERT INTO option (ques_id, seq, option_text, ptag_id)
SELECT qs.ques_id, v.seq, v.option_text, p.ptag_id
FROM (VALUES
  -- 親密關係與承諾價值 第 1 題
  ('intimacy', 1, 1, '確認彼此都願意，認真經營長久的關係。', 'tag-commitment'),
  ('intimacy', 1, 2, '對關係的忠誠與界線，有明確的共識。', 'tag-loyalty'),
  ('intimacy', 1, 3, '保有自己的節奏，不急著定義關係。', 'tag-rel-autonomy'),
  ('intimacy', 1, 4, '一起成長，成為比昨天更好的自己。', 'tag-growth'),
  -- 親密關係與承諾價值 第 2 題
  ('intimacy', 2, 1, '先討論出兩個人都開心的共同行程。', 'tag-commitment'),
  ('intimacy', 2, 2, '把彼此的需求講清楚，找到都舒服的折衷。', 'tag-loyalty'),
  ('intimacy', 2, 3, '各自做想做的事，晚上再一起分享日常。', 'tag-rel-autonomy'),
  ('intimacy', 2, 4, '嘗試看看對方喜歡的活動，一起拓展新體驗。', 'tag-growth'),
  -- 親密關係與承諾價值 第 3 題
  ('intimacy', 3, 1, '先確認彼此依然在乎對方，再一起找解法。', 'tag-commitment'),
  ('intimacy', 3, 2, '當下坦誠說出底線與感受，不讓誤會隔夜。', 'tag-loyalty'),
  ('intimacy', 3, 3, '先各自冷靜沉澱，整理好想法再深談。', 'tag-rel-autonomy'),
  ('intimacy', 3, 4, '把每次分歧當作更了解彼此的練習。', 'tag-growth'),
  -- 親密關係與承諾價值 第 4 題
  ('intimacy', 4, 1, '期待對方提前說一聲，讓我知道我們依然穩定。', 'tag-commitment'),
  ('intimacy', 4, 2, '相信對方正在專心做事，有空自然會分享。', 'tag-loyalty'),
  ('intimacy', 4, 3, '剛好享受自己的時間，不覺得需要時時報備。', 'tag-rel-autonomy'),
  ('intimacy', 4, 4, '傳一句加油鼓勵，忙完再一起聊聊彼此的收穫。', 'tag-growth'),
  -- 親密關係與承諾價值 第 5 題
  ('intimacy', 5, 1, '有明確的未來藍圖，一起走向下個階段。', 'tag-commitment'),
  ('intimacy', 5, 2, '彼此真誠透明，不猜忌也不試探。', 'tag-loyalty'),
  ('intimacy', 5, 3, '輕鬆自在不綁架，靠喜歡而不是規則維繫。', 'tag-rel-autonomy'),
  ('intimacy', 5, 4, '互相啟發，讓彼此都變成更溫柔成熟的大人。', 'tag-growth'),
  -- 平等與性別角色價值 第 1 題
  ('equality', 1, 1, '一起討論行程，每個決定都共同參與。', 'tag-equality'),
  ('equality', 1, 2, '一個找美食、一個訂交通，各展所長。', 'tag-division'),
  ('equality', 1, 3, '習慣由一方主導規劃，另一方貼心協助。', 'tag-traditional'),
  ('equality', 1, 4, '各自安排想去的點，中間再集合分享。', 'tag-individual-dev'),
  -- 平等與性別角色價值 第 2 題
  ('equality', 2, 1, '坐下來公平討論，一起制定兩人的規則。', 'tag-equality'),
  ('equality', 2, 2, '依彼此在意程度自然分工負責。', 'tag-division'),
  ('equality', 2, 3, '照彼此熟悉的照顧方式互相體貼。', 'tag-traditional'),
  ('equality', 2, 4, '尊重差異，讓彼此保有原本的習慣。', 'tag-individual-dev'),
  -- 平等與性別角色價值 第 3 題
  ('equality', 3, 1, '項目攤開來輪流做，誰也不吃虧。', 'tag-equality'),
  ('equality', 3, 2, '依擅長程度認領，比如一個煮飯一個洗碗。', 'tag-division'),
  ('equality', 3, 3, '自然形成主內主外的默契，互相感謝。', 'tag-traditional'),
  ('equality', 3, 4, '各自顧好自己的區域，公共空間輕鬆處理。', 'tag-individual-dev'),
  -- 平等與性別角色價值 第 4 題
  ('equality', 4, 1, '站在平等立場，把所有優缺點一起攤開評估。', 'tag-equality'),
  ('equality', 4, 2, '負責蒐集不同面向資訊，互補盲點。', 'tag-division'),
  ('equality', 4, 3, '給予堅定依靠，或由更有經驗的一方領航。', 'tag-traditional'),
  ('equality', 4, 4, '尊重當事人的最終選擇，並在旁全力支持。', 'tag-individual-dev'),
  -- 平等與性別角色價值 第 5 題
  ('equality', 5, 1, '不該被性別框住，所有權利義務都平等。', 'tag-equality'),
  ('equality', 5, 2, '看個人專長與時間分配，不照刻板印象走。', 'tag-division'),
  ('equality', 5, 3, '傳統互補的相處方式其實也很有安全感。', 'tag-traditional'),
  ('equality', 5, 4, '每個人都是獨立個體，先活出自己最重要。', 'tag-individual-dev'),
  -- 金錢與經濟價值 第 1 題
  ('finance', 1, 1, '先抓好預算上限，玩得開心也安心。', 'tag-security'),
  ('finance', 1, 2, '互請輪流付，不計較零頭、互相照應。', 'tag-sharing'),
  ('finance', 1, 3, '清楚 AA 或各自負擔，最沒有心理壓力。', 'tag-fin-autonomy'),
  ('finance', 1, 4, '遇到喜歡的餐廳或體驗就大方享受。', 'tag-quality'),
  -- 金錢與經濟價值 第 2 題
  ('finance', 2, 1, '先存起來當作緊急預備金或長期投資。', 'tag-security'),
  ('finance', 2, 2, '拿一部分請重要的人吃頓好料。', 'tag-sharing'),
  ('finance', 2, 3, '放進自己的獨立帳戶自由運用。', 'tag-fin-autonomy'),
  ('finance', 2, 4, '升級平常很想買的質感好物或去旅行。', 'tag-quality'),
  -- 金錢與經濟價值 第 3 題
  ('finance', 3, 1, '訂定每月固定儲蓄目標，按表操課最踏實。', 'tag-security'),
  ('finance', 3, 2, '依彼此收入比例投入，一起分擔也互相體諒。', 'tag-sharing'),
  ('finance', 3, 3, '各自存好自己的旅費，出發前再對齊預算。', 'tag-fin-autonomy'),
  ('finance', 3, 4, '為了住好飯店、吃美食，願意多存一點預算。', 'tag-quality'),
  -- 金錢與經濟價值 第 4 題
  ('finance', 4, 1, '一起記帳盤點，找出讓雙方都安心的平衡。', 'tag-security'),
  ('finance', 4, 2, '聊聊彼此在意的花費，互相包容調整。', 'tag-sharing'),
  ('finance', 4, 3, '只要不影響共同支出，各自怎麼花都尊重。', 'tag-fin-autonomy'),
  ('finance', 4, 4, '分享好物背後的體驗價值，一起品味生活。', 'tag-quality'),
  -- 金錢與經濟價值 第 5 題
  ('finance', 5, 1, '抵禦未知風險的底氣與長遠安全感。', 'tag-security'),
  ('finance', 5, 2, '互相照顧、把日子一起過暖的能量。', 'tag-sharing'),
  ('finance', 5, 3, '讓彼此保持平等與自由選擇的獨立空間。', 'tag-fin-autonomy'),
  ('finance', 5, 4, '把普通日常變成閃亮回憶的魔法。', 'tag-quality'),
  -- 家庭與未來生涯價值 第 1 題
  ('family', 1, 1, '有溫暖的家與常常相聚的親友。', 'tag-family'),
  ('family', 1, 2, '在喜歡的領域闖出一番成績。', 'tag-career'),
  ('family', 1, 3, '擁有從容有序、屬於自己的生活節奏。', 'tag-ind-life'),
  ('family', 1, 4, '保持彈性，隨階段一起調整最舒服的方式。', 'tag-flexible'),
  -- 家庭與未來生涯價值 第 2 題
  ('family', 2, 1, '優先考慮能不能離家人與伴侶近一點。', 'tag-family'),
  ('family', 2, 2, '把握職涯好機會，彼此支持一起成長。', 'tag-career'),
  ('family', 2, 3, '先評估自己在那個城市的生活品質。', 'tag-ind-life'),
  ('family', 2, 4, '先試試看遠距或雙城，再滾動式調整。', 'tag-flexible'),
  -- 家庭與未來生涯價值 第 3 題
  ('family', 3, 1, '回家陪家人吃飯聊天，享受團聚的熱鬧。', 'tag-family'),
  ('family', 3, 2, '趁空檔進修充電，或規劃下階段目標。', 'tag-career'),
  ('family', 3, 3, '把家裡整理得舒舒服服，慢慢過自己的小日子。', 'tag-ind-life'),
  ('family', 3, 4, '看當時心情與體力，要出門或宅在家都可以。', 'tag-flexible'),
  -- 家庭與未來生涯價值 第 4 題
  ('family', 4, 1, '有大客廳和大餐桌，能讓親友隨時來作客。', 'tag-family'),
  ('family', 4, 2, '交通便利、有專屬書房能專心衝刺事業。', 'tag-career'),
  ('family', 4, 3, '採光安靜、動線順手，每天待著都療癒。', 'tag-ind-life'),
  ('family', 4, 4, '不一定急著定居，隨人生階段換地方也很好。', 'tag-flexible'),
  -- 家庭與未來生涯價值 第 5 題
  ('family', 5, 1, '重要時刻一定把家人與伴侶擺在第一位。', 'tag-family'),
  ('family', 5, 2, '先全力完成眼前的職涯突破，再好好補償。', 'tag-career'),
  ('family', 5, 3, '建立清楚的工作與下班界線，兩邊都穩穩顧好。', 'tag-ind-life'),
  ('family', 5, 4, '和伴侶隨時溝通信號，動態調整重心比例。', 'tag-flexible'),
  -- 自主、個人自由與成長價值 第 1 題
  ('autonomy', 1, 1, '各自安排想做的事，互不打擾也很信任。', 'tag-personal-autonomy'),
  ('autonomy', 1, 2, '整天黏在一起追劇、散步、聊廢話。', 'tag-companion'),
  ('autonomy', 1, 3, '各自安靜充電，晚上再分享今天的靈感。', 'tag-privacy'),
  ('autonomy', 1, 4, '一起去沒去過的小店或戶外探險。', 'tag-explore'),
  -- 自主、個人自由與成長價值 第 2 題
  ('autonomy', 2, 1, '每個人都該有完全獨立的個人領域。', 'tag-personal-autonomy'),
  ('autonomy', 2, 2, '彼此透明分享，沒什麼不能讓對方知道。', 'tag-companion'),
  ('autonomy', 2, 3, '信任彼此但保留隱私界線最舒服。', 'tag-privacy'),
  ('autonomy', 2, 4, '願意一起分享新鮮事，也保留各自驚喜。', 'tag-explore'),
  -- 自主、個人自由與成長價值 第 3 題
  ('autonomy', 3, 1, '完全理解並讓我照自己步調獨處。', 'tag-personal-autonomy'),
  ('autonomy', 3, 2, '待在同一個空間靜靜陪著我就很安心。', 'tag-companion'),
  ('autonomy', 3, 3, '說一聲「充完電再找我」，不追問也不焦慮。', 'tag-privacy'),
  ('autonomy', 3, 4, '等我休息好後，一起出門散步換個心情。', 'tag-explore'),
  -- 自主、個人自由與成長價值 第 4 題
  ('autonomy', 4, 1, '不需要頻繁報備，回家再聊聊就好。', 'tag-personal-autonomy'),
  ('autonomy', 4, 2, '偶爾拍張照分享當下，感覺像一起參與。', 'tag-companion'),
  ('autonomy', 4, 3, '出門與到家說一聲，中間專心享受聚會。', 'tag-privacy'),
  ('autonomy', 4, 4, '遇到有趣的店會立刻記下來，下次帶對方去。', 'tag-explore'),
  -- 自主、個人自由與成長價值 第 5 題
  ('autonomy', 5, 1, '獨立做決定的自由與原本的生活圈。', 'tag-personal-autonomy'),
  ('autonomy', 5, 2, '和對方分享每個小瞬間的熱情與依戀。', 'tag-companion'),
  ('autonomy', 5, 3, '下班後能獨自放空沉澱的心靈角落。', 'tag-privacy'),
  ('autonomy', 5, 4, '對世界保持好奇、不斷嘗試新事物的好奇心。', 'tag-explore')
) AS v(quiz_code, ques_seq, seq, option_text, tag_code)
JOIN quiz q      ON q.code = v.quiz_code
JOIN question qs ON qs.quiz_id = q.quiz_id AND qs.seq = v.ques_seq
JOIN per_tag p   ON p.code = v.tag_code;


-- 配件（29 件；is_starter = true 為註冊時贈送的起始配件）
INSERT INTO public.item (code, name, slot, price, is_starter) VALUES
  ('beret', '貝雷帽', 'hat', 110, false),
  ('crown', '小皇冠', 'hat', 160, false),
  ('cap', '棒球帽', 'hat', 100, false),
  ('beanie', '毛帽', 'hat', 120, false),
  ('straw-hat', '草帽', 'hat', 80, false),
  ('daisy', '小雛菊', 'flower', 60, true),
  ('tulip', '鬱金香', 'flower', 70, false),
  ('round-glasses', '圓框眼鏡', 'eyes', 90, false),
  ('sunglasses', '墨鏡', 'eyes', 150, false),
  ('heart-glasses', '愛心眼鏡', 'eyes', 130, false),
  ('striped-scarf', '條紋圍巾', 'neck', 100, true),
  ('knit-scarf', '針織圍巾', 'neck', 110, false),
  ('canvas-shoes', '帆布鞋', 'shoes', 110, false),
  ('rain-boots', '雨靴', 'shoes', 120, false),
  ('sneakers', '運動鞋', 'shoes', 130, false),
  ('striped-socks', '條紋襪', 'socks', 60, false),
  ('white-socks', '白襪', 'socks', 50, false),
  ('camera-prop', '相機', 'hand', 130, false),
  ('palette', '調色盤', 'hand', 100, false),
  ('brush', '畫筆', 'hand', 70, false),
  ('trekking-pole', '登山杖', 'hand', 110, false),
  ('basketball', '籃球', 'hand', 90, false),
  ('guitar', '吉他', 'hand', 90, false),
  ('book', '書本', 'hand', 80, false),
  ('mic', '麥克風', 'hand', 110, false),
  ('coffee', '咖啡', 'hand', 70, false),
  ('tennis-racket', '網球拍', 'hand', 120, false),
  ('bouquet', '花束', 'hand', 100, false),
  ('surfboard', '衝浪板', 'feetItem', 180, false)
ON CONFLICT (code) DO NOTHING;

-- 成就（3 項，達成時由觸發器發放獎勵）
INSERT INTO public.achievement (code, name, description, reward_coins) VALUES
  ('first-quiz', '完成第一份價值觀測驗', '探索你的第一個戀愛價值觀維度', 20),
  ('first-invite', '送出第一則破冰邀請', '對一位同頻對象發出你的第一句打招呼', 30),
  ('first-match', '解鎖第一個聊天室', '第一次和同頻對象配對成功', 40)
ON CONFLICT (code) DO NOTHING;
