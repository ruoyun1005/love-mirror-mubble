-- =========================================================
-- 補齊更衣室、商店、成就（yutu）
-- 不修改現有的資料表欄位，也不修改組員的任何函式；可重複執行。
-- 會新增：配件與成就資料、5 支函式、4 個觸發器（掛在 profile、quiz_fills、matchrequest）
-- =========================================================
BEGIN;

-- ---------- 1. 配件與成就資料（目前兩張表都是空的） ----------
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

INSERT INTO public.achievement (code, name, description, reward_coins) VALUES
  ('first-quiz', '完成第一份價值觀測驗', '探索你的第一個戀愛價值觀維度', 20),
  ('first-invite', '送出第一則破冰邀請', '對一位同頻對象發出你的第一句打招呼', 30),
  ('first-match', '解鎖第一個聊天室', '第一次和同頻對象配對成功', 40)
ON CONFLICT (code) DO NOTHING;


-- ---------- 2. 更衣室：穿上、脫下 ----------
-- 穿上配件：同一個人格的同一個部位只能穿一件，再穿會直接換掉
CREATE OR REPLACE FUNCTION public.equip_item(
  p_ptag_code TEXT,
  p_slot      TEXT,
  p_item_code TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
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
$$;


-- 脫下配件：清掉某個人格某個部位的穿搭（本來就沒穿也不會報錯）
CREATE OR REPLACE FUNCTION public.unequip_item(
  p_ptag_code TEXT,
  p_slot      TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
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
$$;


-- 只讓登入的使用者呼叫
REVOKE ALL ON FUNCTION public.equip_item(TEXT, TEXT, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.unequip_item(TEXT, TEXT)     FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.equip_item(TEXT, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.unequip_item(TEXT, TEXT)     TO authenticated;

-- src/api/wardrobe.ts 的 unequip 是直接刪 equips，DELETE policy 已經有了，這裡補表權限
GRANT DELETE ON public.equips TO authenticated;


-- ---------- 3. 起始配件：建立個人資料時自動發放 ----------
CREATE OR REPLACE FUNCTION public.grant_starter_items()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  INSERT INTO public.owns (user_id, item_id)
  SELECT NEW.user_id, item_id FROM public.item WHERE is_starter
  ON CONFLICT DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_grant_starter_items ON public.profile;
CREATE TRIGGER trg_grant_starter_items
AFTER INSERT ON public.profile
FOR EACH ROW EXECUTE FUNCTION public.grant_starter_items();


-- ---------- 4. 成就：達成時寫入 earns 並發獎勵幣（每項只發一次） ----------
-- search_path 設為 public：雲端的 sync_profile_coins 寫的是 profile（沒加 public.），設成空字串會找不到表
CREATE OR REPLACE FUNCTION public.grant_achievement(p_user_id UUID, p_code TEXT)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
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
$$;

CREATE OR REPLACE FUNCTION public.check_achievements()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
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
$$;

DROP TRIGGER IF EXISTS trg_achievement_quiz ON public.quiz_fills;
CREATE TRIGGER trg_achievement_quiz
AFTER INSERT ON public.quiz_fills
FOR EACH ROW EXECUTE FUNCTION public.check_achievements();

DROP TRIGGER IF EXISTS trg_achievement_invite ON public.matchrequest;
CREATE TRIGGER trg_achievement_invite
AFTER INSERT ON public.matchrequest
FOR EACH ROW EXECUTE FUNCTION public.check_achievements();

DROP TRIGGER IF EXISTS trg_achievement_match ON public.matchrequest;
CREATE TRIGGER trg_achievement_match
AFTER UPDATE OF status ON public.matchrequest
FOR EACH ROW EXECUTE FUNCTION public.check_achievements();

-- 這三支只給觸發器用，不開放前端呼叫（否則使用者可以自己領成就）
REVOKE ALL ON FUNCTION public.grant_achievement(UUID, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.check_achievements()          FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.grant_starter_items()         FROM PUBLIC, anon, authenticated;


-- ---------- 5. 現有帳號補發 ----------
INSERT INTO public.owns (user_id, item_id)
SELECT p.user_id, i.item_id FROM public.profile p CROSS JOIN public.item i
WHERE i.is_starter
ON CONFLICT DO NOTHING;

SELECT public.grant_achievement(user_id, 'first-quiz')
FROM (SELECT DISTINCT user_id FROM public.quiz_fills) t;
SELECT public.grant_achievement(sender_id, 'first-invite')
FROM (SELECT DISTINCT sender_id FROM public.matchrequest) t;
SELECT public.grant_achievement(user_id, 'first-match')
FROM (SELECT sender_id AS user_id FROM public.matchrequest WHERE status = 'accepted'
      UNION SELECT receiver_id FROM public.matchrequest WHERE status = 'accepted') t;


-- ---------- 6. 即時聊天：把 message 加進 Realtime（目前是 0 張表） ----------
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'message'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.message;
  END IF;
END;
$$;

COMMIT;

-- 檢查：應該是 配件 29、成就 3、穿脫函式 2
SELECT (SELECT count(*) FROM public.item)        AS 配件,
       (SELECT count(*) FROM public.achievement) AS 成就,
       (SELECT count(*) FROM pg_proc
         WHERE pronamespace = 'public'::regnamespace
           AND proname IN ('equip_item', 'unequip_item')) AS 穿脫函式;