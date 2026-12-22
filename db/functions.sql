-- =========================================================
-- 戀愛魔鏡泡泡：函式與觸發器（19 個函式、5 個觸發器）
-- 內容由 Supabase 線上資料庫匯出（2026-12-22）
-- 執行前請先跑 schema.sql
-- =========================================================


-- ---------- 契合度與推薦 ----------

-- 兩位使用者的契合度：只算雙方都做過的測驗，取平均後四捨五入
CREATE OR REPLACE FUNCTION public.compat_score(p_a_id uuid, p_b_id uuid)
 RETURNS integer
 LANGUAGE sql
 STABLE
AS $function$
  SELECT ROUND(AVG(c.score))::int
  FROM quiz_fills a
  JOIN quiz_fills b ON b.quiz_id = a.quiz_id
                    AND b.user_id = p_b_id
  JOIN compatibility c ON c.ptag_id = a.ptag_id
                        AND target_tag_id = b.ptag_id
  WHERE a.user_id = p_a_id;
$function$;

-- 我和某位使用者的契合度
CREATE OR REPLACE FUNCTION public.get_compatibility(p_other_id uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION '請先登入';
  END IF;

  RETURN compat_score(v_user_id, p_other_id);
END;
$function$;

-- 探索頁推薦名單：best 為 80 分以上，interested 為 50–79 分；排除已有邀請的人
CREATE OR REPLACE FUNCTION public.get_recommendations(p_section text, p_limit integer DEFAULT 10)
 RETURNS TABLE(user_id uuid, user_name text, photo text, bio text, location text, birthdate date, score integer, shared_quiz_count integer, primary_tag_code text, tags jsonb)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION '請先登入';
  END IF;

  IF p_section NOT IN ('best', 'interested') THEN
    RAISE EXCEPTION '不支援的區塊：%', p_section;
  END IF;

  RETURN QUERY
  -- 步驟 1：先算出每個候選人的平均分數和共同測驗數，存成暫時的表 cand
  WITH cand AS (
    SELECT b.user_id                 AS cand_id,
           ROUND(AVG(c.score))::int  AS avg_score,
           COUNT(*)::int             AS quiz_count
    FROM quiz_fills a
    JOIN quiz_fills b    ON b.quiz_id = a.quiz_id
                        AND b.user_id <> a.user_id
    JOIN compatibility c ON c.ptag_id = a.ptag_id
                        AND c.target_tag_id = b.ptag_id
    WHERE a.user_id = v_user_id
    GROUP BY b.user_id
  )
  SELECT p.user_id,
         p.user_name::text,
         p.photo,
         p.bio,
         p.location::text,
         p.birthdate,
         cand.avg_score,
         cand.quiz_count,
         pt.code,
         -- 步驟 4：對方所有的人格標籤，收成一個陣列
         (SELECT COALESCE(jsonb_agg(jsonb_build_object(
                    'code', t.code, 'per_tagname', t.ptag_name, 'quiz_code', q.code)), '[]'::jsonb)
          FROM quiz_fills f
          JOIN per_tag t ON t.ptag_id = f.ptag_id
          JOIN quiz q    ON q.quiz_id = f.quiz_id
          WHERE f.user_id = p.user_id)
  FROM cand
  JOIN profile p       ON p.user_id = cand.cand_id
  LEFT JOIN per_tag pt ON pt.ptag_id = p.primary_ptag_id
  -- 步驟 2：分數區間
  WHERE ((p_section = 'best'       AND cand.avg_score >= 80)
      OR (p_section = 'interested' AND cand.avg_score >= 50 AND cand.avg_score < 80))
  -- 步驟 3：排除已經有邀請的人（任一方向）
    AND NOT EXISTS (
      SELECT 1 FROM matchrequest mr
      WHERE mr.status IN ('pending', 'accepted')
        AND ((mr.sender_id = v_user_id   AND mr.receiver_id = p.user_id)
          OR (mr.sender_id = p.user_id   AND mr.receiver_id = v_user_id))
    )
  -- 步驟 5
  ORDER BY cand.avg_score DESC, cand.quiz_count DESC
  LIMIT p_limit;
END;
$function$;

-- 某個人格最契合的使用者
CREATE OR REPLACE FUNCTION public.get_best_match_users(p_ptag_code text, p_limit integer)
 RETURNS TABLE(user_id uuid, user_name text, photo text, bio text, location text, birthdate date, score integer, shared_quiz_count integer, primary_tag_code text, tags jsonb)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
  v_ptag_id int;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION '請先登入';                       -- 報錯並中止整個函數
  END IF;

  SELECT ptag_id INTO v_ptag_id FROM per_tag WHERE code = p_ptag_code;
  IF v_ptag_id IS NULL THEN
    RAISE EXCEPTION '找不到人格 %', p_ptag_code; 
  END IF;

  RETURN query
  SELECT p.user_id, p.user_name::text, p.photo, p.bio, p.location::text, p.birthdate, c.score,
        NULL::int, NULL::text, '[]'::jsonb
  FROM quiz_fills qf
  JOIN compatibility c ON c.target_tag_id = qf.ptag_id
  JOIN profile p ON p.user_id = qf.user_id
  WHERE c.ptag_id = v_ptag_id
    AND qf.user_id <> v_user_id
  ORDER BY c.score DESC
  LIMIT p_limit;
END;
$function$;


-- ---------- 測驗與代表角色 ----------

-- 送出測驗結果：記錄作答、解鎖人格、第一次完成發 80 泡泡幣
CREATE OR REPLACE FUNCTION public.submit_quiz(p_quiz_code text, p_ptag_code text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
  v_quiz_id int;
  v_ptag_id int;
  v_reward int := 80;
  v_first boolean;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION '請先登入';
  END IF;

  SELECT quiz_id INTO v_quiz_id FROM quiz WHERE code = p_quiz_code;
  IF v_quiz_id IS NULL THEN
    RAISE EXCEPTION '找不到測驗：%', p_quiz_code;
  END IF;

  SELECT ptag_id INTO v_ptag_id FROM per_tag
  WHERE code = p_ptag_code AND quiz_id = v_quiz_id;
  IF v_ptag_id IS NULL THEN
    RAISE EXCEPTION '人格 % 不屬於測驗 %', p_ptag_code, p_quiz_code;
  END IF;

  INSERT INTO quiz_fills (user_id, quiz_id, ptag_id)
  VALUES (v_user_id, v_quiz_id, v_ptag_id)
  ON CONFLICT (user_id, quiz_id) DO UPDATE
  SET ptag_id   = v_ptag_id,
      fill_time = now();

  INSERT INTO gets (user_id, ptag_id)
  VALUES (v_user_id, v_ptag_id)
  ON CONFLICT (user_id, ptag_id) DO NOTHING;

  INSERT INTO coin_ledger (user_id, reason, amount, source_key)
  VALUES (v_user_id, '完成測驗', v_reward, 'quiz:' || p_quiz_code)
  ON CONFLICT (user_id, source_key) DO NOTHING;

  v_first := FOUND;

  RETURN jsonb_build_object(
    'coins_earned', CASE WHEN v_first
                         THEN jsonb_build_array(jsonb_build_object(
                                'amount', v_reward, 'reason', '完成測驗', 'type', 'quiz'))
                         ELSE '[]'::jsonb
                    END,
    'reward_already_claimed', NOT v_first
  );
END;
$function$;

-- 設定代表角色（必須已解鎖）
CREATE OR REPLACE FUNCTION public.set_primary_persona(p_ptag_code text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
v_user_id uuid := auth.uid();
v_ptag_id int;
BEGIN
-- 1. 確認已登入
IF v_user_id IS NULL THEN
RAISE EXCEPTION '尚未登入，無法設定代表角色';
END IF;

-- 2. 查出人格代碼對應的 ID
SELECT ptag_id INTO v_ptag_id
FROM public.per_tag
WHERE code = p_ptag_code;
IF v_ptag_id IS NULL THEN
RAISE EXCEPTION '找不到對應的人格代碼：%', p_ptag_code;
END IF;

-- 3. 檢查使用者是否已經解鎖這個人格（避免改到還沒測出來的角色）
IF NOT EXISTS (
SELECT 1
FROM public.gets
WHERE user_id = v_user_id
AND ptag_id = v_ptag_id
) THEN
RAISE EXCEPTION '你尚未解鎖這個人格角色，無法設為代表角色';
END IF;

-- 4. 更新 profile 的代表角色
UPDATE public.profile
SET primary_ptag_id = v_ptag_id
WHERE user_id = v_user_id;
IF NOT FOUND THEN
RAISE EXCEPTION '找不到你的個人檔案';
END IF;
END;
$function$;


-- ---------- 邀請、配對、聊天室 ----------

-- 送出破冰邀請
CREATE OR REPLACE FUNCTION public.send_match_request(p_receiver_id uuid, p_ptag_code text DEFAULT NULL::text, p_message text DEFAULT NULL::text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_sender_id uuid := auth.uid();
  v_ptag_id   int  := NULL;
  v_match_id  int;
BEGIN
  -- 1. 確認已登入
  IF v_sender_id IS NULL THEN
    RAISE EXCEPTION '尚未登入，無法發送配對邀請';
  END IF;

  -- 2. 不能邀請自己
  IF v_sender_id = p_receiver_id THEN
    RAISE EXCEPTION '不能對自己發送配對邀請';
  END IF;

  -- 3. 檢查對象是否存在
  IF NOT EXISTS (SELECT 1 FROM public.profile WHERE user_id = p_receiver_id) THEN
    RAISE EXCEPTION '找不到此使用者';
  END IF;

  -- 4. 如果有帶入 p_ptag_code，查出對應的 ptag_id（沒有的話維持 NULL）
  IF p_ptag_code IS NOT NULL AND btrim(p_ptag_code) <> '' THEN
    SELECT ptag_id INTO v_ptag_id
    FROM public.per_tag
    WHERE code = p_ptag_code;

    IF v_ptag_id IS NULL THEN
      RAISE EXCEPTION '找不到對應的人格代碼：%', p_ptag_code;
    END IF;
  END IF;

  -- 5. 寫入配對邀請（若已有 pending 紀錄，會由唯一索引攔截）
  INSERT INTO public.matchrequest (
    sender_id,
    receiver_id,
    status,
    icebreaker_message,
    ptag_id,
    request_time
  )
  VALUES (
    v_sender_id,
    p_receiver_id,
    'pending',
    p_message,
    v_ptag_id,
    now()
  )
  RETURNING match_id INTO v_match_id;

  RETURN v_match_id;
EXCEPTION
  WHEN unique_violation THEN
    RAISE EXCEPTION '你已經對這位使用者發送過邀請，請等待對方回覆';
END;
$function$;

-- 接受或拒絕邀請；接受時建立聊天室並發獎勵給雙方
CREATE OR REPLACE FUNCTION public.respond_match_request(p_match_id integer, p_accept boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id   uuid := auth.uid();
  v_req       public.matchrequest%ROWTYPE;
  v_room_id   int  := NULL;
  v_reward    int  := 10; -- 配對成功發給雙方的泡泡幣數量，可自行調整
  v_coins_out jsonb := '[]'::jsonb;
BEGIN
  -- 1. 確認已登入
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION '尚未登入，無法回覆配對邀請';
  END IF;

  -- 2. 鎖定該筆邀請（FOR UPDATE 防止連點重複建立聊天室或重複領幣）
  SELECT * INTO v_req
  FROM public.matchrequest
  WHERE match_id = p_match_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION '找不到此筆配對邀請';
  END IF;

  -- 3. 權限檢查：只有受邀方能接受或拒絕
  IF v_req.receiver_id <> v_user_id THEN
    RAISE EXCEPTION '你沒有權限回覆這筆邀請';
  END IF;

  -- 4. 狀態檢查：只能處理 pending 的邀請
  IF v_req.status <> 'pending' THEN
    RAISE EXCEPTION '此邀請已經處理過了（目前狀態：%）', v_req.status;
  END IF;

  -- 5A. 拒絕邀請
  IF NOT p_accept THEN
    UPDATE public.matchrequest
    SET status = 'rejected',
        end_time = now()
    WHERE match_id = p_match_id;

    RETURN jsonb_build_object(
      'room_id', NULL,
      'coins_earned', v_coins_out
    );
  END IF;

  -- 5B. 接受邀請：更新狀態
  UPDATE public.matchrequest
  SET status = 'accepted',
      end_time = now()
  WHERE match_id = p_match_id;

  -- 6. 建立專屬聊天室（若已存在則直接取回）
  INSERT INTO public.chatroom (match_id, created_time)
  VALUES (p_match_id, now())
  ON CONFLICT (match_id) DO UPDATE SET match_id = EXCLUDED.match_id
  RETURNING room_id INTO v_room_id;

  -- 7. 發放泡泡幣給雙方（透過 source_key 防止重複領取）
  INSERT INTO public.coin_ledger (user_id, amount, reason, source_key, created_time)
  VALUES
    (v_req.sender_id,   v_reward, '配對成功獎勵', 'match_accepted:' || p_match_id, now()),
    (v_req.receiver_id, v_reward, '配對成功獎勵', 'match_accepted:' || p_match_id, now())
  ON CONFLICT (user_id, source_key) DO NOTHING;

  v_coins_out := jsonb_build_array(
    jsonb_build_object('amount', v_reward, 'reason', '配對成功獎勵', 'type', 'match_accepted')
  );

  RETURN jsonb_build_object(
    'room_id', v_room_id,
    'coins_earned', v_coins_out
  );
END;
$function$;

-- 我收到（received）或送出（sent）的邀請
CREATE OR REPLACE FUNCTION public.list_my_invites(p_direction text)
 RETURNS TABLE(match_id integer, partner_id uuid, partner_name text, partner_photo text, partner_tag_code text, invite_tag_code text, score integer, status text, icebreaker_message text, request_time timestamp with time zone, room_id integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION '請先登入';
  END IF;

  -- 選出要哪幾筆邀請
  RETURN QUERY
  SELECT m.match_id,
         p.user_id,
         p.user_name::text,
         p.photo,
         pt.code,
         it.code,
         compat_score(v_user_id, p.user_id),
         m.status::text,
         m.icebreaker_message::text,
         m.request_time,
         cr.room_id 
  --接上對方的名字、照片
  FROM matchrequest m
  JOIN profile p ON p.user_id = CASE WHEN m.sender_id = v_user_id
                                     THEN m.receiver_id
                                     ELSE m.sender_id
                                     END
  -- 接上對方的角色
  LEFT JOIN per_tag pt ON pt.ptag_id = p.primary_ptag_id
  LEFT JOIN per_tag it ON it.ptag_id = m.ptag_id

  -- 接上聊天室
  LEFT JOIN chatroom cr ON cr.match_id = m.match_id

  WHERE (p_direction = 'received' AND m.receiver_id = v_user_id)
     OR (p_direction = 'sent' AND m.sender_id = v_user_id)
  
  ORDER BY m.request_time DESC;
END;
$function$;

-- 單筆配對的詳細資料
CREATE OR REPLACE FUNCTION public.get_match_detail(p_match_id integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
  v_m matchrequest%ROWTYPE; -- 整列資料
  v_partner_id uuid;
  v_room_id int;
  v_partner profile%ROWTYPE;
  v_partner_tag text;
  v_my_tag text;
  v_score int;
  v_coins jsonb;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION '請先登入';                       -- 報錯並中止整個函數
  END IF;

  SELECT * INTO v_m FROM matchrequest
  WHERE match_id = p_match_id
    AND (sender_id = v_user_id or receiver_id = v_user_id);
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  v_partner_id := CASE WHEN v_m.sender_id = v_user_id
                       THEN v_m.receiver_id
                       ELSE v_m.sender_id
                       END;

  SELECT room_id INTO v_room_id FROM chatroom WHERE match_id = v_m.match_id;
  SELECT * INTO v_partner FROM profile WHERE user_id = v_partner_id;

  SELECT code INTO v_partner_tag FROM per_tag WHERE ptag_id = v_partner.primary_ptag_id;

  SELECT pt.code INTO v_my_tag FROM profile p
      JOIN per_tag pt ON pt.ptag_id = p.primary_ptag_id  
      WHERE p.user_id = v_user_id;
        

   v_score := compat_score(v_user_id, v_partner_id);

   SELECT COALESCE(
           jsonb_agg(jsonb_build_object('amount', amount, 'reason', reason, 'type', 'match')),
           '[]'::jsonb)
  INTO v_coins
  FROM coin_ledger
  WHERE user_id = v_user_id        
    AND source_key = 'match_accepted:' || p_match_id;

  RETURN jsonb_build_object(
    'match_id',         v_m.match_id,
    'room_id',          v_room_id,
    'status',           v_m.status,
    'is_sender_me',     v_m.sender_id = v_user_id,
    'partner_id',       v_partner_id,
    'partner_name',     v_partner.user_name,
    'partner_photo',    v_partner.photo,
    'partner_tag_code', v_partner_tag,
    'my_tag_code',      v_my_tag,
    'score',            v_score,
    'coins_earned',     v_coins
  );
END;
$function$;

-- 我的聊天室列表，含最後一則訊息
CREATE OR REPLACE FUNCTION public.list_my_rooms()
 RETURNS TABLE(room_id integer, match_id integer, partner_id uuid, partner_name text, partner_photo text, partner_location text, partner_tag_code text, score integer, matched_at timestamp with time zone, last_message text, last_message_time timestamp with time zone)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION '請先登入';
  END IF;

  RETURN QUERY
  SELECT cr.room_id,
         cr.match_id,
         p.user_id,
         p.user_name::text,
         p.photo,
         p.location::text,
         pt.code,
         compat_score(v_user_id, p.user_id),
         cr.created_time::timestamptz,          -- 配對成功的時間
         lm.message_text,
         lm.send_time::timestamptz
  FROM chatroom cr
  JOIN matchrequest m ON m.match_id = cr.match_id
  JOIN profile p ON p.user_id = CASE WHEN m.sender_id = v_user_id
                                     THEN m.receiver_id
                                     ELSE m.sender_id
                                END
  LEFT JOIN per_tag pt ON pt.ptag_id = p.primary_ptag_id
  -- 每間聊天室的最後一則訊息
  LEFT JOIN LATERAL (
    SELECT msg.message_text, msg.send_time
    FROM message msg
    WHERE msg.room_id = cr.room_id
    ORDER BY msg.send_time DESC
    LIMIT 1
  ) lm ON true
  WHERE m.sender_id = v_user_id OR m.receiver_id = v_user_id
  -- 有新訊息的排上面；還沒聊過的用配對時間排
  ORDER BY COALESCE(lm.send_time, cr.created_time) DESC;
END;
$function$;

-- 目前使用者是否為聊天室成員（給 RLS 使用）
CREATE OR REPLACE FUNCTION public.is_room_member(p_room_id integer)
 RETURNS boolean
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.chatroom c
    JOIN public.matchrequest m ON c.match_id = m.match_id
    WHERE c.room_id = p_room_id
      AND (m.receiver_id = auth.uid() OR m.sender_id = auth.uid())
  );
$function$;


-- ---------- 商店與更衣室 ----------

-- 購買配件：檢查餘額、扣款、加入擁有清單
CREATE OR REPLACE FUNCTION public.buy_item(p_item_code text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_user_id UUID := auth.uid();
  v_coins   INT;
  v_item_id INT;
  v_price   INT;
BEGIN
  -- 防止重複扣款
  SELECT coins 
  INTO v_coins
  FROM public.profile
  WHERE user_id = v_user_id
  FOR UPDATE;

  IF v_coins IS NULL THEN
    RAISE EXCEPTION '找不到使用者資料';
  END IF;

  -- 查詢配件資訊
  SELECT item_id, price 
  INTO v_item_id, v_price
  FROM public.item
  WHERE code = p_item_code;

  IF v_item_id IS NULL THEN
    RAISE EXCEPTION '配件不存在';
  END IF;

  -- 檢查是否已經擁有
  IF EXISTS (
    SELECT 1 FROM public.owns
    WHERE user_id = v_user_id AND item_id = v_item_id
  ) THEN
    RAISE EXCEPTION '已經擁有此配件';
  END IF;

  -- 檢查餘額
  IF v_coins < v_price THEN
    RAISE EXCEPTION '餘額不足以付款';
  END IF;

  -- 寫入擁有紀錄與收支（Trigger 自動扣 profile.coins）
  INSERT INTO public.owns (user_id, item_id)
  VALUES (v_user_id, v_item_id);

  INSERT INTO public.coin_ledger (user_id, amount, reason, source_key)
  VALUES (v_user_id, -v_price, 'buy_item', 'buy_item:' || p_item_code);

  -- 回傳購買後的餘額
  RETURN v_coins - v_price;
END;
$function$;

-- 穿上配件：同一人格的同一部位只能穿一件，再穿會直接換掉
CREATE OR REPLACE FUNCTION public.equip_item(p_ptag_code text, p_slot text, p_item_code text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_user_id   UUID := auth.uid();
  v_ptag_id   INT;
  v_item_id   INT;
  v_item_slot TEXT;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION '尚未登入';
  END IF;

  SELECT ptag_id INTO v_ptag_id
  FROM public.per_tag
  WHERE code = p_ptag_code;

  IF v_ptag_id IS NULL THEN
    RAISE EXCEPTION '找不到人格代碼：%', p_ptag_code;
  END IF;

  SELECT item_id, slot INTO v_item_id, v_item_slot
  FROM public.item
  WHERE code = p_item_code;

  IF v_item_id IS NULL THEN
    RAISE EXCEPTION '配件不存在：%', p_item_code;
  END IF;

  IF v_item_slot <> p_slot THEN
    RAISE EXCEPTION '這個配件不能穿在這個部位';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.gets
    WHERE user_id = v_user_id AND ptag_id = v_ptag_id
  ) THEN
    RAISE EXCEPTION '你尚未解鎖這個人格角色';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.owns
    WHERE user_id = v_user_id AND item_id = v_item_id
  ) THEN
    RAISE EXCEPTION '你還沒有擁有這個配件';
  END IF;

  INSERT INTO public.equips (user_id, ptag_id, slot, item_id)
  VALUES (v_user_id, v_ptag_id, p_slot, v_item_id)
  ON CONFLICT (user_id, ptag_id, slot)
  DO UPDATE SET item_id = EXCLUDED.item_id;
END;
$function$;

-- 脫下配件
CREATE OR REPLACE FUNCTION public.unequip_item(p_ptag_code text, p_slot text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_user_id UUID := auth.uid();
  v_ptag_id INT;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION '尚未登入';
  END IF;

  SELECT ptag_id INTO v_ptag_id
  FROM public.per_tag
  WHERE code = p_ptag_code;

  IF v_ptag_id IS NULL THEN
    RAISE EXCEPTION '找不到人格代碼：%', p_ptag_code;
  END IF;

  DELETE FROM public.equips
  WHERE user_id = v_user_id
    AND ptag_id = v_ptag_id
    AND slot    = p_slot;
END;
$function$;


-- ---------- 觸發器使用的函式（前端不直接呼叫） ----------

-- coin_ledger 新增一筆時，同步更新 profile.coins
CREATE OR REPLACE FUNCTION public.sync_profile_coins()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$BEGIN
  UPDATE public.profile
  SET coins = coins + NEW.amount
  WHERE user_id = NEW.user_id;
  RETURN NEW;
END;$function$;

-- 建立個人檔案時，發放起始配件
CREATE OR REPLACE FUNCTION public.grant_starter_items()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
BEGIN
  INSERT INTO public.owns (user_id, item_id)
  SELECT NEW.user_id, item_id FROM public.item WHERE is_starter
  ON CONFLICT DO NOTHING;
  RETURN NEW;
END;
$function$;

-- 發放成就與獎勵，每項成就只發一次
CREATE OR REPLACE FUNCTION public.grant_achievement(p_user_id uuid, p_code text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_ach public.achievement%ROWTYPE;
BEGIN
  SELECT * INTO v_ach FROM public.achievement WHERE code = p_code;
  IF NOT FOUND THEN RETURN; END IF;

  INSERT INTO public.earns (user_id, achievement_id)
  VALUES (p_user_id, v_ach.achievement_id)
  ON CONFLICT DO NOTHING;

  IF FOUND AND v_ach.reward_coins > 0 THEN
    INSERT INTO public.coin_ledger (user_id, reason, amount, source_key)
    VALUES (p_user_id, '成就獎勵', v_ach.reward_coins, 'achievement:' || p_code)
    ON CONFLICT (user_id, source_key) DO NOTHING;
  END IF;
END;
$function$;

-- 判斷是否達成「第一次測驗／邀請／配對」
CREATE OR REPLACE FUNCTION public.check_achievements()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF TG_TABLE_NAME = 'quiz_fills' THEN
    PERFORM public.grant_achievement(NEW.user_id, 'first-quiz');
  ELSIF TG_OP = 'INSERT' THEN
    PERFORM public.grant_achievement(NEW.sender_id, 'first-invite');
  ELSIF NEW.status = 'accepted' AND OLD.status IS DISTINCT FROM 'accepted' THEN
    PERFORM public.grant_achievement(NEW.sender_id, 'first-match');
    PERFORM public.grant_achievement(NEW.receiver_id, 'first-match');
  END IF;
  RETURN NEW;
END;
$function$;


-- ---------- 觸發器 ----------

CREATE TRIGGER trg_achievement_invite
  AFTER INSERT ON public.matchrequest
  FOR EACH ROW EXECUTE FUNCTION public.check_achievements();

CREATE TRIGGER trg_achievement_match
  AFTER UPDATE OF status ON public.matchrequest
  FOR EACH ROW EXECUTE FUNCTION public.check_achievements();

CREATE TRIGGER trg_achievement_quiz
  AFTER INSERT ON public.quiz_fills
  FOR EACH ROW EXECUTE FUNCTION public.check_achievements();

CREATE TRIGGER trg_grant_starter_items
  AFTER INSERT ON public.profile
  FOR EACH ROW EXECUTE FUNCTION public.grant_starter_items();

CREATE TRIGGER trg_sync_profile_coins
  AFTER INSERT ON public.coin_ledger
  FOR EACH ROW EXECUTE FUNCTION public.sync_profile_coins();
