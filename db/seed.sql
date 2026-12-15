-- =========================================
-- 範例資料（固定資料）
-- 執行前請先跑 db/schema.sql
-- 插入順序：quiz → per_tag → question → option → calculate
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
